import express from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { HttpError, credentials, caseFields, filters } from './validation.js';
import { auth, hashPassword, checkPassword, issueToken } from './security.js';
import { id } from './repository.js';
import path from 'node:path';

export function createApp({ repo, secret, staticDir, aiHealthUrl, authLimit = 25 }) {
  if (typeof secret !== 'string' || secret.length < 32 || secret.startsWith('replace-with')) throw Error('Set a random JWT_SECRET with at least 32 characters.');
  const app = express();
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(express.json({limit:'32kb'}));
  const api = express.Router();
  const limiter = rateLimit({windowMs:15*60*1000,limit:authLimit,standardHeaders:'draft-8',legacyHeaders:false,message:{message:'Too many authentication attempts. Try again later.'}});
  const protect = auth(secret);
  const dummyHash = hashPassword('dummy-password');
  const clientUser = ({id,name,email}) => ({id,name,email});
  api.get('/health', async (req,res) => {
    try { await repo.health(); res.json({status:'ok',database:'connected'}); }
    catch { res.status(503).json({status:'unavailable',database:'disconnected'}); }
  });
  api.get('/ai-health', async (req,res) => {
    if (!aiHealthUrl) return res.json({status:'not configured'});
    try {
      const response = await fetch(aiHealthUrl,{signal:AbortSignal.timeout(2500),redirect:'error'});
      res.json({status:response.ok?'reachable':'unavailable'});
    } catch { res.json({status:'unavailable'}); }
  });
  api.post('/auth/register',limiter,async(req,res) => {
    const {name,email,password} = credentials(req.body,true);
    const user = await repo.createUser({name,email,passwordHash:await hashPassword(password),createdAt:new Date()});
    res.status(201).json({user:clientUser(user),token:issueToken(user.id,secret)});
  });
  api.post('/auth/login',limiter,async(req,res) => {
    const {email,password} = credentials(req.body);
    const user = await repo.findUser(email);
    const valid = await checkPassword(password,user?.passwordHash ?? await dummyHash);
    if (!user || !valid) throw new HttpError(401,'Incorrect email or password.');
    res.json({user:clientUser(user),token:issueToken(user.id,secret)});
  });
  api.use('/investigations',protect);
  api.get('/investigations',async(req,res) => res.json(await repo.listCases(req.userId,filters(req.query))));
  api.post('/investigations',async(req,res) => res.status(201).json(await repo.createCase(req.userId,caseFields(req.body))));
  api.get('/investigations/:id',async(req,res) => {
    id(req.params.id);
    const record = await repo.getCase(req.userId,req.params.id);
    if (!record) throw new HttpError(404,'Investigation not found.');
    res.json(record);
  });
  api.patch('/investigations/:id',async(req,res) => {
    id(req.params.id);
    const record = await repo.updateCase(req.userId,req.params.id,caseFields(req.body,true));
    if (!record) throw new HttpError(404,'Investigation not found.');
    res.json(record);
  });
  api.delete('/investigations/:id',async(req,res) => {
    id(req.params.id);
    if (!await repo.deleteCase(req.userId,req.params.id)) throw new HttpError(404,'Investigation not found.');
    res.status(204).end();
  });
  app.use('/api/mern',api);
  app.use('/api', (req,res) => res.status(404).json({message:'API endpoint not found. Legacy AI API runs separately.'}));
  if (staticDir) {
    app.use(express.static(staticDir));
    app.get('/',(req,res)=>res.sendFile(path.join(staticDir,'index.html')));
  }
  app.use((req,res)=>res.status(404).json({message:'Not found.'}));
  app.use((err,req,res,next) => {
    if (res.headersSent) return next(err);
    if (err instanceof HttpError) return res.status(err.status).json({message:err.message});
    if (err.type==='entity.parse.failed') return res.status(400).json({message:'Malformed JSON.'});
    if (err.type==='entity.too.large') return res.status(413).json({message:'Payload too large.'});
    console.error('Request failed:',err.name);
    res.status(500).json({message:'Server error. Please retry later.'});
  });
  return app;
}

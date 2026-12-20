import { MongoClient } from 'mongodb';
import { fileURLToPath } from 'node:url';
import { mongoRepository } from './repository.js';
import { createApp } from './app.js';

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017';
const database = process.env.MONGODB_DATABASE || 'polyshield_mern';
const port = Number(process.env.PORT || 5000);
const host = process.env.HOST || '127.0.0.1';
const client = new MongoClient(uri,{serverSelectionTimeoutMS:5000});
try {
  await client.connect();
  const repo = await mongoRepository(client.db(database));
  const app = createApp({repo,secret:process.env.JWT_SECRET,staticDir:fileURLToPath(new URL('../../frontend/dist',import.meta.url)),aiHealthUrl:process.env.AI_HEALTH_URL});
  const server = app.listen(port,host,()=>console.log('PolyShield MERN API: http://' + host + ':' + port));
  server.on('error',async err=>{console.error('Server startup failed:',err.code);await client.close();process.exit(1);});
  async function shutdown(){server.close();await client.close();process.exit(0);}
  process.once('SIGINT',shutdown);
  process.once('SIGTERM',shutdown);
} catch(err) {
  console.error('Startup failed:',err.name,err.message.replace(/mongodb(?:\+srv)?:\/\/[^\s]+/g,'[database URI redacted]'));
  await client.close();
  process.exit(1);
}

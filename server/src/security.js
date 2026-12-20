import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import jwt from 'jsonwebtoken';
import { HttpError } from './validation.js';

const derive = promisify(scrypt);
const issuer = 'polyshield-mern';
const audience = 'polyshield-investigations';
export async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = await derive(password, salt, 64);
  return salt + ':' + hash.toString('hex');
}
export async function checkPassword(password, stored) {
  const [salt, hash] = stored.split(':');
  const expected = Buffer.from(hash,'hex');
  const actual = await derive(password, salt, 64);
  return expected.length === actual.length && timingSafeEqual(expected,actual);
}
export function issueToken(id, secret) {
  return jwt.sign({}, secret, { algorithm:'HS256', subject:id, issuer, audience, expiresIn:'1h' });
}
export function auth(secret) {
  return (req, res, next) => {
    try {
      const match = /^Bearer (\S+)$/.exec(req.headers.authorization ?? '');
      if (!match) throw Error('No token');
      const payload = jwt.verify(match[1], secret, { algorithms:['HS256'], issuer, audience });
      if (typeof payload.sub !== 'string' || !/^[0-9a-f]{24}$/.test(payload.sub) || typeof payload.exp !== 'number') throw Error('Bad token');
      req.userId = payload.sub;
      next();
    } catch {
      next(new HttpError(401,'Sign in with a valid session.'));
    }
  };
}

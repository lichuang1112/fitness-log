import jwt from 'jsonwebtoken';
import { config } from '../config.js';

/** Signs a 7-day session token. The user id lives in `sub` as a string, per the JWT spec. */
export function signToken(userId: number): string {
  return jwt.sign({ sub: String(userId) }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
    algorithm: 'HS256',
  });
}

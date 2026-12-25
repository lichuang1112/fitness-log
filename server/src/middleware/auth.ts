import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import * as users from '../db/users.repo.js';
import { AppError } from '../errors.js';
import { toPublicUser } from '../models/user.js';

/**
 * Verifies `Authorization: Bearer <jwt>`, loads the user and exposes it as `req.user`.
 * Every failure — missing header, bad signature, expired token, deleted user — is a 401.
 */
export const requireAuth: RequestHandler = (req, _res, next) => {
  const header = req.header('authorization') ?? '';
  const [scheme, token] = header.split(' ');
  if (!token || scheme?.toLowerCase() !== 'bearer') {
    next(AppError.unauthorized('Missing bearer token'));
    return;
  }

  let userId: number;
  try {
    const payload = jwt.verify(token, config.jwt.secret);
    const subject = typeof payload === 'object' && payload !== null ? payload.sub : undefined;
    userId = Number(subject);
    if (!Number.isInteger(userId) || userId <= 0) throw new Error('Invalid token subject');
  } catch {
    next(AppError.unauthorized('Invalid or expired token'));
    return;
  }

  const row = users.findById(userId);
  if (!row) {
    next(AppError.unauthorized('Invalid or expired token'));
    return;
  }

  req.user = toPublicUser(row);
  next();
};

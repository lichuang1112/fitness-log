import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { config } from '../config.js';
import * as auth from '../controllers/auth.js';
import { AppError } from '../errors.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { loginSchema, registerSchema } from '../schemas/auth.js';

/** 429 RATE_LIMITED after too many register/login attempts; successful calls do not count. */
const authLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  limit: config.rateLimit.max,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  handler: (_req, _res, next) => next(AppError.rateLimited()),
});

export const authRouter = Router();

authRouter.post('/register', authLimiter, validateBody(registerSchema), auth.register);
authRouter.post('/login', authLimiter, validateBody(loginSchema), auth.login);
authRouter.get('/me', requireAuth, auth.me);

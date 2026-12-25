import type { PublicUser } from '../models/user.js';

declare global {
  namespace Express {
    interface Request {
      /** Set by `requireAuth` on protected routes. */
      user?: PublicUser;
    }
  }
}

export {};

import bcrypt from 'bcryptjs';
import type { RequestHandler } from 'express';
import { config } from '../config.js';
import * as users from '../db/users.repo.js';
import { AppError } from '../errors.js';
import { toPublicUser } from '../models/user.js';
import type { LoginInput, RegisterInput } from '../schemas/auth.js';
import { signToken } from '../services/token.js';

function passwordMatches(password: string, hash: string): boolean {
  try {
    return bcrypt.compareSync(password, hash);
  } catch {
    return false;
  }
}

export const register: RequestHandler = (req, res) => {
  const { email, password, displayName } = req.body as RegisterInput;

  if (users.findByEmail(email)) throw AppError.emailTaken();

  const row = users.create({
    email,
    passwordHash: bcrypt.hashSync(password, config.bcryptRounds),
    displayName,
  });

  res.status(201).json({ token: signToken(row.id), user: toPublicUser(row) });
};

export const login: RequestHandler = (req, res) => {
  const { email, password } = req.body as LoginInput;
  const row = users.findByEmail(email);

  if (!row || !passwordMatches(password, row.password_hash)) throw AppError.invalidCredentials();

  res.json({ token: signToken(row.id), user: toPublicUser(row) });
};

export const me: RequestHandler = (req, res) => {
  if (!req.user) throw AppError.unauthorized();
  res.json({ user: req.user });
};

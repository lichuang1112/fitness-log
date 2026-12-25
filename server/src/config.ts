import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { SignOptions } from 'jsonwebtoken';

const packageRoot = fileURLToPath(new URL('..', import.meta.url));
const env = process.env.NODE_ENV ?? 'development';

function positiveInt(name: string, fallback: number): number {
  const raw = process.env[name];
  if (raw === undefined || raw.trim() === '') return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`Environment variable ${name} must be a positive integer, got "${raw}"`);
  }
  return value;
}

const devSecret = 'dev-only-insecure-secret-change-me';
const jwtSecret = process.env.JWT_SECRET ?? (env === 'production' ? '' : devSecret);
if (jwtSecret.length < 16) {
  throw new Error(
    'JWT_SECRET must be at least 16 characters. Set it in server/.env (see .env.example).',
  );
}

const databaseFile = process.env.DATABASE_FILE ?? path.join('data', 'fitness.db');

export const config = {
  env,
  isProduction: env === 'production',
  port: positiveInt('PORT', 4000),
  bodyLimit: '100kb',
  corsOrigin: process.env.CORS_ORIGIN ?? '*',
  jwt: {
    secret: jwtSecret,
    expiresIn: (process.env.JWT_EXPIRES_IN ?? '7d') as SignOptions['expiresIn'],
  },
  bcryptRounds: 10,
  dbFile: path.isAbsolute(databaseFile)
    ? databaseFile
    : path.resolve(packageRoot, databaseFile),
  rateLimit: {
    windowMs: positiveInt('AUTH_RATE_WINDOW_MS', 15 * 60 * 1000),
    max: positiveInt('AUTH_RATE_MAX', 30),
  },
} as const;

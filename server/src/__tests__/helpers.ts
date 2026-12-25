import os from 'node:os';
import path from 'node:path';
import type { Express } from 'express';
import request from 'supertest';

import { createApp } from '../app.js';
import { config } from '../config.js';
import { closeDb } from '../db/index.js';

export interface Registered {
  token: string;
  user: { id: number; email: string; displayName: string; createdAt: string };
}

let dbCounter = 0;

/**
 * Fresh empty database per test. config.dbFile is pointed at a new temp file instead of
 * deleting the old one, because SQLite on Windows can hold a just-closed file a moment longer.
 */
export function freshApp(): Express {
  closeDb();
  dbCounter += 1;
  (config as unknown as { dbFile: string }).dbFile = path.join(
    os.tmpdir(),
    `fitness-log-jest-${process.pid}-${dbCounter}.db`,
  );
  return createApp();
}

export async function register(
  app: Express,
  email = 'alex@example.com',
  password = 'password123',
  displayName = 'Alex',
): Promise<Registered> {
  const response = await request(app).post('/api/auth/register').send({ email, password, displayName });
  if (response.status !== 201) {
    throw new Error(`register failed: ${response.status} ${JSON.stringify(response.body)}`);
  }
  return { token: response.body.token as string, user: response.body.user as Registered['user'] };
}

/** YYYY-MM-DD for `daysAgo` days before today, in local time (the API's calendar). */
export function dateOnly(daysAgo = 0): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Monday of the current week, as YYYY-MM-DD (weeks start on Monday, docs/product-spec.md §4). */
export function currentWeekStart(): string {
  const date = new Date();
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function workoutBody(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    exerciseName: 'Bench Press',
    sets: 4,
    reps: 10,
    weightKg: 60,
    performedAt: dateOnly(0),
    ...overrides,
  };
}

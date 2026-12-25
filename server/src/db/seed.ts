/**
 * Demo seed data — 20 workouts over 8 weeks, 5 exercises.
 *
 *   demo@fitnesslog.app / password123
 *
 * CLI:  npm run db:seed            (idempotent; skips when the demo account exists)
 *       npm run db:seed -- --reset (wipes every user and workout first)
 *
 * The same function runs at boot when SEED_DEMO=true (or SEED_DEMO=reset) is set in the
 * environment — useful on platforms with no shell, such as CloudBase 云托管.
 */
import bcrypt from 'bcryptjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from '../config.js';
import { addDays, lastWeekStarts, parseDateOnly, toDateOnly } from '../utils/dates.js';
import { closeDb, getDb } from './index.js';
import { create as createUser, findByEmail } from './users.repo.js';
import { create as createWorkout } from './workouts.repo.js';

const DEMO_EMAIL = 'demo@fitnesslog.app';
const DEMO_PASSWORD = 'password123';
const DEMO_NAME = 'Demo Athlete';

interface ExercisePlan {
  name: string;
  baseKg: number;
  stepKg: number;
  sets: number;
  reps: number;
}

const EXERCISES: ExercisePlan[] = [
  { name: 'Bench Press', baseKg: 55, stepKg: 2.5, sets: 3, reps: 10 },
  { name: 'Squat', baseKg: 75, stepKg: 5, sets: 3, reps: 8 },
  { name: 'Deadlift', baseKg: 95, stepKg: 5, sets: 3, reps: 5 },
  { name: 'Overhead Press', baseKg: 32.5, stepKg: 2.5, sets: 3, reps: 8 },
  { name: 'Barbell Row', baseKg: 45, stepKg: 2.5, sets: 3, reps: 10 },
];

/** Sessions per week, oldest → current (2 + 3 + … = 20). */
const SESSIONS_PER_WEEK = [2, 3, 2, 3, 2, 3, 2, 3];
const DAY_OFFSETS_2 = [0, 3];
const DAY_OFFSETS_3 = [0, 2, 4];
const NOTES = ['felt strong', 'new PR attempt', 'tough session', 'good form', 'easy day'];

function wipe(): void {
  const db = getDb();
  db.exec('DELETE FROM workouts; DELETE FROM users;');
  db.exec("DELETE FROM sqlite_sequence WHERE name IN ('users', 'workouts');");
}

function buildSessions(): {
  exerciseName: string;
  sets: number;
  reps: number;
  weightKg: number;
  performedAt: string;
  notes: string | null;
}[] {
  const today = toDateOnly(new Date());
  const weeks = lastWeekStarts(8);
  const sessions: ReturnType<typeof buildSessions> = [];
  let cursor = 0;
  let noteCursor = 0;

  weeks.forEach((weekStart, weekIndex) => {
    const offsets = SESSIONS_PER_WEEK[weekIndex] === 3 ? DAY_OFFSETS_3 : DAY_OFFSETS_2;
    offsets.forEach((offset) => {
      const exercise = EXERCISES[cursor % EXERCISES.length];
      cursor += 1;
      if (!exercise) return;

      // clamp into the past: the current week's later slots may not have happened yet
      let day = addDays(parseDateOnly(weekStart), offset);
      if (toDateOnly(day) > today) day = parseDateOnly(today);

      sessions.push({
        exerciseName: exercise.name,
        sets: exercise.sets,
        reps: exercise.reps,
        weightKg: exercise.baseKg + exercise.stepKg * weekIndex,
        performedAt: toDateOnly(day),
        notes: noteCursor % 4 === 0 ? (NOTES[noteCursor % NOTES.length] ?? null) : null,
      });
      noteCursor += 1;
    });
  });

  return sessions;
}

export interface SeedOptions {
  reset?: boolean;
}

/** Seeds the demo account. Idempotent unless `reset` is true. */
export function seedDemo(options: SeedOptions = {}): void {
  getDb();

  if (options.reset) {
    wipe();
    console.log('[seed] --reset: cleared users and workouts');
  }

  if (findByEmail(DEMO_EMAIL)) {
    console.log(`[seed] ${DEMO_EMAIL} already exists — nothing to do (use --reset to rebuild)`);
    return;
  }

  const user = createUser({
    email: DEMO_EMAIL,
    passwordHash: bcrypt.hashSync(DEMO_PASSWORD, config.bcryptRounds),
    displayName: DEMO_NAME,
  });

  const sessions = buildSessions();
  for (const session of sessions) {
    createWorkout({
      userId: user.id,
      exerciseName: session.exerciseName,
      sets: session.sets,
      reps: session.reps,
      weightKg: session.weightKg,
      performedAt: session.performedAt,
      notes: session.notes,
    });
  }

  const byExercise = new Map<string, number>();
  for (const session of sessions) {
    byExercise.set(session.exerciseName, (byExercise.get(session.exerciseName) ?? 0) + 1);
  }

  console.log(`[seed] ${sessions.length} workouts over 8 weeks, ${byExercise.size} exercises`);
  for (const [name, count] of byExercise) console.log(`         ${name}: ${count}`);
  console.log(`[seed] login: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
}

// CLI entry: tsx src/db/seed.ts / node dist/db/seed.js
const entry = process.argv[1] ? path.resolve(process.argv[1]) : '';
if (entry === fileURLToPath(import.meta.url)) {
  try {
    seedDemo({ reset: process.argv.includes('--reset') });
  } finally {
    closeDb();
  }
}

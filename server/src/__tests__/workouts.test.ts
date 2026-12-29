import type { Express } from 'express';
import request from 'supertest';

import { currentWeekStart, dateOnly, freshApp, register, workoutBody } from './helpers.js';

let app: Express;
let token: string;
let otherToken: string;

beforeEach(async () => {
  app = freshApp();
  ({ token } = await register(app, 'alex@example.com', 'password123', 'Alex'));
  ({ token: otherToken } = await register(app, 'sam@example.com', 'password123', 'Sam'));
});

function auth(value = token): { authorization: string } {
  return { authorization: `Bearer ${value}` };
}

async function createWorkout(overrides: Record<string, unknown> = {}, value = token) {
  const response = await request(app).post('/api/workouts').set(auth(value)).send(workoutBody(overrides));
  expect(response.status).toBe(201);
  return response.body as { id: number; isPersonalRecord: boolean; [key: string]: unknown };
}

describe('authentication', () => {
  test('every workout endpoint requires a bearer token', async () => {
    const calls = [
      request(app).get('/api/workouts'),
      request(app).post('/api/workouts').send(workoutBody()),
      request(app).get('/api/workouts/stats'),
      request(app).get('/api/workouts/insights'),
      request(app).get('/api/workouts/last?exercise=Bench%20Press'),
      request(app).get('/api/workouts/1'),
    ];
    for (const response of await Promise.all(calls)) {
      expect(response.status).toBe(401);
      expect(response.body.error.code).toBe('UNAUTHORIZED');
    }
  });
});

describe('POST /api/workouts', () => {
  test('creates a workout and returns the DTO with isPersonalRecord', async () => {
    const response = await request(app)
      .post('/api/workouts')
      .set(auth())
      .send({
        exerciseName: '  Bench Press ',
        sets: 4,
        reps: 10,
        weightKg: 60,
        performedAt: dateOnly(0),
        notes: 'felt strong',
      });

    expect(response.status).toBe(201);
    expect(response.body).toEqual(
      expect.objectContaining({
        id: expect.any(Number),
        exerciseName: 'Bench Press',
        sets: 4,
        reps: 10,
        weightKg: 60,
        performedAt: dateOnly(0),
        notes: 'felt strong',
        createdAt: expect.any(String),
        isPersonalRecord: false, // first record of an exercise is never a PR
      }),
    );
  });

  test('a PR is only awarded for a strictly heavier weight than the previous best, case-insensitively', async () => {
    expect((await createWorkout({ weightKg: 60 })).isPersonalRecord).toBe(false);
    expect((await createWorkout({ weightKg: 70 })).isPersonalRecord).toBe(true);
    expect((await createWorkout({ weightKg: 70 })).isPersonalRecord).toBe(false); // equal is not a PR
    expect((await createWorkout({ exerciseName: 'bench press', weightKg: 75.5 })).isPersonalRecord).toBe(
      true,
    );
    expect((await createWorkout({ exerciseName: 'Squat', weightKg: 200 })).isPersonalRecord).toBe(false);
  });

  test.each([
    ['sets 0', { sets: 0 }],
    ['reps 0', { reps: 0 }],
    ['weight not a 0.5 step', { weightKg: 60.3 }],
    ['weight above 500', { weightKg: 500.5 }],
    ['future date', { performedAt: dateOnly(-1) }],
    ['impossible date', { performedAt: '2026-02-30' }],
    ['notes over 200 chars', { notes: 'x'.repeat(201) }],
    ['empty exercise name', { exerciseName: '   ' }],
  ])('rejects %s with 400 VALIDATION_ERROR', async (_label, override) => {
    const response = await request(app).post('/api/workouts').set(auth()).send(workoutBody(override));
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    expect(response.body.error.details[0]).toEqual(
      expect.objectContaining({ field: expect.any(String), message: expect.any(String) }),
    );
  });

  test('accepts notes: null and fractional weights in 0.5 steps', async () => {
    const response = await request(app)
      .post('/api/workouts')
      .set(auth())
      .send(workoutBody({ weightKg: 62.5, notes: null }));
    expect(response.status).toBe(201);
    expect(response.body.weightKg).toBe(62.5);
    expect(response.body.notes).toBeNull();
  });
});

describe('GET /api/workouts', () => {
  test('lists newest first with pagination, filters and total', async () => {
    const old = await createWorkout({ performedAt: dateOnly(2), exerciseName: 'Bench Press' });
    const today = await createWorkout({ performedAt: dateOnly(0), exerciseName: 'Squat' });
    const middle = await createWorkout({ performedAt: dateOnly(1), exerciseName: 'Bench Press' });

    const all = await request(app).get('/api/workouts').set(auth());
    expect(all.status).toBe(200);
    expect(all.body.total).toBe(3);
    expect(all.body.items.map((item: { id: number }) => item.id)).toEqual([today.id, middle.id, old.id]);

    const page = await request(app).get('/api/workouts?limit=2&offset=1').set(auth());
    expect(page.body.total).toBe(3);
    expect(page.body.items.map((item: { id: number }) => item.id)).toEqual([middle.id, old.id]);

    const byExercise = await request(app).get('/api/workouts?exercise=bench%20press').set(auth());
    expect(byExercise.body.total).toBe(2);
    expect(byExercise.body.items.every((item: { exerciseName: string }) => item.exerciseName === 'Bench Press')).toBe(true);

    const byDate = await request(app)
      .get(`/api/workouts?from=${dateOnly(1)}&to=${dateOnly(1)}`)
      .set(auth());
    expect(byDate.body.total).toBe(1);
    expect(byDate.body.items[0].id).toBe(middle.id);
  });

  test('rejects an invalid limit with 400', async () => {
    const response = await request(app).get('/api/workouts?limit=0').set(auth());
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });
});

describe('GET / PATCH / DELETE /api/workouts/:id', () => {
  test('reads, updates and deletes a workout', async () => {
    const created = await createWorkout({ notes: 'first' });

    const fetched = await request(app).get(`/api/workouts/${created.id}`).set(auth());
    expect(fetched.status).toBe(200);
    expect(fetched.body.id).toBe(created.id);

    const patched = await request(app)
      .patch(`/api/workouts/${created.id}`)
      .set(auth())
      .send({ weightKg: 62.5, notes: 'felt good' });
    expect(patched.status).toBe(200);
    expect(patched.body).toEqual(
      expect.objectContaining({ weightKg: 62.5, notes: 'felt good', sets: 4, reps: 10, exerciseName: 'Bench Press' }),
    );

    const emptyPatch = await request(app).patch(`/api/workouts/${created.id}`).set(auth()).send({});
    expect(emptyPatch.status).toBe(200);
    expect(emptyPatch.body.weightKg).toBe(62.5);

    const removed = await request(app).delete(`/api/workouts/${created.id}`).set(auth());
    expect(removed.status).toBe(204);

    const gone = await request(app).get(`/api/workouts/${created.id}`).set(auth());
    expect(gone.status).toBe(404);
    expect(gone.body.error.code).toBe('NOT_FOUND');

    const removedAgain = await request(app).delete(`/api/workouts/${created.id}`).set(auth());
    expect(removedAgain.status).toBe(404);
  });

  test('rejects invalid PATCH bodies and bad ids', async () => {
    const created = await createWorkout();
    const badWeight = await request(app).patch(`/api/workouts/${created.id}`).set(auth()).send({ weightKg: -1 });
    expect(badWeight.status).toBe(400);
    expect(badWeight.body.error.code).toBe('VALIDATION_ERROR');

    const badId = await request(app).get('/api/workouts/abc').set(auth());
    expect(badId.status).toBe(400);
    const zeroId = await request(app).get('/api/workouts/0').set(auth());
    expect(zeroId.status).toBe(400);
  });

  test('another user cannot read, update or delete a workout (404, no existence leak)', async () => {
    const created = await createWorkout();

    const list = await request(app).get('/api/workouts').set(auth(otherToken));
    expect(list.body).toEqual({ items: [], total: 0 });

    const get = await request(app).get(`/api/workouts/${created.id}`).set(auth(otherToken));
    const patch = await request(app).patch(`/api/workouts/${created.id}`).set(auth(otherToken)).send({ sets: 1 });
    const remove = await request(app).delete(`/api/workouts/${created.id}`).set(auth(otherToken));

    expect([get.status, patch.status, remove.status]).toEqual([404, 404, 404]);
    expect((await request(app).get(`/api/workouts/${created.id}`).set(auth())).status).toBe(200);
  });
});

describe('GET /api/workouts/last', () => {
  test('returns the latest matching summary, case-insensitively, and null when absent', async () => {
    const older = await createWorkout({ exerciseName: 'Bench Press', weightKg: 60, performedAt: dateOnly(1) });
    const newer = await createWorkout({ exerciseName: 'bench press', weightKg: 65, performedAt: dateOnly(0) });
    await createWorkout({ exerciseName: 'Squat', weightKg: 100, performedAt: dateOnly(0) });

    const found = await request(app).get('/api/workouts/last?exercise=BENCH%20PRESS').set(auth());
    expect(found.status).toBe(200);
    expect(found.body.workout).toEqual(
      expect.objectContaining({
        id: newer.id,
        exerciseName: 'bench press',
        sets: 4,
        reps: 10,
        weightKg: 65,
        performedAt: dateOnly(0),
      }),
    );
    expect(found.body.workout).not.toHaveProperty('notes');
    expect(found.body.workout).not.toHaveProperty('createdAt');
    expect(found.body.workout.id).not.toBe(older.id);

    const missing = await request(app).get('/api/workouts/last?exercise=Rowing').set(auth());
    expect(missing.status).toBe(200);
    expect(missing.body).toEqual({ workout: null });

    const noQuery = await request(app).get('/api/workouts/last').set(auth());
    expect(noQuery.status).toBe(400);
    expect(noQuery.body.error.code).toBe('VALIDATION_ERROR');
  });
});

describe('GET /api/workouts/stats', () => {
  test('aggregates totals, this week, the 8 weekly buckets and top exercises', async () => {
    await createWorkout({ exerciseName: 'Bench Press', sets: 4, reps: 10, weightKg: 50 }); // 2,000
    await createWorkout({ exerciseName: 'Squat', sets: 3, reps: 8, weightKg: 80 }); // 1,920

    const response = await request(app).get('/api/workouts/stats').set(auth());
    expect(response.status).toBe(200);
    expect(response.body).toEqual(
      expect.objectContaining({
        totalWorkouts: 2,
        totalVolumeKg: 3920,
        thisWeek: { count: 2, volumeKg: 3920 },
        currentStreakWeeks: 1,
      }),
    );
    expect(response.body.weeklyVolume).toHaveLength(8);
    expect(response.body.weeklyVolume[7]).toEqual({
      weekStart: currentWeekStart(),
      volumeKg: 3920,
      count: 2,
    });
    expect(response.body.weeklyVolume.slice(0, 7).every((bucket: { volumeKg: number; count: number }) => bucket.volumeKg === 0 && bucket.count === 0)).toBe(true);
    expect(response.body.topExercises).toEqual([
      { exerciseName: 'Bench Press', count: 1, volumeKg: 2000 },
      { exerciseName: 'Squat', count: 1, volumeKg: 1920 },
    ]);
  });

  test('merges exercises case-insensitively and keeps only the top five', async () => {
    await createWorkout({ exerciseName: 'bench press', weightKg: 100, sets: 1, reps: 1 }); // 100
    await createWorkout({ exerciseName: 'Bench Press', weightKg: 100, sets: 1, reps: 1 }); // 100 → 200
    for (const name of ['Squat', 'Deadlift', 'Row', 'Pull-up', 'Press']) {
      await createWorkout({ exerciseName: name, weightKg: 50, sets: 1, reps: 1 });
    }

    const response = await request(app).get('/api/workouts/stats').set(auth());
    expect(response.body.topExercises).toHaveLength(5);
    const top = response.body.topExercises[0] as { exerciseName: string; count: number; volumeKg: number };
    expect(top.exerciseName.toLowerCase()).toBe('bench press'); // display casing is implementation-defined
    expect(top).toMatchObject({ count: 2, volumeKg: 200 });
    expect(response.body.totalWorkouts).toBe(7);
  });

  test('stats is not shadowed by the :id route and starts at zero for a new user', async () => {
    const response = await request(app).get('/api/workouts/stats').set(auth(otherToken));
    expect(response.status).toBe(200);
    expect(response.body).toEqual(
      expect.objectContaining({ totalWorkouts: 0, totalVolumeKg: 0, thisWeek: { count: 0, volumeKg: 0 }, currentStreakWeeks: 0 }),
    );
    expect(response.body.weeklyVolume).toHaveLength(8);
    expect(response.body.topExercises).toEqual([]);

    const missingId = await request(app).get('/api/workouts/1').set(auth());
    expect(missingId.status).toBe(404);
  });
});

describe('GET /api/workouts/insights', () => {
  test('is empty for a new user', async () => {
    const response = await request(app).get('/api/workouts/insights').set(auth(otherToken));
    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      topExercise: null,
      favoriteWeekday: null,
      momentum: { recentVolumeKg: 0, previousVolumeKg: 0, deltaPct: null },
    });
  });

  test('summarises the top exercise, favourite weekday and 4-week momentum', async () => {
    await createWorkout({ exerciseName: 'Bench Press', sets: 4, reps: 10, weightKg: 60, performedAt: dateOnly(7) });
    await createWorkout({ exerciseName: 'bench press', sets: 4, reps: 10, weightKg: 65, performedAt: dateOnly(0) });
    await createWorkout({ exerciseName: 'Squat', sets: 1, reps: 1, weightKg: 100, performedAt: dateOnly(35) });

    const response = await request(app).get('/api/workouts/insights').set(auth());
    expect(response.status).toBe(200);

    const weekday = (new Date().getDay() + 6) % 7;
    const labels = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    expect(response.body).toEqual({
      topExercise: {
        exerciseName: 'Bench Press',
        sessions: 2,
        firstWeightKg: 60,
        latestWeightKg: 65,
        deltaKg: 5,
      },
      favoriteWeekday: { weekday, label: labels[weekday], sessions: 3 },
      momentum: { recentVolumeKg: 5000, previousVolumeKg: 100, deltaPct: 4900 },
    });
  });

  test('ignores other users and workouts older than the 8-week window for momentum', async () => {
    await createWorkout({ exerciseName: 'Row', sets: 1, reps: 1, weightKg: 50, performedAt: dateOnly(70) });
    await createWorkout({ exerciseName: 'Row', sets: 1, reps: 1, weightKg: 50, performedAt: dateOnly(0) }, otherToken);

    const response = await request(app).get('/api/workouts/insights').set(auth());
    expect(response.status).toBe(200);
    expect(response.body.momentum).toEqual({ recentVolumeKg: 0, previousVolumeKg: 0, deltaPct: null });
    expect(response.body.topExercise).toMatchObject({ exerciseName: 'Row', sessions: 1 });
  });
});

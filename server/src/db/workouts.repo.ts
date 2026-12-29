import { getDb } from './index.js';

export interface WorkoutRow {
  id: number;
  user_id: number;
  exercise_name: string;
  sets: number;
  reps: number;
  weight_kg: number;
  performed_at: string;
  notes: string | null;
  created_at: string;
}

export interface NewWorkout {
  userId: number;
  exerciseName: string;
  sets: number;
  reps: number;
  weightKg: number;
  performedAt: string;
  notes: string | null;
}

export type WorkoutPatch = Partial<Omit<NewWorkout, 'userId'>>;

export interface WorkoutFilters {
  userId: number;
  limit: number;
  offset: number;
  from?: string | undefined;
  to?: string | undefined;
  exercise?: string | undefined;
}

export interface WorkoutList {
  items: WorkoutRow[];
  total: number;
}

export interface VolumeRow {
  performed_at: string;
  volume_kg: number;
  count: number;
}

export interface ExerciseTotal {
  exercise_name: string;
  count: number;
  volume_kg: number;
}

/** Session volume as defined in docs/product-spec.md §4: sets × reps × weight. */
const VOLUME = 'sets * reps * weight_kg';

export function create(input: NewWorkout): WorkoutRow {
  return getDb()
    .prepare(
      `INSERT INTO workouts (user_id, exercise_name, sets, reps, weight_kg, performed_at, notes)
       VALUES (@userId, @exerciseName, @sets, @reps, @weightKg, @performedAt, @notes)
       RETURNING *`,
    )
    .get({
      userId: input.userId,
      exerciseName: input.exerciseName,
      sets: input.sets,
      reps: input.reps,
      weightKg: input.weightKg,
      performedAt: input.performedAt,
      notes: input.notes,
    }) as WorkoutRow;
}

export function findByIdForUser(userId: number, id: number): WorkoutRow | undefined {
  return getDb()
    .prepare('SELECT * FROM workouts WHERE id = @id AND user_id = @userId')
    .get({ id, userId }) as WorkoutRow | undefined;
}

export function list(filters: WorkoutFilters): WorkoutList {
  const db = getDb();
  const conditions: string[] = ['user_id = @userId'];
  const where: Record<string, unknown> = { userId: filters.userId };

  if (filters.from !== undefined) {
    conditions.push('performed_at >= @from');
    where.from = filters.from;
  }
  if (filters.to !== undefined) {
    conditions.push('performed_at <= @to');
    where.to = filters.to;
  }
  if (filters.exercise !== undefined) {
    conditions.push('exercise_name LIKE @exercise');
    where.exercise = `%${filters.exercise}%`;
  }

  const clause = conditions.join(' AND ');
  const items = db
    .prepare(
      `SELECT * FROM workouts
       WHERE ${clause}
       ORDER BY performed_at DESC, id DESC
       LIMIT @limit OFFSET @offset`,
    )
    .all({ ...where, limit: filters.limit, offset: filters.offset }) as WorkoutRow[];

  const counted = db
    .prepare(`SELECT COUNT(*) AS total FROM workouts WHERE ${clause}`)
    .get(where) as { total: number };

  return { items, total: counted.total };
}

export function update(userId: number, id: number, patch: WorkoutPatch): WorkoutRow | undefined {
  const assignments: string[] = [];
  const params: Record<string, unknown> = { id, userId };

  if (patch.exerciseName !== undefined) {
    assignments.push('exercise_name = @exerciseName');
    params.exerciseName = patch.exerciseName;
  }
  if (patch.sets !== undefined) {
    assignments.push('sets = @sets');
    params.sets = patch.sets;
  }
  if (patch.reps !== undefined) {
    assignments.push('reps = @reps');
    params.reps = patch.reps;
  }
  if (patch.weightKg !== undefined) {
    assignments.push('weight_kg = @weightKg');
    params.weightKg = patch.weightKg;
  }
  if (patch.performedAt !== undefined) {
    assignments.push('performed_at = @performedAt');
    params.performedAt = patch.performedAt;
  }
  if (patch.notes !== undefined) {
    assignments.push('notes = @notes');
    params.notes = patch.notes;
  }

  if (assignments.length === 0) return findByIdForUser(userId, id);

  const result = getDb()
    .prepare(`UPDATE workouts SET ${assignments.join(', ')} WHERE id = @id AND user_id = @userId`)
    .run(params);

  return result.changes === 0 ? undefined : findByIdForUser(userId, id);
}

export function remove(userId: number, id: number): boolean {
  const result = getDb()
    .prepare('DELETE FROM workouts WHERE id = @id AND user_id = @userId')
    .run({ id, userId });
  return result.changes > 0;
}

/** Most recent session of one exercise — powers the smart prefill chip. */
export function lastByExercise(userId: number, exerciseName: string): WorkoutRow | undefined {
  return getDb()
    .prepare(
      `SELECT * FROM workouts
       WHERE user_id = @userId AND lower(exercise_name) = lower(@exerciseName)
       ORDER BY performed_at DESC, id DESC
       LIMIT 1`,
    )
    .get({ userId, exerciseName }) as WorkoutRow | undefined;
}

/** Heaviest weight ever logged for the exercise, ignoring one row (used when editing). */
export function maxWeightForExercise(
  userId: number,
  exerciseName: string,
  excludeId?: number,
): number | null {
  const row = getDb()
    .prepare(
      `SELECT MAX(weight_kg) AS max_weight FROM workouts
       WHERE user_id = @userId
         AND lower(exercise_name) = lower(@exerciseName)
         AND (@excludeId IS NULL OR id <> @excludeId)`,
    )
    .get({ userId, exerciseName, excludeId: excludeId ?? null }) as { max_weight: number | null };
  return row.max_weight;
}

export function totals(userId: number): { totalWorkouts: number; totalVolumeKg: number } {
  const row = getDb()
    .prepare(
      `SELECT COUNT(*) AS total_workouts, COALESCE(SUM(${VOLUME}), 0) AS total_volume
       FROM workouts WHERE user_id = @userId`,
    )
    .get({ userId }) as { total_workouts: number; total_volume: number };
  return { totalWorkouts: row.total_workouts, totalVolumeKg: row.total_volume };
}

/** Volume and session count per calendar day from `sinceDate` (inclusive), for week bucketing. */
export function volumeByPerformedAtSince(userId: number, sinceDate: string): VolumeRow[] {
  return getDb()
    .prepare(
      `SELECT performed_at, SUM(${VOLUME}) AS volume_kg, COUNT(*) AS count
       FROM workouts
       WHERE user_id = @userId AND performed_at >= @sinceDate
       GROUP BY performed_at
       ORDER BY performed_at ASC`,
    )
    .all({ userId, sinceDate }) as VolumeRow[];
}

/**
 * Top exercises by session count. Grouping is case-insensitive so "Bench Press" and "bench press"
 * do not split into two bars; the displayed spelling is the alphabetically-first variant, which is
 * stable across calls.
 */
export function topExercises(userId: number, limit: number): ExerciseTotal[] {
  return getDb()
    .prepare(
      `SELECT MIN(exercise_name) AS exercise_name, COUNT(*) AS count, SUM(${VOLUME}) AS volume_kg
       FROM workouts
       WHERE user_id = @userId
       GROUP BY lower(exercise_name)
       ORDER BY count DESC, volume_kg DESC, exercise_name ASC
       LIMIT @limit`,
    )
    .all({ userId, limit }) as ExerciseTotal[];
}

/** Distinct `performed_at` dates inside a window — the streak calculation buckets these by week. */
export function distinctPerformedAtSince(userId: number, sinceDate: string): string[] {
  const rows = getDb()
    .prepare(
      `SELECT DISTINCT performed_at FROM workouts
       WHERE user_id = @userId AND performed_at >= @sinceDate
       ORDER BY performed_at ASC`,
    )
    .all({ userId, sinceDate }) as { performed_at: string }[];
  return rows.map((row) => row.performed_at);
}

/** First and most recent weight for one exercise (case-insensitive) — powers the Momentum card. */
export function exerciseWeightRange(
  userId: number,
  exerciseName: string,
): { firstWeightKg: number; latestWeightKg: number } | undefined {
  const first = getDb()
    .prepare(
      `SELECT weight_kg FROM workouts
       WHERE user_id = @userId AND lower(exercise_name) = lower(@exerciseName)
       ORDER BY performed_at ASC, id ASC
       LIMIT 1`,
    )
    .get({ userId, exerciseName }) as { weight_kg: number } | undefined;
  if (!first) return undefined;
  const latest = lastByExercise(userId, exerciseName);
  if (!latest) return undefined;
  return { firstWeightKg: first.weight_kg, latestWeightKg: latest.weight_kg };
}

/** Sessions and volume per weekday (0 = Monday … 6 = Sunday) — powers the "most active day" line. */
export function weekdayActivity(
  userId: number,
): { weekday: number; count: number; volumeKg: number }[] {
  const rows = getDb()
    .prepare(
      `SELECT ((CAST(strftime('%w', performed_at) AS INTEGER) + 6) % 7) AS weekday,
              COUNT(*) AS count, SUM(${VOLUME}) AS volume_kg
       FROM workouts
       WHERE user_id = @userId
       GROUP BY weekday
       ORDER BY weekday ASC`,
    )
    .all({ userId }) as { weekday: number; count: number; volume_kg: number }[];
  return rows.map((row) => ({ weekday: row.weekday, count: row.count, volumeKg: row.volume_kg }));
}

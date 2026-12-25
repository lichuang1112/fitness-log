import * as workouts from '../db/workouts.repo.js';
import { addDays, lastWeekStarts, parseDateOnly, toDateOnly, weekStartOf } from '../utils/dates.js';

export interface WeekBucket {
  weekStart: string;
  volumeKg: number;
  count: number;
}

export interface StatsDto {
  totalWorkouts: number;
  totalVolumeKg: number;
  thisWeek: { count: number; volumeKg: number };
  currentStreakWeeks: number;
  weeklyVolume: WeekBucket[];
  topExercises: { exerciseName: string; count: number; volumeKg: number }[];
}

/** Keeps sums free of floating point noise (weights may be .5 steps). */
function round(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Every number the Stats screen needs, per docs/api.md §Workouts.
 *
 * - `weeklyVolume` is always exactly 8 entries, oldest first, empty weeks included as 0.
 * - `currentStreakWeeks` counts consecutive weeks with at least one session, ending with the
 *   current week, or the previous one while the current week is still empty
 *   (so the streak does not collapse on Monday morning).
 */
export function buildStats(userId: number, now: Date = new Date()): StatsDto {
  const totals = workouts.totals(userId);
  const weekStarts = lastWeekStarts(8, now);

  const buckets = new Map<string, { volumeKg: number; count: number }>();
  for (const week of weekStarts) buckets.set(week, { volumeKg: 0, count: 0 });

  const oldestWeek = weekStarts[0];
  if (oldestWeek !== undefined) {
    for (const row of workouts.volumeByPerformedAtSince(userId, oldestWeek)) {
      const bucket = buckets.get(weekStartOf(parseDateOnly(row.performed_at)));
      if (bucket) {
        bucket.volumeKg += row.volume_kg;
        bucket.count += row.count;
      }
    }
  }

  const weeklyVolume: WeekBucket[] = weekStarts.map((week) => {
    const bucket = buckets.get(week) ?? { volumeKg: 0, count: 0 };
    return { weekStart: week, volumeKg: round(bucket.volumeKg), count: bucket.count };
  });

  const currentWeekStart = weekStartOf(now);
  const currentBucket = buckets.get(currentWeekStart) ?? { volumeKg: 0, count: 0 };

  const activeWeeks = new Set(
    workouts
      .distinctPerformedAtSince(userId, '1970-01-01')
      .map((date) => weekStartOf(parseDateOnly(date))),
  );

  let streak = 0;
  let cursor = activeWeeks.has(currentWeekStart)
    ? parseDateOnly(currentWeekStart)
    : addDays(parseDateOnly(currentWeekStart), -7);
  while (activeWeeks.has(toDateOnly(cursor))) {
    streak += 1;
    cursor = addDays(cursor, -7);
  }

  return {
    totalWorkouts: totals.totalWorkouts,
    totalVolumeKg: round(totals.totalVolumeKg),
    thisWeek: { count: currentBucket.count, volumeKg: round(currentBucket.volumeKg) },
    currentStreakWeeks: streak,
    weeklyVolume,
    topExercises: workouts.topExercises(userId, 5).map((row) => ({
      exerciseName: row.exercise_name,
      count: row.count,
      volumeKg: round(row.volume_kg),
    })),
  };
}

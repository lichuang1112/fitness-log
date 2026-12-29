import * as workouts from '../db/workouts.repo.js';
import { lastWeekStarts, parseDateOnly, weekStartOf } from '../utils/dates.js';

export interface TopExerciseInsight {
  exerciseName: string;
  sessions: number;
  firstWeightKg: number;
  latestWeightKg: number;
  deltaKg: number;
}

export interface WeekdayInsight {
  weekday: number; // 0 = Monday … 6 = Sunday
  label: string;
  sessions: number;
}

export interface MomentumInsight {
  recentVolumeKg: number;
  previousVolumeKg: number;
  deltaPct: number | null;
}

export interface InsightsDto {
  topExercise: TopExerciseInsight | null;
  favoriteWeekday: WeekdayInsight | null;
  momentum: MomentumInsight;
}

const WEEKDAY_LABELS = [
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday',
];

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * "Momentum": one glanceable story about the user's last month.
 *
 * - topExercise: the exercise with the most sessions (all time, case-insensitive), its first and
 *   latest weight and the difference. Null when the user has no sessions.
 * - favoriteWeekday: the weekday (Monday-based) with the most sessions; ties go to the higher
 *   volume, then to the earlier weekday.
 * - momentum: volume of the last 4 Monday-based weeks (including the current one) compared with
 *   the 4 weeks before that. deltaPct is null when the previous window is empty.
 */
export function buildInsights(userId: number, now: Date = new Date()): InsightsDto {
  const top = workouts.topExercises(userId, 1)[0];
  let topExercise: TopExerciseInsight | null = null;
  if (top) {
    const range = workouts.exerciseWeightRange(userId, top.exercise_name);
    if (range) {
      topExercise = {
        exerciseName: top.exercise_name,
        sessions: top.count,
        firstWeightKg: range.firstWeightKg,
        latestWeightKg: range.latestWeightKg,
        deltaKg: round(range.latestWeightKg - range.firstWeightKg),
      };
    }
  }

  const days = workouts.weekdayActivity(userId);
  let favoriteWeekday: WeekdayInsight | null = null;
  if (days.length > 0) {
    const best = [...days].sort(
      (a, b) =>
        b.count - a.count || b.volumeKg - a.volumeKg || a.weekday - b.weekday,
    )[0]!;
    favoriteWeekday = {
      weekday: best.weekday,
      label: WEEKDAY_LABELS[best.weekday] ?? 'Monday',
      sessions: best.count,
    };
  }

  const weekStarts = lastWeekStarts(8, now);
  const buckets = new Map<string, number>();
  for (const week of weekStarts) buckets.set(week, 0);
  const oldest = weekStarts[0];
  if (oldest !== undefined) {
    for (const row of workouts.volumeByPerformedAtSince(userId, oldest)) {
      const key = weekStartOf(parseDateOnly(row.performed_at));
      if (buckets.has(key)) buckets.set(key, (buckets.get(key) ?? 0) + row.volume_kg);
    }
  }

  let previousVolumeKg = 0;
  let recentVolumeKg = 0;
  weekStarts.slice(0, 4).forEach((week) => {
    previousVolumeKg += buckets.get(week) ?? 0;
  });
  weekStarts.slice(4).forEach((week) => {
    recentVolumeKg += buckets.get(week) ?? 0;
  });
  previousVolumeKg = round(previousVolumeKg);
  recentVolumeKg = round(recentVolumeKg);
  const deltaPct =
    previousVolumeKg > 0
      ? Math.round(((recentVolumeKg - previousVolumeKg) / previousVolumeKg) * 1000) / 10
      : null;

  return {
    topExercise,
    favoriteWeekday,
    momentum: { recentVolumeKg, previousVolumeKg, deltaPct },
  };
}

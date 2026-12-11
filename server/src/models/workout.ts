import type { WorkoutRow } from '../db/workouts.repo.js';

/** Workout shape from docs/api.md — snake_case never leaves the server. */
export interface WorkoutDto {
  id: number;
  exerciseName: string;
  sets: number;
  reps: number;
  weightKg: number;
  performedAt: string;
  notes: string | null;
  createdAt: string;
}

/** The trimmed shape returned by `GET /api/workouts/last` for the prefill chip. */
export interface WorkoutSummaryDto {
  id: number;
  exerciseName: string;
  sets: number;
  reps: number;
  weightKg: number;
  performedAt: string;
}

export function toWorkoutDto(row: WorkoutRow): WorkoutDto {
  return {
    id: row.id,
    exerciseName: row.exercise_name,
    sets: row.sets,
    reps: row.reps,
    weightKg: row.weight_kg,
    performedAt: row.performed_at,
    notes: row.notes,
    createdAt: row.created_at,
  };
}

export function toWorkoutSummaryDto(row: WorkoutRow): WorkoutSummaryDto {
  return {
    id: row.id,
    exerciseName: row.exercise_name,
    sets: row.sets,
    reps: row.reps,
    weightKg: row.weight_kg,
    performedAt: row.performed_at,
  };
}

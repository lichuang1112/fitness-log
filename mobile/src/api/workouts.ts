import { api } from './client';

/**
 * Workouts API — shapes copied from docs/api.md (frozen v1).
 * No component talks to axios directly: everything about workouts goes through here.
 */

export type Workout = {
  id: number;
  exerciseName: string;
  sets: number;
  reps: number;
  weightKg: number;
  performedAt: string; // YYYY-MM-DD
  notes: string | null;
  createdAt: string; // ISO-8601 UTC
  /** Only present on the response to POST /api/workouts. */
  isPersonalRecord?: boolean;
};

export type WorkoutList = {
  items: Workout[];
  total: number;
};

export type CreateWorkoutInput = {
  exerciseName: string;
  sets: number;
  reps: number;
  weightKg: number;
  performedAt: string;
  notes?: string | null;
};

export type UpdateWorkoutInput = Partial<CreateWorkoutInput>;

export type WeekBucket = {
  weekStart: string;
  volumeKg: number;
  count: number;
};

export type TopExercise = {
  exerciseName: string;
  count: number;
  volumeKg: number;
};

export type WorkoutStats = {
  totalWorkouts: number;
  totalVolumeKg: number;
  thisWeek: { count: number; volumeKg: number };
  currentStreakWeeks: number;
  weeklyVolume: WeekBucket[];
  topExercises: TopExercise[];
};

export type WorkoutQuery = {
  limit?: number;
  offset?: number;
  from?: string;
  to?: string;
  exercise?: string;
};

/** GET /api/workouts — newest first, page size 20 by default. */
export async function listWorkouts(query: WorkoutQuery = {}): Promise<WorkoutList> {
  const { data } = await api.get<WorkoutList>('/workouts', { params: query });
  return data;
}

/** POST /api/workouts — the response carries isPersonalRecord. */
export async function createWorkout(input: CreateWorkoutInput): Promise<Workout> {
  const { data } = await api.post<Workout>('/workouts', input);
  return data;
}

export async function getWorkout(id: number): Promise<Workout> {
  const { data } = await api.get<Workout>(`/workouts/${id}`);
  return data;
}

export async function updateWorkout(id: number, input: UpdateWorkoutInput): Promise<Workout> {
  const { data } = await api.patch<Workout>(`/workouts/${id}`, input);
  return data;
}

export async function deleteWorkout(id: number): Promise<void> {
  await api.delete(`/workouts/${id}`);
}

/** GET /api/workouts/last — powers the smart-prefill chip (MO-06). */
export async function lastWorkoutForExercise(exercise: string): Promise<Workout | null> {
  const { data } = await api.get<{ workout: Workout | null }>('/workouts/last', {
    params: { exercise },
  });
  return data.workout;
}

/** GET /api/workouts/stats — totals, this week, streak, eight weekly buckets, top five. */
export async function getWorkoutStats(): Promise<WorkoutStats> {
  const { data } = await api.get<WorkoutStats>('/workouts/stats');
  return data;
}

export type TopExerciseInsight = {
  exerciseName: string;
  sessions: number;
  firstWeightKg: number;
  latestWeightKg: number;
  deltaKg: number;
};

export type WeekdayInsight = {
  weekday: number; // 0 = Monday … 6 = Sunday
  label: string;
  sessions: number;
};

export type MomentumInsight = {
  recentVolumeKg: number;
  previousVolumeKg: number;
  deltaPct: number | null;
};

export type WorkoutInsights = {
  topExercise: TopExerciseInsight | null;
  favoriteWeekday: WeekdayInsight | null;
  momentum: MomentumInsight;
};

/** GET /api/workouts/insights — powers the Momentum card on Home (v1.2). */
export async function getWorkoutInsights(): Promise<WorkoutInsights> {
  const { data } = await api.get<WorkoutInsights>('/workouts/insights');
  return data;
}

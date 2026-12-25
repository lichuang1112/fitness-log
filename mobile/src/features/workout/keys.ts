/**
 * Query keys for the workout feature, kept in one place so Detail, the edit form and
 * the Home cache agree on them (invalidating ['workouts'] covers all of them).
 */
export const workoutKeys = {
  all: ['workouts'] as const,
  detail: (id: number) => ['workouts', 'detail', id] as const,
  last: (exercise: string) => ['workouts', 'last', exercise.trim().toLowerCase()] as const,
};

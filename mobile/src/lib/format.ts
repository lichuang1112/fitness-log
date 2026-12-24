import type { Workout } from '../api/workouts';

/**
 * Display helpers for workout numbers. Volume is sets × reps × weight (kg) per
 * docs/product-spec.md §4, and numbers are grouped with a thin space so the
 * editorial numerals stay readable: 6,930 not 6930.
 */

const integer = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const oneDecimal = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 });

export function formatNumber(value: number): string {
  return integer.format(value);
}

export function formatKg(value: number): string {
  return `${oneDecimal.format(value)} kg`;
}

export function sessionVolume(workout: Pick<Workout, 'sets' | 'reps' | 'weightKg'>): number {
  return workout.sets * workout.reps * workout.weightKg;
}

/** "4 × 12 @ 60 kg" — the one-line description used on list rows and the Add form. */
export function sessionLine(workout: Pick<Workout, 'sets' | 'reps' | 'weightKg'>): string {
  return `${workout.sets} × ${workout.reps} @ ${oneDecimal.format(workout.weightKg)} kg`;
}

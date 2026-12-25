import { z } from 'zod';
import { isDateOnly, today } from '../utils/dates.js';

/** `YYYY-MM-DD`, a real calendar date, never in the future. */
export const performedAtSchema = z
  .string({ required_error: 'performedAt is required' })
  .refine(isDateOnly, 'must be a real date in YYYY-MM-DD format')
  .refine((value) => value <= today(), 'must not be in the future');

const workoutFields = {
  exerciseName: z
    .string({ required_error: 'exerciseName is required', invalid_type_error: 'exerciseName must be a string' })
    .trim()
    .min(1, 'must not be empty')
    .max(60, 'must be at most 60 characters'),
  sets: z
    .number({ required_error: 'sets is required', invalid_type_error: 'sets must be a number' })
    .int('must be a whole number')
    .min(1, 'must be at least 1')
    .max(20, 'must be at most 20'),
  reps: z
    .number({ required_error: 'reps is required', invalid_type_error: 'reps must be a number' })
    .int('must be a whole number')
    .min(1, 'must be at least 1')
    .max(100, 'must be at most 100'),
  weightKg: z
    .number({ required_error: 'weightKg is required', invalid_type_error: 'weightKg must be a number' })
    .min(0, 'must be between 0 and 500')
    .max(500, 'must be between 0 and 500')
    .refine((value) => Number.isInteger(value * 2), 'must be in 0.5 kg steps'),
  performedAt: performedAtSchema,
  notes: z.string().trim().max(200, 'must be at most 200 characters').nullable().optional(),
};

export const createWorkoutSchema = z.object(workoutFields);
export const updateWorkoutSchema = z.object(workoutFields).partial();

export type CreateWorkoutInput = z.infer<typeof createWorkoutSchema>;
export type UpdateWorkoutInput = z.infer<typeof updateWorkoutSchema>;

/** `?limit=20&offset=0&from=…&to=…&exercise=…` — strings are coerced, then clamped by the schema. */
export const listWorkoutsQuerySchema = z.object({
  limit: z.coerce
    .number({ invalid_type_error: 'limit must be a number' })
    .int('must be a whole number')
    .min(1, 'must be at least 1')
    .max(100, 'must be at most 100')
    .default(20),
  offset: z.coerce
    .number({ invalid_type_error: 'offset must be a number' })
    .int('must be a whole number')
    .min(0, 'must be at least 0')
    .default(0),
  from: z
    .string()
    .refine(isDateOnly, 'must be a real date in YYYY-MM-DD format')
    .optional(),
  to: z
    .string()
    .refine(isDateOnly, 'must be a real date in YYYY-MM-DD format')
    .optional(),
  exercise: z.string().trim().min(1, 'must not be empty').max(60, 'must be at most 60 characters').optional(),
});

export type ListWorkoutsQuery = z.infer<typeof listWorkoutsQuerySchema>;

export const lastWorkoutQuerySchema = z.object({
  exercise: z
    .string({ required_error: 'exercise is required' })
    .trim()
    .min(1, 'must not be empty')
    .max(60, 'must be at most 60 characters'),
});

export const idParamSchema = z.object({
  id: z.coerce
    .number({ invalid_type_error: 'id must be a number' })
    .int('must be a whole number')
    .positive('must be a positive number'),
});

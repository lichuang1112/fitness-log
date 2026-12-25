import { z } from 'zod';

/** Rules from docs/api.md §Auth: valid unique email, password ≥ 8, display name 1–40. */
export const registerSchema = z.object({
  email: z
    .string({ required_error: 'email is required', invalid_type_error: 'email must be a string' })
    .trim()
    .toLowerCase()
    .email('must be a valid email address'),
  password: z
    .string({ required_error: 'password is required', invalid_type_error: 'password must be a string' })
    .min(8, 'must be at least 8 characters')
    .max(72, 'must be at most 72 characters'),
  displayName: z
    .string({
      required_error: 'displayName is required',
      invalid_type_error: 'displayName must be a string',
    })
    .trim()
    .min(1, 'must not be empty')
    .max(40, 'must be at most 40 characters'),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z
    .string({ required_error: 'email is required', invalid_type_error: 'email must be a string' })
    .trim()
    .toLowerCase()
    .email('must be a valid email address'),
  password: z
    .string({ required_error: 'password is required', invalid_type_error: 'password must be a string' })
    .min(1, 'must not be empty'),
});

export type LoginInput = z.infer<typeof loginSchema>;

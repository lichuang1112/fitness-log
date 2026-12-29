import type { RequestHandler } from 'express';
import * as workouts from '../db/workouts.repo.js';
import { AppError } from '../errors.js';
import { toWorkoutDto, toWorkoutSummaryDto } from '../models/workout.js';
import type {
  CreateWorkoutInput,
  ListWorkoutsQuery,
  UpdateWorkoutInput,
} from '../schemas/workouts.js';
import { buildInsights } from '../services/insights.js';
import { buildStats } from '../services/stats.js';
import type { PublicUser } from '../models/user.js';

function currentUser(req: Parameters<RequestHandler>[0]): PublicUser {
  if (!req.user) throw AppError.unauthorized();
  return req.user;
}

function currentUserId(req: Parameters<RequestHandler>[0]): number {
  return currentUser(req).id;
}

export const list: RequestHandler = (req, res) => {
  const query = req.query as unknown as ListWorkoutsQuery;
  const result = workouts.list({
    userId: currentUserId(req),
    limit: query.limit,
    offset: query.offset,
    from: query.from,
    to: query.to,
    exercise: query.exercise,
  });

  res.json({ items: result.items.map(toWorkoutDto), total: result.total });
};

export const create: RequestHandler = (req, res) => {
  const userId = currentUserId(req);
  const body = req.body as CreateWorkoutInput;

  // PR rule from docs/product-spec.md §4: the first record of an exercise is never a PR.
  const previousBest = workouts.maxWeightForExercise(userId, body.exerciseName);
  const isPersonalRecord = previousBest !== null && body.weightKg > previousBest;

  const row = workouts.create({
    userId,
    exerciseName: body.exerciseName,
    sets: body.sets,
    reps: body.reps,
    weightKg: body.weightKg,
    performedAt: body.performedAt,
    notes: body.notes ?? null,
  });

  res.status(201).json({ ...toWorkoutDto(row), isPersonalRecord });
};

export const get: RequestHandler = (req, res) => {
  const { id } = req.params as unknown as { id: number };
  const row = workouts.findByIdForUser(currentUserId(req), id);
  if (!row) throw AppError.notFound('Workout not found');
  res.json(toWorkoutDto(row));
};

export const patch: RequestHandler = (req, res) => {
  const userId = currentUserId(req);
  const { id } = req.params as unknown as { id: number };
  const body = req.body as UpdateWorkoutInput;

  if (!workouts.findByIdForUser(userId, id)) throw AppError.notFound('Workout not found');

  const row = workouts.update(userId, id, {
    exerciseName: body.exerciseName,
    sets: body.sets,
    reps: body.reps,
    weightKg: body.weightKg,
    performedAt: body.performedAt,
    notes: body.notes,
  });

  if (!row) throw AppError.notFound('Workout not found');
  res.json(toWorkoutDto(row));
};

export const remove: RequestHandler = (req, res) => {
  const { id } = req.params as unknown as { id: number };
  if (!workouts.remove(currentUserId(req), id)) throw AppError.notFound('Workout not found');
  res.status(204).end();
};

export const last: RequestHandler = (req, res) => {
  const { exercise } = req.query as unknown as { exercise: string };
  const row = workouts.lastByExercise(currentUserId(req), exercise);
  res.json({ workout: row ? toWorkoutSummaryDto(row) : null });
};

export const stats: RequestHandler = (req, res) => {
  res.json(buildStats(currentUserId(req)));
};

export const insights: RequestHandler = (req, res) => {
  res.json(buildInsights(currentUserId(req)));
};

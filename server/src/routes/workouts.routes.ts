import { Router } from 'express';
import * as workouts from '../controllers/workouts.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody, validateParams, validateQuery } from '../middleware/validate.js';
import {
  createWorkoutSchema,
  idParamSchema,
  lastWorkoutQuerySchema,
  listWorkoutsQuerySchema,
  updateWorkoutSchema,
} from '../schemas/workouts.js';

export const workoutsRouter = Router();

workoutsRouter.use(requireAuth);

// Literal paths must be registered before `/:id`, otherwise "stats" would be parsed as an id.
workoutsRouter.get('/stats', workouts.stats);
workoutsRouter.get('/insights', workouts.insights);
workoutsRouter.get('/last', validateQuery(lastWorkoutQuerySchema), workouts.last);

workoutsRouter.get('/', validateQuery(listWorkoutsQuerySchema), workouts.list);
workoutsRouter.post('/', validateBody(createWorkoutSchema), workouts.create);

workoutsRouter.get('/:id', validateParams(idParamSchema), workouts.get);
workoutsRouter.patch(
  '/:id',
  validateParams(idParamSchema),
  validateBody(updateWorkoutSchema),
  workouts.patch,
);
workoutsRouter.delete('/:id', validateParams(idParamSchema), workouts.remove);

import { Router } from 'express';
import { authRouter } from './auth.routes.js';
import { workoutsRouter } from './workouts.routes.js';

export const apiRouter = Router();

apiRouter.use('/auth', authRouter);
apiRouter.use('/workouts', workoutsRouter);

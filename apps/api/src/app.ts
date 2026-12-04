import express from 'express';
import passport from 'passport';
import { env } from './config/env';
import { sessionMiddleware } from './config/session';
import { mockAuth } from './middlewares/mockAuth';
import { errorHandler } from './middlewares/errorHandler';
import { authRoutes } from './routes/auth.routes';
import { apiRoutes } from './routes/api.routes';
import { testRoutes } from './routes/test.routes';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '6mb' }));
  app.use(sessionMiddleware);
  app.use(mockAuth);
  app.use(passport.initialize());
  app.use(passport.session());
  app.use('/uploads', express.static(env.uploadsDir));
  app.use(authRoutes);
  if (env.isMockAuthEnabled) app.use('/api', testRoutes);
  app.use('/api', apiRoutes);
  app.use(errorHandler);
  return app;
}

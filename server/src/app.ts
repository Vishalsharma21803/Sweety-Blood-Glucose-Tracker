import cookieParser from 'cookie-parser';
import express from 'express';
import helmet from 'helmet';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.ts';
import { authRoutes } from './modules/auth/auth.routes.ts';
import { doctorRoutes, myDoctorRoutes } from './modules/doctors/doctors.routes.ts';
import { readingsRoutes } from './modules/readings/readings.routes.ts';
import { reportsRoutes } from './modules/reports/reports.routes.ts';

export function createApp() {
  const app = express();

  // The host's proxy sits in front of the app, so use the visitor's address it reports.
  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(express.json({ limit: '10kb' }));
  app.use(cookieParser());

  // Does not touch the database, so uptime checks let a sleeping database sleep.
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/readings', readingsRoutes);
  app.use('/api/reports', reportsRoutes);
  app.use('/api/my-doctor', myDoctorRoutes);
  app.use('/api/doctor', doctorRoutes);

  app.use('/api', notFoundHandler);
  app.use(errorHandler);

  return app;
}

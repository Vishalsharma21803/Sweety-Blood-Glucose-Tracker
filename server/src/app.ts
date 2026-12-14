import { existsSync } from 'node:fs';
import path from 'node:path';
import cookieParser from 'cookie-parser';
import express, { type Express } from 'express';
import helmet from 'helmet';
import { env } from './config/env.ts';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.ts';
import { authRoutes } from './modules/auth/auth.routes.ts';
import {
  doctorListRoutes,
  doctorRoutes,
  myDoctorRoutes,
} from './modules/doctors/doctors.routes.ts';
import { readingsRoutes } from './modules/readings/readings.routes.ts';
import { reportsRoutes } from './modules/reports/reports.routes.ts';
import { targetRoutes } from './modules/target/target.routes.ts';
import { todayRoutes } from './modules/today/today.routes.ts';

/**
 * Render passes each request through three proxies before it reaches the app.
 * A lower number would give all visitors one shared login limit, and a higher one
 * would let a visitor fake their address.
 */
const RENDER_PROXY_COUNT = 3;

/** Built by `npm run build`. Missing in development, where Vite serves the client. */
const CLIENT_DIR = path.resolve(import.meta.dirname, '../../client/dist');

export function createApp() {
  const app = express();

  // HTTPS ends at the host's proxy, so there the visitor's address comes from its header.
  // Without a proxy, visitors could fake that header to get around the rate limit.
  app.set('trust proxy', env.COOKIE_SECURE ? RENDER_PROXY_COUNT : false);
  app.use(
    helmet({
      contentSecurityPolicy: {
        // Only ask browsers to switch to HTTPS where the site is served over HTTPS.
        directives: { upgradeInsecureRequests: env.COOKIE_SECURE ? [] : null },
      },
    }),
  );
  app.use(express.json({ limit: '10kb' }));
  app.use(cookieParser());

  // Does not touch the database, so uptime checks let a sleeping database sleep.
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/readings', readingsRoutes);
  app.use('/api/reports', reportsRoutes);
  app.use('/api/today', todayRoutes);
  app.use('/api/my-target', targetRoutes);
  app.use('/api/doctors', doctorListRoutes);
  app.use('/api/my-doctor', myDoctorRoutes);
  app.use('/api/doctor', doctorRoutes);

  app.use('/api', notFoundHandler);
  if (existsSync(CLIENT_DIR)) serveClient(app);
  app.use(errorHandler);

  return app;
}

function serveClient(app: Express) {
  // File names in /assets contain a hash of the content, so they can be cached forever.
  app.use(
    '/assets',
    express.static(path.join(CLIENT_DIR, 'assets'), { immutable: true, maxAge: '1y' }),
    notFoundHandler,
  );
  app.use(express.static(CLIENT_DIR));
  // Any other path is a page that React Router shows, such as /reports.
  app.get('/{*page}', (_req, res) => {
    res.sendFile(path.join(CLIENT_DIR, 'index.html'));
  });
}

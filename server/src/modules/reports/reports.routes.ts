import { Router } from 'express';
import { requireAuth, requireRole } from '../../middleware/requireAuth.ts';
import * as controller from './reports.controller.ts';
import { REPORT_TYPES } from './reports.ranges.ts';

export const reportsRoutes = Router();

reportsRoutes.use(requireAuth, requireRole('patient'));
for (const type of REPORT_TYPES) reportsRoutes.get(`/${type}`, controller.report(type));
reportsRoutes.get('/chart', controller.chart);

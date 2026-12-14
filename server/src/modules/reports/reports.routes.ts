import { Router, type Request } from 'express';
import { getUser, requireAuth, requireRole } from '../../middleware/requireAuth.ts';
import { REPORT_TYPES } from './reports.ranges.ts';
import { reportQuerySchema } from './reports.schema.ts';
import * as service from './reports.service.ts';

/** Decides whose reports a request may read. Throws when access is not allowed. */
type GetPatientId = (req: Request) => number | Promise<number>;

/** Patients and doctors use the same report routes. Only the access rule differs. */
export function createReportRoutes(getPatientId: GetPatientId): Router {
  const router = Router({ mergeParams: true });

  for (const type of REPORT_TYPES) {
    router.get(`/${type}`, async (req, res) => {
      const patientId = await getPatientId(req);
      const { date } = reportQuerySchema.parse(req.query);
      res.json(await service.getReport(patientId, type, date));
    });
  }

  router.get('/chart', async (req, res) => {
    const patientId = await getPatientId(req);
    const { date } = reportQuerySchema.parse(req.query);
    res.json(await service.getChart(patientId, date));
  });

  return router;
}

export const reportsRoutes = Router();

reportsRoutes.use(requireAuth, requireRole('patient'));
reportsRoutes.use(createReportRoutes((req) => getUser(req).id));

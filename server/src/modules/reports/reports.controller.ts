import type { Request, RequestHandler, Response } from 'express';
import { getUser } from '../../middleware/requireAuth.ts';
import type { ReportType } from './reports.ranges.ts';
import { reportQuerySchema } from './reports.schema.ts';
import * as service from './reports.service.ts';

export function report(type: ReportType): RequestHandler {
  return async (req, res) => {
    const { date } = reportQuerySchema.parse(req.query);
    res.json(await service.getReport(getUser(req).id, type, date));
  };
}

export async function chart(req: Request, res: Response) {
  const { date } = reportQuerySchema.parse(req.query);
  res.json(await service.getChart(getUser(req).id, date));
}

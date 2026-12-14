import type { Request, Response } from 'express';
import { getUser } from '../../middleware/requireAuth.ts';
import { parseId } from '../../schemas/id.ts';
import { paginationSchema, readingSchema } from './readings.schema.ts';
import * as service from './readings.service.ts';

export async function list(req: Request, res: Response) {
  res.json(await service.listReadings(getUser(req).id, paginationSchema.parse(req.query)));
}

export async function create(req: Request, res: Response) {
  const reading = await service.createReading(getUser(req).id, readingSchema.parse(req.body ?? {}));
  res.status(201).json({ reading });
}

export async function update(req: Request, res: Response) {
  const reading = await service.updateReading(
    getUser(req).id,
    parseId(req.params.id),
    readingSchema.parse(req.body ?? {}),
  );
  res.json({ reading });
}

export async function remove(req: Request, res: Response) {
  await service.deleteReading(getUser(req).id, parseId(req.params.id));
  res.status(204).end();
}

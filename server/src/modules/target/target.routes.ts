import { Router } from 'express';
import { getUser, requireAuth, requireRole } from '../../middleware/requireAuth.ts';
import { findTarget, saveTarget } from './target.repository.ts';
import { targetSchema } from './target.schema.ts';

export const targetRoutes = Router();

targetRoutes.use(requireAuth, requireRole('patient'));

targetRoutes.get('/', async (req, res) => {
  res.json({ target: await findTarget(getUser(req).id) });
});

targetRoutes.put('/', async (req, res) => {
  const target = targetSchema.parse(req.body ?? {});
  await saveTarget(getUser(req).id, target);
  res.json({ target });
});

targetRoutes.delete('/', async (req, res) => {
  await saveTarget(getUser(req).id, null);
  res.status(204).end();
});

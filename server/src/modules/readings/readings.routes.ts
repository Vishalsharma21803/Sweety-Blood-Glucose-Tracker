import { Router } from 'express';
import { requireAuth, requireRole } from '../../middleware/requireAuth.ts';
import * as controller from './readings.controller.ts';

export const readingsRoutes = Router();

readingsRoutes.use(requireAuth, requireRole('patient'));
readingsRoutes.get('/', controller.list);
readingsRoutes.post('/', controller.create);
readingsRoutes.put('/:id', controller.update);
readingsRoutes.delete('/:id', controller.remove);

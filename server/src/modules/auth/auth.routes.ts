import { Router } from 'express';
import { authRateLimit } from '../../middleware/rateLimit.ts';
import { requireAuth } from '../../middleware/requireAuth.ts';
import * as controller from './auth.controller.ts';

export const authRoutes = Router();

authRoutes.post('/register', authRateLimit, controller.register);
authRoutes.post('/login', authRateLimit, controller.login);
authRoutes.post('/logout', controller.logout);
authRoutes.get('/me', requireAuth, controller.me);

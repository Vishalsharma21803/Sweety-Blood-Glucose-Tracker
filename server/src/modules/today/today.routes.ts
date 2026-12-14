import { Router } from 'express';
import { env } from '../../config/env.ts';
import { getUser, requireAuth, requireRole } from '../../middleware/requireAuth.ts';
import { todayIn } from '../../utils/dates.ts';
import { findBetween } from '../readings/readings.repository.ts';
import { getWeeks } from '../reports/reports.service.ts';
import { countDaysInARow } from './today.repository.ts';

export const todayRoutes = Router();

todayRoutes.use(requireAuth, requireRole('patient'));

todayRoutes.get('/', async (req, res) => {
  const userId = getUser(req).id;
  const date = todayIn(env.APP_TIMEZONE);
  const [readings, weeks, daysInARow] = await Promise.all([
    findBetween(userId, date, date),
    getWeeks([userId], date),
    countDaysInARow(userId, date),
  ]);
  res.json({ date, readings, week: weeks.get(userId), daysInARow });
});

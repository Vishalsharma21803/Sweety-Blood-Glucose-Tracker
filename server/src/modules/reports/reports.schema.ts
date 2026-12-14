import { z } from 'zod';
import { env } from '../../config/env.ts';
import { pastOrTodaySchema } from '../../schemas/calendarDate.ts';
import { todayIn } from '../../utils/dates.ts';

export const reportQuerySchema = z.object({
  date: pastOrTodaySchema.default(() => todayIn(env.APP_TIMEZONE)),
});

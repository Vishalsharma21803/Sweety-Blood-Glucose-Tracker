import { z } from 'zod';
import { env } from '../config/env.ts';
import { MESSAGES } from '../constants/messages.ts';
import { MIN_DATE } from '../constants/readings.ts';
import { isRealDate, todayIn } from '../utils/dates.ts';

/** A real 'YYYY-MM-DD' date from 1900 up to today in the app's timezone. */
export const pastOrTodaySchema = z
  .string({ error: MESSAGES.dateInvalid })
  .refine((date) => isRealDate(date) && date >= MIN_DATE, {
    error: MESSAGES.dateInvalid,
    abort: true,
  })
  .refine((date) => date <= todayIn(env.APP_TIMEZONE), MESSAGES.dateFuture);

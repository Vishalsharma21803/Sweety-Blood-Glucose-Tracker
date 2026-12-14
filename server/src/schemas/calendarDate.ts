import { z } from 'zod';
import { env } from '../config/env.ts';
import { MESSAGES } from '../constants/messages.ts';
import { isRealDate, todayIn } from '../utils/dates.ts';

/** A real 'YYYY-MM-DD' date that is today or earlier in the app's timezone. */
export const pastOrTodaySchema = z
  .string({ error: MESSAGES.dateInvalid })
  .refine(isRealDate, { error: MESSAGES.dateInvalid, abort: true })
  .refine((date) => date <= todayIn(env.APP_TIMEZONE), MESSAGES.dateFuture);

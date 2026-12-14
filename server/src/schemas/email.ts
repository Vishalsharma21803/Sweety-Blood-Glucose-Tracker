import { z } from 'zod';
import { MESSAGES } from '../constants/messages.ts';

/** Stored and compared in lowercase. */
export const emailSchema = z
  .string({ error: MESSAGES.emailInvalid })
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: MESSAGES.emailInvalid }));

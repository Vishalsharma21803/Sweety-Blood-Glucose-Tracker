import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env.ts';
import { MESSAGES } from '../constants/messages.ts';

/** Slows down password guessing on the login and register routes. */
export const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: () => env.NODE_ENV === 'test',
  message: { error: { code: 'TOO_MANY_ATTEMPTS', message: MESSAGES.tooManyAttempts } },
});

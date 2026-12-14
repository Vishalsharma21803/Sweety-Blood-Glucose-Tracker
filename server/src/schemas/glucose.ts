import { z } from 'zod';
import { MESSAGES } from '../constants/messages.ts';
import { MAX_GLUCOSE, MIN_GLUCOSE } from '../constants/readings.ts';

const isEmpty = (value: unknown) => value === undefined || value === null || value === '';

/** A whole number of mg/dl within the accepted limits. */
export const glucoseSchema = z
  .number({
    error: ({ input }) => (isEmpty(input) ? MESSAGES.valueRequired : MESSAGES.valueWhole),
  })
  .int(MESSAGES.valueWhole)
  .min(MIN_GLUCOSE, MESSAGES.valueRange)
  .max(MAX_GLUCOSE, MESSAGES.valueRange);

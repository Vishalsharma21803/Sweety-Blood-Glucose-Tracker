import { z } from 'zod';
import { MESSAGES } from '../../constants/messages.ts';
import { glucoseSchema } from '../../schemas/glucose.ts';

export const targetSchema = z
  .object({ low: glucoseSchema, high: glucoseSchema })
  .refine(({ low, high }) => low < high, { error: MESSAGES.targetOrder, path: ['high'] });

/** The range a patient wants to see on their chart, in mg/dl. */
export type Target = z.infer<typeof targetSchema>;

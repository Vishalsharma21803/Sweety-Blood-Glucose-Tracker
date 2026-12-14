import { z } from 'zod';
import { MESSAGES } from '../../constants/messages.ts';
import { MAX_GLUCOSE, MIN_GLUCOSE, SLOTS } from '../../constants/readings.ts';
import { pastOrTodaySchema } from '../../schemas/calendarDate.ts';

const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100;

const isEmpty = (value: unknown) => value === undefined || value === null || value === '';

export const readingSchema = z.object({
  date: pastOrTodaySchema,
  slot: z.enum(SLOTS, { error: MESSAGES.slotInvalid }),
  value: z
    .number({
      error: ({ input }) => (isEmpty(input) ? MESSAGES.valueRequired : MESSAGES.valueWhole),
    })
    .int(MESSAGES.valueWhole)
    .min(MIN_GLUCOSE, MESSAGES.valueRange)
    .max(MAX_GLUCOSE, MESSAGES.valueRange),
});

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).max(1_000_000).default(1),
  limit: z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(DEFAULT_PAGE_SIZE),
});

export type ReadingInput = z.infer<typeof readingSchema>;
export type Pagination = z.infer<typeof paginationSchema>;

import { z } from 'zod';
import { MESSAGES } from '../../constants/messages.ts';
import { SLOTS } from '../../constants/readings.ts';
import { pastOrTodaySchema } from '../../schemas/calendarDate.ts';
import { glucoseSchema } from '../../schemas/glucose.ts';
import { pageNumberSchema } from '../../schemas/pageNumber.ts';

const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100;

export const readingSchema = z.object({
  date: pastOrTodaySchema,
  slot: z.enum(SLOTS, { error: MESSAGES.slotInvalid }),
  value: glucoseSchema,
});

export const paginationSchema = z.object({
  page: pageNumberSchema,
  limit: z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(DEFAULT_PAGE_SIZE),
});

export type ReadingInput = z.infer<typeof readingSchema>;
export type Pagination = z.infer<typeof paginationSchema>;

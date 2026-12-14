import { z } from 'zod';
import { MESSAGES } from '../../constants/messages.ts';
import { pageNumberSchema } from '../../schemas/pageNumber.ts';

const MAX_SEARCH_LENGTH = 100;

export const doctorSearchSchema = z.object({
  search: z
    .string({ error: MESSAGES.searchInvalid })
    .trim()
    .max(MAX_SEARCH_LENGTH, MESSAGES.searchInvalid)
    // PostgreSQL cannot read this character in text.
    .refine((value) => !value.includes('\0'), MESSAGES.searchInvalid)
    .default(''),
  page: pageNumberSchema,
});

export type DoctorSearch = z.infer<typeof doctorSearchSchema>;

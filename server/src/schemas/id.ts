import { z } from 'zod';
import { MESSAGES } from '../constants/messages.ts';
import { AppError } from '../utils/AppError.ts';

const MAX_POSTGRES_INTEGER = 2_147_483_647;

const idSchema = z.coerce.number().int().positive().max(MAX_POSTGRES_INTEGER);

/** Reads an id from the URL. Text that cannot be an id gets a plain 404. */
export function parseId(value: unknown): number {
  const result = idSchema.safeParse(value);
  if (!result.success) throw new AppError(404, 'NOT_FOUND', MESSAGES.notFound);
  return result.data;
}

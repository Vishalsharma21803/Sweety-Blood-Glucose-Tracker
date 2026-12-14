import { z } from 'zod';
import { wholeNumberMessage } from '../constants/messages.ts';

const MAX_PAGE = 1_000_000;

/** A whole number in the address, such as `?page=2`. */
export function countSchema(label: string, max: number) {
  const error = wholeNumberMessage(label, max);
  return z.coerce.number({ error }).int({ error }).min(1, { error }).max(max, { error });
}

export const pageNumberSchema = countSchema('Page', MAX_PAGE).default(1);

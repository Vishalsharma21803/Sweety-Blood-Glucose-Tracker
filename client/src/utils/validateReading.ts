import { MESSAGES } from '../constants/messages';
import { MAX_GLUCOSE, MIN_GLUCOSE } from '../constants/readings';

export interface ReadingErrors {
  date?: string;
  slot?: string;
  value?: string;
}

/** Quick feedback before sending. The server checks the same rules again. */
export function validateReading(date: string, value: string, today: string): ReadingErrors {
  const errors: ReadingErrors = {};

  if (!date) errors.date = MESSAGES.dateInvalid;
  else if (date > today) errors.date = MESSAGES.dateFuture;

  const number = Number(value);
  if (!value.trim()) errors.value = MESSAGES.valueRequired;
  else if (!Number.isInteger(number)) errors.value = MESSAGES.valueWhole;
  else if (number < MIN_GLUCOSE || number > MAX_GLUCOSE) errors.value = MESSAGES.valueRange;

  return errors;
}

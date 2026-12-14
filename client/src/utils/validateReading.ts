import { MESSAGES } from '../constants/messages';
import { MAX_GLUCOSE, MIN_DATE, MIN_GLUCOSE } from '../constants/readings';

export interface ReadingErrors {
  date?: string;
  slot?: string;
  value?: string;
}

/** Quick feedback before sending. The server checks the same rules again. */
export function validateReading(date: string, value: string, today: string): ReadingErrors {
  const errors: ReadingErrors = {};

  if (date < MIN_DATE) errors.date = MESSAGES.dateInvalid;
  else if (date > today) errors.date = MESSAGES.dateFuture;

  const valueError = getValueError(value);
  if (valueError) errors.value = valueError;

  return errors;
}

export function getValueError(value: string): string | undefined {
  const number = Number(value);
  if (!value.trim()) return MESSAGES.valueRequired;
  if (!Number.isInteger(number)) return MESSAGES.valueWhole;
  if (number < MIN_GLUCOSE || number > MAX_GLUCOSE) return MESSAGES.valueRange;
  return undefined;
}

import { z } from 'zod';

const MAX_LENGTH = 100;

interface ShortTextMessages {
  required: string;
  tooLong: string;
  invalid: string;
}

/** One required line of text, such as a name. */
export function shortTextSchema(messages: ShortTextMessages) {
  return (
    z
      .string({ error: messages.required })
      .trim()
      .min(1, messages.required)
      .max(MAX_LENGTH, messages.tooLong)
      // PostgreSQL cannot store this character in text.
      .refine((value) => !value.includes('\0'), messages.invalid)
  );
}

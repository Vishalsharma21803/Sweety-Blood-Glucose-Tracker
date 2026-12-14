import { z } from 'zod';
import { MESSAGES } from '../../constants/messages.ts';
import { emailSchema } from '../../schemas/email.ts';

const MAX_NAME_LENGTH = 100;
const MIN_PASSWORD_LENGTH = 8;
// bcrypt ignores everything after the 72nd byte.
const MAX_PASSWORD_BYTES = 72;

export const registerSchema = z.object({
  name: z
    .string({ error: MESSAGES.nameRequired })
    .trim()
    .min(1, MESSAGES.nameRequired)
    .max(MAX_NAME_LENGTH, MESSAGES.nameTooLong)
    // PostgreSQL cannot store this character in text.
    .refine((value) => !value.includes('\0'), MESSAGES.nameInvalid),
  email: emailSchema,
  password: z
    .string({ error: MESSAGES.passwordRequired })
    .min(MIN_PASSWORD_LENGTH, MESSAGES.passwordTooShort)
    .refine((value) => Buffer.byteLength(value) <= MAX_PASSWORD_BYTES, MESSAGES.passwordTooLong),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string({ error: MESSAGES.passwordRequired }).min(1, MESSAGES.passwordRequired),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

import { z } from 'zod';
import { MESSAGES } from '../../constants/messages.ts';
import { emailSchema } from '../../schemas/email.ts';
import { shortTextSchema } from '../../schemas/shortText.ts';

const MIN_PASSWORD_LENGTH = 8;
// bcrypt ignores everything after the 72nd byte.
const MAX_PASSWORD_BYTES = 72;

const accountSchema = z.object({
  name: shortTextSchema({
    required: MESSAGES.nameRequired,
    tooLong: MESSAGES.nameTooLong,
    invalid: MESSAGES.nameInvalid,
  }),
  email: emailSchema,
  password: z
    .string({ error: MESSAGES.passwordRequired })
    .min(MIN_PASSWORD_LENGTH, MESSAGES.passwordTooShort)
    .refine((value) => Buffer.byteLength(value) <= MAX_PASSWORD_BYTES, MESSAGES.passwordTooLong),
});

const patientSchema = accountSchema.extend({ role: z.literal('patient') });

const doctorSchema = accountSchema.extend({
  role: z.literal('doctor'),
  specialty: shortTextSchema({
    required: MESSAGES.specialtyRequired,
    tooLong: MESSAGES.specialtyTooLong,
    invalid: MESSAGES.specialtyInvalid,
  }),
  clinic: shortTextSchema({
    required: MESSAGES.clinicRequired,
    tooLong: MESSAGES.clinicTooLong,
    invalid: MESSAGES.clinicInvalid,
  }),
});

/** People who do not say what they are get a patient account. */
export const registerSchema = z.preprocess(
  (body) => ({ role: 'patient', ...(body as object) }),
  z.discriminatedUnion('role', [patientSchema, doctorSchema], { error: MESSAGES.roleInvalid }),
);

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string({ error: MESSAGES.passwordRequired }).min(1, MESSAGES.passwordRequired),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

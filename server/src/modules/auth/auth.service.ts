import { randomUUID } from 'node:crypto';
import bcrypt from 'bcrypt';
import { MESSAGES } from '../../constants/messages.ts';
import { isUniqueViolation } from '../../db/errors.ts';
import type { User } from '../../types/user.ts';
import { AppError } from '../../utils/AppError.ts';
import * as repository from './auth.repository.ts';
import type { LoginInput, RegisterInput } from './auth.schema.ts';

const BCRYPT_ROUNDS = 10;

/** Matches no password. Compared for unknown emails, so both cases take equally long. */
const UNUSED_HASH = bcrypt.hashSync(randomUUID(), BCRYPT_ROUNDS);

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

export async function register({ name, email, password }: RegisterInput): Promise<User> {
  const passwordHash = await hashPassword(password);
  try {
    return await repository.insertPatient({ name, email, passwordHash });
  } catch (error) {
    if (isUniqueViolation(error, 'users_email_key')) {
      throw new AppError(409, 'EMAIL_TAKEN', MESSAGES.emailTaken, { email: MESSAGES.emailTaken });
    }
    throw error;
  }
}

export async function login({ email, password }: LoginInput): Promise<User> {
  const found = await repository.findUserWithPassword(email);
  const matches = await bcrypt.compare(password, found?.passwordHash ?? UNUSED_HASH);
  // The same answer for both cases, so the form does not reveal which emails exist.
  if (!found || !matches) {
    throw new AppError(401, 'LOGIN_FAILED', MESSAGES.loginFailed);
  }
  return { id: found.id, name: found.name, email: found.email, role: found.role };
}

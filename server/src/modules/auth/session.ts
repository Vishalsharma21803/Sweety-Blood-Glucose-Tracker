import type { CookieOptions, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.ts';

export const SESSION_COOKIE = 'sweety_session';

const SESSION_DAYS = 7;

const cookieOptions: CookieOptions = {
  httpOnly: true, // page scripts cannot read the token
  sameSite: 'lax', // other sites cannot send it with their own POST, PUT or DELETE
  secure: env.COOKIE_SECURE,
  path: '/',
};

export function startSession(res: Response, userId: number): void {
  const token = jwt.sign({}, env.JWT_SECRET, {
    subject: String(userId),
    expiresIn: `${SESSION_DAYS}d`,
  });
  res.cookie(SESSION_COOKIE, token, {
    ...cookieOptions,
    maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000,
  });
}

export function endSession(res: Response): void {
  res.clearCookie(SESSION_COOKIE, cookieOptions);
}

/** Returns the user id, or undefined when the token is missing, altered or expired. */
export function readSession(token: unknown): number | undefined {
  if (typeof token !== 'string') return undefined;
  try {
    const { sub } = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
    return Number(sub);
  } catch {
    return undefined;
  }
}

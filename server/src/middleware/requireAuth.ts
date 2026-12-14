import type { Request, RequestHandler } from 'express';
import { MESSAGES } from '../constants/messages.ts';
import type { Role } from '../constants/roles.ts';
import { findUserById } from '../modules/auth/auth.repository.ts';
import { readSession, SESSION_COOKIE } from '../modules/auth/session.ts';
import type { User } from '../types/user.ts';
import { AppError } from '../utils/AppError.ts';

export const requireAuth: RequestHandler = async (req, _res, next) => {
  const userId = readSession(req.cookies[SESSION_COOKIE]);
  const user = userId === undefined ? undefined : await findUserById(userId);
  if (!user) throw new AppError(401, 'NOT_LOGGED_IN', MESSAGES.notLoggedIn);
  req.user = user;
  next();
};

/** Use after requireAuth. */
export function requireRole(role: Role): RequestHandler {
  return (req, _res, next) => {
    if (getUser(req).role !== role) throw new AppError(403, 'NOT_ALLOWED', MESSAGES.notAllowed);
    next();
  };
}

/** The logged-in user. Only call this on routes behind requireAuth. */
export function getUser(req: Request): User {
  if (!req.user) throw new Error('getUser() was called on a route without requireAuth.');
  return req.user;
}

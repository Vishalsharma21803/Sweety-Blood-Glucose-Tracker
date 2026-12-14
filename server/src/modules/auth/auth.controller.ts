import type { Request, Response } from 'express';
import { env } from '../../config/env.ts';
import { getUser } from '../../middleware/requireAuth.ts';
import type { User } from '../../types/user.ts';
import { loginSchema, registerSchema } from './auth.schema.ts';
import * as service from './auth.service.ts';
import { endSession, startSession } from './session.ts';

/** The client needs the timezone to agree with the server on which day is today. */
function toSession(user: User) {
  return { user, timezone: env.APP_TIMEZONE };
}

export async function register(req: Request, res: Response) {
  const user = await service.register(registerSchema.parse(req.body ?? {}));
  startSession(res, user.id);
  res.status(201).json(toSession(user));
}

export async function login(req: Request, res: Response) {
  const user = await service.login(loginSchema.parse(req.body ?? {}));
  startSession(res, user.id);
  res.json(toSession(user));
}

export function logout(_req: Request, res: Response) {
  endSession(res);
  res.status(204).end();
}

export function me(req: Request, res: Response) {
  res.json(toSession(getUser(req)));
}

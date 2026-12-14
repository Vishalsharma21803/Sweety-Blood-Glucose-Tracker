import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { MESSAGES } from '../constants/messages.ts';
import { AppError, type FieldErrors } from '../utils/AppError.ts';

export const notFoundHandler: RequestHandler = () => {
  throw new AppError(404, 'NOT_FOUND', MESSAGES.notFound);
};

/** Turns every failure into the same shape: { error: { code, message, fields? } }. */
export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }
  const { status, code, message, fields } = toAppError(error);
  res.status(status).json({ error: { code, message, fields } });
};

function toAppError(error: unknown): AppError {
  if (error instanceof AppError) return error;
  if (error instanceof ZodError) return fromZodError(error);

  // Express marks unreadable requests, such as broken JSON, with a 4xx status.
  if (error instanceof Error && 'status' in error) {
    const status = Number(error.status);
    if (status >= 400 && status < 500) {
      return new AppError(status, 'BAD_REQUEST', MESSAGES.badRequest);
    }
  }

  console.error(error);
  return new AppError(500, 'SERVER_ERROR', MESSAGES.serverError);
}

function fromZodError(error: ZodError): AppError {
  const fields: FieldErrors = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? 'form');
    fields[field] ??= issue.message;
  }
  const message = error.issues[0]?.message ?? MESSAGES.badRequest;
  return new AppError(400, 'VALIDATION_ERROR', message, fields);
}

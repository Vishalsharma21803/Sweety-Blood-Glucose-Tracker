import { MESSAGES } from '../constants/messages';

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fields: Record<string, string>;

  constructor(status: number, code: string, message: string, fields: Record<string, string> = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

/** Sends JSON to the API and turns every failure into an ApiError. */
export async function api<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'OFFLINE', MESSAGES.offline);
  }

  if (response.status === 204) return undefined as T;

  // A proxy or a restarting server can answer with HTML instead of JSON.
  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) {
    const error = data?.error;
    throw new ApiError(
      response.status,
      error?.code ?? 'UNEXPECTED',
      error?.message ?? MESSAGES.unexpected,
      error?.fields,
    );
  }
  return data as T;
}

export function getErrorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : MESSAGES.unexpected;
}

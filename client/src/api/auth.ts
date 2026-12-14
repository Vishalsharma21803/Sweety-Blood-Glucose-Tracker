import type { Session } from '../types';
import { api, ApiError } from './client';

export interface Credentials {
  email: string;
  password: string;
}

export const login = (input: Credentials) => api<Session>('/auth/login', 'POST', input);

export const register = (input: Credentials & { name: string }) =>
  api<Session>('/auth/register', 'POST', input);

export const logout = () => api<void>('/auth/logout', 'POST');

/** Returns null for a visitor who is not logged in. */
export async function getSession(): Promise<Session | null> {
  try {
    return await api<Session>('/auth/me');
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}

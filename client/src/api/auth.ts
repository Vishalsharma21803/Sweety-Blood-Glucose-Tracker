import type { Role, Session } from '../types';
import { api, ApiError } from './client';

interface Credentials {
  email: string;
  password: string;
}

export const login = (input: Credentials) => api<Session>('/auth/login', 'POST', input);

export interface RegisterInput extends Credentials {
  name: string;
  role: Role;
  /** Doctors only. */
  specialty?: string;
  clinic?: string;
}

export const register = (input: RegisterInput) => api<Session>('/auth/register', 'POST', input);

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

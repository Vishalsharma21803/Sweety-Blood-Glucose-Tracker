import type { Role } from '../constants/roles.ts';

/** A user without the password hash, safe to return from the API. */
export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
}

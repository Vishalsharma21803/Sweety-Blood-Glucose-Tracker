import type { Role } from '../../constants/roles.ts';
import { pool } from '../../db/pool.ts';
import type { User } from '../../types/user.ts';

interface NewUser {
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  /** Doctors only. */
  specialty?: string;
  clinic?: string;
}

export async function insertUser(user: NewUser): Promise<User> {
  const { rows } = await pool.query<User>(
    `INSERT INTO users (name, email, password_hash, role, specialty, clinic)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, name, email, role`,
    [user.name, user.email, user.passwordHash, user.role, user.specialty, user.clinic],
  );
  return rows[0]!;
}

export async function findUserById(id: number): Promise<User | undefined> {
  const { rows } = await pool.query<User>('SELECT id, name, email, role FROM users WHERE id = $1', [
    id,
  ]);
  return rows[0];
}

export async function findUserWithPassword(
  email: string,
): Promise<(User & { passwordHash: string }) | undefined> {
  const { rows } = await pool.query<User & { passwordHash: string }>(
    `SELECT id, name, email, role, password_hash AS "passwordHash"
     FROM users
     WHERE email = $1`,
    [email],
  );
  return rows[0];
}

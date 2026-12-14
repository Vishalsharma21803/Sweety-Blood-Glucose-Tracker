import { pool } from '../../db/pool.ts';
import type { Target } from './target.schema.ts';

/** Null until the patient sets one. */
export async function findTarget(userId: number): Promise<Target | null> {
  const { rows } = await pool.query<Target>(
    `SELECT target_low AS low, target_high AS high
     FROM users
     WHERE id = $1 AND target_low IS NOT NULL`,
    [userId],
  );
  return rows[0] ?? null;
}

export async function saveTarget(userId: number, target: Target | null): Promise<void> {
  await pool.query('UPDATE users SET target_low = $2, target_high = $3 WHERE id = $1', [
    userId,
    target?.low,
    target?.high,
  ]);
}

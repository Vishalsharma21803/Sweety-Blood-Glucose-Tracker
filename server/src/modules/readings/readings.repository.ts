import { SLOTS, type Slot } from '../../constants/readings.ts';
import { pool } from '../../db/pool.ts';
import type { Reading } from '../../types/reading.ts';
import type { Pagination, ReadingInput } from './readings.schema.ts';

const READING_COLUMNS = 'id, reading_date AS date, slot, value_mg_dl AS value';

export async function findPage(userId: number, { page, limit }: Pagination): Promise<Reading[]> {
  const { rows } = await pool.query<Reading>(
    `SELECT ${READING_COLUMNS}
     FROM readings
     WHERE user_id = $1
     ORDER BY reading_date DESC, array_position($2::text[], slot)
     LIMIT $3 OFFSET $4`,
    [userId, SLOTS, limit, (page - 1) * limit],
  );
  return rows;
}

export async function countAll(userId: number): Promise<number> {
  const { rows } = await pool.query<{ total: number }>(
    'SELECT count(*)::int AS total FROM readings WHERE user_id = $1',
    [userId],
  );
  return rows[0]!.total;
}

/** Oldest first. Both dates are included. */
export async function findBetween(userId: number, from: string, to: string): Promise<Reading[]> {
  const { rows } = await pool.query<Reading>(
    `SELECT ${READING_COLUMNS}
     FROM readings
     WHERE user_id = $1 AND reading_date BETWEEN $2 AND $3
     ORDER BY reading_date, array_position($4::text[], slot)`,
    [userId, from, to, SLOTS],
  );
  return rows;
}

export async function exists(userId: number, id: number): Promise<boolean> {
  const { rowCount } = await pool.query('SELECT 1 FROM readings WHERE id = $1 AND user_id = $2', [
    id,
    userId,
  ]);
  return rowCount === 1;
}

/** Slots already used on a date, leaving out the reading that is being edited. */
export async function findUsedSlots(
  userId: number,
  date: string,
  ignoredId?: number,
): Promise<Slot[]> {
  const { rows } = await pool.query<{ slot: Slot }>(
    `SELECT slot FROM readings
     WHERE user_id = $1 AND reading_date = $2 AND id IS DISTINCT FROM $3`,
    [userId, date, ignoredId ?? null],
  );
  return rows.map((row) => row.slot);
}

export async function insert(userId: number, reading: ReadingInput): Promise<Reading> {
  const { rows } = await pool.query<Reading>(
    `INSERT INTO readings (user_id, reading_date, slot, value_mg_dl)
     VALUES ($1, $2, $3, $4)
     RETURNING ${READING_COLUMNS}`,
    [userId, reading.date, reading.slot, reading.value],
  );
  return rows[0]!;
}

export async function update(
  userId: number,
  id: number,
  reading: ReadingInput,
): Promise<Reading | undefined> {
  const { rows } = await pool.query<Reading>(
    `UPDATE readings
     SET reading_date = $3, slot = $4, value_mg_dl = $5, updated_at = now()
     WHERE id = $1 AND user_id = $2
     RETURNING ${READING_COLUMNS}`,
    [id, userId, reading.date, reading.slot, reading.value],
  );
  return rows[0];
}

export async function remove(userId: number, id: number): Promise<boolean> {
  const { rowCount } = await pool.query('DELETE FROM readings WHERE id = $1 AND user_id = $2', [
    id,
    userId,
  ]);
  return rowCount === 1;
}

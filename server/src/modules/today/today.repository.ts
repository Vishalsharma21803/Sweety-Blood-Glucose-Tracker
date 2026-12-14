import { pool } from '../../db/pool.ts';

/**
 * How many days in a row have at least one reading, ending today. A run that
 * ended yesterday still counts, because today is not over yet.
 */
export async function countDaysInARow(userId: number, today: string): Promise<number> {
  const { rows } = await pool.query<{ length: number }>(
    // Within a run, the date and the row number grow together, so their difference stays the same.
    `WITH days AS (
       SELECT DISTINCT reading_date AS day
       FROM readings
       WHERE user_id = $1 AND reading_date <= $2
     ),
     runs AS (
       SELECT day, day - (row_number() OVER (ORDER BY day))::int AS run
       FROM days
     )
     SELECT count(*)::int AS length
     FROM runs
     GROUP BY run
     HAVING max(day) >= $2::date - 1`,
    [userId, today],
  );
  return rows[0]?.length ?? 0;
}

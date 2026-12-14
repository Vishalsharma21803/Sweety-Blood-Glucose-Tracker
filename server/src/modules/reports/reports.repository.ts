import { pool } from '../../db/pool.ts';
import type { DayAverage, ReportSummary } from '../../types/report.ts';
import type { DateRange } from './reports.ranges.ts';

export async function summarise(userId: number, { from, to }: DateRange): Promise<ReportSummary> {
  const { rows } = await pool.query<ReportSummary>(
    `SELECT count(*)::int                    AS count,
            max(value_mg_dl)                 AS highest,
            min(value_mg_dl)                 AS lowest,
            round(avg(value_mg_dl), 1)::float AS average
     FROM readings
     WHERE user_id = $1 AND reading_date BETWEEN $2 AND $3`,
    [userId, from, to],
  );
  return rows[0]!;
}

/** The average of each day that has readings, for several patients at once. */
export async function averagesByDay(
  userIds: number[],
  { from, to }: DateRange,
): Promise<(DayAverage & { userId: number })[]> {
  const { rows } = await pool.query<DayAverage & { userId: number }>(
    `SELECT user_id                           AS "userId",
            reading_date                      AS date,
            count(*)::int                     AS count,
            round(avg(value_mg_dl), 1)::float AS average
     FROM readings
     WHERE user_id = ANY($1) AND reading_date BETWEEN $2 AND $3
     GROUP BY user_id, reading_date`,
    [userIds, from, to],
  );
  return rows;
}

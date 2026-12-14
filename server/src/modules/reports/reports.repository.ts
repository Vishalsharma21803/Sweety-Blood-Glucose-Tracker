import { pool } from '../../db/pool.ts';
import type { ReportSummary } from '../../types/report.ts';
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

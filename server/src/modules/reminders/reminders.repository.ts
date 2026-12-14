import { MAX_READINGS_PER_DAY } from '../../constants/readings.ts';
import { pool } from '../../db/pool.ts';

export interface ReminderLog {
  userId: number;
  date: string;
  readingsCount: number;
}

interface LogOptions {
  from: string;
  to: string;
  timezone: string;
}

/**
 * Logs a reminder for every patient and day with fewer than 4 readings. Skips
 * days before the patient signed up and days that are already logged.
 */
export async function logIncompleteDays({ from, to, timezone }: LogOptions) {
  const { rows } = await pool.query<ReminderLog>(
    `INSERT INTO reminder_logs (user_id, reminder_date, readings_count)
     SELECT users.id, day::date, count(readings.id)
     FROM users
     CROSS JOIN generate_series($1::date, $2::date, interval '1 day') AS day
     LEFT JOIN readings ON readings.user_id = users.id AND readings.reading_date = day::date
     WHERE users.role = 'patient'
       AND (users.created_at AT TIME ZONE $3)::date <= day::date
     GROUP BY users.id, day
     HAVING count(readings.id) < $4
     ON CONFLICT ON CONSTRAINT reminder_logs_one_per_day DO NOTHING
     RETURNING user_id AS "userId", reminder_date AS date, readings_count AS "readingsCount"`,
    [from, to, timezone, MAX_READINGS_PER_DAY],
  );
  return rows;
}

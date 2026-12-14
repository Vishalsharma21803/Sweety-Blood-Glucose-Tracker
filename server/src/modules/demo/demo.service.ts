import type pg from 'pg';
import { env } from '../../config/env.ts';
import { DEMO_DAYS, DEMO_DOCTOR, DEMO_PASSWORD, DEMO_PATIENT } from '../../constants/demo.ts';
import type { Role } from '../../constants/roles.ts';
import { pool } from '../../db/pool.ts';
import { todayIn } from '../../utils/dates.ts';
import { hashPassword } from '../auth/auth.service.ts';
import { clearCachedReports } from '../reports/reports.cache.ts';
import { buildDemoReadings } from './demo.readings.ts';

/**
 * Puts the two demo accounts back to their starting state. Safe to run again at
 * any time: user ids stay the same and no other account is touched.
 */
export async function resetDemoData(): Promise<void> {
  const passwordHash = await hashPassword(DEMO_PASSWORD);
  const readings = buildDemoReadings(todayIn(env.APP_TIMEZONE), DEMO_DAYS);
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    const doctorId = await upsertUser(client, DEMO_DOCTOR, 'doctor', passwordHash);
    const patientId = await upsertUser(client, DEMO_PATIENT, 'patient', passwordHash);

    await client.query('UPDATE users SET doctor_id = $1 WHERE id = $2', [doctorId, patientId]);
    await client.query('DELETE FROM readings WHERE user_id = $1', [patientId]);
    await client.query(
      `INSERT INTO readings (user_id, reading_date, slot, value_mg_dl)
       SELECT $1, * FROM unnest($2::date[], $3::text[], $4::int[])`,
      [
        patientId,
        readings.map((reading) => reading.date),
        readings.map((reading) => reading.slot),
        readings.map((reading) => reading.value),
      ],
    );
    await client.query('COMMIT');
    await clearCachedReports(patientId);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function upsertUser(
  client: pg.PoolClient,
  user: { name: string; email: string },
  role: Role,
  passwordHash: string,
): Promise<number> {
  const { rows } = await client.query<{ id: number }>(
    `INSERT INTO users (name, email, password_hash, role, created_at)
     VALUES ($1, $2, $3, $4, now() - make_interval(days => $5))
     ON CONFLICT (email) DO UPDATE
       SET name = EXCLUDED.name,
           password_hash = EXCLUDED.password_hash,
           role = EXCLUDED.role,
           created_at = EXCLUDED.created_at
     RETURNING id`,
    [user.name, user.email, passwordHash, role, DEMO_DAYS],
  );
  return rows[0]!.id;
}

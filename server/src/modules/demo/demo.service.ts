import { randomUUID } from 'node:crypto';
import type pg from 'pg';
import { env } from '../../config/env.ts';
import {
  DEMO_DAYS,
  DEMO_DOCTOR,
  DEMO_PASSWORD,
  DEMO_PATIENT,
  SAMPLE_DOCTORS,
  SAMPLE_PATIENTS,
} from '../../constants/demo.ts';
import type { Role } from '../../constants/roles.ts';
import { pool } from '../../db/pool.ts';
import type { Reading } from '../../types/reading.ts';
import { todayIn } from '../../utils/dates.ts';
import { hashPassword } from '../auth/auth.service.ts';
import { clearCachedReports } from '../reports/reports.cache.ts';
import { buildDemoReadings } from './demo.readings.ts';

interface DemoUser {
  name: string;
  email: string;
  specialty?: string;
  clinic?: string;
}

/**
 * Puts the demo and sample accounts back to their starting state. Safe to run
 * again at any time: user ids stay the same and no other account is touched.
 */
export async function resetDemoData(): Promise<void> {
  const today = todayIn(env.APP_TIMEZONE);
  const publicHash = await hashPassword(DEMO_PASSWORD);
  // Nobody knows this password, so the sample accounts cannot be used to log in.
  const secretHash = await hashPassword(randomUUID());
  const patientIds: number[] = [];
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    const doctorId = await upsertUser(client, DEMO_DOCTOR, 'doctor', publicHash);
    for (const doctor of SAMPLE_DOCTORS) await upsertUser(client, doctor, 'doctor', secretHash);

    const patientId = await upsertUser(client, DEMO_PATIENT, 'patient', publicHash);
    await resetPatient(client, patientId, doctorId, buildDemoReadings(today, DEMO_DAYS));
    patientIds.push(patientId);

    for (const [index, patient] of SAMPLE_PATIENTS.entries()) {
      const id = await upsertUser(client, patient, 'patient', secretHash);
      const readings = buildDemoReadings(today, DEMO_DAYS, index + 1, patient.quietDays);
      await resetPatient(client, id, doctorId, readings);
      patientIds.push(id);
    }
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
  await Promise.all(patientIds.map(clearCachedReports));
}

async function upsertUser(
  client: pg.PoolClient,
  user: DemoUser,
  role: Role,
  passwordHash: string,
): Promise<number> {
  const { rows } = await client.query<{ id: number }>(
    `INSERT INTO users (name, email, password_hash, role, specialty, clinic, is_demo, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, true, now() - make_interval(days => $7))
     ON CONFLICT (email) DO UPDATE
       SET name = EXCLUDED.name,
           password_hash = EXCLUDED.password_hash,
           role = EXCLUDED.role,
           specialty = EXCLUDED.specialty,
           clinic = EXCLUDED.clinic,
           is_demo = EXCLUDED.is_demo,
           created_at = EXCLUDED.created_at
     RETURNING id`,
    [user.name, user.email, passwordHash, role, user.specialty, user.clinic, DEMO_DAYS],
  );
  return rows[0]!.id;
}

async function resetPatient(
  client: pg.PoolClient,
  patientId: number,
  doctorId: number,
  readings: Omit<Reading, 'id'>[],
): Promise<void> {
  await client.query(
    'UPDATE users SET doctor_id = $1, target_low = NULL, target_high = NULL WHERE id = $2',
    [doctorId, patientId],
  );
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
}

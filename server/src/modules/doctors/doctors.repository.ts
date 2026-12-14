import { pool } from '../../db/pool.ts';
import type { User } from '../../types/user.ts';

/** What patients see about a doctor. The email stays private. */
export interface Doctor {
  id: number;
  name: string;
  specialty: string | null;
  clinic: string | null;
  isDemo: boolean;
}

export interface Patient extends Pick<User, 'id' | 'name' | 'email'> {
  /** 'YYYY-MM-DD', or null when the patient has no readings. */
  lastReadingDate: string | null;
}

const DOCTOR_COLUMNS =
  'doctor.id, doctor.name, doctor.specialty, doctor.clinic, doctor.is_demo AS "isDemo"';

const MATCHES_SEARCH = `
  doctor.role = 'doctor'
  AND concat_ws(' ', doctor.name, doctor.specialty, doctor.clinic) ILIKE '%' || $1 || '%'`;

/** Without this, a typed % or _ would match anything. */
const escapePattern = (text: string) => text.replace(/[\\%_]/g, '\\$&');

/** Sample doctors come last, so they never hide real ones. */
export async function searchDoctors(
  search: string,
  limit: number,
  offset: number,
): Promise<Doctor[]> {
  const { rows } = await pool.query<Doctor>(
    `SELECT ${DOCTOR_COLUMNS}
     FROM users doctor
     WHERE ${MATCHES_SEARCH}
     ORDER BY doctor.is_demo, doctor.name, doctor.id
     LIMIT $2 OFFSET $3`,
    [escapePattern(search), limit, offset],
  );
  return rows;
}

export async function countDoctors(search: string): Promise<number> {
  const { rows } = await pool.query<{ total: number }>(
    `SELECT count(*)::int AS total FROM users doctor WHERE ${MATCHES_SEARCH}`,
    [escapePattern(search)],
  );
  return rows[0]!.total;
}

export async function findDoctorOf(patientId: number): Promise<Doctor | undefined> {
  const { rows } = await pool.query<Doctor>(
    `SELECT ${DOCTOR_COLUMNS}
     FROM users patient
     JOIN users doctor ON doctor.id = patient.doctor_id
     WHERE patient.id = $1`,
    [patientId],
  );
  return rows[0];
}

/** Replaces any earlier choice. Returns undefined when the id is not a doctor's. */
export async function linkDoctor(patientId: number, doctorId: number): Promise<Doctor | undefined> {
  const { rows } = await pool.query<Doctor>(
    `UPDATE users patient
     SET doctor_id = doctor.id
     FROM users doctor
     WHERE patient.id = $1 AND doctor.id = $2 AND doctor.role = 'doctor'
     RETURNING ${DOCTOR_COLUMNS}`,
    [patientId, doctorId],
  );
  return rows[0];
}

export async function unlinkDoctor(patientId: number): Promise<void> {
  await pool.query('UPDATE users SET doctor_id = NULL WHERE id = $1', [patientId]);
}

const PATIENT_QUERY = `
  SELECT id, name, email,
         (SELECT max(reading_date) FROM readings WHERE user_id = users.id) AS "lastReadingDate"
  FROM users
  WHERE doctor_id = $1`;

export async function findPatientsOf(doctorId: number): Promise<Patient[]> {
  const { rows } = await pool.query<Patient>(`${PATIENT_QUERY} ORDER BY name, id`, [doctorId]);
  return rows;
}

/** Returns undefined unless this patient chose this doctor. */
export async function findPatientOf(
  doctorId: number,
  patientId: number,
): Promise<Patient | undefined> {
  const { rows } = await pool.query<Patient>(`${PATIENT_QUERY} AND id = $2`, [doctorId, patientId]);
  return rows[0];
}

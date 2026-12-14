import { pool } from '../../db/pool.ts';
import type { User } from '../../types/user.ts';

export type Doctor = Pick<User, 'name' | 'email'>;

export interface Patient extends Pick<User, 'id' | 'name' | 'email'> {
  /** 'YYYY-MM-DD', or null when the patient has no readings. */
  lastReadingDate: string | null;
}

export async function findDoctorOf(patientId: number): Promise<Doctor | undefined> {
  const { rows } = await pool.query<Doctor>(
    `SELECT doctor.name, doctor.email
     FROM users patient
     JOIN users doctor ON doctor.id = patient.doctor_id
     WHERE patient.id = $1`,
    [patientId],
  );
  return rows[0];
}

/** Returns undefined when no doctor account uses this email. */
export async function linkDoctor(patientId: number, email: string): Promise<Doctor | undefined> {
  const { rows } = await pool.query<Doctor>(
    `UPDATE users patient
     SET doctor_id = doctor.id
     FROM users doctor
     WHERE patient.id = $1 AND doctor.email = $2 AND doctor.role = 'doctor'
     RETURNING doctor.name, doctor.email`,
    [patientId, email],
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

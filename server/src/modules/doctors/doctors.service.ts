import { env } from '../../config/env.ts';
import { MESSAGES } from '../../constants/messages.ts';
import type { DayAverage } from '../../types/report.ts';
import { AppError } from '../../utils/AppError.ts';
import { todayIn } from '../../utils/dates.ts';
import { getWeeks } from '../reports/reports.service.ts';
import * as repository from './doctors.repository.ts';
import type { DoctorSearch } from './doctors.schema.ts';

const DOCTORS_PER_PAGE = 12;

export async function searchDoctors({ search, page }: DoctorSearch) {
  const [doctors, total] = await Promise.all([
    repository.searchDoctors(search, DOCTORS_PER_PAGE, (page - 1) * DOCTORS_PER_PAGE),
    repository.countDoctors(search),
  ]);
  return {
    doctors,
    pagination: {
      page,
      limit: DOCTORS_PER_PAGE,
      total,
      totalPages: Math.ceil(total / DOCTORS_PER_PAGE),
    },
  };
}

export async function linkDoctor(patientId: number, doctorId: number): Promise<repository.Doctor> {
  const doctor = await repository.linkDoctor(patientId, doctorId);
  if (!doctor) throw new AppError(404, 'DOCTOR_NOT_FOUND', MESSAGES.doctorNotFound);
  return doctor;
}

/** A doctor's patients, each with their last 7 days. The last day is today. */
export async function listPatients(
  doctorId: number,
): Promise<(repository.Patient & { week: DayAverage[] })[]> {
  const patients = await repository.findPatientsOf(doctorId);
  const weeks = await getWeeks(
    patients.map((patient) => patient.id),
    todayIn(env.APP_TIMEZONE),
  );
  return patients.map((patient) => ({ ...patient, week: weeks.get(patient.id)! }));
}

/** The doctor's own patient. Anyone else's patient looks the same as a missing one. */
export async function getPatient(doctorId: number, patientId: number): Promise<repository.Patient> {
  const patient = await repository.findPatientOf(doctorId, patientId);
  if (!patient) throw new AppError(404, 'NOT_FOUND', MESSAGES.patientNotFound);
  return patient;
}

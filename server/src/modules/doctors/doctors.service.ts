import { MESSAGES } from '../../constants/messages.ts';
import { AppError } from '../../utils/AppError.ts';
import * as repository from './doctors.repository.ts';

export async function linkDoctor(patientId: number, email: string): Promise<repository.Doctor> {
  const doctor = await repository.linkDoctor(patientId, email);
  if (!doctor) {
    throw new AppError(404, 'DOCTOR_NOT_FOUND', MESSAGES.doctorNotFound, {
      email: MESSAGES.doctorNotFound,
    });
  }
  return doctor;
}

/** The doctor's own patient. Anyone else's patient looks the same as a missing one. */
export async function getPatient(doctorId: number, patientId: number): Promise<repository.Patient> {
  const patient = await repository.findPatientOf(doctorId, patientId);
  if (!patient) throw new AppError(404, 'NOT_FOUND', MESSAGES.patientNotFound);
  return patient;
}

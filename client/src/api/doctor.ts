import type { Doctor, DoctorsPage, Patient, PatientListItem, Target } from '../types';
import { api } from './client';

export const searchDoctors = (search: string, page: number) =>
  api<DoctorsPage>(`/doctors?${new URLSearchParams({ search, page: String(page) })}`);

export const getMyDoctor = () => api<{ doctor: Doctor | null }>('/my-doctor');

export const linkMyDoctor = (doctorId: number) =>
  api<{ doctor: Doctor }>('/my-doctor', 'PUT', { doctorId });

export const unlinkMyDoctor = () => api<void>('/my-doctor', 'DELETE');

export const getPatients = () => api<{ patients: PatientListItem[] }>('/doctor/patients');

export const getPatient = (id: string) =>
  api<{ patient: Patient; target: Target | null }>(`/doctor/patients/${id}`);

/** Where a doctor reads one patient's reports. */
export const patientReportsPath = (id: number) => `/doctor/patients/${id}/reports`;

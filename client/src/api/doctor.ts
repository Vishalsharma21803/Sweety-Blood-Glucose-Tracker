import type { Doctor, Patient } from '../types';
import { api } from './client';

export const getMyDoctor = () => api<{ doctor: Doctor | null }>('/my-doctor');

export const linkMyDoctor = (email: string) =>
  api<{ doctor: Doctor }>('/my-doctor', 'PUT', { email });

export const unlinkMyDoctor = () => api<void>('/my-doctor', 'DELETE');

export const getPatients = () => api<{ patients: Patient[] }>('/doctor/patients');

export const getPatient = (id: string) => api<{ patient: Patient }>(`/doctor/patients/${id}`);

/** Where a doctor reads one patient's reports. */
export const patientReportsPath = (id: number) => `/doctor/patients/${id}/reports`;

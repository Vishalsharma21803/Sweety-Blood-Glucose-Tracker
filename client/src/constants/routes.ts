import type { Role } from '../types';

export const ROUTES = {
  home: '/',
  login: '/login',
  signup: '/signup',
  readings: '/readings',
  reports: '/reports',
  myDoctor: '/my-doctor',
  patients: '/patients',
} as const;

/** The first page after logging in. */
export const START_PAGE: Record<Role, string> = {
  patient: ROUTES.readings,
  doctor: ROUTES.patients,
};

import type { Role } from '../types';

export const ROUTES = {
  home: '/',
  login: '/login',
  signup: '/signup',
  today: '/today',
  readings: '/readings',
  reports: '/reports',
  myDoctor: '/my-doctor',
  patients: '/patients',
} as const;

/** The first page after logging in. */
export const START_PAGE: Record<Role, string> = {
  patient: ROUTES.today,
  doctor: ROUTES.patients,
};

export const DOCTOR_SIGNUP = `${ROUTES.signup}?role=doctor`;

/** Parts of the start page, in order. */
export const HOME_SECTIONS = [
  { id: 'how-it-works', label: 'How it works' },
  { id: 'reports', label: 'Reports' },
  { id: 'for-doctors', label: 'For doctors' },
  { id: 'questions', label: 'Questions' },
] as const;

export const REPOSITORY_URL = 'https://github.com/Vishalsharma21803/Sweety-Blood-Glucose-Tracker';

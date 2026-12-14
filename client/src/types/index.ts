import type { Slot } from '../constants/readings';

export type Role = 'patient' | 'doctor';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export interface Session {
  user: User;
  /** Decides which calendar day counts as today. */
  timezone: string;
}

export interface Reading {
  id: number;
  /** 'YYYY-MM-DD' */
  date: string;
  slot: Slot;
  value: number;
}

export type ReadingInput = Omit<Reading, 'id'>;

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ReadingsPage {
  readings: Reading[];
  pagination: Pagination;
}

export type ReportType = 'daily' | 'month-to-date' | 'monthly';

export interface Report {
  from: string;
  to: string;
  count: number;
  highest: number | null;
  lowest: number | null;
  average: number | null;
  /** Only in the daily report. */
  readings?: Reading[];
}

export interface ChartData {
  from: string;
  to: string;
  readings: Reading[];
}

/** One day of a short trend. */
export interface DayAverage {
  date: string;
  count: number;
  average: number | null;
}

export interface Today {
  date: string;
  readings: Reading[];
  /** The last 7 days, oldest first. */
  week: DayAverage[];
  daysInARow: number;
}

/** The range a patient wants to see on their chart, in mg/dl. */
export interface Target {
  low: number;
  high: number;
}

export interface Doctor {
  id: number;
  name: string;
  specialty: string | null;
  clinic: string | null;
  isDemo: boolean;
}

export interface DoctorsPage {
  doctors: Doctor[];
  pagination: Pagination;
}

export interface Patient {
  id: number;
  name: string;
  email: string;
  lastReadingDate: string | null;
}

export interface PatientListItem extends Patient {
  /** The last 7 days. The last one is today. */
  week: DayAverage[];
}

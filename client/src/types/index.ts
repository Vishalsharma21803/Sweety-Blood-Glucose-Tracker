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

export interface ReadingsPage {
  readings: Reading[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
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

export interface Doctor {
  name: string;
  email: string;
}

export interface Patient {
  id: number;
  name: string;
  email: string;
  lastReadingDate: string | null;
}

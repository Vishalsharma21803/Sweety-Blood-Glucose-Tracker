import type { Reading } from './reading.ts';

export interface ReportSummary {
  count: number;
  /** The next three are null when there are no readings. */
  highest: number | null;
  lowest: number | null;
  average: number | null;
}

export interface Report extends ReportSummary {
  from: string;
  to: string;
  /** Only in the daily report. */
  readings?: Reading[];
}

/** One day of a short trend. */
export interface DayAverage {
  date: string;
  count: number;
  /** Null when there are no readings on this day. */
  average: number | null;
}

export interface ChartData {
  from: string;
  to: string;
  readings: Reading[];
}

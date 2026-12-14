import { addDays, startOfMonth } from '../../utils/dates.ts';

export const REPORT_TYPES = ['daily', 'month-to-date', 'monthly'] as const;

export type ReportType = (typeof REPORT_TYPES)[number];

/** First and last day of a report. Both days are included. */
export interface DateRange {
  from: string;
  to: string;
}

export function getReportRange(type: ReportType, date: string): DateRange {
  switch (type) {
    case 'daily':
      return { from: date, to: date };
    case 'month-to-date':
      return { from: startOfMonth(date), to: date };
    case 'monthly': {
      // The whole month before the selected date.
      const lastDay = addDays(startOfMonth(date), -1);
      return { from: startOfMonth(lastDay), to: lastDay };
    }
  }
}

import type { ChartData, Report } from '../../types/report.ts';
import { findBetween } from '../readings/readings.repository.ts';
import { cached } from './reports.cache.ts';
import { getReportRange, type ReportType } from './reports.ranges.ts';
import { summarise } from './reports.repository.ts';

export function getReport(userId: number, type: ReportType, date: string): Promise<Report> {
  return cached(userId, `${type}:${date}`, async () => {
    const range = getReportRange(type, date);
    const summary = await summarise(userId, range);
    if (type !== 'daily') return { ...range, ...summary };
    return { ...range, ...summary, readings: await findBetween(userId, range.from, range.to) };
  });
}

/** Every reading from the 1st of the month to the selected date. */
export function getChart(userId: number, date: string): Promise<ChartData> {
  return cached(userId, `chart:${date}`, async () => {
    const range = getReportRange('month-to-date', date);
    return { ...range, readings: await findBetween(userId, range.from, range.to) };
  });
}

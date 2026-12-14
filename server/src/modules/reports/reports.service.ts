import type { ChartData, Report } from '../../types/report.ts';
import { findBetween } from '../readings/readings.repository.ts';
import { getReportRange, type ReportType } from './reports.ranges.ts';
import { summarise } from './reports.repository.ts';

export async function getReport(userId: number, type: ReportType, date: string): Promise<Report> {
  const range = getReportRange(type, date);
  const summary = await summarise(userId, range);
  if (type !== 'daily') return { ...range, ...summary };
  return { ...range, ...summary, readings: await findBetween(userId, range.from, range.to) };
}

/** Every reading from the 1st of the month to the selected date. */
export async function getChart(userId: number, date: string): Promise<ChartData> {
  const range = getReportRange('month-to-date', date);
  return { ...range, readings: await findBetween(userId, range.from, range.to) };
}

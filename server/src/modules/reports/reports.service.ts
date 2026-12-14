import type { ChartData, DayAverage, Report } from '../../types/report.ts';
import { addDays } from '../../utils/dates.ts';
import { findBetween } from '../readings/readings.repository.ts';
import { cached } from './reports.cache.ts';
import { getReportRange, type ReportType } from './reports.ranges.ts';
import { averagesByDay, summarise } from './reports.repository.ts';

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

const WEEK_DAYS = 7;

/** The last 7 days of each patient, oldest first, including days without readings. */
export async function getWeeks(
  userIds: number[],
  today: string,
): Promise<Map<number, DayAverage[]>> {
  const dates = Array.from({ length: WEEK_DAYS }, (_, i) => addDays(today, i + 1 - WEEK_DAYS));
  const rows = await averagesByDay(userIds, { from: dates[0]!, to: today });
  const found = new Map(rows.map((row) => [`${row.userId} ${row.date}`, row]));

  return new Map(
    userIds.map((userId) => [
      userId,
      dates.map((date) => {
        const row = found.get(`${userId} ${date}`);
        return { date, count: row?.count ?? 0, average: row?.average ?? null };
      }),
    ]),
  );
}

import type { ChartData, Report, ReportType } from '../types';
import { api } from './client';

/** The logged-in patient's own reports. */
export const OWN_REPORTS = '/reports';

export const getReport = (basePath: string, type: ReportType, date: string) =>
  api<Report>(`${basePath}/${type}?date=${date}`);

export const getChart = (basePath: string, date: string) =>
  api<ChartData>(`${basePath}/chart?date=${date}`);

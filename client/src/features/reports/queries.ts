import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getChart, getReport } from '../../api/reports';
import type { ReportType } from '../../types';

/** basePath picks whose reports to load: the user's own, or one patient's. */
export function useReport(basePath: string, type: ReportType, date: string) {
  return useQuery({
    queryKey: ['reports', basePath, type, date],
    queryFn: () => getReport(basePath, type, date),
    placeholderData: keepPreviousData,
  });
}

export function useChart(basePath: string, date: string) {
  return useQuery({
    queryKey: ['reports', basePath, 'chart', date],
    queryFn: () => getChart(basePath, date),
    placeholderData: keepPreviousData,
  });
}

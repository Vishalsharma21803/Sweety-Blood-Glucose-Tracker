import { describe, expect, it } from 'vitest';
import { getReportRange } from '../../src/modules/reports/reports.ranges.ts';

describe('getReportRange', () => {
  it('matches the examples for 15 October 2026', () => {
    const date = '2026-10-15';
    expect(getReportRange('daily', date)).toEqual({ from: date, to: date });
    expect(getReportRange('month-to-date', date)).toEqual({ from: '2026-10-01', to: date });
    expect(getReportRange('monthly', date)).toEqual({ from: '2026-09-01', to: '2026-09-30' });
  });

  it('goes back to December of the previous year from January', () => {
    expect(getReportRange('monthly', '2027-01-31')).toEqual({
      from: '2026-12-01',
      to: '2026-12-31',
    });
  });

  it('covers 29 February in a leap year', () => {
    expect(getReportRange('monthly', '2028-03-31').to).toBe('2028-02-29');
  });

  it('covers a single day for month-to-date on the 1st', () => {
    expect(getReportRange('month-to-date', '2026-10-01')).toEqual({
      from: '2026-10-01',
      to: '2026-10-01',
    });
  });
});

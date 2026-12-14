import { describe, expect, it } from 'vitest';
import { addDays, hourIn, isRealDate, startOfMonth, todayIn } from '../../src/utils/dates.ts';

describe('todayIn', () => {
  it('changes day at midnight in the given timezone, not at midnight UTC', () => {
    expect(todayIn('Asia/Kolkata', new Date('2026-10-14T18:29:59Z'))).toBe('2026-10-14');
    expect(todayIn('Asia/Kolkata', new Date('2026-10-14T18:30:00Z'))).toBe('2026-10-15');
  });
});

describe('hourIn', () => {
  it('uses a 24-hour clock where midnight is 0', () => {
    expect(hourIn('Asia/Kolkata', new Date('2026-10-15T15:30:00Z'))).toBe(21);
    expect(hourIn('Asia/Kolkata', new Date('2026-10-14T18:30:00Z'))).toBe(0);
  });
});

describe('isRealDate', () => {
  it.each(['2026-10-15', '2028-02-29'])('accepts %s', (date) => {
    expect(isRealDate(date)).toBe(true);
  });

  it.each(['2026-02-30', '2027-02-29', '2026-13-01', '15-10-2026', ''])('rejects "%s"', (date) => {
    expect(isRealDate(date)).toBe(false);
  });
});

describe('date arithmetic', () => {
  it('moves across month and year ends', () => {
    expect(addDays('2026-01-01', -1)).toBe('2025-12-31');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
  });

  it('finds the first day of the month', () => {
    expect(startOfMonth('2026-10-15')).toBe('2026-10-01');
  });
});

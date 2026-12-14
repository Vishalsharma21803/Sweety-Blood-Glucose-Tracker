import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { toChartDays } from '../src/features/reports/chartData';
import { ReportSummary } from '../src/features/reports/ReportSummary';

const RANGE = { from: '2026-10-01', to: '2026-10-15' };

describe('ReportSummary', () => {
  it('shows the range and every figure', () => {
    const report = { ...RANGE, count: 4, highest: 151, lowest: 95, average: 121 };
    render(<ReportSummary title="Month to date" report={report} />);
    expect(screen.getByText('1 Oct – 15 Oct 2026')).toBeVisible();
    expect(screen.getByText('151')).toBeVisible();
    expect(screen.getByText('95')).toBeVisible();
    expect(screen.getByText('121.0')).toBeVisible();
    expect(screen.getByText('4')).toBeVisible();
  });

  it('shows a friendly message when there are no readings', () => {
    const report = { ...RANGE, count: 0, highest: null, lowest: null, average: null };
    render(<ReportSummary title="Month to date" report={report} />);
    expect(screen.getByText('No readings in this period yet.')).toBeVisible();
    expect(screen.queryByText('Highest')).not.toBeInTheDocument();
  });
});

describe('toChartDays', () => {
  it('keeps days without readings, so the chart shows a gap', () => {
    const days = toChartDays({
      from: '2026-10-01',
      to: '2026-10-03',
      readings: [{ id: 1, date: '2026-10-03', slot: 'morning', value: 99 }],
    });
    expect(days).toEqual([
      { date: '2026-10-01' },
      { date: '2026-10-02' },
      { date: '2026-10-03', morning: 99 },
    ]);
  });
});

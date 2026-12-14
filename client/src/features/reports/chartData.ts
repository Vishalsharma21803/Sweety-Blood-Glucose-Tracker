import type { Slot } from '../../constants/readings';
import type { ChartData } from '../../types';

export type ChartDay = { date: string } & Partial<Record<Slot, number>>;

/** One row for every day in the range, so days without readings show as gaps. */
export function toChartDays({ from, to, readings }: ChartData): ChartDay[] {
  const month = from.slice(0, 8);
  const lastDay = Number(to.slice(8));
  const days: ChartDay[] = Array.from({ length: lastDay }, (_, index) => ({
    date: month + String(index + 1).padStart(2, '0'),
  }));
  for (const reading of readings) {
    days[Number(reading.date.slice(8)) - 1]![reading.slot] = reading.value;
  }
  return days;
}

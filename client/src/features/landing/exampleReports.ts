import { SLOT_LABELS, SLOTS } from '../../constants/readings';
import { summarise, type Figures } from '../../utils/summarise';

const TYPICAL = [102, 146, 154, 138];

/** Made-up readings. The same day always gives the same four values. */
function readingsOfDay(day: number): number[] {
  return TYPICAL.map((typical, slot) =>
    Math.round(
      typical + 13 * Math.sin(day / 3 + slot) + (((day * 17 + slot * 29) % 23) - 11) * 0.8,
    ),
  );
}

const SEPTEMBER = Array.from({ length: 30 }, (_, index) => readingsOfDay(index + 1));
const OCTOBER = Array.from({ length: 15 }, (_, index) => readingsOfDay(index + 31));

export interface ExampleReport {
  name: string;
  range: string;
  detail: string;
  figures: Figures;
  count: number;
  /** What the line shows, from left to right. */
  points: number[];
  pointsLabel: string;
  start: string;
  end: string;
}

const average = (values: number[]) => summarise(values)!.average;

function monthReport(days: number[][]) {
  const all = days.flat();
  return {
    figures: summarise(all)!,
    count: all.length,
    points: days.map(average),
    pointsLabel: 'Average of each day',
  };
}

const today = OCTOBER.at(-1)!;

/** The three reports of the app for 15 October 2026. */
export const EXAMPLE_REPORTS: ExampleReport[] = [
  {
    name: 'Daily',
    range: '15 Oct 2026',
    detail: 'The day you pick, with every reading.',
    figures: summarise(today)!,
    count: today.length,
    points: today,
    pointsLabel: 'Each reading of the day',
    start: SLOT_LABELS[SLOTS[0]],
    end: SLOT_LABELS[SLOTS[3]],
  },
  {
    name: 'Month to date',
    range: '1 Oct – 15 Oct 2026',
    detail: 'From the 1st of the month to the day you pick.',
    ...monthReport(OCTOBER),
    start: '1 Oct',
    end: '15 Oct',
  },
  {
    name: 'Monthly',
    range: '1 Sep – 30 Sep 2026',
    detail: 'The whole month before, from the first day to the last.',
    ...monthReport(SEPTEMBER),
    start: '1 Sep',
    end: '30 Sep',
  },
];

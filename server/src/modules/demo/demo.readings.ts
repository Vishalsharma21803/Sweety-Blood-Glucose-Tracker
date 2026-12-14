import { SLOTS, type Slot } from '../../constants/readings.ts';
import type { Reading } from '../../types/reading.ts';
import { addDays } from '../../utils/dates.ts';

const TYPICAL_VALUE: Record<Slot, number> = {
  morning: 104,
  after_breakfast: 148,
  after_lunch: 156,
  after_dinner: 142,
};

/**
 * Sample readings for the given number of days, ending today. The same inputs
 * always give the same values. Some are left out, because real patients miss some.
 */
export function buildDemoReadings(today: string, days: number): Omit<Reading, 'id'>[] {
  const readings: Omit<Reading, 'id'>[] = [];

  for (let daysAgo = days - 1; daysAgo >= 0; daysAgo--) {
    SLOTS.forEach((slot, slotIndex) => {
      const skipped = daysAgo > 0 && (daysAgo * 3 + slotIndex * 5) % 11 === 0;
      const laterToday = daysAgo === 0 && slotIndex > 1;
      if (skipped || laterToday) return;

      const wave = Math.round(14 * Math.sin(daysAgo / 4 + slotIndex));
      const variation = ((daysAgo * 17 + slotIndex * 29) % 23) - 11;
      readings.push({
        date: addDays(today, -daysAgo),
        slot,
        value: TYPICAL_VALUE[slot] + wave + variation,
      });
    });
  }
  return readings;
}

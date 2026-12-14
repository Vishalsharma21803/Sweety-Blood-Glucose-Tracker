/** Listed in the order they happen during a day. */
export const SLOTS = ['morning', 'after_breakfast', 'after_lunch', 'after_dinner'] as const;

export type Slot = (typeof SLOTS)[number];

export const SLOT_LABELS: Record<Slot, string> = {
  morning: 'Morning (fasting)',
  after_breakfast: 'After breakfast',
  after_lunch: 'After lunch',
  after_dinner: 'After dinner',
};

export const MIN_GLUCOSE = 40;
export const MAX_GLUCOSE = 600;
export const MAX_READINGS_PER_DAY = 4;
export const UNIT = 'mg/dl';
/** Also refuses half-typed years such as 0002. */
export const MIN_DATE = '1900-01-01';
export const PAGE_SIZE = 20;

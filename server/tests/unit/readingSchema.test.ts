import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readingSchema } from '../../src/modules/readings/readings.schema.ts';

const valid = { date: '2026-10-15', slot: 'after_lunch', value: 120 };

function firstError(change: object) {
  return readingSchema.safeParse({ ...valid, ...change }).error?.issues[0]?.message;
}

beforeEach(() => {
  // 15 October 2026, 00:30 in India. Still 14 October in UTC.
  vi.useFakeTimers({ now: new Date('2026-10-14T19:00:00Z') });
});
afterEach(() => {
  vi.useRealTimers();
});

describe('reading value', () => {
  it.each([40, 120, 600])('accepts %s', (value) => {
    expect(firstError({ value })).toBeUndefined();
  });

  it.each([39, 601, -5])('rejects %s as out of range', (value) => {
    expect(firstError({ value })).toBe('Value must be between 40 and 600 mg/dl.');
  });

  it.each([undefined, null, ''])('asks for a value when it is %s', (value) => {
    expect(firstError({ value })).toBe('Please enter a glucose value.');
  });

  it.each([120.5, 'abc'])('rejects %s because it is not a whole number', (value) => {
    expect(firstError({ value })).toBe('Value must be a whole number.');
  });
});

describe('reading date', () => {
  it('accepts today in India even when it is still yesterday in UTC', () => {
    expect(firstError({ date: '2026-10-15' })).toBeUndefined();
  });

  it('rejects tomorrow', () => {
    expect(firstError({ date: '2026-10-16' })).toBe('Date cannot be in the future.');
  });

  it.each(['2026-02-30', 'yesterday', '0000-01-01', '1899-12-31', undefined])(
    'rejects %s as not a real date',
    (date) => {
      expect(firstError({ date })).toBe('Please enter a valid date.');
    },
  );
});

it('rejects an unknown slot', () => {
  expect(firstError({ slot: 'midnight' })).toBe('Please choose a time slot.');
});

import { beforeEach, describe, expect, it } from 'vitest';
import type { Slot } from '../../src/constants/readings.ts';
import { addDays, todayIn } from '../../src/utils/dates.ts';
import { clearDatabase, loginAsNewPatient } from '../helpers.ts';

let client: Awaited<ReturnType<typeof loginAsNewPatient>>;

async function add(date: string, slot: Slot, value: number) {
  const response = await client.post('/api/readings').send({ date, slot, value });
  expect(response.status).toBe(201);
}

beforeEach(async () => {
  await clearDatabase();
  client = await loginAsNewPatient();

  // The day before each range starts, to prove that range limits are exact.
  await add('2026-08-31', 'morning', 600);
  await add('2026-09-01', 'morning', 90);
  await add('2026-09-30', 'after_dinner', 210);
  await add('2026-10-01', 'morning', 100);
  await add('2026-10-15', 'after_dinner', 151);
  await add('2026-10-15', 'morning', 95);
  await add('2026-10-15', 'after_lunch', 140);
  await add('2026-10-16', 'morning', 40);
});

describe('reports for 15 October 2026', () => {
  it('daily covers only that day and lists its readings in slot order', async () => {
    const { body } = await client.get('/api/reports/daily?date=2026-10-15');
    expect(body).toMatchObject({
      from: '2026-10-15',
      to: '2026-10-15',
      count: 3,
      highest: 151,
      lowest: 95,
      average: 128.7, // 386 / 3 = 128.666...
    });
    expect(body.readings.map((reading: { slot: string }) => reading.slot)).toEqual([
      'morning',
      'after_lunch',
      'after_dinner',
    ]);
  });

  it('month-to-date covers the 1st to that day', async () => {
    const { body } = await client.get('/api/reports/month-to-date?date=2026-10-15');
    expect(body).toEqual({
      from: '2026-10-01',
      to: '2026-10-15',
      count: 4,
      highest: 151,
      lowest: 95,
      average: 121.5,
    });
  });

  it('monthly covers the whole month before', async () => {
    const { body } = await client.get('/api/reports/monthly?date=2026-10-15');
    expect(body).toEqual({
      from: '2026-09-01',
      to: '2026-09-30',
      count: 2,
      highest: 210,
      lowest: 90,
      average: 150,
    });
  });

  it('chart returns each reading from the 1st to that day', async () => {
    const { body } = await client.get('/api/reports/chart?date=2026-10-15');
    expect(body.readings.map((reading: { value: number }) => reading.value)).toEqual([
      100, 95, 140, 151,
    ]);
  });
});

describe('report edge cases', () => {
  it('returns empty values when there are no readings', async () => {
    const { body } = await client.get('/api/reports/daily?date=2026-07-01');
    expect(body).toMatchObject({
      count: 0,
      highest: null,
      lowest: null,
      average: null,
      readings: [],
    });
  });

  it('uses today when no date is given', async () => {
    const { body } = await client.get('/api/reports/daily');
    expect(body.from).toBe(todayIn('Asia/Kolkata'));
  });

  it('rejects a future date', async () => {
    const tomorrow = addDays(todayIn('Asia/Kolkata'), 1);
    const response = await client.get(`/api/reports/monthly?date=${tomorrow}`);
    expect(response.status).toBe(400);
    expect(response.body.error.message).toBe('Date cannot be in the future.');
  });

  it("does not include another patient's readings", async () => {
    const ravi = await loginAsNewPatient('ravi@example.com');
    const { body } = await ravi.get('/api/reports/month-to-date?date=2026-10-15');
    expect(body.count).toBe(0);
  });
});

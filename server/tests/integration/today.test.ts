import { beforeEach, describe, expect, it } from 'vitest';
import { todayIn, addDays } from '../../src/utils/dates.ts';
import { countDaysInARow } from '../../src/modules/today/today.repository.ts';
import { clearDatabase, loginAsNewDoctor, loginAsNewPatient } from '../helpers.ts';

let patient: Awaited<ReturnType<typeof loginAsNewPatient>>;

beforeEach(async () => {
  await clearDatabase();
  patient = await loginAsNewPatient();
});

const add = (date: string, slot = 'morning', value = 110) =>
  patient.post('/api/readings').send({ date, slot, value }).expect(201);

describe('GET /api/today', () => {
  it("returns today's readings, the last 7 days and the days in a row", async () => {
    const today = todayIn('Asia/Kolkata');
    await add(today, 'after_lunch', 150);
    await add(today, 'morning', 101);
    await add(addDays(today, -1));
    await add(addDays(today, -6), 'morning', 90);
    await add(addDays(today, -7), 'morning', 500);

    const { body } = await patient.get('/api/today');
    expect(body.date).toBe(today);
    expect(body.readings.map((reading: { slot: string }) => reading.slot)).toEqual([
      'morning',
      'after_lunch',
    ]);
    expect(body.week).toHaveLength(7);
    expect(body.week[0]).toEqual({ date: addDays(today, -6), count: 1, average: 90 });
    expect(body.week[3]).toEqual({ date: addDays(today, -3), count: 0, average: null });
    expect(body.week[6]).toEqual({ date: today, count: 2, average: 125.5 });
    expect(body.daysInARow).toBe(2);
  });

  it('works for someone without readings', async () => {
    const { body } = await patient.get('/api/today');
    expect(body).toMatchObject({ readings: [], daysInARow: 0 });
  });

  it('is only for patients', async () => {
    const doctor = await loginAsNewDoctor();
    expect((await doctor.get('/api/today')).status).toBe(403);
  });
});

describe('days in a row', () => {
  it('crosses into the previous month and stops at the first gap', async () => {
    for (const date of ['2026-09-27', '2026-09-29', '2026-09-30', '2026-10-01']) await add(date);
    await add('2026-10-01', 'after_lunch');
    expect(await countDaysInARow(patient.userId, '2026-10-01')).toBe(3);
  });

  it('keeps a run that ended yesterday, but not an older one', async () => {
    await add('2026-10-01');
    expect(await countDaysInARow(patient.userId, '2026-10-02')).toBe(1);
    expect(await countDaysInARow(patient.userId, '2026-10-03')).toBe(0);
  });
});

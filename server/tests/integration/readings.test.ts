import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { SLOTS } from '../../src/constants/readings.ts';
import { addDays, todayIn } from '../../src/utils/dates.ts';
import { app, clearDatabase, loginAsNewPatient } from '../helpers.ts';

type Client = Awaited<ReturnType<typeof loginAsNewPatient>>;

const DATE = '2026-10-15';
let asha: Client;

beforeEach(async () => {
  await clearDatabase();
  asha = await loginAsNewPatient();
});

function add(client: Client, change: object = {}) {
  return client
    .post('/api/readings')
    .send({ date: DATE, slot: 'after_lunch', value: 120, ...change });
}

async function fillDay(client: Client, date: string) {
  for (const slot of SLOTS) await add(client, { date, slot });
}

describe('adding a reading', () => {
  it('saves and returns it', async () => {
    const response = await add(asha);
    expect(response.status).toBe(201);
    expect(response.body.reading).toEqual({
      id: expect.any(Number),
      date: DATE,
      slot: 'after_lunch',
      value: 120,
    });
  });

  it.each([
    ['value', { value: '' }, 'Please enter a glucose value.'],
    ['value', { value: 601 }, 'Value must be between 40 and 600 mg/dl.'],
    ['date', { date: addDays(todayIn('Asia/Kolkata'), 1) }, 'Date cannot be in the future.'],
  ])('rejects a bad %s with a clear message', async (field, change, message) => {
    const response = await add(asha, change);
    expect(response.status).toBe(400);
    expect(response.body.error.fields[field]).toBe(message);
  });

  it('refuses a second reading in the same slot', async () => {
    await add(asha);
    const response = await add(asha, { value: 130 });
    expect(response.status).toBe(409);
    expect(response.body.error.message).toBe(
      'You already have an After lunch reading for this date.',
    );
  });

  it('refuses a fifth reading with the daily limit message', async () => {
    await fillDay(asha, DATE);
    const response = await add(asha);
    expect(response.status).toBe(409);
    expect(response.body.error.message).toBe('You can add only 4 readings per day.');
  });

  it('keeps only one of two identical requests sent together', async () => {
    const responses = await Promise.all([add(asha), add(asha)]);
    expect(responses.map((response) => response.status).sort()).toEqual([201, 409]);
  });

  it('lets two patients use the same slot', async () => {
    const ravi = await loginAsNewPatient('ravi@example.com');
    await add(asha);
    expect((await add(ravi)).status).toBe(201);
  });
});

describe('editing a reading', () => {
  it('can change only the value, even on a full day', async () => {
    await fillDay(asha, DATE);
    const { body } = await asha.get('/api/readings');
    const { id, slot } = body.readings[0];
    const response = await asha.put(`/api/readings/${id}`).send({ date: DATE, slot, value: 99 });
    expect(response.status).toBe(200);
    expect(response.body.reading.value).toBe(99);
  });

  it('cannot move into a slot that is taken', async () => {
    await add(asha, { slot: 'morning' });
    const { body } = await add(asha);
    const response = await asha
      .put(`/api/readings/${body.reading.id}`)
      .send({ date: DATE, slot: 'morning', value: 120 });
    expect(response.status).toBe(409);
    expect(response.body.error.fields.slot).toBe(
      'You already have a Morning (fasting) reading for this date.',
    );
  });

  it('cannot move to a day that is full', async () => {
    await fillDay(asha, DATE);
    const { body } = await add(asha, { date: '2026-10-14' });
    const response = await asha
      .put(`/api/readings/${body.reading.id}`)
      .send({ date: DATE, slot: 'after_lunch', value: 120 });
    expect(response.status).toBe(409);
    expect(response.body.error.message).toBe('You can add only 4 readings per day.');
  });
});

describe('ownership', () => {
  it('needs a login', async () => {
    expect((await request(app).get('/api/readings')).status).toBe(401);
  });

  it("hides and protects another patient's readings", async () => {
    const ravi = await loginAsNewPatient('ravi@example.com');
    const { body } = await add(asha);
    const url = `/api/readings/${body.reading.id}`;

    expect((await ravi.get('/api/readings')).body.readings).toEqual([]);
    const edit = await ravi.put(url).send({ date: DATE, slot: 'morning', value: 50 });
    expect(edit.status).toBe(404);
    expect((await ravi.delete(url)).status).toBe(404);
    expect((await asha.get('/api/readings')).body.readings).toEqual([body.reading]);
  });
});

describe('deleting a reading', () => {
  it('removes it and frees the slot', async () => {
    const { body } = await add(asha);
    expect((await asha.delete(`/api/readings/${body.reading.id}`)).status).toBe(204);
    expect((await asha.delete(`/api/readings/${body.reading.id}`)).status).toBe(404);
    expect((await add(asha)).status).toBe(201);
  });

  it('answers 404 for an id that is not a number', async () => {
    expect((await asha.delete('/api/readings/abc')).status).toBe(404);
  });
});

describe('listing readings', () => {
  it('returns pages with the newest date first and slots in day order', async () => {
    await fillDay(asha, '2026-10-14');
    await add(asha);

    const first = await asha.get('/api/readings?page=1&limit=3');
    expect(
      first.body.readings.map((r: { date: string; slot: string }) => [r.date, r.slot]),
    ).toEqual([
      [DATE, 'after_lunch'],
      ['2026-10-14', 'morning'],
      ['2026-10-14', 'after_breakfast'],
    ]);
    expect(first.body.pagination).toEqual({ page: 1, limit: 3, total: 5, totalPages: 2 });

    const second = await asha.get('/api/readings?page=2&limit=3');
    expect(second.body.readings).toHaveLength(2);
  });

  it('uses page 1 and 20 per page by default', async () => {
    const { body } = await asha.get('/api/readings');
    expect(body.pagination).toEqual({ page: 1, limit: 20, total: 0, totalPages: 0 });
  });

  it.each([
    ['page=0', 'page', 'Page must be a whole number between 1 and 1000000.'],
    ['page=abc', 'page', 'Page must be a whole number between 1 and 1000000.'],
    ['page=1.5', 'page', 'Page must be a whole number between 1 and 1000000.'],
    ['page=2000000', 'page', 'Page must be a whole number between 1 and 1000000.'],
    ['limit=101', 'limit', 'Limit must be a whole number between 1 and 100.'],
  ])('rejects ?%s with a clear message', async (query, field, message) => {
    const response = await asha.get(`/api/readings?${query}`);
    expect(response.status).toBe(400);
    expect(response.body.error.fields).toEqual({ [field]: message });
  });
});

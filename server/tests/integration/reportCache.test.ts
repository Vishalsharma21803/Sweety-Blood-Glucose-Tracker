import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { pool } from '../../src/db/pool.ts';
import { redis } from '../../src/redis/client.ts';
import { clearDatabase, loginAsNewPatient, redisReady } from '../helpers.ts';

const DATE = '2026-10-15';
let client: Awaited<ReturnType<typeof loginAsNewPatient>>;
let readingId: number;

async function getCount() {
  const { body } = await client.get(`/api/reports/daily?date=${DATE}`);
  return body.count;
}

/** Changes the database behind the API's back, so only a cached report misses it. */
function insertDirectly() {
  return pool.query(
    `INSERT INTO readings (user_id, reading_date, slot, value_mg_dl)
     VALUES ($1, $2, 'after_dinner', 200)`,
    [client.userId, DATE],
  );
}

beforeEach(async () => {
  await clearDatabase();
  client = await loginAsNewPatient();
  const { body } = await client
    .post('/api/readings')
    .send({ date: DATE, slot: 'morning', value: 100 });
  readingId = body.reading.id;
});

describe('report cache', () => {
  it('serves a repeated report from Redis', async () => {
    expect(await getCount()).toBe(1);
    await insertDirectly();
    expect(await getCount()).toBe(1);
  });

  it.each([
    [
      'added',
      3,
      () => client.post('/api/readings').send({ date: DATE, slot: 'after_lunch', value: 150 }),
    ],
    [
      'edited',
      2,
      () =>
        client.put(`/api/readings/${readingId}`).send({ date: DATE, slot: 'morning', value: 101 }),
    ],
    ['deleted', 1, () => client.delete(`/api/readings/${readingId}`)],
  ])('is cleared when a reading is %s', async (_change, expected, makeChange) => {
    await getCount();
    await insertDirectly();
    await makeChange();
    expect(await getCount()).toBe(expected);
  });
});

describe('without Redis', () => {
  afterEach(async () => {
    if (redis.status === 'end') await redis.connect();
    await redisReady();
  });

  it('still saves readings and builds reports from the database', async () => {
    redis.disconnect();
    expect(await getCount()).toBe(1);
    const saved = await client
      .post('/api/readings')
      .send({ date: DATE, slot: 'after_lunch', value: 150 });
    expect(saved.status).toBe(201);
    expect(await getCount()).toBe(2);
  });

  it('does not bring back an old report when Redis returns', async () => {
    expect(await getCount()).toBe(1);
    redis.disconnect();
    await client.post('/api/readings').send({ date: DATE, slot: 'after_lunch', value: 150 });
    await redis.connect();
    await redisReady();
    expect(await getCount()).toBe(2);

    // From here on the cache works as before.
    await insertDirectly();
    expect(await getCount()).toBe(2);
  });
});

import { Queue } from 'bullmq';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { env } from '../../src/config/env.ts';
import { SLOTS } from '../../src/constants/readings.ts';
import { REMINDER_QUEUE } from '../../src/constants/reminders.ts';
import { pool } from '../../src/db/pool.ts';
import { getLastDueDate, runReminders } from '../../src/modules/reminders/reminders.service.ts';
import { startReminders } from '../../src/modules/reminders/reminders.worker.ts';
import { clearDatabase, loginAsNewDoctor, loginAsNewPatient } from '../helpers.ts';

const DAY = '2026-10-15';

async function addPatient(email: string, signedUpOn: string) {
  const { userId } = await loginAsNewPatient(email);
  await pool.query('UPDATE users SET created_at = $1 WHERE id = $2', [
    `${signedUpOn}T12:00:00+05:30`,
    userId,
  ]);
  return userId;
}

async function addReadings(userId: number, date: string, count: number) {
  for (const slot of SLOTS.slice(0, count)) {
    await pool.query(
      `INSERT INTO readings (user_id, reading_date, slot, value_mg_dl) VALUES ($1, $2, $3, 120)`,
      [userId, date, slot],
    );
  }
}

beforeEach(async () => {
  vi.spyOn(console, 'log').mockImplementation(() => {});
  await clearDatabase();
});

describe('runReminders', () => {
  it('logs patients with fewer than 4 readings and nobody else', async () => {
    const incomplete = await addPatient('three@example.com', DAY);
    const none = await addPatient('none@example.com', DAY);
    const complete = await addPatient('four@example.com', DAY);
    await loginAsNewDoctor();
    await addReadings(incomplete, DAY, 3);
    await addReadings(complete, DAY, 4);

    const logs = await runReminders(DAY);
    expect(logs.sort((a, b) => a.userId - b.userId)).toEqual([
      { userId: incomplete, date: DAY, readingsCount: 3 },
      { userId: none, date: DAY, readingsCount: 0 },
    ]);
  });

  it('writes nothing new when it runs again', async () => {
    await addPatient('none@example.com', DAY);
    expect(await runReminders(DAY)).toHaveLength(1);
    expect(await runReminders(DAY)).toHaveLength(0);
  });

  it('catches up on missed days, but not on days before the patient signed up', async () => {
    const userId = await addPatient('none@example.com', '2026-10-13');
    const logs = await runReminders(DAY);
    expect(logs.map((log) => log.date).sort()).toEqual(['2026-10-13', '2026-10-14', DAY]);
    expect(logs.every((log) => log.userId === userId)).toBe(true);
  });
});

describe('getLastDueDate', () => {
  it('is today from 21:00 in India, and yesterday before that', () => {
    expect(getLastDueDate(new Date('2026-10-15T15:29:59Z'))).toBe('2026-10-14');
    expect(getLastDueDate(new Date('2026-10-15T15:30:00Z'))).toBe('2026-10-15');
  });
});

describe('reminder worker', () => {
  it('schedules the daily job and catches up at startup', async () => {
    await addPatient('none@example.com', '2026-10-01');
    const stop = startReminders();
    const queue = new Queue(REMINDER_QUEUE, { connection: { url: env.REDIS_URL } });

    try {
      await vi.waitFor(
        async () => {
          const { rows } = await pool.query('SELECT count(*)::int AS count FROM reminder_logs');
          expect(rows[0].count).toBe(7);
        },
        { timeout: 4000 },
      );
      const [scheduler] = await queue.getJobSchedulers();
      expect(scheduler).toMatchObject({ pattern: '0 21 * * *', tz: 'Asia/Kolkata' });
    } finally {
      await queue.close();
      await stop();
    }
  });
});

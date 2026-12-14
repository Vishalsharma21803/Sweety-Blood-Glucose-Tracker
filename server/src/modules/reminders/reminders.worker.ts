import { Queue, Worker } from 'bullmq';
import { Redis } from 'ioredis';
import { env } from '../../config/env.ts';
import { REMINDER_HOUR, REMINDER_QUEUE } from '../../constants/reminders.ts';
import { runReminders } from './reminders.service.ts';

/** Starts the worker and schedules the daily job. Returns a function that stops both. */
export function startReminders(): () => Promise<void> {
  // BullMQ waits for Redis as long as needed, so it cannot share the cache connection.
  const connection = new Redis(env.REDIS_URL, { maxRetriesPerRequest: null });
  connection.on('error', (error) => {
    console.error('Reminder queue cannot reach Redis:', error.message);
  });

  const queue = new Queue(REMINDER_QUEUE, {
    connection,
    defaultJobOptions: {
      attempts: 3,
      backoff: { type: 'exponential', delay: 10_000 },
      removeOnComplete: 20,
      removeOnFail: 20,
    },
  });

  const worker = new Worker(REMINDER_QUEUE, async () => (await runReminders()).length, {
    connection,
  });
  worker.on('error', (error) => console.error('Reminder worker error:', error.message));
  worker.on('failed', (_job, error) => console.error('Reminder job failed:', error.message));

  schedule(queue).catch((error: Error) => {
    console.error('Could not schedule reminders:', error.message);
  });

  return async () => {
    await worker.close();
    await queue.close();
    connection.disconnect();
  };
}

async function schedule(queue: Queue): Promise<void> {
  await queue.upsertJobScheduler(REMINDER_QUEUE, {
    pattern: `0 ${REMINDER_HOUR} * * *`,
    tz: env.APP_TIMEZONE,
  });
  // Runs once at startup to log any day that was missed while the app was off.
  await queue.add('catch-up', {});
}

import { createApp } from './app.ts';
import { env } from './config/env.ts';
import { pool } from './db/pool.ts';
import { resetDemoData } from './modules/demo/demo.service.ts';
import { startReminders } from './modules/reminders/reminders.worker.ts';
import { redis } from './redis/client.ts';

if (env.SEED_DEMO_ON_START) await resetDemoData();

const stopReminders = startReminders();

const server = createApp().listen(env.PORT, (error) => {
  if (error) throw error;
  console.log(`Sweety API listening on port ${env.PORT}`);
});

const SHUTDOWN_LIMIT_MS = 5000;

function shutDown() {
  // Closing can wait forever for a service that is unreachable.
  setTimeout(() => process.exit(1), SHUTDOWN_LIMIT_MS).unref();
  server.close(async () => {
    await stopReminders();
    redis.disconnect();
    await pool.end();
    process.exit(0);
  });
}

process.on('SIGTERM', shutDown);
process.on('SIGINT', shutDown);

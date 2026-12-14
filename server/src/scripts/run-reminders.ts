import { env } from '../config/env.ts';
import { pool } from '../db/pool.ts';
import { runReminders } from '../modules/reminders/reminders.service.ts';
import { todayIn } from '../utils/dates.ts';

// Includes today whatever the time is, so the job can be tried without waiting for the evening.
const logs = await runReminders(todayIn(env.APP_TIMEZONE));
console.log(`${logs.length} new reminder(s) logged.`);
await pool.end();

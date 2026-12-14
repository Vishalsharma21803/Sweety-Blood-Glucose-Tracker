import { env } from '../../config/env.ts';
import { MAX_READINGS_PER_DAY } from '../../constants/readings.ts';
import { CATCH_UP_DAYS, REMINDER_HOUR } from '../../constants/reminders.ts';
import { addDays, hourIn, todayIn } from '../../utils/dates.ts';
import { logIncompleteDays, type ReminderLog } from './reminders.repository.ts';

/** Today once the reminder hour has come, otherwise yesterday. */
export function getLastDueDate(now: Date = new Date()): string {
  const today = todayIn(env.APP_TIMEZONE, now);
  return hourIn(env.APP_TIMEZONE, now) >= REMINDER_HOUR ? today : addDays(today, -1);
}

/**
 * Covers the last few days and not only one, so days when the app was asleep at
 * the reminder hour are logged the next time it runs.
 */
export async function runReminders(lastDay: string = getLastDueDate()): Promise<ReminderLog[]> {
  const logs = await logIncompleteDays({
    from: addDays(lastDay, 1 - CATCH_UP_DAYS),
    to: lastDay,
    timezone: env.APP_TIMEZONE,
  });
  for (const log of logs) {
    console.log(
      `Reminder: user ${log.userId} has ${log.readingsCount} of ${MAX_READINGS_PER_DAY} readings on ${log.date}.`,
    );
  }
  return logs;
}

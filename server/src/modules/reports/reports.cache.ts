import { redis } from '../../redis/client.ts';

const CACHE_SECONDS = 10 * 60;

const versionKey = (userId: number) => `reports:${userId}:version`;

/**
 * Returns the cached report, or loads and stores it.
 *
 * Each key contains the user's version number. Raising the number makes every
 * older report unreachable, including one that a slower request stores later.
 * If Redis fails, the report is simply read from the database.
 */
export async function cached<T>(userId: number, name: string, load: () => Promise<T>): Promise<T> {
  let key: string;
  try {
    const version = (await redis.get(versionKey(userId))) ?? '0';
    key = `reports:${userId}:v${version}:${name}`;
    const hit = await redis.get(key);
    if (hit) return JSON.parse(hit) as T;
  } catch {
    return load();
  }

  const report = await load();
  await redis.set(key, JSON.stringify(report), 'EX', CACHE_SECONDS).catch(() => undefined);
  return report;
}

/** Call after any change to a user's readings. */
export async function clearCachedReports(userId: number): Promise<void> {
  try {
    await redis.incr(versionKey(userId));
  } catch {
    console.error(`Cached reports of user ${userId} may be outdated for a few minutes.`);
  }
}

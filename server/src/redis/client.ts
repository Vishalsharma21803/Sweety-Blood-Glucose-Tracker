import { Redis } from 'ioredis';
import { env } from '../config/env.ts';

/**
 * Used for caching only. It fails at once when Redis is unreachable instead of
 * waiting, because callers can always read from the database.
 */
export const redis = new Redis(env.REDIS_URL, {
  maxRetriesPerRequest: 1,
  enableOfflineQueue: false,
});

redis.on('error', (error) => {
  console.error('Redis cache is unavailable:', error.message);
});

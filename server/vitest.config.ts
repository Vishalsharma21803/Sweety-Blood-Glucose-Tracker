import { existsSync } from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vitest/config';

const envFile = path.resolve(import.meta.dirname, '../.env');
if (existsSync(envFile)) process.loadEnvFile(envFile);

const databaseUrl =
  process.env.TEST_DATABASE_URL ?? 'postgres://sweety:sweety@localhost:5433/sweety_test';

// Tests empty the tables, so never let them near a real database.
if (!new URL(databaseUrl).pathname.endsWith('_test')) {
  throw new Error('TEST_DATABASE_URL must point to a database whose name ends in _test.');
}

export default defineConfig({
  test: {
    // Test files share one database, so they run one at a time.
    fileParallelism: false,
    globalSetup: './tests/globalSetup.ts',
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: databaseUrl,
      REDIS_URL: process.env.TEST_REDIS_URL ?? 'redis://localhost:6379/1',
      JWT_SECRET: 'test-secret-that-is-at-least-32-characters',
      COOKIE_SECURE: 'false',
      APP_TIMEZONE: 'Asia/Kolkata',
      SEED_DEMO_ON_START: 'false',
    },
  },
});

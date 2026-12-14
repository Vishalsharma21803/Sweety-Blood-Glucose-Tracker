import { existsSync } from 'node:fs';
import path from 'node:path';
import { z } from 'zod';

// The .env file sits at the repository root. Variables already set by the host win.
const envFile = path.resolve(import.meta.dirname, '../../../.env');
if (existsSync(envFile)) process.loadEnvFile(envFile);

const flag = z
  .enum(['true', 'false'])
  .default('false')
  .transform((value) => value === 'true');

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.string().min(1),
  REDIS_URL: z.string().min(1),
  JWT_SECRET: z.string().min(32, 'must be at least 32 characters'),
  COOKIE_SECURE: flag,
  APP_TIMEZONE: z.string().default('Asia/Kolkata'),
  SEED_DEMO_ON_START: flag,
});

const result = schema.safeParse(process.env);

if (!result.success) {
  const problems = result.error.issues.map(
    (issue) => `  ${issue.path.join('.')}: ${issue.message}`,
  );
  throw new Error(`Invalid environment variables:\n${problems.join('\n')}`);
}

export const env = result.data;

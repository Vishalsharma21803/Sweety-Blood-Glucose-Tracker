import { once } from 'node:events';
import request from 'supertest';
import { createApp } from '../src/app.ts';
import { pool } from '../src/db/pool.ts';
import { redis } from '../src/redis/client.ts';

export const app = createApp();

export const PASSWORD = 'correct-horse-battery';

/** Resolves once Redis accepts commands. */
export async function redisReady() {
  if (redis.status !== 'ready') await once(redis, 'ready');
}

export async function clearDatabase() {
  await redisReady();
  await redis.flushdb();
  await pool.query('TRUNCATE users RESTART IDENTITY CASCADE');
}

/** Registers a patient and returns a client that stays logged in as them. */
export async function loginAsNewPatient(email = 'asha@example.com') {
  const client = request.agent(app);
  const response = await client
    .post('/api/auth/register')
    .send({ name: 'Asha', email, password: PASSWORD });
  if (response.status !== 201) throw new Error(`Register failed: ${response.text}`);
  return Object.assign(client, { userId: response.body.user.id as number });
}

/** Registers a doctor and returns a client that stays logged in as them. */
export async function loginAsNewDoctor(email = 'doctor@example.com', name = 'Dr. Rao') {
  const client = request.agent(app);
  const response = await client.post('/api/auth/register').send({
    name,
    email,
    password: PASSWORD,
    role: 'doctor',
    specialty: 'Endocrinology',
    clinic: 'City Clinic',
  });
  if (response.status !== 201) throw new Error(`Register failed: ${response.text}`);
  return Object.assign(client, { userId: response.body.user.id as number });
}

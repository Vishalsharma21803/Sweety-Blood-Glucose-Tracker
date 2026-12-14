import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { DEMO_PASSWORD, DEMO_PATIENT } from '../../src/constants/demo.ts';
import { pool } from '../../src/db/pool.ts';
import { resetDemoData } from '../../src/modules/demo/demo.service.ts';
import { app, clearDatabase, loginAsNewPatient } from '../helpers.ts';

beforeEach(clearDatabase);

async function readAll() {
  const users = await pool.query('SELECT id, email, role, doctor_id FROM users ORDER BY id');
  const readings = await pool.query(
    'SELECT user_id, reading_date, slot, value_mg_dl FROM readings ORDER BY 1, 2, 3',
  );
  return { users: users.rows, readings: readings.rows };
}

describe('resetDemoData', () => {
  it('creates a patient who can log in and has readings', async () => {
    await resetDemoData();
    const client = request.agent(app);
    const login = await client
      .post('/api/auth/login')
      .send({ email: DEMO_PATIENT.email, password: DEMO_PASSWORD });
    expect(login.status).toBe(200);

    const { body } = await client.get('/api/readings');
    expect(body.pagination.total).toBeGreaterThan(200);
  });

  it('undoes changes made to the demo account and gives the same result each time', async () => {
    await resetDemoData();
    const original = await readAll();
    await pool.query('DELETE FROM readings WHERE id % 2 = 0');
    await pool.query('UPDATE users SET doctor_id = NULL');
    await resetDemoData();
    expect(await readAll()).toEqual(original);
  });

  it("leaves other people's readings alone", async () => {
    const asha = await loginAsNewPatient();
    await asha.post('/api/readings').send({ date: '2026-10-15', slot: 'morning', value: 99 });
    await resetDemoData();
    expect((await asha.get('/api/readings')).body.readings).toHaveLength(1);
  });
});

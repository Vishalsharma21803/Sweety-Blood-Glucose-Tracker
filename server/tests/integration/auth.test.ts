import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { pool } from '../../src/db/pool.ts';
import { app, clearDatabase, loginAsNewPatient, PASSWORD } from '../helpers.ts';

beforeEach(clearDatabase);

const newUser = { name: 'Asha', email: 'asha@example.com', password: PASSWORD };
const newDoctor = { ...newUser, role: 'doctor', specialty: 'Endocrinology', clinic: 'City Clinic' };

describe('register', () => {
  it('creates a patient, logs them in and never returns the password', async () => {
    const client = request.agent(app);
    const response = await client.post('/api/auth/register').send(newUser);

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      user: { id: expect.any(Number), name: 'Asha', email: 'asha@example.com', role: 'patient' },
      timezone: 'Asia/Kolkata',
    });
    expect((await client.get('/api/auth/me')).status).toBe(200);
  });

  it('stores a bcrypt hash instead of the password', async () => {
    await request(app).post('/api/auth/register').send(newUser);
    const { rows } = await pool.query('SELECT password_hash FROM users');
    expect(rows[0].password_hash).toMatch(/^\$2b\$10\$/);
    expect(rows[0].password_hash).not.toContain(PASSWORD);
  });

  it('treats emails as equal regardless of capital letters', async () => {
    await request(app).post('/api/auth/register').send(newUser);
    const response = await request(app)
      .post('/api/auth/register')
      .send({ ...newUser, email: 'ASHA@example.com' });
    expect(response.status).toBe(409);
    expect(response.body.error.fields.email).toBe('An account with this email already exists.');
  });

  it('creates a doctor who can open the doctor pages', async () => {
    const client = request.agent(app);
    const response = await client.post('/api/auth/register').send(newDoctor);
    expect(response.status).toBe(201);
    expect(response.body.user.role).toBe('doctor');
    expect((await client.get('/api/doctor/patients')).status).toBe(200);
    expect((await client.get('/api/readings')).status).toBe(403);
  });

  it('asks doctors for a specialty and a clinic', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ ...newUser, role: 'doctor', clinic: '  ' });
    expect(response.status).toBe(400);
    expect(response.body.error.fields).toEqual({
      specialty: 'Please enter your specialty.',
      clinic: 'Please enter your clinic.',
    });
  });

  it.each(['admin', '', null])('refuses the role %j', async (role) => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ ...newUser, role });
    expect(response.status).toBe(400);
    expect(response.body.error.fields.role).toBe('Please choose patient or doctor.');
  });

  it.each([
    ['name', { name: '  ' }, 'Please enter your name.'],
    ['name', { name: 'a\0b' }, 'Name contains a character that is not allowed.'],
    ['email', { email: 'not-an-email' }, 'Please enter a valid email address.'],
    ['password', { password: 'short' }, 'Password must be at least 8 characters.'],
    ['password', { password: 'x'.repeat(73) }, 'Password is too long.'],
  ])('rejects an invalid %s', async (field, change, message) => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ ...newUser, ...change });
    expect(response.status).toBe(400);
    expect(response.body.error.fields[field]).toBe(message);
  });
});

describe('login', () => {
  beforeEach(async () => {
    await request(app).post('/api/auth/register').send(newUser);
  });

  it('sets a cookie that page scripts cannot read', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'asha@example.com', password: PASSWORD });
    expect(response.status).toBe(200);
    expect(response.headers['set-cookie']?.[0]).toMatch(/HttpOnly; SameSite=Lax/);
  });

  it('gives the same answer for a wrong password and an unknown email', async () => {
    const wrongPassword = await request(app)
      .post('/api/auth/login')
      .send({ email: 'asha@example.com', password: 'wrong-password' });
    const unknownEmail = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: PASSWORD });

    expect(wrongPassword.status).toBe(401);
    expect(wrongPassword.body.error.message).toBe('Invalid email or password.');
    expect(unknownEmail.body).toEqual(wrongPassword.body);
  });
});

describe('session', () => {
  it('ends on logout', async () => {
    const client = await loginAsNewPatient();
    expect((await client.post('/api/auth/logout')).status).toBe(204);
    expect((await client.get('/api/auth/me')).status).toBe(401);
  });

  it.each([
    ['missing', ''],
    ['altered', 'sweety_session=not.a.token'],
  ])('is refused when the cookie is %s', async (_case, cookie) => {
    const response = await request(app).get('/api/auth/me').set('Cookie', cookie);
    expect(response.status).toBe(401);
  });

  it('is refused when the account no longer exists', async () => {
    const client = await loginAsNewPatient();
    await pool.query('DELETE FROM users');
    expect((await client.get('/api/auth/me')).status).toBe(401);
  });
});

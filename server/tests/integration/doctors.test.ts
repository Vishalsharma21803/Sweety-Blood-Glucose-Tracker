import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { pool } from '../../src/db/pool.ts';
import { addDays, todayIn } from '../../src/utils/dates.ts';
import { app, clearDatabase, loginAsNewDoctor, loginAsNewPatient } from '../helpers.ts';

type Client = Awaited<ReturnType<typeof loginAsNewPatient>>;

let patient: Client;
let doctor: Client;

beforeEach(async () => {
  await clearDatabase();
  patient = await loginAsNewPatient();
  doctor = await loginAsNewDoctor();
  await patient.post('/api/readings').send({ date: '2026-10-15', slot: 'morning', value: 110 });
});

const link = (doctorId: unknown = doctor.userId) =>
  patient.put('/api/my-doctor').send({ doctorId });
const reportUrl = () => `/api/doctor/patients/${patient.userId}/reports/daily?date=2026-10-15`;

const names = async (search: string) => {
  const response = await patient.get('/api/doctors').query({ search });
  expect(response.status).toBe(200);
  return response.body.doctors.map((found: { name: string }) => found.name);
};

describe('the doctor list', () => {
  it('shows who each doctor is, but not their email', async () => {
    const { body } = await patient.get('/api/doctors');
    expect(body).toEqual({
      doctors: [
        {
          id: doctor.userId,
          name: 'Dr. Rao',
          specialty: 'Endocrinology',
          clinic: 'City Clinic',
          isDemo: false,
        },
      ],
      pagination: { page: 1, limit: 12, total: 1, totalPages: 1 },
    });
  });

  it('finds doctors by name, specialty or clinic, and never patients', async () => {
    await loginAsNewDoctor('iyer@example.com', 'Dr. Iyer 100%');
    expect(await names('rao')).toEqual(['Dr. Rao']);
    expect(await names('ENDO')).toEqual(['Dr. Iyer 100%', 'Dr. Rao']);
    expect(await names('city')).toHaveLength(2);
    expect(await names('asha')).toEqual([]);
  });

  it('treats % and _ as plain text', async () => {
    await loginAsNewDoctor('iyer@example.com', 'Dr. Iyer 100%');
    expect(await names('%')).toEqual(['Dr. Iyer 100%']);
    expect(await names('_')).toEqual([]);
    expect(await names('\\')).toEqual([]);
  });

  it('is split into pages', async () => {
    await pool.query(
      `INSERT INTO users (name, email, password_hash, role)
       SELECT 'Dr. ' || n, n || '@example.com', 'x', 'doctor' FROM generate_series(1, 12) n`,
    );
    const { body } = await patient.get('/api/doctors?page=2');
    expect(body.doctors).toHaveLength(1);
    expect(body.pagination).toMatchObject({ total: 13, totalPages: 2 });
  });

  it('is only for patients', async () => {
    expect((await doctor.get('/api/doctors')).status).toBe(403);
    expect((await request(app).get('/api/doctors')).status).toBe(401);
  });

  it('refuses a search it cannot run', async () => {
    expect((await patient.get('/api/doctors').query({ search: 'a\0' })).status).toBe(400);
    expect((await patient.get('/api/doctors').query({ search: 'a'.repeat(101) })).status).toBe(400);
  });
});

describe('choosing a doctor', () => {
  it('links the doctor and shows them without their email', async () => {
    expect((await patient.get('/api/my-doctor')).body).toEqual({ doctor: null });
    expect((await link()).status).toBe(200);
    expect((await patient.get('/api/my-doctor')).body).toEqual({
      doctor: {
        id: doctor.userId,
        name: 'Dr. Rao',
        specialty: 'Endocrinology',
        clinic: 'City Clinic',
        isDemo: false,
      },
    });
  });

  it('replaces the earlier doctor, who loses access', async () => {
    const other = await loginAsNewDoctor('iyer@example.com', 'Dr. Iyer');
    await link();
    expect((await link(other.userId)).status).toBe(200);
    expect((await doctor.get(reportUrl())).status).toBe(404);
    expect((await other.get(reportUrl())).status).toBe(200);
  });

  it('refuses anyone who is not a doctor', async () => {
    const other = await loginAsNewPatient('ravi@example.com');
    for (const id of [other.userId, 9999, 'abc', null]) {
      expect((await link(id)).status).toBe(404);
    }
    expect((await patient.get('/api/my-doctor')).body).toEqual({ doctor: null });
  });
});

describe('doctor access', () => {
  it('lists only linked patients and opens their reports', async () => {
    await loginAsNewPatient('ravi@example.com');
    await link();

    const { body } = await doctor.get('/api/doctor/patients');
    expect(body.patients).toEqual([
      {
        id: patient.userId,
        name: 'Asha',
        email: 'asha@example.com',
        lastReadingDate: '2026-10-15',
        week: expect.any(Array),
      },
    ]);
    const report = await doctor.get(reportUrl());
    expect(report.body).toMatchObject({ count: 1, highest: 110 });
  });

  it("shows each patient's last 7 days, ending today", async () => {
    await link();
    const today = todayIn('Asia/Kolkata');
    await patient.post('/api/readings').send({ date: today, slot: 'morning', value: 100 });
    await patient.post('/api/readings').send({ date: today, slot: 'after_lunch', value: 151 });

    const { body } = await doctor.get('/api/doctor/patients');
    expect(body.patients[0].week).toHaveLength(7);
    expect(body.patients[0].week[6]).toEqual({ date: today, count: 2, average: 125.5 });
    expect(body.patients[0].week[5]).toEqual({ date: addDays(today, -1), count: 0, average: null });
  });

  it('is refused for a patient who did not link this doctor', async () => {
    expect((await doctor.get(reportUrl())).status).toBe(404);
  });

  it('ends as soon as the patient unlinks, even when the report is cached', async () => {
    await link();
    expect((await doctor.get(reportUrl())).status).toBe(200);
    expect((await patient.delete('/api/my-doctor')).status).toBe(204);
    expect((await doctor.get(reportUrl())).status).toBe(404);
  });

  it('does not include adding or reading entries as a patient', async () => {
    const reading = { date: '2026-10-15', slot: 'morning', value: 110 };
    expect((await doctor.post('/api/readings').send(reading)).status).toBe(403);
    expect((await doctor.get('/api/readings')).status).toBe(403);
  });

  it('is not available to patients', async () => {
    expect((await patient.get('/api/doctor/patients')).status).toBe(403);
    expect((await patient.get(reportUrl())).status).toBe(403);
  });
});

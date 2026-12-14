import { beforeEach, describe, expect, it } from 'vitest';
import { clearDatabase, loginAsNewDoctor, loginAsNewPatient } from '../helpers.ts';

type Client = Awaited<ReturnType<typeof loginAsNewPatient>>;

let patient: Client;
let doctor: Client;

beforeEach(async () => {
  await clearDatabase();
  patient = await loginAsNewPatient();
  doctor = await loginAsNewDoctor();
  await patient.post('/api/readings').send({ date: '2026-10-15', slot: 'morning', value: 110 });
});

const link = (email = 'doctor@example.com') => patient.put('/api/my-doctor').send({ email });
const reportUrl = () => `/api/doctor/patients/${patient.userId}/reports/daily?date=2026-10-15`;

describe('choosing a doctor', () => {
  it('links by email and shows the doctor', async () => {
    expect((await patient.get('/api/my-doctor')).body).toEqual({ doctor: null });
    expect((await link('Doctor@Example.com')).status).toBe(200);
    expect((await patient.get('/api/my-doctor')).body).toEqual({
      doctor: { name: 'Dr. Rao', email: 'doctor@example.com' },
    });
  });

  it.each(['nobody@example.com', 'asha@example.com'])(
    'refuses %s, which is not a doctor account',
    async (email) => {
      const response = await link(email);
      expect(response.status).toBe(404);
      expect(response.body.error.fields.email).toBe('No doctor account uses this email.');
    },
  );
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
      },
    ]);
    const report = await doctor.get(reportUrl());
    expect(report.body).toMatchObject({ count: 1, highest: 110 });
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

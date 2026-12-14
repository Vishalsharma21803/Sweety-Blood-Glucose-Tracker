import { beforeEach, describe, expect, it } from 'vitest';
import { clearDatabase, loginAsNewDoctor, loginAsNewPatient } from '../helpers.ts';

let patient: Awaited<ReturnType<typeof loginAsNewPatient>>;

beforeEach(async () => {
  await clearDatabase();
  patient = await loginAsNewPatient();
});

const save = (low: unknown, high: unknown) => patient.put('/api/my-target').send({ low, high });

describe('target range', () => {
  it('is empty until the patient sets it, and can be removed again', async () => {
    expect((await patient.get('/api/my-target')).body).toEqual({ target: null });
    expect((await save(80, 160)).status).toBe(200);
    expect((await patient.get('/api/my-target')).body).toEqual({ target: { low: 80, high: 160 } });
    expect((await patient.delete('/api/my-target')).status).toBe(204);
    expect((await patient.get('/api/my-target')).body).toEqual({ target: null });
  });

  it('accepts the outer limits', async () => {
    expect((await save(40, 600)).status).toBe(200);
  });

  it.each([
    [39, 160, 'low', 'Value must be between 40 and 600 mg/dl.'],
    [80, 601, 'high', 'Value must be between 40 and 600 mg/dl.'],
    [80.5, 160, 'low', 'Value must be a whole number.'],
    [undefined, 160, 'low', 'Please enter a glucose value.'],
    [160, 80, 'high', 'The upper number must be higher than the lower one.'],
    [80, 80, 'high', 'The upper number must be higher than the lower one.'],
  ])('refuses %s to %s', async (low, high, field, message) => {
    const response = await save(low, high);
    expect(response.status).toBe(400);
    expect(response.body.error.fields[field]).toBe(message);
  });

  it("is visible to the patient's doctor, who cannot change it", async () => {
    const doctor = await loginAsNewDoctor();
    await save(80, 160);
    const url = `/api/doctor/patients/${patient.userId}`;
    expect((await doctor.get(url)).status).toBe(404);

    await patient.put('/api/my-doctor').send({ doctorId: doctor.userId });
    expect((await doctor.get(url)).body.target).toEqual({ low: 80, high: 160 });
    expect((await doctor.put('/api/my-target').send({ low: 1, high: 2 })).status).toBe(403);
  });
});

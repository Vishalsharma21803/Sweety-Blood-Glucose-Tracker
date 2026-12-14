import type { Request, Response } from 'express';
import { getUser } from '../../middleware/requireAuth.ts';
import { parseId } from '../../schemas/id.ts';
import { findTarget } from '../target/target.repository.ts';
import * as repository from './doctors.repository.ts';
import { doctorSearchSchema } from './doctors.schema.ts';
import * as service from './doctors.service.ts';

export async function listDoctors(req: Request, res: Response) {
  res.json(await service.searchDoctors(doctorSearchSchema.parse(req.query)));
}

export async function showMyDoctor(req: Request, res: Response) {
  res.json({ doctor: (await repository.findDoctorOf(getUser(req).id)) ?? null });
}

export async function linkMyDoctor(req: Request, res: Response) {
  const doctorId = parseId(req.body?.doctorId);
  res.json({ doctor: await service.linkDoctor(getUser(req).id, doctorId) });
}

export async function unlinkMyDoctor(req: Request, res: Response) {
  await repository.unlinkDoctor(getUser(req).id);
  res.status(204).end();
}

export async function listPatients(req: Request, res: Response) {
  res.json({ patients: await service.listPatients(getUser(req).id) });
}

export async function showPatient(req: Request, res: Response) {
  const patient = await service.getPatient(getUser(req).id, parseId(req.params.patientId));
  res.json({ patient, target: await findTarget(patient.id) });
}

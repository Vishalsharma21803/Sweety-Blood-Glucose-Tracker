import type { Request, Response } from 'express';
import { z } from 'zod';
import { getUser } from '../../middleware/requireAuth.ts';
import { emailSchema } from '../../schemas/email.ts';
import { parseId } from '../../schemas/id.ts';
import * as repository from './doctors.repository.ts';
import * as service from './doctors.service.ts';

const linkDoctorSchema = z.object({ email: emailSchema });

export async function showMyDoctor(req: Request, res: Response) {
  res.json({ doctor: (await repository.findDoctorOf(getUser(req).id)) ?? null });
}

export async function linkMyDoctor(req: Request, res: Response) {
  const { email } = linkDoctorSchema.parse(req.body ?? {});
  res.json({ doctor: await service.linkDoctor(getUser(req).id, email) });
}

export async function unlinkMyDoctor(req: Request, res: Response) {
  await repository.unlinkDoctor(getUser(req).id);
  res.status(204).end();
}

export async function listPatients(req: Request, res: Response) {
  res.json({ patients: await repository.findPatientsOf(getUser(req).id) });
}

export async function showPatient(req: Request, res: Response) {
  res.json({ patient: await service.getPatient(getUser(req).id, parseId(req.params.patientId)) });
}

import { Router } from 'express';
import { getUser, requireAuth, requireRole } from '../../middleware/requireAuth.ts';
import { parseId } from '../../schemas/id.ts';
import { createReportRoutes } from '../reports/reports.routes.ts';
import * as controller from './doctors.controller.ts';
import { getPatient } from './doctors.service.ts';

/** Patients looking for their doctor. */
export const doctorListRoutes = Router();

doctorListRoutes.use(requireAuth, requireRole('patient'));
doctorListRoutes.get('/', controller.listDoctors);

/** A patient choosing who can see their reports. */
export const myDoctorRoutes = Router();

myDoctorRoutes.use(requireAuth, requireRole('patient'));
myDoctorRoutes.get('/', controller.showMyDoctor);
myDoctorRoutes.put('/', controller.linkMyDoctor);
myDoctorRoutes.delete('/', controller.unlinkMyDoctor);

/** A doctor reading the reports of their patients. There are no routes that change anything. */
export const doctorRoutes = Router();

doctorRoutes.use(requireAuth, requireRole('doctor'));
doctorRoutes.get('/patients', controller.listPatients);
doctorRoutes.get('/patients/:patientId', controller.showPatient);
doctorRoutes.use(
  '/patients/:patientId/reports',
  // Checked on every request, so access ends as soon as a patient unlinks.
  createReportRoutes(async (req) => {
    const patient = await getPatient(getUser(req).id, parseId(req.params.patientId));
    return patient.id;
  }),
);

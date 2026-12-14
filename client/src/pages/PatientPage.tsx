import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { patientReportsPath } from '../api/doctor';
import { LoadError } from '../components/ui/LoadError';
import { Skeleton } from '../components/ui/Skeleton';
import { ROUTES } from '../constants/routes';
import { useToday } from '../features/auth/session';
import { usePatient } from '../features/doctor/queries';
import { ReportsView } from '../features/reports/ReportsView';
import { usePageTitle } from '../hooks/usePageTitle';

export function PatientPage() {
  usePageTitle('Patient reports');
  const { patientId = '' } = useParams();
  const today = useToday();
  const patient = usePatient(patientId);

  return (
    <>
      <Link
        to={ROUTES.patients}
        className="mb-4 inline-flex min-h-11 items-center gap-2 font-medium text-primary underline-offset-4 hover:underline"
      >
        <ArrowLeft aria-hidden className="size-5" />
        All patients
      </Link>
      {patient.isPending && <Skeleton className="h-96" />}
      {patient.isError && (
        <LoadError error={patient.error} onRetry={() => void patient.refetch()} />
      )}
      {patient.data && (
        <>
          <h1 className="mb-6 text-3xl font-extrabold tracking-tight wrap-anywhere sm:text-4xl">
            Reports for {patient.data.patient.name}
          </h1>
          <ReportsView
            basePath={patientReportsPath(patient.data.patient.id)}
            today={today}
            target={patient.data.target}
          />
        </>
      )}
    </>
  );
}

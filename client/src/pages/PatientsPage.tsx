import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';
import { LoadError } from '../components/ui/LoadError';
import { Skeleton } from '../components/ui/Skeleton';
import { ROUTES } from '../constants/routes';
import { useUser } from '../features/auth/session';
import { usePatients } from '../features/doctor/queries';
import { formatDate } from '../utils/dates';
import { usePageTitle } from '../hooks/usePageTitle';

export function PatientsPage() {
  usePageTitle('Patients');
  const user = useUser();
  const patients = usePatients();

  return (
    <>
      <h1 className="mb-6 text-3xl">Your patients</h1>
      {patients.isPending && <Skeleton className="h-40" />}
      {patients.isError && (
        <LoadError error={patients.error} onRetry={() => void patients.refetch()} />
      )}
      {patients.data?.patients.length === 0 && (
        <div className="border-y border-line py-8">
          <p className="font-heading text-lg font-semibold">No patients yet</p>
          <p className="mt-1 max-w-prose text-muted">
            Patients appear here after they enter your email, {user.email}, on their “My doctor”
            page.
          </p>
        </div>
      )}
      {patients.data && patients.data.patients.length > 0 && (
        <ul className="divide-y divide-line border-y border-line">
          {patients.data.patients.map((patient) => (
            <li key={patient.id}>
              <Link
                to={`${ROUTES.patients}/${patient.id}`}
                className="flex items-center gap-4 py-4 hover:bg-surface"
              >
                <span className="min-w-0 grow sm:grid sm:grid-cols-2 sm:items-center sm:gap-6">
                  <span className="block min-w-0">
                    <span className="block font-heading font-semibold">{patient.name}</span>
                    <span className="block truncate text-muted">{patient.email}</span>
                  </span>
                  <span className="block text-muted">
                    {patient.lastReadingDate
                      ? `Last reading ${formatDate(patient.lastReadingDate)}`
                      : 'No readings yet'}
                  </span>
                </span>
                <ChevronRight aria-hidden className="size-5 shrink-0 text-muted" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

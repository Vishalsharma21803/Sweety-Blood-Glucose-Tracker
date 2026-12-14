import { ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { Avatar } from '../components/ui/Avatar';
import { EmptyState } from '../components/ui/EmptyState';
import { LoadError } from '../components/ui/LoadError';
import { SearchField } from '../components/ui/SearchField';
import { Skeleton } from '../components/ui/Skeleton';
import { MAX_READINGS_PER_DAY, UNIT } from '../constants/readings';
import { ROUTES } from '../constants/routes';
import { usePatients } from '../features/doctor/queries';
import { WeekTrend } from '../features/reports/WeekTrend';
import { RolePortrait } from '../features/scene/People';
import { usePageTitle } from '../hooks/usePageTitle';
import type { PatientListItem } from '../types';
import { formatDate } from '../utils/dates';

const countToday = (patient: PatientListItem) => patient.week.at(-1)?.count ?? 0;

export function PatientsPage() {
  usePageTitle('Patients');
  const patients = usePatients();

  return (
    <>
      <h1 className="mb-6 text-3xl font-extrabold tracking-tight sm:text-4xl">Your patients</h1>
      {patients.isPending && <Skeleton className="h-96" />}
      {patients.isError && (
        <LoadError error={patients.error} onRetry={() => void patients.refetch()} />
      )}
      {patients.data?.patients.length === 0 && (
        <EmptyState
          picture={<RolePortrait role="patient" className="mx-auto size-32" />}
          title="No patients yet"
        >
          Patients appear here after they find you on their “My doctor” page and share their
          reports. They can search for your name, specialty or clinic.
        </EmptyState>
      )}
      {patients.data && patients.data.patients.length > 0 && (
        <PatientList patients={patients.data.patients} />
      )}
    </>
  );
}

function PatientList({ patients }: { patients: PatientListItem[] }) {
  const [search, setSearch] = useState('');
  const [onlyWaiting, setOnlyWaiting] = useState(false);
  const waiting = patients.filter((patient) => countToday(patient) === 0).length;
  const text = search.trim().toLowerCase();
  const shown = patients.filter(
    (patient) =>
      (!onlyWaiting || countToday(patient) === 0) &&
      `${patient.name} ${patient.email}`.toLowerCase().includes(text),
  );

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end gap-x-6 gap-y-4">
        <SearchField label="Find a patient" value={search} onChange={setSearch} />
        <label className="flex min-h-11 cursor-pointer items-center gap-2.5 font-medium">
          <input
            type="checkbox"
            checked={onlyWaiting}
            onChange={(event) => setOnlyWaiting(event.target.checked)}
            className="size-5"
          />
          No reading today ({waiting})
        </label>
      </div>

      <p role="status" className="sr-only">
        {shown.length} of {patients.length} patients shown
      </p>
      {shown.length === 0 ? (
        <p className="border-y border-line py-8 text-muted">
          {text ? 'No patient matches this search.' : 'Everyone has added a reading today.'}
        </p>
      ) : (
        <ul className="divide-y divide-line border-y border-line">
          {shown.map((patient) => (
            <PatientRow key={patient.id} patient={patient} />
          ))}
        </ul>
      )}
    </>
  );
}

function PatientRow({ patient }: { patient: PatientListItem }) {
  const today = countToday(patient);
  return (
    <li>
      <Link
        to={`${ROUTES.patients}/${patient.id}`}
        className="group grid grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-2 py-4 hover:bg-surface sm:grid-cols-[auto_1.2fr_1fr_1fr_auto] sm:gap-x-6"
      >
        <Avatar id={patient.id} name={patient.name} />
        <span className="min-w-0">
          <span className="block font-heading wrap-anywhere text-lg font-semibold">
            {patient.name}
          </span>
          <span className="block text-sm wrap-anywhere text-muted sm:text-base">
            {patient.email}
          </span>
        </span>
        <ChevronRight
          aria-hidden
          className="size-5 text-muted transition-transform duration-120 group-hover:translate-x-1 sm:order-last"
        />
        <span className="col-span-2 col-start-2 sm:col-span-1 sm:col-start-auto">
          <span className="block font-medium">
            {today === 0 ? 'No reading today' : `${today} of ${MAX_READINGS_PER_DAY} today`}
          </span>
          <span className="block text-sm text-muted">
            {patient.lastReadingDate
              ? `Last reading ${formatDate(patient.lastReadingDate)}`
              : 'No readings yet'}
          </span>
        </span>
        <span
          title={`Average of each of the last 7 days, in ${UNIT}`}
          className="col-span-2 col-start-2 block max-w-48 sm:col-span-1 sm:col-start-auto"
        >
          <WeekTrend week={patient.week} />
        </span>
      </Link>
    </li>
  );
}

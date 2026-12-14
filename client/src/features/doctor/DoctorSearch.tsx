import { AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadError } from '../../components/ui/LoadError';
import { Pagination } from '../../components/ui/Pagination';
import { SearchField } from '../../components/ui/SearchField';
import { Skeleton } from '../../components/ui/Skeleton';
import { useDebounced } from '../../hooks/useDebounced';
import type { Doctor } from '../../types';
import { RolePortrait } from '../scene/People';
import { DoctorDetails } from './DoctorLabels';
import { useDoctors } from './queries';
import { ShareDialog } from './ShareDialog';

interface DoctorSearchProps {
  currentDoctor?: Doctor;
  onShared: () => void;
}

export function DoctorSearch({ currentDoctor, onShared }: DoctorSearchProps) {
  const [search, setSearch] = useState('');
  const [chosen, setChosen] = useState<Doctor>();
  const settledSearch = useDebounced(search.trim());
  // A page number belongs to one search. Every new search starts at page 1.
  const [position, setPosition] = useState({ search: '', page: 1 });
  const page = position.search === settledSearch ? position.page : 1;
  const doctors = useDoctors(settledSearch, page);

  return (
    <div>
      <SearchField
        label="Find your doctor"
        placeholder="Name, specialty or clinic"
        value={search}
        onChange={setSearch}
      />

      <div className="mt-6">
        {doctors.isPending && <Skeleton className="h-96" />}
        {doctors.isError && (
          <LoadError error={doctors.error} onRetry={() => void doctors.refetch()} />
        )}
        {doctors.data && (
          <p role="status" className="sr-only">
            {doctors.data.pagination.total} found
          </p>
        )}
        {doctors.data?.doctors.length === 0 && (
          <EmptyState
            picture={<RolePortrait role="doctor" className="mx-auto size-32" />}
            title="No doctor found"
          >
            Try another spelling or only part of the name. Your doctor needs a Sweety doctor account
            before you can find them here.
          </EmptyState>
        )}
        {doctors.data && doctors.data.doctors.length > 0 && (
          <>
            <ul className="divide-y divide-line border-y border-line">
              {doctors.data.doctors.map((doctor) => (
                <li key={doctor.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4">
                  <Avatar id={doctor.id} name={doctor.name} />
                  <div className="min-w-0 grow basis-52">
                    <h2 className="text-lg wrap-anywhere">{doctor.name}</h2>
                    <DoctorDetails doctor={doctor} />
                  </div>
                  {doctor.id === currentDoctor?.id ? (
                    <p className="font-medium text-primary">Sharing now</p>
                  ) : (
                    <Button
                      variant="secondary"
                      aria-label={`Share my reports with ${doctor.name}`}
                      onClick={() => setChosen(doctor)}
                    >
                      Share my reports
                    </Button>
                  )}
                </li>
              ))}
            </ul>
            <Pagination
              page={page}
              totalPages={doctors.data.pagination.totalPages}
              disabled={doctors.isPlaceholderData}
              onChange={(next) => setPosition({ search: settledSearch, page: next })}
              labels={{ previous: 'Previous', next: 'Next' }}
            />
          </>
        )}
      </div>

      <AnimatePresence>
        {chosen && (
          <ShareDialog
            doctor={chosen}
            currentDoctor={currentDoctor}
            onClose={() => setChosen(undefined)}
            onShared={() => {
              setChosen(undefined);
              onShared();
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { LoadError } from '../components/ui/LoadError';
import { Pagination } from '../components/ui/Pagination';
import { Skeleton } from '../components/ui/Skeleton';
import { SLOT_LABELS, UNIT } from '../constants/readings';
import { useToday } from '../features/auth/session';
import { DeleteReadingDialog } from '../features/readings/DeleteReadingDialog';
import { EditReadingDialog } from '../features/readings/EditReadingDialog';
import { useCreateReading, useReadings } from '../features/readings/queries';
import { ReadingForm } from '../features/readings/ReadingForm';
import { ReadingList } from '../features/readings/ReadingList';
import type { Reading, ReadingInput } from '../types';
import { formatDate } from '../utils/dates';
import { usePageTitle } from '../hooks/usePageTitle';

export function ReadingsPage() {
  usePageTitle('Readings');
  const today = useToday();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, Math.trunc(Number(searchParams.get('page'))) || 1);
  const readings = useReadings(page);
  const createReading = useCreateReading();
  const [editing, setEditing] = useState<Reading>();
  const [deleting, setDeleting] = useState<Reading>();
  const [savedMessage, setSavedMessage] = useState('');

  // Deleting the only reading on the last page leaves that page empty.
  const totalPages = readings.data?.pagination.totalPages;
  const lastPage = Math.max(1, totalPages ?? page);
  useEffect(() => {
    if (!readings.isPlaceholderData && page > lastPage) {
      setSearchParams({ page: String(lastPage) }, { replace: true });
    }
  }, [page, lastPage, readings.isPlaceholderData, setSearchParams]);

  async function handleCreate(input: ReadingInput) {
    setSavedMessage('');
    await createReading.mutateAsync(input);
    setSavedMessage(
      `Saved: ${SLOT_LABELS[input.slot]}, ${formatDate(input.date)}, ${input.value} ${UNIT}.`,
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[22rem_1fr] lg:gap-14">
      <section aria-labelledby="add-title">
        <div className="rounded-lg border border-line bg-surface p-5 lg:sticky lg:top-6">
          <h1 id="add-title" className="mb-5 text-2xl">
            Add a reading
          </h1>
          <ReadingForm today={today} submitLabel="Save reading" onSubmit={handleCreate} />
          <p role="status" className="mt-3 text-sm font-medium text-primary empty:hidden">
            {savedMessage}
          </p>
        </div>
      </section>

      <section aria-labelledby="list-title">
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <h2 id="list-title" className="text-2xl">
            Your readings
          </h2>
          {readings.data && readings.data.pagination.total > 0 && (
            <span className="text-muted tabular-nums">
              {readings.data.pagination.total} in total
            </span>
          )}
        </div>

        {readings.isPending && <Skeleton className="h-96" />}
        {readings.isError && (
          <LoadError error={readings.error} onRetry={() => void readings.refetch()} />
        )}
        {readings.data && readings.data.pagination.total === 0 && (
          <div className="border-y border-line py-10">
            <p className="font-heading text-lg font-semibold">No readings yet</p>
            <p className="mt-1 max-w-prose text-muted">
              Add your first one with the form. You can record up to four a day, one for each time
              of day.
            </p>
          </div>
        )}
        {readings.data && readings.data.readings.length > 0 && (
          <>
            <ReadingList
              readings={readings.data.readings}
              onEdit={setEditing}
              onDelete={setDeleting}
            />
            <Pagination
              page={page}
              totalPages={lastPage}
              onChange={(next) => setSearchParams({ page: String(next) })}
            />
          </>
        )}
      </section>

      {editing && <EditReadingDialog reading={editing} onClose={() => setEditing(undefined)} />}
      {deleting && (
        <DeleteReadingDialog reading={deleting} onClose={() => setDeleting(undefined)} />
      )}
    </div>
  );
}

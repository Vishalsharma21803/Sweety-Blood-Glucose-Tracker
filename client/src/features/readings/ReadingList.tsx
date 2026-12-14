import { Pencil, Trash2 } from 'lucide-react';
import { SLOT_LABELS, UNIT } from '../../constants/readings';
import type { Reading } from '../../types';
import { formatDate, formatWeekday } from '../../utils/dates';

interface ReadingListProps {
  readings: Reading[];
  onEdit: (reading: Reading) => void;
  onDelete: (reading: Reading) => void;
}

const ICON_BUTTON = 'grid size-11 place-items-center rounded-md text-muted hover:bg-surface';

export function ReadingList({ readings, onEdit, onDelete }: ReadingListProps) {
  const days = Map.groupBy(readings, (reading) => reading.date);

  return (
    <div className="divide-y divide-line border-y border-line">
      {[...days].map(([date, dayReadings]) => (
        <section key={date} className="py-4 sm:grid sm:grid-cols-[9rem_1fr] sm:gap-6">
          <h3 className="mb-1 sm:mb-0 sm:pt-2.5">
            {formatDate(date)}
            <span className="ml-2 font-sans text-sm font-normal text-muted sm:ml-0 sm:block">
              {formatWeekday(date)}
            </span>
          </h3>
          <ul>
            {dayReadings.map((reading) => {
              const name = `${SLOT_LABELS[reading.slot]}, ${formatDate(date)}`;
              return (
                <li key={reading.id} className="flex items-center gap-1">
                  <span className="grow">{SLOT_LABELS[reading.slot]}</span>
                  <span className="mr-2 whitespace-nowrap tabular-nums">
                    <strong className="font-heading text-lg font-semibold">{reading.value}</strong>{' '}
                    <span className="text-sm text-muted">{UNIT}</span>
                  </span>
                  <button
                    type="button"
                    aria-label={`Edit ${name}`}
                    onClick={() => onEdit(reading)}
                    className={`${ICON_BUTTON} hover:text-ink`}
                  >
                    <Pencil aria-hidden className="size-4.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${name}`}
                    onClick={() => onDelete(reading)}
                    className={`${ICON_BUTTON} hover:text-danger`}
                  >
                    <Trash2 aria-hidden className="size-4.5" />
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

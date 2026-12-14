import { Pencil, Trash2 } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { DURATION } from '../../constants/motion';
import { SLOT_LABELS, UNIT } from '../../constants/readings';
import type { Reading } from '../../types';
import { SlotIcon } from '../scene/SlotIcon';
import { formatDate, formatWeekday } from '../../utils/dates';

interface ReadingListProps {
  readings: Reading[];
  onEdit: (reading: Reading) => void;
  onDelete: (reading: Reading) => void;
}

const ICON_BUTTON =
  'grid size-11 shrink-0 place-items-center rounded-md text-muted hover:bg-surface';

export function ReadingList({ readings, onEdit, onDelete }: ReadingListProps) {
  const days = Map.groupBy(readings, (reading) => reading.date);

  return (
    <div className="divide-y divide-line border-y border-line">
      <AnimatePresence initial={false}>
        {[...days].map(([date, dayReadings]) => (
          <m.section
            key={date}
            exit={{ opacity: 0, height: 0, overflow: 'hidden' }}
            transition={{ duration: DURATION.base }}
            className="py-4 sm:grid sm:grid-cols-[9rem_1fr] sm:gap-6"
          >
            <h3 className="mb-1 sm:mb-0 sm:pt-2.5">
              {formatDate(date)}
              <span className="ml-2 font-sans text-sm font-normal text-muted sm:ml-0 sm:block">
                {formatWeekday(date)}
              </span>
            </h3>
            <ul>
              <AnimatePresence initial={false}>
                {dayReadings.map((reading) => {
                  const name = `${SLOT_LABELS[reading.slot]}, ${formatDate(date)}`;
                  return (
                    <m.li
                      key={reading.id}
                      exit={{ opacity: 0, height: 0, overflow: 'hidden' }}
                      transition={{ duration: DURATION.base }}
                      // The margin puts the last icon, not its button, at the edge on phones.
                      className="-mr-3 flex items-center sm:mr-0 sm:gap-1"
                    >
                      <span className="mr-2">
                        <SlotIcon slot={reading.slot} />
                      </span>
                      <span className="grow pr-2">{SLOT_LABELS[reading.slot]}</span>
                      <span className="whitespace-nowrap tabular-nums sm:mr-2">
                        <strong className="font-heading text-lg font-semibold">
                          {reading.value}
                        </strong>{' '}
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
                    </m.li>
                  );
                })}
              </AnimatePresence>
            </ul>
          </m.section>
        ))}
      </AnimatePresence>
    </div>
  );
}

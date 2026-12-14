import { Pencil } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { getErrorMessage } from '../../api/client';
import { Button } from '../../components/ui/Button';
import { FieldError } from '../../components/ui/Field';
import { useToast } from '../../components/ui/toast';
import { DURATION, EASE_ARRIVE } from '../../constants/motion';
import { SLOT_LABELS, UNIT, type Slot } from '../../constants/readings';
import type { Reading } from '../../types';
import { getValueError } from '../../utils/validateReading';
import { useCreateReading } from '../readings/queries';

interface TodaySlotProps {
  slot: Slot;
  today: string;
  reading?: Reading;
  onEdit: (reading: Reading) => void;
  /** Called when the person turns to this slot. */
  onFocus: () => void;
}

/** One time of day: a number to fill in, or the one that is saved. */
export function TodaySlot({ slot, today, reading, onEdit, onFocus }: TodaySlotProps) {
  const id = useId();
  const showToast = useToast();
  const createReading = useCreateReading();
  const [value, setValue] = useState('');
  const [error, setError] = useState<string>();
  const label = SLOT_LABELS[slot];
  const editButton = useRef<HTMLButtonElement>(null);
  const justSaved = useRef(false);

  // The form disappears after saving, so keyboard users continue at what replaced it.
  useEffect(() => {
    if (reading && justSaved.current) editButton.current?.focus();
    justSaved.current = false;
  }, [reading]);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const found = getValueError(value);
    setError(found);
    if (found) return;
    createReading.mutate(
      { date: today, slot, value: Number(value) },
      {
        onSuccess: () => {
          justSaved.current = true;
          setValue('');
          showToast(`${label} saved: ${Number(value)} ${UNIT}.`);
        },
        onError: (failure) => setError(getErrorMessage(failure)),
      },
    );
  }

  if (reading) {
    return (
      <div className="flex h-full flex-col gap-2">
        <h2 className="text-lg">{label}</h2>
        <m.p
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: DURATION.slow, ease: EASE_ARRIVE }}
          className="flex origin-left items-center gap-2.5"
        >
          <SavedTick />
          <span className="font-heading text-3xl leading-none font-bold tabular-nums">
            {reading.value}
          </span>
          <span className="text-sm text-muted">{UNIT}</span>
        </m.p>
        <button
          ref={editButton}
          type="button"
          aria-label={`Edit ${label}`}
          onClick={() => onEdit(reading)}
          className="-ml-2 inline-flex min-h-11 items-center gap-1.5 self-start rounded-md px-2 font-heading font-medium text-primary hover:bg-surface"
        >
          <Pencil aria-hidden className="size-4" />
          Edit
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      onFocus={onFocus}
      noValidate
      className="flex h-full flex-col gap-2"
    >
      <label htmlFor={id} className="font-heading text-lg font-semibold">
        {label}
      </label>
      <div className="flex gap-2">
        <span className="relative min-w-0 grow">
          <input
            id={id}
            inputMode="numeric"
            autoComplete="off"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : undefined}
            className="h-11 w-full rounded-md border border-control bg-canvas pr-14 pl-3 font-heading text-lg font-semibold tabular-nums aria-invalid:border-danger"
          />
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted">
            {UNIT}
          </span>
        </span>
        <Button type="submit" aria-label={`Save ${label}`} disabled={createReading.isPending}>
          {createReading.isPending ? 'Saving…' : 'Save'}
        </Button>
      </div>
      <div role="alert">
        <FieldError id={`${id}-error`} message={error} />
      </div>
    </form>
  );
}

function SavedTick() {
  const reducedMotion = useReducedMotion();
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-7 shrink-0">
      <circle cx="12" cy="12" r="12" fill="var(--primary)" />
      <m.path
        d="M7 12.5l3.5 3.5L17.5 9"
        fill="none"
        stroke="var(--on-primary)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reducedMotion ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: DURATION.slow, ease: EASE_ARRIVE }}
      />
    </svg>
  );
}

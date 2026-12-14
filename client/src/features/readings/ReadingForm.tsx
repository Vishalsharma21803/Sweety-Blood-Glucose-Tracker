import { useId, useState, type FormEvent } from 'react';
import { ApiError, getErrorMessage } from '../../api/client';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { Field, FieldError } from '../../components/ui/Field';
import { MIN_DATE, SLOT_LABELS, SLOTS, UNIT, type Slot } from '../../constants/readings';
import type { Reading, ReadingInput } from '../../types';
import { SlotIcon } from '../scene/SlotIcon';
import { validateReading, type ReadingErrors } from '../../utils/validateReading';

interface ReadingFormProps {
  today: string;
  submitLabel: string;
  /** The reading being edited. Leave out to add a new one. */
  reading?: Reading;
  /** Reject with an ApiError to show the server's message. */
  onSubmit: (input: ReadingInput) => Promise<unknown>;
}

export function ReadingForm({ today, submitLabel, reading, onSubmit }: ReadingFormProps) {
  const slotErrorId = useId();
  // Empty until the user picks a date, so an untouched form moves to the new day at midnight.
  const [pickedDate, setPickedDate] = useState(reading?.date);
  const date = pickedDate ?? today;
  const [slot, setSlot] = useState<Slot>(reading?.slot ?? 'morning');
  const [value, setValue] = useState(reading ? String(reading.value) : '');
  const [errors, setErrors] = useState<ReadingErrors>({});
  const [formError, setFormError] = useState<string>();
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const found = validateReading(date, value, today);
    setErrors(found);
    setFormError(undefined);
    if (Object.keys(found).length > 0) return;

    setIsSaving(true);
    try {
      await onSubmit({ date, slot, value: Number(value) });
      if (!reading) setValue('');
    } catch (error) {
      const fields = error instanceof ApiError ? error.fields : {};
      if (Object.keys(fields).length > 0) setErrors(fields);
      else setFormError(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {formError && <Alert>{formError}</Alert>}

      <Field
        label="Date"
        type="date"
        min={MIN_DATE}
        max={today}
        value={date}
        onChange={(event) => setPickedDate(event.target.value)}
        error={errors.date}
      />

      <fieldset aria-describedby={errors.slot ? slotErrorId : undefined}>
        <legend className="mb-1.5 font-heading font-medium">Time of day</legend>
        <div className="grid grid-cols-2 gap-2">
          {SLOTS.map((option) => (
            <label
              key={option}
              className="flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-control px-2 py-1.5 text-sm leading-tight transition-colors duration-200 has-checked:border-primary has-checked:bg-primary has-checked:text-on-primary has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
            >
              <input
                type="radio"
                name="slot"
                value={option}
                checked={slot === option}
                onChange={() => setSlot(option)}
                className="sr-only"
              />
              <SlotIcon slot={option} />
              {SLOT_LABELS[option]}
            </label>
          ))}
        </div>
        <FieldError id={slotErrorId} message={errors.slot} />
      </fieldset>

      <Field
        label="Glucose value"
        inputMode="numeric"
        autoComplete="off"
        suffix={UNIT}
        className="pr-16 font-heading text-xl font-semibold tabular-nums"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        error={errors.value}
      />

      <Button type="submit" disabled={isSaving} className="w-full">
        {isSaving ? 'Saving…' : submitLabel}
      </Button>
    </form>
  );
}

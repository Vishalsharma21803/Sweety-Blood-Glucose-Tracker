import { useId, useState } from 'react';
import { Figure } from '../../components/ui/Figure';
import { SLOT_LABELS, SLOTS, UNIT } from '../../constants/readings';
import { summarise } from '../../utils/summarise';
import { getValueError } from '../../utils/validateReading';
import { DayStage } from '../scene/DayStage';

const EXAMPLE_DAY = ['98', '142', '156', '121'];

/** An example day that visitors can change. Nothing is sent or saved. */
export function DayDemo() {
  const id = useId();
  const [texts, setTexts] = useState(EXAMPLE_DAY);
  // The last valid numbers. A half-typed one does not move the line.
  const [values, setValues] = useState<(number | null)[]>(EXAMPLE_DAY.map(Number));
  const [active, setActive] = useState(0);
  const [errors, setErrors] = useState<(string | undefined)[]>([]);

  const recorded = values.filter((value) => value !== null);
  const figures = summarise(recorded);
  const error = errors.find(Boolean);

  function setValue(index: number, value: number | null) {
    setValues((previous) => previous.with(index, value));
  }

  function setError(index: number, message: string | undefined) {
    setErrors((previous) => SLOTS.map((_, i) => (i === index ? message : previous[i])));
  }

  function handleType(index: number, text: string) {
    setTexts(texts.with(index, text));
    if (text.trim() === '') {
      setValue(index, null);
      setError(index, undefined);
    } else if (!getValueError(text)) {
      setValue(index, Number(text));
      setError(index, undefined);
    }
  }

  function handleBlur(index: number) {
    const text = texts[index]!;
    if (text.trim() !== '') setError(index, getValueError(text));
  }

  function handleDrag(index: number, value: number) {
    setValue(index, value);
    setTexts((previous) => previous.with(index, String(value)));
    setError(index, undefined);
  }

  return (
    <section aria-label="Example day">
      <DayStage
        intro
        values={values}
        active={active}
        onActivate={setActive}
        onDrag={handleDrag}
        className="h-82 sm:h-[clamp(20.5rem,calc(100svh-31.25rem),35rem)]"
      />

      <div className="border-t-10 border-[var(--table)]">
        <div className="grid grid-cols-4 divide-x divide-line">
          {SLOTS.map((slot, index) => (
            <div
              key={slot}
              className={`flex flex-col items-center justify-between gap-1.5 px-1 py-3 transition-colors duration-200 lg:flex-row lg:justify-center lg:gap-4 lg:px-4 lg:py-4 ${
                index === active ? 'bg-surface' : ''
              }`}
            >
              <label
                htmlFor={`${id}-${slot}`}
                className="text-center font-heading text-[0.8125rem] leading-tight font-semibold lg:text-base"
              >
                {SLOT_LABELS[slot]}
              </label>
              <span className="flex flex-col items-center gap-1 text-xs text-muted lg:flex-row lg:gap-2 lg:text-sm">
                <input
                  id={`${id}-${slot}`}
                  inputMode="numeric"
                  autoComplete="off"
                  value={texts[index]}
                  onFocus={() => setActive(index)}
                  onChange={(event) => handleType(index, event.target.value)}
                  onBlur={() => handleBlur(index)}
                  aria-invalid={Boolean(errors[index])}
                  aria-describedby={errors[index] ? `${id}-error` : undefined}
                  className="h-11 w-17 rounded-md border border-control bg-canvas text-center font-heading text-lg font-bold text-ink tabular-nums aria-invalid:border-2 aria-invalid:border-danger"
                />
                {UNIT}
              </span>
            </div>
          ))}
        </div>
        <p
          id={`${id}-error`}
          role="alert"
          className="px-4 pb-3 text-center font-medium text-danger empty:hidden"
        >
          {error}
        </p>
      </div>

      <div className="bg-night text-on-dark">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-10 gap-y-4 px-4 py-5 sm:px-6 sm:py-7">
          <dl className="grid grid-cols-2 gap-x-10 gap-y-3 sm:flex">
            <Figure label="Highest" value={figures?.highest} />
            <Figure label="Lowest" value={figures?.lowest} />
            <Figure label="Average" value={figures?.average} decimals={1} />
            <Figure label="Readings" value={recorded.length} />
          </dl>
          <p className="text-on-dark-muted">Example day. Drag a point or type your own number.</p>
        </div>
      </div>
    </section>
  );
}

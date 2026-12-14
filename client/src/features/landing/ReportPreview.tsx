import { useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';
import { useState } from 'react';
import { Figure } from '../../components/ui/Figure';
import { DURATION, EASE_ARRIVE } from '../../constants/motion';
import { UNIT } from '../../constants/readings';
import { EXAMPLE_REPORTS } from './exampleReports';

const LOW = 70;
const HIGH = 190;
const GRID_LINES = [160, 130, 100];

/** Every line has the same number of steps, so one can turn into another. */
const STEPS = 87;

const topOf = (value: number) => ((HIGH - value) / (HIGH - LOW)) * 100;

function toPath(points: number[]): string {
  return Array.from({ length: STEPS + 1 }, (_, step) => {
    const position = (step / STEPS) * (points.length - 1);
    const index = Math.min(Math.floor(position), points.length - 2);
    const part = position - index;
    const value = points[index]! + (points[index + 1]! - points[index]!) * part;
    return `${step === 0 ? 'M' : 'L'}${((step / STEPS) * 100).toFixed(2)} ${topOf(value).toFixed(2)}`;
  }).join('');
}

/** The three reports of the app with example numbers. */
export function ReportPreview() {
  const reducedMotion = useReducedMotion();
  const [selected, setSelected] = useState(0);
  const report = EXAMPLE_REPORTS[selected]!;

  return (
    <div className="rounded-xl bg-canvas p-4 text-ink sm:p-8">
      <fieldset>
        <legend className="sr-only">Report</legend>
        <div className="grid grid-cols-3 rounded-lg bg-surface p-1">
          {EXAMPLE_REPORTS.map(({ name }, index) => (
            <label
              key={name}
              className="grid min-h-11 cursor-pointer place-items-center rounded-md px-1 text-center font-heading text-sm leading-tight font-semibold transition-colors duration-200 has-checked:bg-primary has-checked:text-on-primary has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary sm:text-base"
            >
              <input
                type="radio"
                name="example-report"
                checked={index === selected}
                onChange={() => setSelected(index)}
                className="sr-only"
              />
              {name}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-6 flex flex-wrap items-baseline justify-between gap-x-6">
        <h3 className="text-xl sm:text-2xl">{report.range}</h3>
        <p className="text-muted">{report.detail}</p>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-x-8 gap-y-4 sm:grid-cols-4">
        <Figure stacked label="Highest" value={report.figures.highest} />
        <Figure stacked label="Lowest" value={report.figures.lowest} />
        <Figure stacked label="Average" value={report.figures.average} decimals={1} />
        <Figure stacked label="Readings" value={report.count} />
      </dl>

      <figure className="mt-7">
        <figcaption className="text-sm text-muted">
          {report.pointsLabel}, in {UNIT}
        </figcaption>
        <div aria-hidden className="relative mt-2 mr-2 ml-9 h-44 sm:h-60">
          {GRID_LINES.map((value) => (
            <div
              key={value}
              className="absolute inset-x-0 border-t border-line text-sm text-muted tabular-nums"
              style={{ top: `${topOf(value)}%` }}
            >
              <span className="absolute -left-9 -translate-y-1/2">{value}</span>
            </div>
          ))}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 size-full overflow-visible"
          >
            <m.path
              initial={false}
              animate={{ d: toPath(report.points) }}
              transition={{ duration: reducedMotion ? 0 : DURATION.slow, ease: EASE_ARRIVE }}
              fill="none"
              stroke="var(--primary)"
              strokeWidth="3"
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          {/* A new key fades the dots in once the line has reached its new shape. */}
          <m.div
            key={selected}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: DURATION.base, delay: DURATION.base }}
          >
            {report.points.map((value, index) => (
              <span
                key={index}
                className="absolute size-2.5 -translate-1/2 rounded-full border-2 border-primary bg-canvas"
                style={{
                  left: `${(index / (report.points.length - 1)) * 100}%`,
                  top: `${topOf(value)}%`,
                }}
              />
            ))}
          </m.div>
        </div>
        <div aria-hidden className="mt-2 mr-2 ml-9 flex justify-between text-sm text-muted">
          <span>{report.start}</span>
          <span>{report.end}</span>
        </div>
      </figure>
    </div>
  );
}

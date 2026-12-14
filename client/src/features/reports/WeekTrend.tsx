import { UNIT } from '../../constants/readings';
import type { DayAverage } from '../../types';
import { formatDate, formatWeekday } from '../../utils/dates';

const WIDTH = 100;
const HEIGHT = 100;

interface WeekTrendProps {
  week: DayAverage[];
  /** Adds the numbers and the names of the days. */
  detailed?: boolean;
}

/** The average of each of the last 7 days. Days without readings leave a gap. */
export function WeekTrend({ week, detailed = false }: WeekTrendProps) {
  const averages = week.flatMap((day) => (day.average === null ? [] : [day.average]));
  // A quiet week stays flat instead of filling the whole height.
  const middle = averages.length ? (Math.max(...averages) + Math.min(...averages)) / 2 : 0;
  const span = Math.max(40, Math.max(...averages, middle) - Math.min(...averages, middle));
  const points = week.map((day, index) => ({
    ...day,
    x: ((index + 0.5) / week.length) * WIDTH,
    y: day.average === null ? null : (0.5 - (day.average - middle) / span) * HEIGHT,
  }));
  // Only days next to each other are joined.
  const lines = points.slice(1).flatMap((point, index) => {
    const previous = points[index]!;
    return previous.y === null || point.y === null ? [] : [{ from: previous, to: point }];
  });

  return (
    <div>
      <p className="sr-only">
        {averages.length === 0
          ? 'No readings in the last 7 days.'
          : `Averages in ${UNIT}: ${points
              .filter((point) => point.average !== null)
              .map((point) => `${formatDate(point.date)} ${point.average!.toFixed(1)}`)
              .join(', ')}.`}
      </p>
      <div aria-hidden className={detailed ? 'pt-9 pb-2' : 'py-1.5'}>
        <div className={`relative ${detailed ? 'h-24' : 'h-9'}`}>
          <svg
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            preserveAspectRatio="none"
            className="absolute inset-0 size-full overflow-visible"
          >
            {lines.map(({ from, to }) => (
              <line
                key={to.date}
                x1={from.x}
                y1={from.y!}
                x2={to.x}
                y2={to.y!}
                stroke="var(--primary)"
                strokeWidth={detailed ? 3 : 2}
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>
          {points.map((point) =>
            point.y === null ? null : (
              <span
                key={point.date}
                className={`absolute -translate-1/2 rounded-full ${
                  detailed ? 'size-3.5 border-3 border-primary bg-canvas' : 'size-1.5 bg-primary'
                }`}
                style={{ left: `${point.x}%`, top: `${point.y}%` }}
              >
                {detailed && (
                  <span className="absolute bottom-4 left-1/2 -translate-x-1/2 font-heading text-sm font-semibold tabular-nums">
                    {point.average!.toFixed(0)}
                  </span>
                )}
              </span>
            ),
          )}
        </div>
      </div>
      {detailed && (
        <div aria-hidden className="grid grid-cols-7 pt-3 text-center text-sm text-muted">
          {points.map((point, index) => (
            <span key={point.date} className={index === 6 ? 'font-semibold text-ink' : ''}>
              {index === 6 ? 'Today' : formatWeekday(point.date).slice(0, 3)}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

import { AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { Link } from 'react-router';
import { AnimatedNumber } from '../components/ui/AnimatedNumber';
import { LoadError } from '../components/ui/LoadError';
import { Skeleton } from '../components/ui/Skeleton';
import { SLOTS, UNIT } from '../constants/readings';
import { ROUTES } from '../constants/routes';
import { useActiveSession, useToday } from '../features/auth/session';
import { EditReadingDialog } from '../features/readings/EditReadingDialog';
import { WeekTrend } from '../features/reports/WeekTrend';
import { DayStage } from '../features/scene/DayStage';
import { greetingAt, slotIndexAt } from '../features/today/partOfDay';
import { useTodayOverview } from '../features/today/queries';
import { TodaySlot } from '../features/today/TodaySlot';
import { usePageTitle } from '../hooks/usePageTitle';
import type { Reading, Today } from '../types';
import { formatDate, formatWeekday, hourIn } from '../utils/dates';

export function TodayPage() {
  usePageTitle('Today');
  const { user, timezone } = useActiveSession();
  const today = useToday();
  const overview = useTodayOverview(today);
  const date = overview.data?.date ?? today;

  return (
    <>
      <h1 className="text-3xl font-extrabold tracking-tight wrap-anywhere sm:text-4xl">
        {greetingAt(hourIn(timezone))}, {user.name}
      </h1>
      <p className="mt-1 mb-6 text-lg text-muted">
        {formatWeekday(date)}, {formatDate(date)}
      </p>

      {overview.isPending && <Skeleton className="h-130" />}
      {overview.isError && (
        <LoadError error={overview.error} onRetry={() => void overview.refetch()} />
      )}
      {overview.data && <Overview key={date} overview={overview.data} />}
    </>
  );
}

function Overview({ overview }: { overview: Today }) {
  const { timezone } = useActiveSession();
  const [active, setActive] = useState(() => slotIndexAt(hourIn(timezone)));
  const [editing, setEditing] = useState<Reading>();
  const readings = SLOTS.map((slot) => overview.readings.find((found) => found.slot === slot));
  const hasWeek = overview.week.some((day) => day.count > 0);

  return (
    <>
      <div className="overflow-hidden rounded-xl border border-line">
        <DayStage
          values={readings.map((reading) => reading?.value ?? null)}
          active={active}
          onActivate={setActive}
          className="h-64 sm:h-80"
        />
        <div className="grid divide-y divide-line border-t-8 border-[var(--table)] sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
          {SLOTS.map((slot, index) => (
            <div key={slot} className="p-4 sm:p-5">
              <TodaySlot
                slot={slot}
                today={overview.date}
                reading={readings[index]}
                onEdit={setEditing}
                onFocus={() => setActive(index)}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.9fr_1fr] lg:gap-14">
        <section>
          <h2 className="text-2xl">Your last 7 days</h2>
          <p className="text-muted">Average of each day, in {UNIT}.</p>
          {hasWeek ? (
            <WeekTrend week={overview.week} detailed />
          ) : (
            <p className="mt-4 border-y border-line py-5 text-muted">
              Your trend starts with the first reading you save.
            </p>
          )}
        </section>
        <section data-tone="dark" className="self-start rounded-xl bg-night p-6 text-on-dark">
          <h2 className="text-lg font-medium text-on-dark-muted">Days in a row</h2>
          <p className="mt-1 font-heading text-6xl leading-none font-extrabold tabular-nums">
            <AnimatedNumber value={overview.daysInARow} />
          </p>
          <p className="mt-3 text-on-dark-muted">
            {overview.daysInARow === 0
              ? 'One reading today starts a new row.'
              : 'Days with at least one reading, without a gap.'}
          </p>
          <Link
            to={ROUTES.reports}
            className="mt-4 inline-flex min-h-11 items-center font-heading font-semibold underline underline-offset-4"
          >
            Open your reports
          </Link>
        </section>
      </div>

      <AnimatePresence>
        {editing && <EditReadingDialog reading={editing} onClose={() => setEditing(undefined)} />}
      </AnimatePresence>
    </>
  );
}

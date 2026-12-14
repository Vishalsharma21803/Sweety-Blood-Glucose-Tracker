import { lazy, Suspense, useState, type ReactNode } from 'react';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { Field } from '../../components/ui/Field';
import { LoadError } from '../../components/ui/LoadError';
import { Skeleton } from '../../components/ui/Skeleton';
import { MESSAGES } from '../../constants/messages';
import { MIN_DATE, UNIT } from '../../constants/readings';
import type { ReportType, Target } from '../../types';
import { addDays, endOfPreviousMonth } from '../../utils/dates';
import { SlotTile } from '../scene/SlotTile';
import { DailyReadings } from './DailyReadings';
import { useChart, useReport } from './queries';
import { MonthComparison } from './MonthComparison';
import { ReportSummary } from './ReportSummary';

// The chart library is large, so it is loaded only when a report is opened.
const MonthChart = lazy(() => import('./MonthChart'));

const REPORTS: { type: ReportType; title: string }[] = [
  { type: 'daily', title: 'Daily' },
  { type: 'month-to-date', title: 'Month to date' },
  { type: 'monthly', title: 'Monthly' },
];

interface ReportsViewProps {
  /** API path of the reports: the user's own, or one patient's. */
  basePath: string;
  today: string;
  target: Target | null;
  /** Lets the patient change the target. Left out for doctors. */
  targetControl?: ReactNode;
}

export function ReportsView({ basePath, today, target, targetControl }: ReportsViewProps) {
  // Both are empty until the user picks a date. Until then the reports follow today.
  const [typedDate, setTypedDate] = useState<string>();
  const [validDate, setValidDate] = useState<string>();
  const inputDate = typedDate ?? today;
  const date = validDate ?? today;
  const error = getDateError(inputDate, today);

  const quickDates = [
    { label: 'Today', date: today },
    { label: 'Yesterday', date: addDays(today, -1) },
    { label: 'End of last month', date: endOfPreviousMonth(today) },
  ];

  function handleDateChange(next: string) {
    setTypedDate(next);
    // Keep showing the last valid report while a date is half typed.
    if (!getDateError(next, today)) setValidDate(next);
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-start gap-x-6 gap-y-4">
        <div className="w-60">
          <Field
            label="Report date"
            type="date"
            min={MIN_DATE}
            max={today}
            value={inputDate}
            onChange={(event) => handleDateChange(event.target.value)}
            error={error}
          />
        </div>
        <div role="group" aria-label="Quick dates" className="flex flex-wrap gap-2 sm:pt-7.5">
          {quickDates.map((quick) => (
            <Button
              key={quick.label}
              variant={quick.date === date ? 'primary' : 'secondary'}
              aria-pressed={quick.date === date}
              onClick={() => handleDateChange(quick.date)}
            >
              {quick.label}
            </Button>
          ))}
        </div>
      </div>

      <div className="divide-y divide-line border-y border-line">
        {REPORTS.map(({ type, title }) => (
          <ReportSection key={type} basePath={basePath} type={type} title={title} date={date} />
        ))}
        <MonthComparison basePath={basePath} date={date} />
      </div>

      <div className="grid gap-10 lg:grid-cols-[17rem_1fr] lg:gap-14">
        <DailySection basePath={basePath} date={date} />
        <ChartSection
          basePath={basePath}
          date={date}
          target={target}
          targetControl={targetControl}
        />
      </div>
    </div>
  );
}

function getDateError(date: string, today: string): string | undefined {
  if (date < MIN_DATE) return MESSAGES.dateInvalid;
  if (date > today) return MESSAGES.dateFuture;
  return undefined;
}

interface SectionProps {
  basePath: string;
  date: string;
}

function ReportSection({
  basePath,
  date,
  type,
  title,
}: SectionProps & { type: ReportType; title: string }) {
  const report = useReport(basePath, type, date);
  if (report.isPending) return <Skeleton className="my-5 h-16" />;
  if (report.isError) {
    return (
      <div className="py-5">
        <LoadError error={report.error} onRetry={() => void report.refetch()} />
      </div>
    );
  }
  return <ReportSummary title={title} report={report.data} />;
}

function DailySection({ basePath, date }: SectionProps) {
  const { data } = useReport(basePath, 'daily', date);
  // Loading and errors are already shown by the daily summary above.
  if (!data?.readings) return <div />;
  return <DailyReadings date={data.from} readings={data.readings} />;
}

function ChartSection({
  basePath,
  date,
  target,
  targetControl,
}: SectionProps & Pick<ReportsViewProps, 'target' | 'targetControl'>) {
  const chart = useChart(basePath, date);
  return (
    <section className="min-w-0">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl">Readings over the month</h2>
          <p className="text-muted">From the 1st to the selected date, in {UNIT}.</p>
        </div>
        {targetControl}
      </div>
      {chart.isPending && <Skeleton className="h-90" />}
      {chart.isError && <LoadError error={chart.error} onRetry={() => void chart.refetch()} />}
      {chart.data?.readings.length === 0 && (
        <EmptyState picture={<SlotTile slot="after_breakfast" />} title="Nothing to draw yet">
          The chart appears once there is a reading in this period.
        </EmptyState>
      )}
      {chart.data && chart.data.readings.length > 0 && (
        <Suspense fallback={<Skeleton className="h-90" />}>
          <MonthChart data={chart.data} target={target} />
        </Suspense>
      )}
    </section>
  );
}

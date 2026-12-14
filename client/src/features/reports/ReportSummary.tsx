import { AnimatedNumber } from '../../components/ui/AnimatedNumber';
import { UNIT } from '../../constants/readings';
import type { Report } from '../../types';
import { formatRange } from '../../utils/dates';

interface ReportSummaryProps {
  title: string;
  report: Report;
}

export function ReportSummary({ title, report }: ReportSummaryProps) {
  const figures = [
    { label: 'Highest', value: report.highest, unit: UNIT },
    { label: 'Lowest', value: report.lowest, unit: UNIT },
    { label: 'Average', value: report.average, decimals: 1, unit: UNIT },
    { label: 'Readings', value: report.count },
  ];

  return (
    <section className="grid gap-4 py-5 lg:grid-cols-[14rem_1fr] lg:items-center lg:gap-6">
      <div>
        <h2 className="text-lg">{title}</h2>
        <p className="text-muted">{formatRange(report.from, report.to)}</p>
      </div>
      {report.count === 0 ? (
        <p className="text-muted">No readings in this period yet.</p>
      ) : (
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
          {figures.map((figure) => (
            <div key={figure.label}>
              <dt className="text-sm text-muted">{figure.label}</dt>
              <dd className="whitespace-nowrap tabular-nums">
                <span className="font-heading text-3xl font-bold">
                  <AnimatedNumber value={figure.value ?? 0} decimals={figure.decimals} />
                </span>
                {figure.unit && <span className="ml-1 text-sm text-muted">{figure.unit}</span>}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}

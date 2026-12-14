import { UNIT } from '../../constants/readings';
import { formatRange } from '../../utils/dates';
import { useReport } from './queries';

/** Compares two averages in plain numbers. It says nothing about which one is better. */
export function MonthComparison({ basePath, date }: { basePath: string; date: string }) {
  const month = useReport(basePath, 'month-to-date', date).data;
  const monthBefore = useReport(basePath, 'monthly', date).data;
  if (typeof month?.average !== 'number' || typeof monthBefore?.average !== 'number') return null;

  const difference = Math.abs(month.average - monthBefore.average).toFixed(1);
  return (
    <p className="py-5">
      The average for {formatRange(month.from, month.to)} is{' '}
      {difference === '0.0' ? (
        'the same as the month before.'
      ) : (
        <>
          <strong className="font-heading whitespace-nowrap">
            {difference} {UNIT} {month.average > monthBefore.average ? 'higher' : 'lower'}
          </strong>{' '}
          than the month before.
        </>
      )}
    </p>
  );
}

import { UNIT } from '../../constants/readings';
import { useReport } from './queries';

/** Compares two averages in plain numbers. It says nothing about which one is better. */
export function MonthComparison({ basePath, date }: { basePath: string; date: string }) {
  const monthSoFar = useReport(basePath, 'month-to-date', date).data?.average;
  const monthBefore = useReport(basePath, 'monthly', date).data?.average;
  if (typeof monthSoFar !== 'number' || typeof monthBefore !== 'number') return null;

  const difference = Math.abs(monthSoFar - monthBefore).toFixed(1);
  return (
    <p className="py-5">
      {difference === '0.0' ? (
        'The average of this month so far is the same as the month before.'
      ) : (
        <>
          The average of this month so far is{' '}
          <strong className="font-heading whitespace-nowrap">
            {difference} {UNIT} {monthSoFar > monthBefore ? 'higher' : 'lower'}
          </strong>{' '}
          than the month before.
        </>
      )}
    </p>
  );
}

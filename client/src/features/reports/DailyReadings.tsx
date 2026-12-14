import { SLOT_LABELS, UNIT } from '../../constants/readings';
import { SlotIcon } from '../scene/SlotIcon';
import type { Reading } from '../../types';
import { formatDate } from '../../utils/dates';

export function DailyReadings({ date, readings }: { date: string; readings: Reading[] }) {
  return (
    <section>
      <h2 className="mb-3 text-xl">Readings on {formatDate(date)}</h2>
      {readings.length === 0 ? (
        <p className="border-y border-line py-5 text-muted">
          Nothing was recorded on this day. Choose another date to see its readings.
        </p>
      ) : (
        <table className="w-full max-w-xl">
          <thead>
            <tr className="border-b border-control text-left text-sm text-muted">
              <th scope="col" className="py-2 font-medium">
                Time of day
              </th>
              <th scope="col" className="py-2 text-right font-medium">
                Value ({UNIT})
              </th>
            </tr>
          </thead>
          <tbody>
            {readings.map((reading) => (
              <tr key={reading.id} className="border-b border-line">
                <td className="py-2">
                  <span className="flex items-center gap-3">
                    <SlotIcon slot={reading.slot} />
                    {SLOT_LABELS[reading.slot]}
                  </span>
                </td>
                <td className="py-3 text-right font-heading text-lg font-semibold tabular-nums">
                  {reading.value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

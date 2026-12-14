import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Symbols,
  Tooltip,
  XAxis,
  YAxis,
  type SymbolType,
} from 'recharts';
import { SLOT_LABELS, SLOTS, UNIT, type Slot } from '../../constants/readings';
import type { ChartData } from '../../types';
import { formatDate, formatDay, formatRange } from '../../utils/dates';
import { toChartDays } from './chartData';

/** Each line has its own marker shape, so it can be told apart without colour. */
const STYLES: Record<Slot, { color: string; shape: SymbolType }> = {
  morning: { color: 'var(--slot-morning)', shape: 'circle' },
  after_breakfast: { color: 'var(--slot-breakfast)', shape: 'triangle' },
  after_lunch: { color: 'var(--slot-lunch)', shape: 'square' },
  after_dinner: { color: 'var(--slot-dinner)', shape: 'diamond' },
};

const MARKER_AREA = 56;

function Marker({ slot, cx, cy }: { slot: Slot; cx?: number; cy?: number | null }) {
  if (cx === undefined || cy === undefined || cy === null) return null;
  const { color, shape } = STYLES[slot];
  return (
    <Symbols cx={cx} cy={cy} type={shape} size={MARKER_AREA} fill={color} stroke="var(--canvas)" />
  );
}

function ChartLegend() {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1 pb-4 text-sm">
      {SLOTS.map((slot) => (
        <li key={slot} className="flex items-center gap-2">
          <svg aria-hidden width="22" height="12">
            <line x1="0" x2="22" y1="6" y2="6" stroke={STYLES[slot].color} strokeWidth="2" />
            <Marker slot={slot} cx={11} cy={6} />
          </svg>
          {SLOT_LABELS[slot]}
        </li>
      ))}
    </ul>
  );
}

export default function MonthChart({ data }: { data: ChartData }) {
  return (
    <figure>
      <figcaption className="sr-only">
        Line chart of readings in {UNIT}, {formatRange(data.from, data.to)}, with one line for each
        time of day.
      </figcaption>
      <ResponsiveContainer width="100%" height={360}>
        <LineChart data={toChartDays(data)} margin={{ top: 4, right: 12, bottom: 4, left: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--line)" />
          <XAxis
            dataKey="date"
            tickFormatter={formatDay}
            minTickGap={28}
            tickLine={false}
            stroke="var(--control)"
            tick={{ fill: 'var(--muted)', fontSize: 13 }}
          />
          <YAxis
            width={44}
            domain={[
              (min: number) => Math.max(0, Math.floor(min / 20) * 20 - 20),
              (max: number) => Math.ceil(max / 20) * 20 + 20,
            ]}
            tickLine={false}
            axisLine={false}
            tick={{ fill: 'var(--muted)', fontSize: 13 }}
          />
          <Tooltip
            labelFormatter={(label) => formatDate(String(label))}
            formatter={(value) => `${value} ${UNIT}`}
            cursor={{ stroke: 'var(--control)' }}
            itemStyle={{ color: 'var(--ink)' }}
            contentStyle={{
              background: 'var(--canvas)',
              border: '1px solid var(--control)',
              borderRadius: 6,
            }}
          />
          <Legend verticalAlign="top" content={<ChartLegend />} />
          {SLOTS.map((slot) => (
            <Line
              key={slot}
              dataKey={slot}
              name={SLOT_LABELS[slot]}
              stroke={STYLES[slot].color}
              strokeWidth={2}
              isAnimationActive={false}
              dot={({ key, cx, cy }) => <Marker key={key} slot={slot} cx={cx} cy={cy} />}
              activeDot={({ cx, cy }) => <Marker slot={slot} cx={cx} cy={cy} />}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </figure>
  );
}

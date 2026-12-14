import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceArea,
  ResponsiveContainer,
  Symbols,
  Tooltip,
  XAxis,
  YAxis,
  type SymbolType,
} from 'recharts';
import { useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { DURATION } from '../../constants/motion';
import { SLOT_LABELS, SLOTS, UNIT, type Slot } from '../../constants/readings';
import type { ChartData, Target } from '../../types';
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

interface ChartLegendProps {
  shown: Slot[];
  onToggle: (slot: Slot) => void;
  target: Target | null;
}

/** Names each line and switches it on or off. */
function ChartLegend({ shown, onToggle, target }: ChartLegendProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 pb-4 text-sm">
      {SLOTS.map((slot) => (
        <button
          key={slot}
          type="button"
          aria-pressed={shown.includes(slot)}
          // The last line stays, because an empty chart helps nobody.
          disabled={shown.length === 1 && shown[0] === slot}
          onClick={() => onToggle(slot)}
          className="flex min-h-11 items-center gap-2 rounded-md border border-control px-3 font-medium transition-colors duration-120 not-aria-pressed:border-line not-aria-pressed:text-muted not-aria-pressed:line-through hover:bg-surface"
        >
          <svg aria-hidden width="22" height="12">
            <line x1="0" x2="22" y1="6" y2="6" stroke={STYLES[slot].color} strokeWidth="2" />
            <Marker slot={slot} cx={11} cy={6} />
          </svg>
          {SLOT_LABELS[slot]}
        </button>
      ))}
      {target && (
        <span className="flex items-center gap-2 px-1">
          <span aria-hidden className="h-4 w-6 border-y border-dashed border-control bg-surface" />
          Your target, {target.low} to {target.high}
        </span>
      )}
    </div>
  );
}

interface MonthChartProps {
  data: ChartData;
  target: Target | null;
}

export default function MonthChart({ data, target }: MonthChartProps) {
  const reducedMotion = useReducedMotion();
  const [shown, setShown] = useState<Slot[]>([...SLOTS]);

  function handleToggle(slot: Slot) {
    setShown(shown.includes(slot) ? shown.filter((other) => other !== slot) : [...shown, slot]);
  }

  return (
    <figure>
      <figcaption className="sr-only">
        Line chart of readings in {UNIT}, {formatRange(data.from, data.to)}, with one line for each
        time of day.
      </figcaption>
      <ChartLegend shown={shown} onToggle={handleToggle} target={target} />
      <div className="h-90">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={toChartDays(data)} margin={{ top: 4, right: 12, bottom: 4, left: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--line)" />
            {target && (
              <ReferenceArea
                y1={target.low}
                y2={target.high}
                fill="var(--surface)"
                fillOpacity={1}
                stroke="var(--control)"
                strokeDasharray="4 4"
              />
            )}
            <XAxis
              dataKey="date"
              tickFormatter={formatDay}
              minTickGap={28}
              tickLine={false}
              stroke="var(--control)"
              tick={{ fill: 'var(--muted)', fontSize: '0.8125rem' }}
            />
            <YAxis
              width={44}
              domain={[
                (min: number) =>
                  Math.max(0, Math.floor(Math.min(min, target?.low ?? min) / 20) * 20 - 20),
                (max: number) => Math.ceil(Math.max(max, target?.high ?? max) / 20) * 20 + 20,
              ]}
              tickLine={false}
              axisLine={false}
              tick={{ fill: 'var(--muted)', fontSize: '0.8125rem' }}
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
            {SLOTS.map((slot) => (
              <Line
                key={slot}
                dataKey={slot}
                name={SLOT_LABELS[slot]}
                stroke={STYLES[slot].color}
                strokeWidth={2}
                hide={!shown.includes(slot)}
                isAnimationActive={!reducedMotion}
                animationDuration={DURATION.slow * 1000}
                animationEasing="ease-out"
                dot={({ key, cx, cy }) => <Marker key={key} slot={slot} cx={cx} cy={cy} />}
                activeDot={({ cx, cy }) => <Marker slot={slot} cx={cx} cy={cy} />}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}

import { AnimatedNumber } from './AnimatedNumber';

interface FigureProps {
  label: string;
  /** Undefined when there is nothing to show yet. */
  value?: number;
  decimals?: number;
  /** Puts the name above the number, for narrow places. */
  stacked?: boolean;
}

/** One number with its name. Use inside a dl. */
export function Figure({ label, value, decimals, stacked = false }: FigureProps) {
  return (
    <div className={stacked ? 'space-y-1.5' : 'flex items-baseline gap-2.5'}>
      <dt className="opacity-80">{label}</dt>
      <dd className="font-heading text-2xl leading-none font-bold tabular-nums sm:text-3xl">
        {value === undefined ? '–' : <AnimatedNumber value={value} decimals={decimals} />}
      </dd>
    </div>
  );
}

import type { Slot } from '../../constants/readings';

const HILLS: Record<Slot, { path: string; sky: string; hill: string }> = {
  morning: { path: 'M0 22Q45 4 100 20V40H0Z', sky: 'bg-dawn', hill: 'var(--dawn-hill)' },
  after_breakfast: { path: 'M0 20Q40 32 100 12V40H0Z', sky: 'bg-day', hill: 'var(--day-hill)' },
  after_lunch: { path: 'M0 12Q50 -2 100 18V40H0Z', sky: 'bg-noon', hill: 'var(--noon-hill)' },
  after_dinner: { path: 'M0 18Q40 34 100 16V40H0Z', sky: 'bg-night', hill: 'var(--night-hill)' },
};

/** The sky and hills behind one time of day. Fills its parent, which clips it. */
export function Sky({ slot }: { slot: Slot }) {
  const { path, sky, hill } = HILLS[slot];
  return (
    <div aria-hidden className={`absolute inset-0 ${sky}`}>
      {slot === 'after_dinner' && <Stars className="absolute inset-0 size-full" />}
      {/* Reaches into the next column, or the sky shows between two hills on some screen widths. */}
      <svg
        viewBox="0 0 100 40"
        preserveAspectRatio="none"
        className="absolute -left-px bottom-0 h-[34%] w-[calc(100%+2px)]"
      >
        <path d={path} fill={hill} />
      </svg>
    </div>
  );
}

export function Stars({ className }: { className: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 360 420"
      preserveAspectRatio="xMidYMin slice"
      fill="#f5efd8"
      className={className}
    >
      <circle cx="44" cy="52" r="2.5" />
      <circle cx="112" cy="26" r="1.8" />
      <circle cx="170" cy="88" r="2" />
      <circle cx="322" cy="44" r="2.5" />
      <circle cx="300" cy="150" r="1.8" />
      <circle cx="70" cy="140" r="1.8" />
      <circle cx="228" cy="30" r="1.8" />
      <circle cx="336" cy="214" r="2" />
    </svg>
  );
}

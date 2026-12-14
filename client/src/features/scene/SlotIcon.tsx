import { Coffee, MoonStar, Sunrise, Utensils, type LucideIcon } from 'lucide-react';
import type { Slot } from '../../constants/readings';

const ICONS: Record<Slot, { Icon: LucideIcon; colors: string }> = {
  morning: { Icon: Sunrise, colors: 'bg-dawn text-on-light' },
  after_breakfast: { Icon: Coffee, colors: 'bg-day text-on-light' },
  after_lunch: { Icon: Utensils, colors: 'bg-noon-deep text-on-dark' },
  after_dinner: { Icon: MoonStar, colors: 'bg-night text-on-dark' },
};

/** A small sign for one time of day. Always shown next to its name. */
export function SlotIcon({ slot }: { slot: Slot }) {
  const { Icon, colors } = ICONS[slot];
  return (
    <span aria-hidden className={`grid size-9 shrink-0 place-items-center rounded-lg ${colors}`}>
      <Icon className="size-5" />
    </span>
  );
}

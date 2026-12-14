import type { Slot } from '../../constants/readings';
import { Sky } from './Sky';
import { StillLife } from './StillLife';

/** One time of day as a small picture. Decoration only. */
export function SlotTile({ slot }: { slot: Slot }) {
  return (
    <div className="relative aspect-4/3 overflow-hidden rounded-lg">
      <Sky slot={slot} />
      <StillLife slot={slot} className="absolute bottom-0 left-1/2 w-[86%] -translate-x-1/2" />
    </div>
  );
}

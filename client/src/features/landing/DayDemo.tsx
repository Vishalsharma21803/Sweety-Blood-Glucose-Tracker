import { MoveVertical, Pause, Play } from 'lucide-react';
import { useRef, useState } from 'react';
import { SLOT_LABELS, SLOTS, UNIT } from '../../constants/readings';
import { summarise } from '../../utils/summarise';
import { DayStage } from '../scene/DayStage';
import { EXAMPLE_SCALE } from '../scene/stageGeometry';
import { useDayStory } from './useDayStory';

const EXAMPLE_DAY = [98, 142, 156, 121];

/** An example day that plays by itself until a visitor takes over. Nothing is sent or saved. */
export function DayDemo() {
  const ref = useRef<HTMLElement>(null);
  const story = useDayStory(ref);
  const [values, setValues] = useState(EXAMPLE_DAY);
  const [chosen, setChosen] = useState(0);
  const active = story.isPlaying ? story.slotIndex : chosen;
  const figures = summarise(values)!;

  function handleActivate(index: number) {
    story.pause();
    setChosen(index);
  }

  function handlePlayPause() {
    if (story.isPlaying) handleActivate(active);
    else story.play();
  }

  const PlayPauseIcon = story.isPlaying ? Pause : Play;

  return (
    <section ref={ref} aria-label="Example day">
      <div className="relative">
        <DayStage
          values={values}
          active={active}
          scale={EXAMPLE_SCALE}
          story={story.isPlaying ? { isMoonset: story.isMoonset } : undefined}
          figures={story.showsFigures ? figures : undefined}
          onActivate={handleActivate}
          onChange={(index, value) => setValues((previous) => previous.with(index, value))}
          className="h-88 sm:h-[clamp(22rem,calc(100svh-26rem),38rem)]"
        />
        {/* Centred, so it stays between the points when they are dragged to the top. */}
        <div className="pointer-events-none absolute inset-x-0 top-3 flex min-h-11 items-center justify-center gap-2 sm:top-4">
          {values === EXAMPLE_DAY && (
            <p className="flex items-center gap-1.5 rounded-full bg-white py-1.5 pr-3.5 pl-2.5 text-sm font-medium text-on-light">
              <MoveVertical aria-hidden className="size-4" />
              Example day. Drag any point.
            </p>
          )}
          {story.canPlay && (
            <button
              type="button"
              aria-label={story.isPlaying ? 'Pause the animation' : 'Play the animation'}
              onClick={handlePlayPause}
              className="pointer-events-auto grid size-11 place-items-center rounded-full bg-white text-on-light"
            >
              <PlayPauseIcon aria-hidden className="size-4.5 fill-current" strokeWidth={1.5} />
            </button>
          )}
        </div>
      </div>

      <ul aria-hidden className="grid grid-cols-4 bg-[var(--table)] py-3.5 sm:py-4">
        {SLOTS.map((slot, index) => (
          <li
            key={slot}
            className={`px-1 text-center font-heading text-[0.8125rem] leading-tight font-semibold transition-colors duration-220 sm:text-base ${
              index === active ? 'text-on-dark' : 'text-on-dark-muted/75'
            }`}
          >
            {SLOT_LABELS[slot]}
          </li>
        ))}
      </ul>

      <p className="sr-only">
        Highest {figures.highest}, lowest {figures.lowest}, average {figures.average.toFixed(1)}{' '}
        {UNIT}.
      </p>
    </section>
  );
}

import { useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import type { MotionValue } from 'motion/react';
import * as m from 'motion/react-m';
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { DURATION, EASE_ARRIVE, EASE_TRAVEL } from '../../constants/motion';
import { SLOT_LABELS, SLOTS, UNIT } from '../../constants/readings';
import { useElementSize } from '../../hooks/useElementSize';
import type { Figures } from '../../utils/summarise';
import { tween } from '../../utils/tween';
import { Sky } from './Sky';
import { StillLife } from './StillLife';
import { SunMoon } from './SunMoon';
import { getLinePath, getStageGeometry, REAL_SCALE, type StageScale } from './stageGeometry';

/** Before the left edge of the sky, where the sun starts to rise. */
const BEFORE_SUNRISE = -0.9;

/** Beyond the right edge, where the moon is out of sight. */
const AFTER_MOONSET = 3.8;

/** How much of the line is drawn when it reaches a slot, from 0 to 1. */
const shareAtSlot = (index: number) => (index + 0.5) / SLOTS.length;

/** Any visible height works for a slot that is still empty. */
const PLACEHOLDER = 110;

interface DayStageProps {
  /** One value for each slot, in the order of the day. Null when there is none. */
  values: (number | null)[];
  /** Index of the selected slot. The sun or moon stands above it. */
  active: number;
  scale?: StageScale;
  /** Plays the day: the line is drawn up to the active slot only. Leave out for a finished day. */
  story?: { isMoonset: boolean };
  /** Marks the highest and lowest point and draws the average. */
  figures?: Figures;
  onActivate?: (index: number) => void;
  /** Makes the points sliders. Called with whole numbers. */
  onChange?: (index: number, value: number) => void;
  className?: string;
}

/**
 * One day as a landscape, with a line through its readings. Without `onChange`
 * it is only a picture, so always show the same values as text next to it.
 */
export function DayStage({
  values,
  active,
  scale = REAL_SCALE,
  story,
  figures,
  onActivate,
  onChange,
  className = '',
}: DayStageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { width, height } = useElementSize(ref);
  const geometry = useMemo(() => getStageGeometry(width, height, scale), [width, height, scale]);
  const reducedMotion = useReducedMotion();
  const isMoonset = story?.isMoonset ?? false;
  const travelDuration = story ? DURATION.story : DURATION.scene;

  const drawn = useMotionValue(story ? 0 : 1);
  const time = useMotionValue(story ? BEFORE_SUNRISE : active);
  const dragged = useRef<number>(undefined);
  const heights = [
    useMotionValue(values[0] ?? PLACEHOLDER),
    useMotionValue(values[1] ?? PLACEHOLDER),
    useMotionValue(values[2] ?? PLACEHOLDER),
    useMotionValue(values[3] ?? PLACEHOLDER),
  ];

  const drawnTo = story ? shareAtSlot(active) : 1;
  useEffect(() => {
    if (reducedMotion) {
      drawn.set(drawnTo);
      return;
    }
    // While the moon sets, the line only fades.
    if (isMoonset || drawnTo === drawn.get()) return;
    return tween({
      // A new day starts with an empty sky.
      from: drawnTo < drawn.get() ? 0 : drawn.get(),
      to: drawnTo,
      duration: travelDuration,
      ease: EASE_TRAVEL,
      onUpdate: (next) => drawn.set(next),
    });
  }, [drawn, drawnTo, isMoonset, travelDuration, reducedMotion]);

  // Starts from wherever the sun is, so a new choice halfway never makes it jump.
  const sunGoesTo = isMoonset ? AFTER_MOONSET : active;
  const isNextDay = story !== undefined && !isMoonset;
  useEffect(() => {
    if (reducedMotion) {
      time.set(sunGoesTo);
      return;
    }
    return tween({
      // After moonset the next day starts on the left.
      from: isNextDay && time.get() > SLOTS.length - 1 ? BEFORE_SUNRISE : time.get(),
      to: sunGoesTo,
      duration: travelDuration,
      ease: EASE_TRAVEL,
      onUpdate: (next) => time.set(next),
    });
  }, [sunGoesTo, isNextDay, time, travelDuration, reducedMotion]);

  const stopMoving = useRef<(() => void)[]>([]);

  function settle(index: number) {
    const value = values[index];
    const shown = heights[index]!;
    stopMoving.current[index]?.();
    if (value === null || value === undefined) return;
    if (reducedMotion) {
      shown.set(value);
      return;
    }
    stopMoving.current[index] = tween({
      from: shown.get(),
      to: value,
      duration: DURATION.slow,
      ease: EASE_ARRIVE,
      onUpdate: (next) => shown.set(next),
    });
  }

  useEffect(() => {
    values.forEach((_, index) => {
      // A point under the finger already shows its value.
      if (dragged.current !== index) settle(index);
    });
    // Only new values move the points.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values.join()]);

  const line = useTransform(() =>
    getLinePath(
      heights.flatMap((value, index) => {
        // Read every height, so the line follows a value that is added later too.
        const y = geometry.yOfValue(value.get());
        return values[index] === null ? [] : [{ x: geometry.xOfSlot(index), y }];
      }),
      drawn.get() * width,
    ),
  );

  function handleDrag(index: number, event: PointerEvent<HTMLElement>) {
    const top = ref.current!.getBoundingClientRect().top;
    const value = geometry.valueOfY(event.clientY - top);
    heights[index]!.set(value);
    onChange?.(index, Math.round(value));
  }

  return (
    <div
      ref={ref}
      aria-hidden={!onChange}
      className={`relative grid grid-cols-4 overflow-hidden ${className}`}
    >
      {SLOTS.map((slot, index) => (
        <div
          key={slot}
          onClick={onActivate && (() => onActivate(index))}
          className={`relative ${onActivate ? 'cursor-pointer' : ''}`}
        >
          <Sky slot={slot} />
        </div>
      ))}

      <SunMoon size={geometry.sunSize} time={time} positionAt={geometry.sunPosition} />

      {SLOTS.map((slot, index) => (
        <StillLife
          key={slot}
          slot={slot}
          meterValue={values[0]}
          className={`pointer-events-none absolute bottom-0 -translate-x-1/2 overflow-visible ${
            index === active ? 'scene-active' : ''
          }`}
          style={{ width: geometry.stillLifeWidth, left: geometry.xOfSlot(index) }}
        />
      ))}

      <div
        className={`pointer-events-none absolute inset-0 transition-opacity duration-400 ${
          isMoonset ? 'opacity-0' : ''
        }`}
      >
        <AverageLine figures={figures} values={values} geometry={geometry} />

        <svg aria-hidden className="absolute inset-0 size-full" fill="none">
          <m.path
            d={line}
            stroke="#fff"
            strokeWidth="11"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <m.path
            d={line}
            stroke="#0f172a"
            strokeWidth="5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </svg>

        {SLOTS.map(
          (slot, index) =>
            values[index] !== null && (
              <StagePoint
                key={slot}
                x={geometry.xOfSlot(index)}
                height={heights[index]!}
                yOfValue={geometry.yOfValue}
                drawn={drawn}
                drawnAt={shareAtSlot(index)}
                isActive={index === active}
                tag={figures && getTag(index, values, figures)}
                slider={
                  onChange && {
                    label: SLOT_LABELS[slot],
                    value: values[index]!,
                    scale,
                    onFocus: () => onActivate?.(index),
                    onChange: (value) => onChange(index, value),
                    onDragStart: () => {
                      dragged.current = index;
                      stopMoving.current[index]?.();
                      onActivate?.(index);
                    },
                    onDrag: (event) => handleDrag(index, event),
                    onDragEnd: () => {
                      dragged.current = undefined;
                      settle(index);
                    },
                  }
                }
              />
            ),
        )}
      </div>
    </div>
  );
}

function getTag(index: number, values: (number | null)[], figures: Figures) {
  if (figures.highest === figures.lowest) return undefined;
  if (index === values.indexOf(figures.highest)) return 'Highest';
  if (index === values.indexOf(figures.lowest)) return 'Lowest';
  return undefined;
}

interface AverageLineProps {
  figures?: Figures;
  values: (number | null)[];
  geometry: ReturnType<typeof getStageGeometry>;
}

/** A dashed line across the day. Its label keeps clear of the line between the readings. */
function AverageLine({ figures, values, geometry }: AverageLineProps) {
  // Stays in place while it fades out.
  const [shown, setShown] = useState(figures);
  if (figures && figures !== shown) setShown(figures);
  if (!shown) return null;

  const y = geometry.yOfValue(shown.average);
  const middle = [values[1], values[2]].map((value) => geometry.yOfValue(value ?? shown.average));
  const isBelow = (middle[0]! + middle[1]!) / 2 <= y;

  return (
    <div
      aria-hidden
      className={`absolute inset-x-0 transition-opacity duration-400 ${figures ? '' : 'opacity-0'}`}
      style={{ top: y }}
    >
      <svg className="absolute inset-x-0 -top-px h-0.5 w-full" preserveAspectRatio="none">
        <line x2="100%" y1="1" y2="1" stroke="#0f172a" strokeWidth="2" />
        <line x2="100%" y1="1" y2="1" stroke="#fff" strokeWidth="2" strokeDasharray="8 8" />
      </svg>
      <span
        className={`absolute left-1/2 -translate-x-1/2 rounded-lg bg-[#0f172a] px-2 py-1.5 font-heading text-xs leading-none font-semibold whitespace-nowrap text-white tabular-nums sm:px-3 sm:text-sm ${
          isBelow ? 'top-2' : 'bottom-2'
        }`}
      >
        Average {shown.average.toFixed(1)}
      </span>
    </div>
  );
}

interface StagePointProps {
  x: number;
  /** The value on its way to a new place. */
  height: MotionValue<number>;
  yOfValue: (value: number) => number;
  drawn: MotionValue<number>;
  drawnAt: number;
  isActive: boolean;
  tag?: string;
  /** Leave out when the point cannot be moved. */
  slider?: {
    label: string;
    value: number;
    scale: StageScale;
    onFocus: () => void;
    onChange: (value: number) => void;
    onDragStart: () => void;
    onDrag: (event: PointerEvent<HTMLElement>) => void;
    onDragEnd: () => void;
  };
}

/** How far each key moves a point. */
const KEY_STEPS: Record<string, number> = {
  ArrowUp: 1,
  ArrowRight: 1,
  ArrowDown: -1,
  ArrowLeft: -1,
  PageUp: 10,
  PageDown: -10,
  Home: -Infinity,
  End: Infinity,
};

function getSliderProps(slider: NonNullable<StagePointProps['slider']>) {
  const { label, value, scale, onChange } = slider;
  const isHeld = (event: PointerEvent<HTMLElement>) =>
    event.currentTarget.hasPointerCapture(event.pointerId);

  return {
    role: 'slider',
    tabIndex: 0,
    'aria-label': label,
    'aria-orientation': 'vertical',
    'aria-valuemin': scale.lowest,
    'aria-valuemax': scale.highest,
    'aria-valuenow': value,
    'aria-valuetext': `${value} ${UNIT}`,
    onFocus: slider.onFocus,
    onKeyDown: (event: KeyboardEvent) => {
      const step = KEY_STEPS[event.key];
      if (step === undefined) return;
      event.preventDefault();
      onChange(Math.min(scale.highest, Math.max(scale.lowest, value + step)));
    },
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      slider.onDragStart();
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      if (isHeld(event)) slider.onDrag(event);
    },
    onLostPointerCapture: slider.onDragEnd,
  } as const;
}

function StagePoint({
  x,
  height,
  yOfValue,
  drawn,
  drawnAt,
  isActive,
  tag,
  slider,
}: StagePointProps) {
  const y = useTransform(() => yOfValue(height.get()));
  const text = useTransform(() => String(Math.round(height.get())));
  // Appears at the moment the tip of the line arrives.
  const opacity = useTransform(drawn, [drawnAt - 0.03, drawnAt], [0, 1]);

  return (
    <m.div
      style={{ x, y, opacity }}
      {...(slider && getSliderProps(slider))}
      className={`group absolute top-0 left-0 -m-7 grid size-14 place-items-center rounded-full ${
        slider
          ? 'pointer-events-auto cursor-grab touch-none outline-white focus-visible:shadow-[0_0_0_6px_#0f172a] active:cursor-grabbing'
          : ''
      }`}
    >
      <span
        className={`size-5.5 rounded-full border-6 border-[#0f172a] bg-white ring-3 ring-white transition-transform duration-200 ease-arrive ${
          isActive ? 'scale-125' : 'group-hover:scale-125'
        }`}
      />
      <span aria-hidden className="absolute bottom-12.5 font-heading leading-none font-bold">
        <span
          className={`absolute bottom-full left-1/2 mb-1 -translate-x-1/2 rounded-md bg-[#0f172a] px-2 py-1 text-xs font-semibold text-white transition-opacity duration-400 sm:text-sm ${
            tag ? '' : 'opacity-0'
          }`}
        >
          {tag}
        </span>
        <m.b className="block rounded-lg bg-white px-2 py-1.5 text-base leading-none text-[#0f172a] tabular-nums sm:px-3 sm:py-2 sm:text-lg">
          {text}
        </m.b>
      </span>
    </m.div>
  );
}

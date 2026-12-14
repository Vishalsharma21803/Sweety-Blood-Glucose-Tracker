import { useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import type { MotionValue } from 'motion/react';
import * as m from 'motion/react-m';
import { useEffect, useMemo, useRef, type PointerEvent } from 'react';
import { DURATION, EASE_ARRIVE, EASE_TRAVEL } from '../../constants/motion';
import { SLOTS } from '../../constants/readings';
import { useElementSize } from '../../hooks/useElementSize';
import { tween } from '../../utils/tween';
import { Sky } from './Sky';
import { StillLife } from './StillLife';
import { SunMoon } from './SunMoon';
import { getLinePath, getStageGeometry } from './stageGeometry';

/** Before the left edge of the sky, where the sun starts to rise. */
const BEFORE_SUNRISE = -0.9;

/** Any visible height works for a slot that is still empty. */
const PLACEHOLDER = 110;

interface DayStageProps {
  /** One value for each slot, in the order of the day. Null when there is none. */
  values: (number | null)[];
  /** Index of the selected slot. The sun or moon stands above it. */
  active: number;
  onActivate?: (index: number) => void;
  /** Lets people drag the points. Called with whole numbers. */
  onDrag?: (index: number, value: number) => void;
  /** Plays the sunrise and draws the line once. */
  intro?: boolean;
  className?: string;
}

/**
 * One day as a landscape, with a line through its readings. Hidden from screen
 * readers, so always show the same values as text or inputs next to it.
 */
export function DayStage({
  values,
  active,
  onActivate,
  onDrag,
  intro = false,
  className = '',
}: DayStageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { width, height } = useElementSize(ref);
  const geometry = useMemo(() => getStageGeometry(width, height), [width, height]);
  const reducedMotion = useReducedMotion();
  const playIntro = intro && !reducedMotion;

  const drawn = useMotionValue(playIntro ? 0 : 1);
  const time = useMotionValue(playIntro ? BEFORE_SUNRISE : active);
  const dragged = useRef<number>(undefined);
  const heights = [
    useMotionValue(values[0] ?? PLACEHOLDER),
    useMotionValue(values[1] ?? PLACEHOLDER),
    useMotionValue(values[2] ?? PLACEHOLDER),
    useMotionValue(values[3] ?? PLACEHOLDER),
  ];

  useEffect(() => {
    if (!playIntro) return;
    return tween({
      from: 0,
      to: 1,
      duration: DURATION.scene,
      ease: EASE_TRAVEL,
      onUpdate: (next) => drawn.set(next),
    });
  }, [drawn, playIntro]);

  // Starts from wherever the sun is, so a new choice halfway never makes it jump.
  useEffect(() => {
    if (reducedMotion) {
      time.set(active);
      return;
    }
    return tween({
      from: time.get(),
      to: active,
      duration: DURATION.scene,
      ease: EASE_TRAVEL,
      onUpdate: (next) => time.set(next),
    });
  }, [active, time, reducedMotion]);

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
    onDrag?.(index, Math.round(value));
  }

  return (
    <div ref={ref} aria-hidden className={`relative grid grid-cols-4 overflow-hidden ${className}`}>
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

      <svg className="pointer-events-none absolute inset-0 size-full" fill="none">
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
              value={heights[index]!}
              yOfValue={geometry.yOfValue}
              drawn={drawn}
              drawnAt={(index + 0.5) / SLOTS.length}
              isActive={index === active}
              drag={
                onDrag && {
                  onStart: () => {
                    dragged.current = index;
                    stopMoving.current[index]?.();
                    onActivate?.(index);
                  },
                  onMove: (event) => handleDrag(index, event),
                  onEnd: () => {
                    dragged.current = undefined;
                    settle(index);
                  },
                }
              }
            />
          ),
      )}
    </div>
  );
}

interface StagePointProps {
  x: number;
  value: MotionValue<number>;
  yOfValue: (value: number) => number;
  drawn: MotionValue<number>;
  /** How much of the line is drawn when it reaches this point, from 0 to 1. */
  drawnAt: number;
  isActive: boolean;
  drag?: {
    onStart: () => void;
    onMove: (event: PointerEvent<HTMLElement>) => void;
    onEnd: () => void;
  };
}

function StagePoint({ x, value, yOfValue, drawn, drawnAt, isActive, drag }: StagePointProps) {
  const y = useTransform(() => yOfValue(value.get()));
  const text = useTransform(() => String(Math.round(value.get())));
  // Appears at the moment the tip of the line arrives.
  const opacity = useTransform(drawn, [drawnAt - 0.02, drawnAt + 0.02], [0, 1]);
  const isHeld = (event: PointerEvent<HTMLElement>) =>
    event.currentTarget.hasPointerCapture(event.pointerId);

  return (
    <m.div
      style={{ x, y, opacity }}
      onPointerDown={
        drag &&
        ((event) => {
          event.preventDefault();
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.onStart();
        })
      }
      onPointerMove={drag && ((event) => isHeld(event) && drag.onMove(event))}
      onLostPointerCapture={drag && (() => drag.onEnd())}
      className={`group absolute top-0 left-0 -m-7 grid size-14 place-items-center rounded-full ${
        drag ? 'cursor-grab touch-none active:cursor-grabbing' : 'pointer-events-none'
      }`}
    >
      <span
        className={`size-5.5 rounded-full border-6 border-[#0f172a] bg-white ring-3 ring-white transition-transform duration-200 ease-arrive ${
          isActive ? 'scale-125' : 'group-hover:scale-125'
        }`}
      />
      <m.b className="absolute bottom-12.5 rounded-lg bg-white px-2 py-1.5 font-heading text-base leading-none font-bold text-[#0f172a] tabular-nums sm:px-3 sm:py-2 sm:text-lg">
        {text}
      </m.b>
    </m.div>
  );
}

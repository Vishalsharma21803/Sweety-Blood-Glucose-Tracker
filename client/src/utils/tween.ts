import { animateValue } from 'motion/react';

interface TweenOptions {
  from: number;
  to: number;
  /** Seconds. */
  duration: number;
  ease: readonly [number, number, number, number];
  onUpdate: (value: number) => void;
}

/** Moves a number over time. Much smaller than Motion's full `animate`. Returns a stop function. */
export function tween({ from, to, duration, ease, onUpdate }: TweenOptions): () => void {
  const animation = animateValue({
    keyframes: [from, to],
    duration: duration * 1000,
    ease: [...ease],
    onUpdate,
  });
  return () => animation.stop();
}

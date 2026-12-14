import { useReducedMotion } from 'motion/react';
import { useLayoutEffect, useRef } from 'react';
import { DURATION, EASE_ARRIVE } from '../../constants/motion';
import { tween } from '../../utils/tween';

interface AnimatedNumberProps {
  value: number;
  decimals?: number;
}

/** Counts to a new value. The first value appears at once, so nobody waits for it. */
export function AnimatedNumber({ value, decimals = 0 }: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  const reducedMotion = useReducedMotion();

  useLayoutEffect(() => {
    if (shown.current === value) return;
    const show = (next: number) => {
      shown.current = next;
      ref.current!.textContent = next.toFixed(decimals);
    };
    if (reducedMotion) {
      show(value);
      return;
    }
    show(shown.current);
    return tween({
      from: shown.current,
      to: value,
      duration: DURATION.slow,
      ease: EASE_ARRIVE,
      onUpdate: show,
    });
  }, [value, decimals, reducedMotion]);

  return <span ref={ref}>{value.toFixed(decimals)}</span>;
}

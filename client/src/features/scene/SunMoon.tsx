import { useTransform, type MotionValue } from 'motion/react';
import * as m from 'motion/react-m';
import { useId } from 'react';
import type { Point } from './stageGeometry';

const SUN = '#ffb224';
const MOON = '#f5efd8';

interface SunMoonProps {
  size: number;
  /** A slot's index, or anything in between while it travels. */
  time: MotionValue<number>;
  positionAt: (time: number) => Point;
}

/** Crosses the sky on one curve and turns into the moon on its way into the night. */
export function SunMoon({ size, time, positionAt }: SunMoonProps) {
  const maskId = useId();
  const x = useTransform(() => positionAt(time.get()).x - size / 2);
  const y = useTransform(() => positionAt(time.get()).y - size / 2);
  const fill = useTransform(time, [2.3, 2.75], [SUN, MOON]);
  const shadowX = useTransform(time, [2.3, 2.9], [152, 74]);
  const shadowY = useTransform(time, [2.3, 2.9], [14, 36]);

  return (
    <m.svg
      aria-hidden
      viewBox="0 0 100 100"
      width={size}
      height={size}
      style={{ x, y }}
      className="pointer-events-none absolute top-0 left-0"
    >
      <mask id={maskId}>
        <rect width="100" height="100" fill="#fff" />
        <m.circle cx={shadowX} cy={shadowY} r="50" fill="#000" />
      </mask>
      <m.circle cx="50" cy="50" r="50" fill={fill} mask={`url(#${maskId})`} />
    </m.svg>
  );
}

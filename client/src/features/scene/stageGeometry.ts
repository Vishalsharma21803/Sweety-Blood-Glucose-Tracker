import { STILL_LIFE_HEIGHT, STILL_LIFE_WIDTH } from './StillLife';

export interface Point {
  x: number;
  y: number;
}

const COLUMNS = 4;

/** Values outside this range stay at the edge of the picture. */
const LOWEST_SHOWN = 60;
const HIGHEST_SHOWN = 300;

/** Room for the number above the highest point, and below the lowest one. */
const SPACE_ABOVE = 62;
const SPACE_BELOW = 34;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/**
 * Where everything sits on a stage of the given size, in pixels. The height of
 * a value is logarithmic, so that usual readings use most of the space. The
 * stage is a picture of the day. Exact figures are in the reports.
 */
export function getStageGeometry(width: number, height: number) {
  const column = width / COLUMNS;
  const stillLifeWidth = Math.min(
    column * (column < 200 ? 1.08 : 0.94),
    Math.max(270, column * 0.5),
    height * 0.4 * (STILL_LIFE_WIDTH / STILL_LIFE_HEIGHT),
  );
  const stillLifeHeight = (stillLifeWidth * STILL_LIFE_HEIGHT) / STILL_LIFE_WIDTH;
  const top = SPACE_ABOVE;
  const bottom = Math.max(top + 1, height - stillLifeHeight - SPACE_BELOW);
  const scale = (bottom - top) / Math.log(HIGHEST_SHOWN / LOWEST_SHOWN);

  return {
    stillLifeWidth,
    sunSize: Math.min(column * 0.62, height * 0.36),
    xOfSlot: (index: number) => column * (index + 0.5),
    yOfValue: (value: number) =>
      bottom - Math.log(clamp(value, LOWEST_SHOWN, HIGHEST_SHOWN) / LOWEST_SHOWN) * scale,
    valueOfY: (y: number) => LOWEST_SHOWN * Math.exp((bottom - clamp(y, top, bottom)) / scale),
    /** `time` is a slot's index, or anything in between. Highest just after lunch. */
    sunPosition: (time: number): Point => ({
      x: column * (time + 0.74),
      y: height * (0.2 + 0.0744 * (time - 2.2) ** 2),
    }),
  };
}

/** A line through the points, drawn from the left up to `endX`. */
export function getLinePath(points: Point[], endX: number): string {
  const [first, ...rest] = points;
  if (!first || endX < first.x) return '';
  let path = `M${first.x} ${first.y}`;
  let previous = first;
  for (const point of rest) {
    if (point.x > endX) {
      const part = (endX - previous.x) / (point.x - previous.x);
      return `${path}L${endX} ${previous.y + (point.y - previous.y) * part}`;
    }
    path += `L${point.x} ${point.y}`;
    previous = point;
  }
  return path;
}

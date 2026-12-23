/**
 * The wall as a place. From the side it is a row of straight stretches: upright, leaning out over
 * the volumes, steeper, a roof, and the last wall, upright again at the edge one climbs over. A
 * spot on it is (x, v, h): to the right, up along the wood, off the wood, in metres. The world's z
 * points out of the wall toward the eye. Nothing here draws.
 */
export type P3 = readonly [number, number, number];

export interface Stretch {
  /** degrees it leans out: 0 upright, 90 a ceiling */
  over: number;
  long: number;
  /** where along the wall it begins, and that point in the world */
  v: number;
  y: number;
  z: number;
}

const rad = (deg: number): number => (deg * Math.PI) / 180;

const PROFILE = [
  [0, 11],
  [14, 4.7],
  [32, 2.5],
  [84, 1.9],
  [14, 3.9],
  [0, 2],
] as const;

export const STRETCHES: readonly Stretch[] = PROFILE.reduce<Stretch[]>((row, [over, long]) => {
  const last = row.at(-1);
  const at = last ? endOf(last) : { v: 0, y: 0, z: 0 };
  return [...row, { over, long, ...at }];
}, []);

function endOf(s: Stretch): { v: number; y: number; z: number } {
  return { v: s.v + s.long, y: s.y + Math.cos(rad(s.over)) * s.long, z: s.z + Math.sin(rad(s.over)) * s.long };
}

/** the top edge */
export const TOP = endOf(STRETCHES[STRETCHES.length - 1]);
/** half the wall's width */
export const HALF = 9;

export const stretchAt = (v: number): Stretch => STRETCHES.find((s) => v < s.v + s.long) ?? STRETCHES[STRETCHES.length - 1];

export function spot(x: number, v: number, h = 0): P3 {
  const s = stretchAt(v);
  const [sin, cos] = [Math.sin(rad(s.over)), Math.cos(rad(s.over))];
  const d = v - s.v;
  return [x, s.y + cos * d - sin * h, s.z + sin * d + cos * h];
}

/** how far the wall reaches out at a height, for whoever has to keep clear of it */
export function reachAt(y: number): number {
  if (y >= TOP.y) return -Infinity;
  return Math.max(
    ...STRETCHES.map((s) => {
      const end = endOf(s);
      if (y < s.y || y > end.y) return -Infinity;
      return s.z + ((y - s.y) / Math.max(1e-6, end.y - s.y)) * (end.z - s.z);
    }),
  );
}

/** the wall from `v` up as the engine takes it: [degrees, centimetres], … */
export const engineWall = (v: number, long = 4): [number, number][] =>
  STRETCHES.filter((s) => s.v + s.long > v + 0.01 && s.v < v + long).map((s) => [s.over, (s.v + s.long - Math.max(v, s.v)) * 100]);

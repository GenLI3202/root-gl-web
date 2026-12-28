/**
 * The line of a run as it is drawn in the picture. A ride has thirty turns or more, and drawn as
 * they were they would be a frayed thread. So one broad bend of the drawing stands for a handful
 * of real ones: as many bends as the ride had rhythm, dense where it turned a lot, wide where it
 * swung wide, on the side of the ways it took. Where somebody fell the pencil makes a tangle.
 */
import { LODGE } from "../sim/map";
import { HILL } from "./hill";

export interface Spot {
  x: number;
  z: number;
  /** The board rode on stars here */
  stars?: boolean;
}

/** One point of a drawn line, and the place on the mountain it comes from */
export interface Dot {
  /** Across the sheet, -1 … 1, and from the summit (0) to the lodge (1) */
  u: number;
  v: number;
  /** Beside that, in heights of the sheet: the loops of a tangle */
  dx: number;
  dy: number;
  /** How thick the line is here, 1 as a rule */
  thick: number;
  /** Drawn with stars in it */
  stars: boolean;
  from: Spot;
}

/** Here a run is over: the lift's queue */
const DOWN = LODGE;
/** Half bends of a line from the summit to the lodge */
const BENDS = { least: 3, most: 7, whole: 5.4 } as const;
/** How far a bend swings, how far a way lies aside, how far the runs keep apart */
const SWING = 0.52;
const WAY = 0.26;
const APART = 0.06;
/** How round the bends are: at 0.5 a line crosses the slope level */
const ROUND = 0.36;
/** A tangle's size in heights of the sheet, its loops, its points */
const TANGLE = { size: 0.03, loops: 5, dots: 170, thin: 0.55 } as const;
const DOTS = 420;

const clamp = (t: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, t));
const smooth = (t: number): number => {
  const u = clamp(t, 0, 1);
  return u * u * (3 - 2 * u);
};

/** Every value as the mean of its neighbours, `wide` to each side */
function even(values: readonly number[], wide: number): number[] {
  const sums = [0];
  for (const v of values) sums.push(sums[sums.length - 1] + v);
  return values.map((_, i) => {
    const [a, b] = [Math.max(0, i - wide), Math.min(values.length, i + wide + 1)];
    return (sums[b] - sums[a]) / (b - a);
  });
}

/** Between points whose first numbers rise, without overshooting */
function curve(points: readonly (readonly [number, number])[]): (t: number) => number {
  const n = points.length;
  const slope = points
    .slice(1)
    .map(([x, y], i) => (y - points[i][1]) / Math.max(1e-6, x - points[i][0]));
  const lean = points.map((_, i) => {
    if (i === 0) return slope[0];
    if (i === n - 1) return slope[n - 2];
    const [a, b] = [slope[i - 1], slope[i]];
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  return (t) => {
    let i = 0;
    while (i < n - 2 && t > points[i + 1][0]) i++;
    const [[x0, y0], [x1, y1]] = [points[i], points[i + 1]];
    const h = Math.max(1e-6, x1 - x0);
    const s = clamp((t - x0) / h, 0, 1);
    const [s2, s3] = [s * s, s * s * s];
    return (
      y0 * (2 * s3 - 3 * s2 + 1) +
      lean[i] * h * (s3 - 2 * s2 + s) +
      y1 * (3 * s2 - 2 * s3) +
      lean[i + 1] * h * (s3 - s2)
    );
  };
}

interface Swing {
  v: number;
  /** Metres to the side at its widest, and which side */
  wide: number;
  side: number;
}

/** The turns of a ride: where it swung out farthest to each side of its way */
function swings(v: readonly number[], aside: readonly number[]): Swing[] {
  const found: Swing[] = [];
  for (let i = 0; i < v.length; i++) {
    if (Math.abs(aside[i]) < 0.35) continue;
    const side = Math.sign(aside[i]);
    const last = found[found.length - 1];
    if (last?.side === side) {
      if (Math.abs(aside[i]) > last.wide) Object.assign(last, { v: v[i], wide: Math.abs(aside[i]) });
    } else {
      found.push({ v: v[i], wide: Math.abs(aside[i]), side });
    }
  }
  return found;
}

/** Whether a run turned out to the left or the right first in the drawing */
export interface Run {
  dots: Dot[];
  first: number;
  /** Half bends from its beginning to its end */
  count: number;
}

/**
 * Draws one run. `marks`: where the board went, from the top down; `falls`: where it fell; `run`
 * 0 … 3; `before`: the runs drawn already, so that no two swing alike;
 * `ends`: where on the sheet the summit's and the lodge's doors are.
 */
export function drawRun(
  marks: readonly Spot[],
  falls: readonly Spot[],
  run: number,
  before: readonly Run[] = [],
  ends: readonly [number, number] = [0, 0.2],
): Run | null {
  const path = thin(marks);
  if (path.length < 8) return null;
  const v = path.map(({ z }) => clamp((HILL.summit - z) / (HILL.summit - DOWN), 0, 1));
  const x = even(path.map((p) => p.x), 1);
  const mean = even(even(x, 9), 9);
  const aside = x.map((at, i) => at - mean[i]);
  const [from, to] = [v[0], v[v.length - 1]];
  if (to - from < 0.03) return null;

  // So many real turns go into one drawn bend
  const found = swings(v, aside);
  const wish = clamp(Math.round((to - from) * BENDS.whole), 1, BENDS.most);
  let count = Math.max(to - from > 0.45 ? BENDS.least : 1, wish);
  let first = -(found[0]?.side ?? 1);
  if (first === before[before.length - 1]?.first) first = -first;
  while (before.some((b) => b.first === first && b.count === count)) count += 1;
  const knots: { v: number; wide: number }[] = [];
  for (let k = 0; k < count; k++) {
    const some = found.slice(
      Math.floor((k * found.length) / count),
      Math.floor(((k + 1) * found.length) / count),
    );
    const level = from + ((k + 0.5) / count) * (to - from);
    const real = some.length ? some.reduce((sum, s) => sum + s.v, 0) / some.length : level;
    const wide = some.length ? some.reduce((sum, s) => sum + s.wide, 0) / some.length : 0;
    knots.push({ v: level + (real - level) * 0.55, wide });
  }

  const turn = curve([
    [from, 0],
    ...knots.map((k, i) => [k.v, (i + 0.5) * Math.PI] as const),
    [to, count * Math.PI],
  ]);
  const wide = curve([
    [from - 0.01, knots[0].wide],
    ...knots.map((k) => [k.v, k.wide] as const),
    [to + 0.01, knots[count - 1].wide],
  ]);
  const ways = even(even(mean, 24), 24);
  const way = curve(v.length > 40 ? every(v, ways, 14) : [[from, ways[0]], [to, ways[ways.length - 1]]]);
  const at = (t: number): [number, number] => {
    const free = smooth(t / 0.16) * smooth((1 - t) / 0.21);
    const swing = SWING * (0.62 + 0.38 * clamp(wide(t) / 5, 0, 1)) * free;
    const angle = turn(t);
    const rate = Math.max(6, (turn(t + 0.004) - turn(t - 0.004)) / 0.008);
    const base = ends[0] + (ends[1] - ends[0]) * smooth(t);
    // One looks up the hill here: what was on the rider's right lies on the left
    const u = base + free * ((-way(t) / 50) * WAY + (run - 1.5) * APART) + first * swing * Math.sin(angle);
    const lift = smooth((t - from) / 0.05) * smooth((to - t) / 0.05);
    // It ends behind the lodge's roof, not in its door
    return [clamp(u, -0.86, 0.86), 0.965 * t - ((ROUND * lift) / rate) * Math.sin(2 * angle)];
  };

  const starry = (t: number): boolean => path[v.findIndex((at) => at >= t)]?.stars === true;
  const real = curve(every(v, x, 1));
  const place = (t: number): Spot => ({ x: real(t), z: HILL.summit - t * (HILL.summit - DOWN) });
  const dots: Dot[] = [];
  const holes = falls
    .map((f) => clamp((HILL.summit - f.z) / (HILL.summit - DOWN), from, to))
    .sort((a, b) => a - b);
  for (let i = 0; i <= DOTS; i++) {
    const t = from + ((to - from) * i) / DOTS;
    const [u, w] = at(t);
    const stars = starry(t);
    dots.push({ u, v: w, dx: 0, dy: 0, thick: 1, stars, from: place(t) });
    while (holes.length && (holes[0] <= t || i === DOTS)) {
      holes.shift();
      dots.push(...tangle(u, w, place(t), dots.length + run));
    }
  }
  return { dots, first, count };
}

/** Points that go down the hill, a metre and a half apart: a leaf may drift back a little */
function thin(marks: readonly Spot[]): Spot[] {
  const path: Spot[] = [];
  let low = Infinity;
  for (const mark of marks) {
    if (mark.z > low - 0.9) continue;
    path.push(mark);
    low = mark.z;
  }
  return path;
}

/** Every `step`-th point as a pair for a curve, the last one always */
function every(v: readonly number[], y: readonly number[], step: number): [number, number][] {
  const points: [number, number][] = [];
  for (let i = 0; i < v.length; i += step) points.push([v[i], y[i]]);
  points.push([v[v.length - 1] + 1e-4, y[y.length - 1]]);
  return points;
}

/** Loops that wander round a small ring, as a pencil goes when it is cross: out and back in */
function tangle(u: number, v: number, from: Spot, seed: number): Dot[] {
  const { size, loops, dots, thin } = TANGLE;
  const lean = (seed % 7) * 0.9;
  return Array.from({ length: dots }, (_, i) => {
    const t = (i + 1) / dots;
    const open = Math.min(1, Math.sin(Math.PI * t) * 4.2);
    const round = t * loops * 2 * Math.PI + lean;
    const slow = t * 2 * Math.PI - lean;
    const r = size * (1 + 0.16 * Math.sin(round * 0.43 + seed));
    return {
      ...{ u, v, from, stars: false },
      dx: r * open * (Math.cos(round) * 1.35 + Math.cos(slow) * 0.95),
      dy: r * open * (Math.sin(round) * 0.78 + Math.sin(slow) * 0.5),
      thick: 1 - (1 - thin) * open,
    };
  });
}

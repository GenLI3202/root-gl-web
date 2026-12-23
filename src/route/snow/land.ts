/**
 * The hill itself, as numbers: where the run goes, how high the snow lies, and where every stop
 * stands. The run falls away toward −z in a long S that shows from the summit to the valley; on it,
 * short swings from side to side, one stop at the outside of each. Metres; the hut's front door is
 * the origin and its floor is y 0.
 */
import { RUN_RIDERS, RUN_SLOPE } from "@/data/snow/run";
import type { SnowLevelId } from "@/data/snow/types";
import { curve } from "../track";

export interface LevelStops {
  id: SnowLevelId;
  stops: readonly string[];
}

export interface Place {
  kind: "warmup" | "stop" | "gate" | "stretch";
  /** the lesson, or the level whose gate it is */
  id: string;
  x: number;
  y: number;
  z: number;
  /** 1 on the right of the run, −1 on the left, 0 across it */
  side: -1 | 0 | 1;
  level: SnowLevelId;
}

export interface Land {
  places: readonly Place[];
  /** the long S at z, without the short swings */
  path(z: number): number;
  /** which way the long S goes at z, degrees: 0 straight down the hill, positive to the left */
  heading(z: number): number;
  /** the point so far to the right of and behind another, for someone who goes down the long S there */
  beside(x: number, z: number, right: number, back: number): [number, number];
  /** the middle of the run at z */
  middle(z: number): number;
  /** half the run's width at z, measured straight across the page */
  half(z: number): number;
  /** the height of the groomed snow at z */
  run(z: number): number;
  /** how deep the snow is cut off beside the run, on its left (−1) or right (1): the inside of a bend */
  cut(z: number, side: -1 | 1): number;
  /** the height of the snow anywhere */
  height(x: number, z: number): number;
  /** the last piece of the run, where the valley hut stands */
  end: number;
}

/** the back edge of the hut's deck */
export const DECK = -10.6;
/** the chairlift's line, to the right of the run */
export const LIFT_X = 22.5;
const FOOT = -17;
const FIRST = -25;
const STOP_GAP = 12;
const GATE_GAP = 9;
const RUNOUT = 37;
const SWING = 3.9;
const HALF = 4.1;
const PAD = 2.4;
const STEP = 0.25;
/** how wide the cut face beside the run is */
export const FACE = 0.5;
const DEEP = 1.7;
/** the long S: where it swings farthest, by lesson or by the gate after a level */
const BENDS: readonly (readonly [string, number])[] = [
  ["skate", -11],
  ["leaf", 9],
  ["chairlift", 12],
  ["draglift", 13],
  ["lift", 11.5],
  ["turn", -17],
  ["next", 10],
];
const LAST_BEND = 11;

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
export const ramp = (a: number, b: number, v: number): number => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** low hills: a few long waves on top of each other, the same every time */
const waves = (x: number, z: number): number =>
  Math.sin(x * 0.11 + z * 0.07) * 0.9 +
  Math.sin(x * 0.05 - z * 0.13 + 1.7) * 0.8 +
  Math.sin(x * 0.21 + z * 0.17 + 4.1) * 0.35;

/** the same curve looked up in a table: the hill asks for it some hundred thousand times */
function table(f: (z: number) => number, from: number, to: number): (z: number) => number {
  const n = Math.ceil((to - from) / STEP);
  const values = Float64Array.from({ length: n + 1 }, (_, i) => f(from + i * STEP));
  return (z) => {
    const t = (z - from) / STEP;
    if (t < 0 || t >= n) return f(z);
    const i = Math.floor(t);
    return values[i] + (values[i + 1] - values[i]) * (t - i);
  };
}

export function makeLand(levels: readonly LevelStops[]): Land {
  const outdoors = levels.filter((l) => l.id !== "lodge");
  const places: Omit<Place, "x" | "y">[] = [];
  let z = FIRST;
  let side: -1 | 1 = -1;
  const put = (kind: Place["kind"], id: string, level: SnowLevelId, across: boolean): void => {
    places.push({ kind, id, level, z, side: across ? 0 : side });
    if (!across) side = side === 1 ? -1 : 1;
  };
  put("warmup", "warmup", "flat", false);
  outdoors.forEach((level, i) => {
    level.stops.forEach((id, k) => {
      z -= k === 0 && i > 0 ? GATE_GAP : STOP_GAP;
      put("stop", id, level.id, false);
    });
    z -= GATE_GAP;
    put("gate", level.id, level.id, true);
  });
  z -= RUNOUT;
  put("stretch", "stretch", "next", false);
  const end = z - 3;

  const bends = BENDS.flatMap(([id, x]): [number, number][] => {
    const at = places.find((p) => p.id === id)?.z;
    return at === undefined ? [] : [[at, x]];
  });
  const knots: [number, number][] = [[end - 500, LAST_BEND], [end, LAST_BEND], ...bends.sort((a, b) => a[0] - b[0]), [FOOT - 4, 0], [40, 0]];
  const tabled = (f: (z: number) => number): ((z: number) => number) => table(f, end - 90, 30);
  const path = tabled(curve(knots.map((k) => k[0]), knots.map((k) => k[1])));
  const steep = (at: number): number => path(at + 0.5) - path(at - 0.5);
  const heading = (at: number): number => (Math.atan(steep(at)) * 180) / Math.PI;
  const beside = (x: number, at: number, right: number, back: number): [number, number] => {
    const a = Math.atan(steep(at));
    const [c, s] = [Math.cos(a), Math.sin(a)];
    return [x + right * c + back * s, at - right * s + back * c];
  };
  /* the short swings die out where the run ends in the open */
  const swinging = places.filter((p) => p.kind !== "stretch");
  const swing = tabled(curve(
    [end - 500, end - 60, z, ...[...swinging].reverse().map((p) => p.z), FOOT, DECK, 40],
    [0, 0, 0, ...[...swinging].reverse().map((p) => p.side * SWING), 0, 0, 0],
  ));
  const middle = (at: number): number => path(at) + swing(at);
  const half = tabled((at) => {
    const lean = middle(at + 0.5) - middle(at - 0.5);
    return (HALF + 3.5 * ramp(z + 26, end + 6, at)) * Math.min(1.7, Math.hypot(1, lean));
  });

  /* the slope along the run, added up from the top: nearly level at each stop, steeper in between */
  const slopeAt = (at: number): number => {
    if (at > DECK) return 0;
    if (at > FOOT) return 24;
    if (at < z + 22) return 2.5;
    let below = places.findIndex((p) => p.z <= at);
    if (below < 0) below = places.length - 1;
    const next = places[below];
    const base = RUN_RIDERS[next.id]?.slope ?? RUN_SLOPE[next.level];
    const near = Math.min(...places.slice(Math.max(0, below - 1), below + 1).map((p) => Math.abs(p.z - at)));
    return base * (0.3 + 1.25 * ramp(PAD - 0.6, PAD + 2.4, near));
  };
  const heights: number[] = [-0.15];
  const count = Math.ceil((DECK - end + 30) / STEP);
  for (let i = 1; i <= count; i += 1) {
    const s = slopeAt(DECK - (i - 0.5) * STEP);
    heights.push(heights[i - 1] - Math.tan((s * Math.PI) / 180) * STEP);
  }
  const run = (at: number): number => {
    const i = (DECK - at) / STEP;
    if (i <= 0) return heights[0];
    if (i >= count) return heights[count];
    const k = Math.floor(i);
    return heights[k] + (heights[k + 1] - heights[k]) * (i - k);
  };

  /** how far a side of the run is on the inside of its bend, 0 to 1 */
  const inside = (at: number, s: number): number => clamp01((-s * swing(at)) / SWING);
  const cut = (at: number, s: -1 | 1): number => DEEP * ramp(0.12, 0.8, inside(at, s)) * ramp(DECK, FOOT - 6, at);

  const height = (x: number, at: number): number => {
    const mid = middle(at);
    const off = Math.abs(x - mid) - half(at);
    const base = run(at);
    if (off <= 0) return base;
    const s = x > mid ? 1 : -1;
    const wild = ramp(DECK, FOOT - 6, at);
    const lodge = 1 - wild;
    const flatEnd = ramp(end + 42, end + 6, at);
    /* inside a bend the snow is cut off, outside it is banked up */
    const bank = -cut(at, s) * ramp(0, FACE, off) * (1 - 0.75 * ramp(5, 15, off)) + (1.2 * ramp(0.1, 0.9, inside(at, -s)) * wild + 0.5 * lodge) * ramp(0.2, 2.6, off);
    const rise = (11 * ramp(3, 34, off) + 16 * ramp(26, 95, off)) * (1 - 0.75 * lodge) * (1 - 0.8 * flatEnd * (1 - ramp(30, 70, off)));
    return base + bank + rise + waves(x, at) * ramp(3, 14, off) * (1.1 - 0.6 * lodge) * (1 - 0.7 * flatEnd);
  };

  return {
    places: places.map((p) => ({ ...p, x: path(p.z) + p.side * SWING, y: run(p.z) })),
    path,
    heading,
    beside,
    middle,
    half,
    run,
    cut,
    height,
    end,
  };
}

/** the drag lift's line, from its top to its foot: down along the left of the run beside the lesson about it */
export function dragLine(land: Land): { top: readonly [number, number]; foot: readonly [number, number] } | null {
  const lesson = land.places.find((p) => p.id === "draglift");
  return lesson ? { top: land.beside(lesson.x, lesson.z, -6.2, 5), foot: land.beside(lesson.x, lesson.z, -11, -22) } : null;
}

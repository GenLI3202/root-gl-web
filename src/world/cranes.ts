/**
 * A pair of red-crowned cranes. They come over from the snowy range, pass before the Buddha at
 * the height of the robe's hem, come down in the shallows by the bridge and stand there a while;
 * then they go off low over the lake, a wing tip touching the water, and back to the mountains.
 * They come once in some three minutes. Pure functions of time; no three.js here. After dark
 * nobody flies.
 */
import type { Vec3 } from "./camera";
import { PLACE, toWorld } from "./layout";
import { clamp, lerp, smoothstep } from "./noise";

/** Where the first of the pair comes down, and how the second stands to it */
export const LANDING: readonly Vec3[] = [
  [-2.4, -0.12, -17.3],
  [-3.2, -0.08, -19.3],
];

/** Another pair keeps to the water's edge between the bridge and the pavilion: [place, yaw] */
export const STANDING: readonly (readonly [Vec3, number])[] = [
  [[5.05, -0.1, -17.5], -0.7],
  [[4.35, -0.12, -19.6], 0.9],
];

const COMING: readonly Vec3[] = [
  [-66, 46, -246],
  [-34, 34, -170],
  [-20, 15.5, -88],
  toWorld(PLACE.longmen, [-10, 8.2, 31]),
  toWorld(PLACE.longmen, [3, 6.6, 31]),
  [14.5, 8.6, -41],
  [8.6, 9.6, -30],
  [1.8, 4.4, -21.5],
];
const LEAVING: readonly Vec3[] = [
  [-6.5, 2.2, -10],
  [-14, 0.95, 4],
  [-24, 0.8, 9],
  [-37, 5.5, 6],
  [-52, 17, -14],
  [-60, 30, -80],
  [-72, 48, -240],
];

/** Seconds of one round: over from the range, on the water, back again, and out of sight */
const ROUND = { coming: 31, standing: 34, leaving: 29, away: 82 } as const;
const ROUND_SECONDS = ROUND.coming + ROUND.standing + ROUND.leaving + ROUND.away;
/** The first of them is seen this many seconds after the valley has come alive */
const FIRST = 50;
/** The second follows the first at this distance in time */
const BEHIND = 1.5;

/** A point on the smooth line through `points`, `k` from 0 to 1, point by point */
function onLine(points: readonly Vec3[], k: number): Vec3 {
  const at = clamp(k, 0, 1) * (points.length - 1);
  const i = Math.min(points.length - 2, Math.floor(at));
  const u = at - i;
  const p = (n: number): Vec3 => points[clamp(n, 0, points.length - 1)];
  const [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
  const on = (axis: 0 | 1 | 2): number =>
    0.5 * (2 * b[axis] + (c[axis] - a[axis]) * u +
      (2 * a[axis] - 5 * b[axis] + 4 * c[axis] - d[axis]) * u * u +
      (3 * b[axis] - a[axis] - 3 * c[axis] + d[axis]) * u * u * u);
  return [on(0), on(1), on(2)];
}

/** A line of flight that is flown evenly, however far apart its points lie */
class Way {
  private readonly lengths: number[] = [0];

  constructor(private readonly points: readonly Vec3[]) {
    const steps = points.length * 24;
    let before = onLine(points, 0);
    for (let i = 1; i <= steps; i += 1) {
      const here = onLine(points, i / steps);
      const step = Math.hypot(here[0] - before[0], here[1] - before[1], here[2] - before[2]);
      this.lengths.push(this.lengths[i - 1] + step);
      before = here;
    }
  }

  /** The point `k` of the whole length along */
  at(k: number): Vec3 {
    const { lengths, points } = this;
    const goal = clamp(k, 0, 1) * lengths[lengths.length - 1];
    let i = 1;
    while (i < lengths.length - 1 && lengths[i] < goal) i += 1;
    const span = lengths[i] - lengths[i - 1] || 1;
    return onLine(points, (i - 1 + (goal - lengths[i - 1]) / span) / (lengths.length - 1));
  }
}

const WAYS = LANDING.map((down) => ({
  coming: new Way([...COMING, down]),
  leaving: new Way([down, ...LEAVING]),
}));

export interface CranePlace {
  /** In the air, standing in the shallows, or gone */
  state: "flying" | "standing" | "away";
  at: Vec3;
  yaw: number;
  /** Nose up, and leaned into the turn, in radians */
  pitch: number;
  roll: number;
  /** The wing about its shoulder and its outer half about the wrist, in radians */
  wing: number;
  tip: number;
  /** Drawn larger than life while far from the eye, and back to its size as it comes down */
  size: number;
  /** The wing tip touches the lake */
  touches: boolean;
}

const RAD = Math.PI / 180;

/** The wings at a moment: long glides between a few slow beats; `work` 1 beats without a pause */
export function wingsAt(seconds: number, work: number): { wing: number; tip: number } {
  const beat = seconds * Math.PI * 2 * 0.62;
  const spell = Math.sin(seconds * 0.83) * 0.5 + Math.sin(seconds * 0.37 + 1) * 0.5;
  const effort = Math.max(work, smoothstep(0.02, 0.4, spell));
  // The outer half trails the inner one: up behind it on the way down, hanging on the way up
  const wing = 10 + 32 * Math.sin(beat);
  const tip = -7 - 20 * Math.cos(beat + 0.9);
  return { wing: lerp(7, wing, effort) * RAD, tip: lerp(-5, tip, effort) * RAD };
}

const AWAY: CranePlace = {
  state: "away", at: [0, -50, 0], yaw: 0, pitch: 0, roll: 0, wing: 0, tip: 0, size: 1, touches: false,
};

/** Crane `index` of the pair (0 or 1) at a moment; `night` 0..1 keeps them on the ground */
export function craneAt(index: number, seconds: number, night = 0): CranePlace {
  const stand: CranePlace = {
    ...AWAY, state: "standing", at: LANDING[index], yaw: index === 0 ? 2.5 : -2.9,
  };
  if (night > 0.5) return stand;
  const t = (((seconds - FIRST - index * BEHIND) % ROUND_SECONDS) + ROUND_SECONDS) % ROUND_SECONDS;
  const aside = index === 0 ? 0 : 1;
  const inAir = (way: Way, k: number): Vec3 => {
    const [x, y, z] = way.at(k);
    // The second keeps a little to one side and above, until they are close to the ground
    const free = aside * smoothstep(0, 0.12, Math.min(k, 1 - k));
    return [x + 1.6 * free, y + 0.9 * free, z - 1.2 * free];
  };
  const landing = t < ROUND.coming;
  const gone = t - ROUND.coming - ROUND.standing;
  if (!landing && gone < 0) return stand;
  if (gone >= ROUND.leaving) return AWAY;
  const way = landing ? WAYS[index].coming : WAYS[index].leaving;
  const raw = landing ? t / ROUND.coming : gone / ROUND.leaving;
  // They come in fast and brake; they get away slowly and gather speed
  const pace = (k: number): number => (landing ? 1 - (1 - k) ** 1.35 : k ** 1.35);
  const k = pace(raw);
  const here = inAir(way, k);
  const next = inAir(way, pace(clamp(raw + 0.012, 0, 1)));
  const last = inAir(way, pace(clamp(raw - 0.012, 0, 1)));
  const [dx, dy, dz] = [next[0] - last[0], next[1] - last[1], next[2] - last[2]];
  const flat = Math.hypot(dx, dz) || 1;
  const yaw = Math.atan2(dx, dz);
  const turn = Math.atan2(
    (next[0] - here[0]) * (here[2] - last[2]) - (next[2] - here[2]) * (here[0] - last[0]),
    (next[0] - here[0]) * (here[0] - last[0]) + (next[2] - here[2]) * (here[2] - last[2])
  );
  const nearGround = landing ? smoothstep(0.82, 0.97, raw) : 1 - smoothstep(0.03, 0.22, raw);
  const { wing, tip } = wingsAt(seconds + index * 1.7, nearGround);
  const braking = landing ? smoothstep(0.88, 0.99, raw) : 0;
  return {
    state: "flying",
    at: here,
    yaw,
    pitch: clamp(Math.atan2(dy, flat) * 0.6 + braking * 0.55, -0.35, 0.7),
    roll: clamp(turn * 3.2, -0.45, 0.45),
    wing,
    tip,
    size: 1 + 0.75 * (landing ? 1 - smoothstep(0.62, 0.98, raw) : smoothstep(0.05, 0.4, raw)),
    touches: !landing && here[1] < 1.25 && wing < -0.25,
  };
}

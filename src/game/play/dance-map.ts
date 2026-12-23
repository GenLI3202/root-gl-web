/**
 * The dance of the three suns: three small suns chase each other along a figure of eight in
 * the sky of the home universe. A ring lies round the middle of the eight, where each sun
 * passes in turn; a ball through the ring counts, a ball that touches a sun is burnt.
 * Everything here is plain numbers; the drawing is in `dance.ts`.
 */
import { eightAt } from "../sim/figure8";
import { DT } from "../sim/system";
import type { HoopDef, Vec3 } from "../sim/types";

export const DANCE = Object.freeze({
  center: Object.freeze({ x: 40, y: 100, z: -70 }),
  /** World units per unit of the orbit: the eight is about 28 long and 9 high. */
  scale: 13,
  /** Seconds one sun takes round the whole eight. */
  period: 12,
  sunRadius: 2.6,
  ringRadius: 4,
});

function unit(x: number, y: number, z: number): Vec3 {
  const l = Math.hypot(x, y, z);
  return { x: x / l, y: y / l, z: z / l };
}

// The eight faces the place where a round begins
const SEEN_FROM: Vec3 = { x: 56, y: 80, z: 46 };
const FACE = unit(SEEN_FROM.x - DANCE.center.x, SEEN_FROM.y - DANCE.center.y, SEEN_FROM.z - DANCE.center.z);
/** Along the eight, level: Y x FACE. */
const LONG = unit(FACE.z, 0, -FACE.x);
/** Across the eight: FACE x LONG. */
const SHORT: Vec3 = {
  x: FACE.y * LONG.z - FACE.z * LONG.y,
  y: FACE.z * LONG.x - FACE.x * LONG.z,
  z: FACE.x * LONG.y - FACE.y * LONG.x,
};

/** The ring round the middle of the eight; the ball has to come from the side the eight faces. */
export const DANCE_HOOP: HoopDef = Object.freeze({
  center: DANCE.center,
  normal: Object.freeze({ ...FACE }),
  radius: DANCE.ringRadius,
  tube: 0.14,
});

const q = { x: 0, y: 0 };
const sun: Vec3 = { x: 0, y: 0, z: 0 };

/** The point of the eight at `phase` (in periods), in the world. */
export function dancePoint(phase: number, out: Vec3): Vec3 {
  eightAt(phase, q);
  const a = q.x * DANCE.scale;
  const b = q.y * DANCE.scale;
  out.x = DANCE.center.x + LONG.x * a + SHORT.x * b;
  out.y = DANCE.center.y + LONG.y * a + SHORT.y * b;
  out.z = DANCE.center.z + LONG.z * a + SHORT.z * b;
  return out;
}

/** Where sun `index` (0, 1 or 2) is at time `t`. */
export function danceSunAt(index: number, t: number, out: Vec3): Vec3 {
  return dancePoint(t / DANCE.period + index / 3, out);
}

/**
 * The first sample of a path (x y z per sample, one every `stride` steps from `startStep`) at
 * which a ball of `ballRadius` touches one of the three suns, or -1.
 */
export function danceBurn(
  points: ArrayLike<number>,
  count: number,
  stride: number,
  startStep: number,
  ballRadius: number,
): number {
  const reach = DANCE.scale * 1.2 + DANCE.sunRadius + ballRadius;
  const touch = DANCE.sunRadius + ballRadius;
  for (let i = 0; i < count; i++) {
    const x = points[i * 3];
    const y = points[i * 3 + 1];
    const z = points[i * 3 + 2];
    if (Math.hypot(x - DANCE.center.x, y - DANCE.center.y, z - DANCE.center.z) > reach) continue;
    const t = (startStep + i * stride) * DT;
    for (let k = 0; k < 3; k++) {
      danceSunAt(k, t, sun);
      if (Math.hypot(x - sun.x, y - sun.y, z - sun.z) < touch) return i;
    }
  }
  return -1;
}

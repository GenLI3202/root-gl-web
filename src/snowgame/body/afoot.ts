/**
 * The rider without a board: falling through the air, sitting in the snow, walking in heavy boots,
 * pulling the board out. A stance gives places as [ahead, up, right] in centimetres from the spot
 * between the feet, in the same body as on the board.
 */
import { ANKLE, boardAt, bootFree, slope } from "./board";
import type { Triple } from "./poses";
import type { Figure } from "./present";
import { figure, massOf } from "./rider";
import { roomy } from "./room";
import { V, cross, flat, norm, sub } from "./vec";
import type { V3 } from "./vec";

const NAMES = ["pel", "sc", "head", "hL", "hR", "fL", "fR", "tL", "tR", "gz"] as const;
/** Hips, chest, head, hands, ankles, the ways the toes point, where the eyes go */
export type Stance = Record<(typeof NAMES)[number], Triple>;

export const STAND: Stance = {
  pel: [0, 88, 0],
  sc: [3, 140, 0],
  head: [6, 159, 0],
  hL: [12, 90, -39],
  hR: [12, 90, 39],
  fL: [2, ANKLE, -13],
  fR: [-2, ANKLE, 13],
  tL: [1, 0, -0.15],
  tR: [1, 0, 0.15],
  gz: [1, -0.1, 0],
};

export const SIT: Stance = {
  pel: [-14, 13, 0],
  sc: [-22, 64, 0],
  head: [-17, 83, 0],
  hL: [-44, 9, -36],
  hR: [-44, 9, 36],
  fL: [56, ANKLE + 3, -24],
  fR: [58, ANKLE + 5, 22],
  tL: [0.35, 1, -0.25],
  tR: [0.35, 1, 0.25],
  gz: [1, 0.16, 0],
};

/** Bent over the board that stands before one, a hand on either edge; leaning back as it comes out */
export const GRIP: Stance = {
  pel: [-14, 64, 0],
  sc: [24, 99, 0],
  head: [40, 110, 0],
  hL: [61, 66, -17],
  hR: [61, 70, 17],
  fL: [12, ANKLE, -17],
  fR: [-10, ANKLE, 17],
  tL: [1, 0, -0.25],
  tR: [1, 0, 0.25],
  gz: [1, -0.6, 0],
};
export const HEAVE: Stance = {
  ...GRIP,
  pel: [-26, 70, 0],
  sc: [-20, 121, 0],
  head: [-17, 140, 0],
  hL: [31, 106, -17],
  hR: [31, 110, 17],
  gz: [1, 0.15, 0],
};

export function between(a: Stance, b: Stance, t: number): Stance {
  const u = Math.min(1, Math.max(0, t));
  const s = u * u * (3 - 2 * u);
  return Object.fromEntries(
    NAMES.map((n) => [n, a[n].map((v, i) => v + (b[n][i] - v) * s)]),
  ) as unknown as Stance;
}

/** One moment of walking: `stride` in turns of both legs, `on` 0 … 1 how much one walks at all */
export function walking(stride: number, on: number): Stance {
  const a = stride * Math.PI * 2;
  const foot = (phase: number, side: number): Triple => {
    const lift = Math.max(0, Math.sin(phase));
    // Knees up: the snow is deep and the boots are heavy
    return [Math.cos(phase) * 25 + 6 * lift, ANKLE + 21 * lift, side * 13];
  };
  const toe = (phase: number, side: number): Triple => [1, -0.5 * Math.max(0, Math.sin(phase)), side * 0.18];
  const sway = Math.sin(a) * 5;
  const step: Stance = {
    pel: [0, 84 - 4 * Math.abs(Math.cos(a)), sway],
    sc: [13, 134 - 4 * Math.abs(Math.cos(a)), sway * 0.4],
    head: [19, 153 - 3 * Math.abs(Math.cos(a)), 0],
    hL: [16 - Math.cos(a) * 24, 94, -38],
    hR: [16 + Math.cos(a) * 24, 94, 38],
    fL: foot(a, -1),
    fR: foot(a + Math.PI, 1),
    tL: toe(a, -1),
    tR: toe(a + Math.PI, 1),
    gz: [1, -0.14, 0],
  };
  return between(STAND, step, on);
}

/** Head over heels through the air: arms and legs go everywhere; the middle of the body at 0 */
export function floating(t: number, wild: number): Stance {
  const w = (rate: number, off: number): number => Math.sin(t * rate + off) * wild;
  return {
    pel: [0, -20, 0],
    sc: [2, 32, 0],
    head: [6, 51, 0],
    hL: [10 + 16 * w(2.1, 0), 44 + 18 * w(2.6, 1), -62],
    hR: [12 + 16 * w(2.3, 2), 38 + 20 * w(2.2, 4), 62],
    fL: [34 + 12 * w(1.9, 3), -76 + 14 * w(2.4, 0.4), -26],
    fR: [-6 + 16 * w(2.2, 5), -92 + 12 * w(1.8, 2), 28],
    tL: [1, 0.25, -0.2],
    tR: [0.8, -0.5, 0.2],
    gz: [1, 0.1 * w(1.3, 0), 0.35 * w(0.9, 1)],
  };
}

/** The figure of a stance, facing along `yaw` */
export function afoot(stance: Stance, yaw: number): Figure {
  const sl = slope(0);
  // The body's own axes: ahead, up, and to the right
  const at = ([ahead, up, right]: Triple): V3 => V(ahead, up, right);
  const boot = (ankle: Triple, toe: Triple): ReturnType<typeof bootFree> => {
    const way = norm(at(toe));
    const up = Math.abs(way.y) > 0.85 ? V(-1, 0, 0) : V(0, 1, 0);
    return bootFree(at(ankle), way, flat(up, way));
  };
  const [pel, sc, head] = [at(stance.pel), at(stance.sc), at(stance.head)];
  const T = norm(sub(sc, pel));
  const lat = flat(V(0, 0, 1), T);
  const P = figure({
    pel,
    sc,
    head,
    gaze: norm(at(stance.gz)),
    headUp: norm(sub(head, sc)),
    hipLat: lat,
    shLat: lat,
    L: { boot: boot(stance.fL, stance.tL), kp: V(1, 0.35, -0.12), hand: at(stance.hL), ep: V(-0.5, -0.5, -1) },
    R: { boot: boot(stance.fR, stance.tR), kp: V(1, 0.35, 0.12), hand: at(stance.hR), ep: V(-0.5, -0.5, 1) },
  });
  return {
    P: roomy({ ...P, mass: massOf(P), T, chest: cross(lat, T) }, { sl: null, board: null }),
    b: boardAt(sl, { a: 0, c: 0, psi: 0, phi: 0 }),
    sl,
    downX: Math.sin(yaw),
    downZ: -Math.cos(yaw),
    mirror: 1,
  };
}

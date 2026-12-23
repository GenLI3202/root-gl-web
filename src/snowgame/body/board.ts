/**
 * The slope under the rider and the board on it, as the snow school draws them: lengths in
 * centimetres, x down the hill (level), y up, z to the right of someone facing down the hill.
 * A place on the snow is (a, c): a down the fall line, c across; a direction on it is an angle in
 * degrees from the fall line, positive to the right. Written for a rider with the left foot in
 * front; one with the right foot in front is the same picture in a mirror.
 */
import { DEG, V, add, along, clamp01, cross, dot, lerp, mul } from "./vec";
import type { V3 } from "./vec";

export interface Slope {
  alpha: number;
  /** Down the fall line, across to the right, and off the snow */
  A: V3;
  Z: V3;
  N: V3;
  at(a: number, c: number, h?: number): V3;
  dir(angle: number): V3;
  /** How far a point stands off the snow */
  high(v: V3): number;
}

export function slope(alpha: number): Slope {
  const s = Math.sin(alpha * DEG);
  const k = Math.cos(alpha * DEG);
  const A = V(k, -s, 0);
  const Z = V(0, 0, 1);
  const N = V(s, k, 0);
  return {
    alpha,
    A,
    Z,
    N,
    at: (a, c, h = 0) => V(a * k + h * s, -a * s + h * k, c),
    dir: (w) => add(mul(A, Math.cos(w * DEG)), mul(Z, Math.sin(w * DEG))),
    high: (v) => dot(v, N),
  };
}

export const BOARD = {
  half: 75,
  /** Half the length of the edge that touches the snow */
  eff: 58,
  waist: 12.4,
  tip: 14.6,
  thick: 2,
  rise: 8,
  /** How far each foot stands from the middle, and how the bindings are turned, in degrees */
  foot: 26,
  front: 15,
  rear: -9,
} as const;

const BOOT = { ankle: 10, back: 5 } as const;
export const ANKLE = BOOT.ankle;

export interface BoardInput {
  a: number;
  c: number;
  /** Where the nose points */
  psi: number;
  /** How far the board is tipped: + on the toe edge, − on the heel edge */
  phi: number;
  /** Nose up, how far off the snow, how high the snow under it is */
  th?: number;
  lift?: number;
  bump?: number;
}

export interface Board {
  /** Toward the nose and the toe edge, level with the snow */
  f0: V3;
  t0: V3;
  /** The same on the tipped board, and out of its top sheet */
  f: V3;
  t: V3;
  n: V3;
  c: V3;
  phi: number;
  psi: number;
  spun?: boolean;
  /** A point s along the board, q toward the toe edge, h above the base */
  at(s: number, q: number, h?: number): V3;
}

const place =
  (c: V3, f: V3, t: V3, n: V3) =>
  (s: number, q: number, h = 0): V3 =>
    add(along(c, f, s), add(mul(t, q), mul(n, h)));

export function boardAt(sl: Slope, o: BoardInput): Board {
  const f0 = sl.dir(o.psi);
  const t0 = cross(f0, sl.N);
  const th = (o.th ?? 0) * DEG;
  const ph = o.phi * DEG;
  const f = add(mul(f0, Math.cos(th)), mul(sl.N, Math.sin(th)));
  const n1 = add(mul(sl.N, Math.cos(th)), mul(f0, -Math.sin(th)));
  const t = add(mul(t0, Math.cos(ph)), mul(n1, -Math.sin(ph)));
  const n = add(mul(n1, Math.cos(ph)), mul(t0, Math.sin(ph)));
  // It rests on its lowest edge, a finger's width in the snow when it bites, or on its tail
  const low =
    BOARD.waist * Math.abs(Math.sin(ph)) +
    BOARD.eff * Math.abs(Math.sin(th)) -
    1.2 * clamp01(Math.abs(o.phi) / 12);
  const c = sl.at(o.a, o.c, low + (o.lift ?? 0) + (o.bump ?? 0));
  return { f0, t0, f, t, n, c, phi: o.phi, psi: o.psi, at: place(c, f, t, n) };
}

/** Half the board's width at `s` along it */
export function halfWidth(s: number): number {
  const x = Math.abs(s);
  const k = x / BOARD.eff;
  if (x <= BOARD.eff) return lerp(BOARD.waist, BOARD.tip, k * k);
  const u = (x - BOARD.eff) / (BOARD.half - BOARD.eff + 0.01);
  return BOARD.tip * Math.sqrt(Math.max(0, 1 - u ** 2));
}

/** How far nose and tail curve up at `s` */
export function rocker(s: number): number {
  const u = (Math.abs(s) - BOARD.eff + 4) / (BOARD.half - BOARD.eff + 4);
  return BOARD.rise * Math.max(0, u) ** 1.7;
}

/** The board of a pose set by hand: a place measured from where the ride's board was */
export interface BoardKey {
  p: number;
  q: number;
  h: number;
  turn: number;
  phi: number;
  th: number;
  /** Turned over like a propeller, resting on whichever end is down */
  spin: number;
}

export function boardIn(sl: Slope, o: BoardInput, k: BoardKey, spin: Spin): Board {
  const f0 = sl.dir(o.psi);
  const t0 = cross(f0, sl.N);
  const c = add(sl.at(o.a, o.c), add(mul(t0, k.p), mul(f0, k.q)));
  const psi = o.psi + k.turn;
  const b = boardAt(sl, { a: dot(c, sl.A), c: c.z, psi, phi: k.phi, th: k.th, lift: k.h });
  if (!k.spin) return b;
  const axis = cross(f0, sl.N);
  const turned = (v: V3): V3 => spin(v, axis, k.spin * DEG);
  const f = turned(b.f);
  const t = turned(b.t);
  const n = turned(b.n);
  const low =
    (BOARD.half - 3) * Math.abs(dot(f, sl.N)) + BOARD.waist * Math.abs(dot(t, sl.N)) - 1;
  const at = along(c, sl.N, low + k.h);
  return { ...b, f, t, n, c: at, spun: true, at: place(at, f, t, n) };
}
type Spin = (v: V3, axis: V3, angle: number) => V3;

/** A boot: its ankle, toe and heel, and whether it is strapped to the board */
export interface Boot {
  ankle: V3;
  toe: V3;
  heel: V3;
  d: V3;
  n: V3;
  on: boolean;
}

/** A strapped-in boot follows from the board alone, so a foot can never leave it */
export function bootOn(b: Board, side: 1 | -1): Boot {
  const beta = (side > 0 ? BOARD.front : BOARD.rear) * DEG;
  const d = add(mul(b.t, Math.cos(beta)), mul(b.f, Math.sin(beta)));
  const ankle = along(b.at(side * BOARD.foot, 0, BOARD.thick + BOOT.ankle), d, -BOOT.back);
  return {
    ankle,
    toe: add(ankle, add(mul(d, 16), mul(b.n, -6.5))),
    heel: add(ankle, add(mul(d, -7), mul(b.n, -6.5))),
    d,
    n: b.n,
    on: true,
  };
}

/** A boot out of its binding: the ankle at `p`, pointing along `d`, its sole square to `n` */
export function bootFree(p: V3, d: V3, n: V3): Boot {
  return {
    ankle: p,
    toe: add(p, add(mul(d, 16), mul(n, -6.5))),
    heel: add(p, add(mul(d, -7), mul(n, -6.5))),
    d,
    n,
    on: false,
  };
}

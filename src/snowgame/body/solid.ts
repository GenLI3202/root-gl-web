/**
 * How much room the body takes up with its clothes on: round sticks for the limbs, the jacket as a
 * padded barrel, the helmet as a ball. Measured from the modelled parts (`tools/models/src/
 * snowgame/rider.mjs`) as the picture shows them, in centimetres.
 */
import type { Pose } from "./rider";
import { add, along, clamp, cross, dot, flat, len, mix, mul, norm, sub } from "./vec";
import type { V3 } from "./vec";

/** A round stick from `a` to `b`, so thick at either end */
export interface Stick {
  a: V3;
  b: V3;
  ra: number;
  rb: number;
}

/** How far a place is off a body (less than 0: inside it), and the shortest way out */
export interface Off {
  far: number;
  out: V3;
}

export type Side = "L" | "R";
export const SIDES: readonly Side[] = ["L", "R"];

/** Half the thickness of each part in its clothes, at its upper and its lower end */
const THICK = {
  upperArm: [6.7, 5.3],
  forearm: [5.3, 5.5],
  mitten: [4.8, 4.8],
  thigh: [9.9, 7.6],
  shin: [7.6, 8.2],
  boot: [6.4, 6.4],
} as const;
export type LimbPart = keyof typeof THICK;
export const LIMBS = Object.keys(THICK) as LimbPart[];

/** From the elbow to the middle of the fist and to its round end */
const FIST = [24, 29.5] as const;
/** The trouser leg ends so far over the ankle */
const CUFF = 9;

/** One part of a limb as a stick, from its upper to its lower end */
export function stickOf(P: Pose, side: Side, part: LimbPart): Stick {
  const s = P[side];
  const [ra, rb] = THICK[part];
  const at = (a: V3, b: V3): Stick => ({ a, b, ra, rb });
  if (part === "upperArm") return at(s.sh, s.elbow);
  if (part === "thigh") return at(s.hip, s.knee);
  if (part === "shin") return at(s.knee, along(s.ankle, norm(sub(s.knee, s.ankle)), CUFF));
  if (part === "boot") {
    const sole = along(s.ankle, s.boot.n, -0.4);
    return at(along(sole, s.boot.d, -1), along(sole, s.boot.d, 10.5));
  }
  const way = norm(sub(s.hand, s.elbow));
  if (part === "forearm") return at(s.elbow, along(s.elbow, way, FIST[0]));
  return at(along(s.elbow, way, FIST[0]), along(s.elbow, way, FIST[1]));
}

/** The jacket: heights over the hips, half its breadth, its depth in front and behind */
const JACKET: readonly (readonly [number, number, number, number])[] = [
  [-12, 11, 7, 7],
  [-8.5, 18.4, 13.2, 13.6],
  [0, 17.6, 12.4, 12.8],
  [10, 16.6, 11.8, 11.8],
  [22, 17, 12.2, 12],
  [34, 18.1, 13, 13],
  [46, 18.6, 12.6, 13.4],
  [55, 15.8, 10, 11.4],
  [58, 12, 8.4, 9.4],
];
/** How square its outline is: 2 would be an ellipse */
const SQUARE = 2.5;

export interface Trunk {
  at: V3;
  up: V3;
  side: V3;
  front: V3;
}

export function trunkOf(P: Pose): Trunk {
  const up = norm(sub(P.sc, P.pel));
  const across = norm(sub(P.L.sh, P.R.sh));
  const front = norm(cross(across, up));
  return { at: P.pel, up, side: cross(up, front), front };
}

/** How far a place is off the jacket */
export function offTrunk(t: Trunk, p: V3): Off {
  const d = sub(p, t.at);
  const [x, y, z] = [dot(d, t.side), dot(d, t.up), dot(d, t.front)];
  const [low, high] = [JACKET[0][0], JACKET[JACKET.length - 1][0]];
  const h = clamp(y, low, high);
  let i = 0;
  while (i < JACKET.length - 2 && h > JACKET[i + 1][0]) i++;
  const [a, b] = [JACKET[i], JACKET[i + 1]];
  const u = (h - a[0]) / (b[0] - a[0]);
  const wide = a[1] + (b[1] - a[1]) * u;
  const k = z >= 0 ? 2 : 3;
  const deep = a[k] + (b[k] - a[k]) * u;
  const [sx, sz] = [Math.abs(x) / wide, Math.abs(z) / deep];
  const share = (sx ** SQUARE + sz ** SQUARE) ** (1 / SQUARE);
  // Straight out of the outline, not away from its middle
  const [nx, nz] = [(Math.sign(x) * sx ** (SQUARE - 1)) / wide, (Math.sign(z) * sz ** (SQUARE - 1)) / deep];
  const steep = Math.hypot(nx, nz);
  const side = share > 1e-3 ? ((share - 1) * share ** (SQUARE - 1)) / Math.max(steep, 1e-6) : -deep;
  const way = steep > 1e-6 ? add(mul(t.side, nx / steep), mul(t.front, nz / steep)) : t.front;
  const over = Math.max(y - high, low - y);
  const lid = mul(t.up, y > high ? 1 : -1);
  if (over <= 0) return { far: Math.max(side, over), out: side >= over ? way : lid };
  if (side <= 0) return { far: over, out: lid };
  return { far: Math.hypot(side, over), out: norm(add(mul(way, side), mul(lid, over))) };
}

/** The hood on the back, a soft roll */
export function hoodOf(t: Trunk): Stick {
  const at = add(along(t.at, t.up, 49), mul(t.front, -12.5));
  return { a: along(at, t.side, -6.5), b: along(at, t.side, 6.5), ra: 4.6, rb: 4.6 };
}

/** The seat of the trousers under the jacket */
export function seatOf(P: Pose): Stick {
  const t = trunkOf(P);
  const at = along(P.pel, t.up, -1);
  return { a: along(at, t.side, -7), b: along(at, t.side, 7), ra: 12, rb: 12 };
}

/** The helmet with its goggles, and the chin under it */
export function headOf(P: Pose): Stick {
  const up = flat(P.headUp, P.gaze);
  const at = along(P.head, up, 2.4);
  return { a: at, b: along(at, up, -0.01), ra: 14.8, rb: 14.8 };
}
export function chinOf(P: Pose): Stick {
  const up = flat(P.headUp, P.gaze);
  const at = add(along(P.head, up, -3.5), mul(P.gaze, 3.6));
  return { a: at, b: along(at, up, -0.01), ra: 7.6, rb: 7.6 };
}

/** The nearest places of two lines from end to end: how far along each */
export function nearest(p: Stick, q: Stick): [number, number] {
  const [d, e, r] = [sub(p.b, p.a), sub(q.b, q.a), sub(p.a, q.a)];
  const [a, b, c, f] = [dot(d, d) || 1e-9, dot(d, e), dot(e, e) || 1e-9, dot(e, r)];
  const g = dot(d, r);
  const flatness = a * c - b * b;
  let s = flatness > 1e-6 * a * c ? clamp((b * f - g * c) / flatness, 0, 1) : 0.5;
  const t = clamp((b * s + f) / c, 0, 1);
  s = clamp((b * t - g) / a, 0, 1);
  return [s, t];
}

export const thick = (s: Stick, u: number): number => s.ra + (s.rb - s.ra) * u;
export const placeOn = (s: Stick, u: number): V3 => mix(s.a, s.b, u);
/** What is left of a stick without its first `cut` centimetres */
export function beyond(s: Stick, cut: number): Stick | null {
  const long = len(sub(s.b, s.a));
  if (cut >= long) return null;
  const u = Math.max(0, cut) / long;
  return { a: placeOn(s, u), b: s.b, ra: thick(s, u), rb: s.rb };
}

/** How far a place is off a stick */
export function offStick(s: Stick, p: V3): Off {
  const d = sub(s.b, s.a);
  const u = clamp(dot(sub(p, s.a), d) / (dot(d, d) || 1e-9), 0, 1);
  const way = sub(p, placeOn(s, u));
  const far = len(way);
  return { far: far - thick(s, u), out: far > 1e-6 ? mul(way, 1 / far) : { x: 0, y: 1, z: 0 } };
}

/** A box: its middle, its three ways and half its size along each */
export interface Block {
  at: V3;
  ways: readonly [V3, V3, V3];
  half: readonly [number, number, number];
}

export function offBlock(b: Block, p: V3): Off {
  const d = sub(p, b.at);
  const own = b.ways.map((w) => dot(d, w));
  const over = own.map((v, i) => Math.abs(v) - b.half[i]);
  const out = over.map((v) => Math.max(0, v));
  const far = Math.hypot(...out);
  const signs = own.map((v) => (v < 0 ? -1 : 1));
  if (far > 0) {
    const way = b.ways.reduce((sum, w, i) => along(sum, w, (signs[i] * out[i]) / far), { x: 0, y: 0, z: 0 });
    return { far, out: way };
  }
  const i = over.indexOf(Math.max(...over));
  return { far: over[i], out: mul(b.ways[i], signs[i]) };
}

/**
 * How much room the body takes up with its clothes on: round sticks for the limbs, the jacket as a
 * padded barrel, the helmet as a ball. Measured from the modelled parts (`tools/models/src/
 * snowgame/rider.mjs`) as the picture shows them, in centimetres.
 */
import type { Pose } from "./rider";
import { add, along, clamp, cross, dot, flat, len, mix, mul, norm, sub } from "./vec";
import type { V3 } from "./vec";

/** A round stick from `a` to `b`, so thick at either end, and in the middle when it is drawn in there */
export interface Stick {
  a: V3;
  b: V3;
  ra: number;
  rm?: number;
  rb: number;
}

/** How far a place is off a body (less than 0: inside it), and the shortest way out */
export interface Off {
  far: number;
  out: V3;
}

export type Side = "L" | "R";
export const SIDES: readonly Side[] = ["L", "R"];

/** Half the thickness of each part in its clothes, at its upper end, in the middle and at its lower end */
const THICK = {
  upperArm: [9.4, 9.6, 9.6],
  forearm: [9.6, 9.8, 9.6],
  mitten: [4.8, 4.8, 4.8],
  thigh: [12.4, 12.2, 11.8],
  shin: [11.8, 10.8, 13.6],
  boot: [6.8, 6.8, 6.8],
} as const;
export type LimbPart = keyof typeof THICK;
export const LIMBS = Object.keys(THICK) as LimbPart[];

/** From the elbow to where the sleeve is drawn in, to the wrist and to the round end of the mitten */
const SLEEVE = 15;
const FIST = [22, 31] as const;
/** The trouser leg piles up so far over the ankle */
const CUFF = 10;
/** Wide trousers stand off more to the outer side: so far their middle lies beside the bone */
const ASIDE = { hip: 1.2, knee: 0.7, cuff: 1.4 } as const;

/** One part of a limb as a stick, from its upper to its lower end */
export function stickOf(P: Pose, side: Side, part: LimbPart): Stick {
  const s = P[side];
  const [ra, rm, rb] = THICK[part];
  const at = (a: V3, b: V3): Stick => ({ a, b, ra, rm, rb });
  if (part === "upperArm") return at(s.sh, s.elbow);
  if (part === "thigh" || part === "shin") {
    const up = norm(part === "thigh" ? sub(s.hip, s.knee) : sub(s.knee, s.ankle));
    // The way the knee bends is the front of the leg, as the picture turns it
    const bend = along(sub(s.knee, mix(s.hip, s.ankle, 0.5)), s.boot.d, 6);
    const out = mul(cross(up, flat(bend, up)), side === "L" ? 1 : -1);
    if (part === "thigh") return at(along(s.hip, out, ASIDE.hip), along(s.knee, out, ASIDE.knee));
    return at(along(s.knee, out, ASIDE.knee), along(along(s.ankle, up, CUFF), out, ASIDE.cuff));
  }
  if (part === "boot") {
    const sole = along(s.ankle, s.boot.n, -0.4);
    return at(along(sole, s.boot.d, -1), along(sole, s.boot.d, 10.5));
  }
  const way = norm(sub(s.hand, s.elbow));
  if (part === "forearm") return at(s.elbow, along(s.elbow, way, SLEEVE));
  return at(along(s.elbow, way, FIST[0]), along(s.elbow, way, FIST[1]));
}

/** The jacket: heights over the hips, half its breadth, its depth in front and behind */
const JACKET: readonly (readonly [number, number, number, number])[] = [
  [-10, 21, 11.4, 13.2],
  [-6, 24.4, 13, 16.4],
  [0, 23.6, 13.2, 16.2],
  [12, 22.2, 13.3, 15.8],
  [26, 21, 13.3, 15.4],
  [38, 20.2, 13.1, 15.2],
  [46, 19.2, 12.3, 14.8],
  [52, 18.4, 11, 13.6],
  [58, 17, 10, 11.6],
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

/** The jacket hangs lower than that on somebody who stands: down to its hem, so far over the hips as
 *  it is made. Over raised thighs, crouching or sitting, it rides up to half of it */
const HEM = { up: 0.5, from: 0.1, to: 0.75 } as const;
export function hemOf(P: Pose): number {
  const up = norm(sub(P.sc, P.pel));
  // 1 where a thigh goes on straight down from the trunk, 0 where it stands off square
  const hangs = SIDES.map((side) => -dot(norm(sub(P[side].knee, P[side].hip)), up));
  return HEM.up + (1 - HEM.up) * clamp((Math.min(...hangs) - HEM.from) / (HEM.to - HEM.from), 0, 1);
}

/** The hood on the back, a soft roll */
export function hoodOf(t: Trunk): Stick {
  const at = add(along(t.at, t.up, 57), mul(t.front, -13));
  return { a: along(at, t.side, -13), b: along(at, t.side, 13), ra: 7.4, rb: 7.4 };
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
  const at = along(P.head, up, 3.4);
  return { a: at, b: along(at, up, -0.01), ra: 17.4, rb: 17.4 };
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

export function thick(s: Stick, u: number): number {
  const { ra, rb, rm = (ra + rb) / 2 } = s;
  return u < 0.5 ? ra + (rm - ra) * u * 2 : rm + (rb - rm) * (u * 2 - 1);
}
export const placeOn = (s: Stick, u: number): V3 => mix(s.a, s.b, u);
/** What is left of a stick without its first `cut` centimetres */
export function beyond(s: Stick, cut: number): Stick | null {
  const long = len(sub(s.b, s.a));
  if (cut >= long) return null;
  const u = Math.max(0, cut) / long;
  return { a: placeOn(s, u), b: s.b, ra: thick(s, u), rm: thick(s, (1 + u) / 2), rb: s.rb };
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

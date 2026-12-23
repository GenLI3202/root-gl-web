/**
 * The close picture of a pluck, laid out in the space of its camera: the figure on the left
 * reaches into the lens, a planet half as high as the picture runs down its orbit and shrinks
 * into the palm. Plain numbers and curves, so they can be tested without a picture.
 */
import { MathUtils, Vector3 } from "three";
import type { Triple } from "./compositions";

export interface PluckLayout {
  fov: number;
  pelvis: Triple;
  up: Triple;
  front: Triple;
  twist: number;
  head: Triple;
  wrist: Triple;
  palm: Triple;
  elbowR: Triple;
  handL: Triple;
  footL: Triple;
  footR: Triple;
  kneeL: Triple;
  kneeR: Triple;
  toeL: Triple;
  toeR: Triple;
  /** The way of the planet: from its place in the sky past a bend into the palm. */
  far: Triple;
  bend: Triple;
  hold: Triple;
  /** Its size at both ends of the way. */
  big: number;
  small: number;
  /** Where the string leaves the picture on the other side of the hand. */
  beyond: Triple;
}

const WIDE: PluckLayout = {
  fov: 84,
  pelvis: [-0.72, -0.86, -1.52],
  up: [0.34, 0.86, 0.38],
  front: [0.42, -0.36, 0.83],
  twist: 0.05,
  head: [0.62, 0.02, 0.78],
  wrist: [-0.08, -0.33, -0.6],
  palm: [-0.1, 0.8, 0.58],
  elbowR: [-0.4, -0.9, 0.1],
  handL: [-1.15, 0.05, -2.1],
  footL: [-1.0, -2.1, -2.2],
  footR: [-1.75, -1.6, -2.5],
  kneeL: [0.9, 0.1, 0.5],
  kneeR: [0.2, -0.8, 0.6],
  toeL: [0.35, -0.85, 0.35],
  toeR: [-0.3, -0.9, -0.3],
  far: [-1.5, 1.42, -2.45],
  bend: [0.42, 0.85, -1.3],
  hold: [0.12, -0.05, -0.55],
  big: 1.2,
  small: 0.105,
  beyond: [3.6, 1.5, -1.9],
};

const TALL: PluckLayout = {
  ...WIDE,
  fov: 92,
  pelvis: [-0.56, -0.82, -1.75],
  wrist: [-0.1, -0.36, -0.82],
  handL: [-0.95, 0.12, -2.3],
  footL: [-0.75, -2.0, -2.4],
  footR: [-1.4, -1.5, -2.7],
  far: [-0.5, 2.0, -2.4],
  bend: [0.36, 1.0, -1.4],
  hold: [0.05, -0.08, -0.76],
  big: 1.05,
  small: 0.115,
  beyond: [2.2, 1.05, -1.9],
};

export function pluckLayout(aspect: number): PluckLayout {
  return aspect < 0.9 ? TALL : WIDE;
}

/** Seconds of the picture: the planet on its way, the fingers closing, the red standing. */
export const PLUCK_TIME = { fly: 0.58, burst: 0.32, total: 1.12 } as const;
/** Drawings a second of what moves. */
const DRAWINGS = 12;

export interface PluckBeat {
  /** How far the planet is on its way into the palm. */
  way: number;
  /** Seconds since the string broke; below 0 it is whole. */
  since: number;
  /** How far the red has burst. */
  bloom: number;
  closed: boolean;
}

/** Where everything is `t` seconds in. The planet moves on twos, the red runs smoothly. */
export function pluckBeat(t: number): PluckBeat {
  const drawn = Math.ceil(t * DRAWINGS - 1e-6) / DRAWINGS;
  const p = MathUtils.clamp(drawn / PLUCK_TIME.fly, 0, 1);
  return {
    way: 1 - (1 - p) ** 2.2,
    since: t - PLUCK_TIME.fly,
    bloom: MathUtils.clamp((t - PLUCK_TIME.fly) / PLUCK_TIME.burst, 0, 1),
    closed: t >= PLUCK_TIME.fly,
  };
}

const a = new Vector3();
const b = new Vector3();

/** The point `p` (0..1) of the planet's way into the palm. */
export function wayAt(l: PluckLayout, p: number, out: Vector3): Vector3 {
  a.set(...l.far).lerp(b.set(...l.bend), p);
  out.set(...l.bend).lerp(b.set(...l.hold), p);
  return out.copy(a.lerp(out, p));
}

/** Size of the planet at `p` of its way: it shrinks faster than the distance alone would. */
export function sizeAt(l: PluckLayout, p: number): number {
  return l.big * (l.small / l.big) ** p;
}

/** Share of the string that lies before the hand. */
export const STRING_HAND = 0.62;

/** The string: from beyond the planet's place down its way to the hand, and on out of the picture. */
export function stringAt(l: PluckLayout, s: number, out: Vector3): Vector3 {
  if (s >= STRING_HAND) {
    const q = (s - STRING_HAND) / (1 - STRING_HAND);
    return out.set(...l.hold).lerp(b.set(...l.beyond), q);
  }
  // The first third of it reaches back past where the planet hung
  const p = (s / STRING_HAND) * 1.3 - 0.3;
  if (p >= 0) return wayAt(l, p, out);
  a.set(...l.far).sub(b.set(...l.bend));
  return out.set(...l.far).addScaledVector(a, -p * 2);
}

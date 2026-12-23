/** Plain vectors for the body model: every helper returns a new one. No three.js here. */

export interface V3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export const DEG = Math.PI / 180;

export const V = (x: number, y: number, z: number): V3 => ({ x, y, z });
export const add = (a: V3, b: V3): V3 => V(a.x + b.x, a.y + b.y, a.z + b.z);
export const sub = (a: V3, b: V3): V3 => V(a.x - b.x, a.y - b.y, a.z - b.z);
export const mul = (a: V3, k: number): V3 => V(a.x * k, a.y * k, a.z * k);
/** a + b · k */
export const along = (a: V3, b: V3, k: number): V3 =>
  V(a.x + b.x * k, a.y + b.y * k, a.z + b.z * k);
export const dot = (a: V3, b: V3): number => a.x * b.x + a.y * b.y + a.z * b.z;
export const cross = (a: V3, b: V3): V3 =>
  V(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
export const len = (a: V3): number => Math.hypot(a.x, a.y, a.z);
export const norm = (a: V3): V3 => mul(a, 1 / (len(a) || 1));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const mix = (a: V3, b: V3, t: number): V3 =>
  V(lerp(a.x, b.x, t), lerp(a.y, b.y, t), lerp(a.z, b.z, t));
export const clamp = (x: number, lo: number, hi: number): number =>
  Math.min(hi, Math.max(lo, x));
export const clamp01 = (x: number): number => clamp(x, 0, 1);
export const ease = (t: number): number => t * t * (3 - 2 * t);
/** The part of `v` square to the unit vector `n`, one long */
export const flat = (v: V3, n: V3): V3 => norm(along(v, n, -dot(v, n)));
/** `v` turned by `a` radians about the unit vector `u` */
export function spin(v: V3, u: V3, a: number): V3 {
  const c = Math.cos(a);
  return add(add(mul(v, c), mul(cross(u, v), Math.sin(a))), mul(u, dot(u, v) * (1 - c)));
}

/** Where on the picture a flat rectangle standing in space is seen. */
import { type Matrix4, Vector4 } from "three";

/** A part of the picture, from 0 to 1 across and up; empty when `right` is not past `left`. */
export interface Bounds {
  left: number;
  low: number;
  right: number;
  high: number;
}

/** Nothing of the picture: what any bounds may be joined to. */
export function noBounds(): Bounds {
  return { left: 1, low: 1, right: 0, high: 0 };
}

/** Clip space ends here in front of the eye. */
const NEAR = 1e-3;
const CORNERS: readonly (readonly [number, number])[] = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
];

/**
 * Widens `out` to take in the rectangle `halfWide` by `halfHigh` in its own plane, `toClip`
 * taking its space to clip space. What of it lies behind the eye is cut off first.
 */
export function boundsOf(halfWide: number, halfHigh: number, toClip: Matrix4, out: Bounds): Bounds {
  const corners = CORNERS.map(([x, y]) => new Vector4(x * halfWide, y * halfHigh, 0, 1).applyMatrix4(toClip));
  const seen: Vector4[] = [];
  corners.forEach((a, i) => {
    const b = corners[(i + 1) % corners.length];
    if (a.w > NEAR) seen.push(a);
    if (a.w > NEAR !== b.w > NEAR) seen.push(a.clone().lerp(b, (NEAR - a.w) / (b.w - a.w)));
  });
  let [left, low, right, high] = [1, 1, 0, 0];
  for (const { x, y, w } of seen) {
    const across = x / Math.max(w, NEAR) / 2 + 0.5;
    const up = y / Math.max(w, NEAR) / 2 + 0.5;
    left = Math.min(left, across);
    right = Math.max(right, across);
    low = Math.min(low, up);
    high = Math.max(high, up);
  }
  // Off the picture altogether
  if (right <= 0 || left >= 1 || high <= 0 || low >= 1 || seen.length === 0) return out;
  out.left = Math.min(out.left, Math.max(0, left));
  out.right = Math.max(out.right, Math.min(1, right));
  out.low = Math.min(out.low, Math.max(0, low));
  out.high = Math.max(out.high, Math.min(1, high));
  return out;
}

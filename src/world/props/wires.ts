/** The wires of the power line that leaves the valley, in world coordinates; metres. */
import { Geo, MAT } from "../kit";
import type { Vec3 } from "../kit";
import { C } from "../palette";

const WIRE_SEGMENTS = 14;
const WIRE_RADIUS = 0.022;

/**
 * One cable hanging from `from` to `to` (world coordinates). `sag` is how far the middle drops
 * below the straight line; by default it grows with the span.
 */
export function buildWire(from: Vec3, to: Vec3, sag?: number): Geo {
  const span = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
  const drop = sag ?? 0.1 + span * 0.028;
  const points: Vec3[] = [];
  for (let i = 0; i <= WIRE_SEGMENTS; i += 1) {
    const t = i / WIRE_SEGMENTS;
    // A parabola is close enough to a catenary at these sags
    points.push([
      from[0] + (to[0] - from[0]) * t,
      from[1] + (to[1] - from[1]) * t - drop * 4 * t * (1 - t),
      from[2] + (to[2] - from[2]) * t,
    ]);
  }
  return new Geo().tube(points, WIRE_RADIUS, {
    seg: WIRE_SEGMENTS,
    radial: 6,
    color: C.wire,
    mat: MAT.hard,
  });
}

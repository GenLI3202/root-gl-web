/**
 * Finds where an already sampled path passes through a hoop. The world itself only knows one
 * hoop; a second ring in the sky (the one behind a torn-paper door) is judged from the predicted
 * path of the throw, which is the flown path sample for sample.
 */
import { DT } from "./system";
import type { HoopDef, Vec3 } from "./types";

export interface PathCrossing {
  /** World step during which the path passes the plane of the hoop. */
  step: number;
  /** Simulation time of the crossing in seconds. */
  time: number;
  /** Where on the plane the path passes. */
  pos: Vec3;
  /** Distance from the centre of the hoop. */
  offset: number;
  /** True when a ball of the given radius passes inside the rim without touching it. */
  scored: boolean;
}

/**
 * The first time the path enters the hoop from the side its normal points at, inside the rim.
 * `points` holds x y z per sample, one sample every `stride` steps, sample 0 at `startStep`.
 * Passes of the plane outside the rim are skipped.
 */
export function pathCrossing(
  points: ArrayLike<number>,
  count: number,
  stride: number,
  startStep: number,
  hoop: HoopDef,
  ballRadius: number,
): PathCrossing | null {
  const { center: c, normal: n } = hoop;
  const side = (i: number): number =>
    (points[i * 3] - c.x) * n.x + (points[i * 3 + 1] - c.y) * n.y + (points[i * 3 + 2] - c.z) * n.z;
  let before = count > 0 ? side(0) : 0;
  for (let i = 1; i < count; i++) {
    const after = side(i);
    if (before > 0 && after <= 0) {
      const f = before / (before - after);
      const a = (i - 1) * 3;
      const b = i * 3;
      const pos: Vec3 = {
        x: points[a] + (points[b] - points[a]) * f,
        y: points[a + 1] + (points[b + 1] - points[a + 1]) * f,
        z: points[a + 2] + (points[b + 2] - points[a + 2]) * f,
      };
      const offset = Math.hypot(pos.x - c.x, pos.y - c.y, pos.z - c.z);
      if (offset < hoop.radius + hoop.tube) {
        const at = startStep + (i - 1 + f) * stride;
        return { step: Math.floor(at), time: at * DT, pos, offset, scored: offset < hoop.radius - ballRadius };
      }
    }
    before = after;
  }
  return null;
}

/**
 * The figure on the court on Saturn's rings. Near the rings it stands up from the face of them
 * it is on, not from the sky's up; on them it faces the way it runs and runs on two alternating
 * steps, and stands still with the ball or without it.
 */
import { type Quaternion, Vector3 } from "three";
import type { PoseName } from "../render/poses";
import {
  RING_BODY,
  RING_COURT,
  ringCoords,
  type RingCoords,
  standsOnRings,
} from "../sim/ringcourt";
import { bodyVelocity } from "../sim/system";
import type { Vec3 } from "../sim/types";
import { standing } from "./actor";

/** Distance run for each step, from one foot to the other, in scene units. */
export const COURT_STEP = 2.2;
/** Speed over the rings, in units a second, from which the figure runs rather than stands. */
const RUN_FROM = 1.5;
/** Poses that say what the hands are doing: kept on the rings as they are, facing the aim. */
const HANDS: ReadonlySet<PoseName> = new Set<PoseName>(["reach", "windup", "release"]);

/**
 * The pose on the rings, from `base`, the pose the ball gives: running at `speed` over them
 * after `travelled` units of run, or in the air over them when not `grounded`.
 */
export function courtPose(
  base: PoseName,
  speed: number,
  travelled: number,
  grounded = true,
): PoseName {
  if (HANDS.has(base)) return base;
  if (!grounded) return base === "hold" ? "hold" : "hover";
  if (speed > RUN_FROM) return Math.floor(travelled / COURT_STEP) % 2 === 0 ? "runA" : "runB";
  return base === "hold" ? "hold" : "stand";
}

export class CourtStride {
  private travelled = 0;
  private readonly up = new Vector3();
  private readonly facing = new Vector3();
  private readonly run = new Vector3();
  private readonly at: RingCoords = { h: 0, rho: 0, angle: 0 };
  private readonly planet: Vec3 = { x: 0, y: 0, z: 0 };

  /**
   * Stands the figure at `p`, moving at `v`, at time `t`: turns `out` and returns the pose.
   * `dt` is the time of the world that passed, `base` the pose the ball gives. Null when the
   * figure is not near the rings, where the sky's up and `base` hold.
   */
  update(
    dt: number,
    p: Vec3,
    v: Vec3,
    t: number,
    aim: Vector3,
    base: PoseName,
    out: Quaternion,
  ): PoseName | null {
    const at = ringCoords(p, t, this.at);
    const over = at.rho >= RING_COURT.inner && at.rho <= RING_COURT.outer;
    if (!over || Math.abs(at.h) > RING_COURT.reach) return null;
    const n = RING_COURT.normal;
    this.up.set(n.x, n.y, n.z).multiplyScalar(at.h < 0 ? -1 : 1);
    bodyVelocity(RING_BODY, t, this.planet);
    this.run.set(v.x - this.planet.x, v.y - this.planet.y, v.z - this.planet.z);
    this.run.addScaledVector(this.up, -this.run.dot(this.up));
    const speed = this.run.length();
    const grounded = standsOnRings(p, t);
    if (grounded) this.travelled += speed * dt;
    const pose = courtPose(base, speed, this.travelled, grounded);
    // A run faces the way it goes; standing, aiming or in the air, the figure faces the aim
    if (pose === "runA" || pose === "runB") this.facing.copy(this.run);
    else this.facing.copy(aim).addScaledVector(this.up, -aim.dot(this.up));
    standing(this.up, this.facing, out);
    return pose;
  }
}

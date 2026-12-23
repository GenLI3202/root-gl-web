/**
 * A push away from Saturn's rings makes a jump; held on, the same push would carry the player
 * off the court, as a thumb on a phone easily holds it for a quarter of a second. For a moment
 * after the jump the part of the push away from the rings is left out, so a push is a hop;
 * held on past that moment, it lifts off and flies.
 */
import { JUMP_AT, RING_COURT, ringCoords, type RingCoords, standsOnRings } from "../sim/ringcourt";
import type { Vec3 } from "../sim/types";

/** Seconds a push that jumped is held before it lifts the player off the rings. */
export const HOP_HOLD = 0.5;
/** A push away from the rings weaker than this share of full thrust is let go. */
const LET_GO = 0.1;

export class Hop {
  /** Seconds the push that jumped has been held, or -1 when there is none. */
  private held = -1;
  private readonly at: RingCoords = { h: 0, rho: 0, angle: 0 };

  /**
   * Takes out of `thrust`, in place, the part away from the rings while a push that jumped off
   * them is held, for at most HOP_HOLD seconds; the player is at `p` at time `t`, and `dt`
   * seconds of real time passed since the last call.
   */
  filter(thrust: Vec3, p: Vec3, t: number, dt: number): void {
    const at = ringCoords(p, t, this.at);
    const n = RING_COURT.normal;
    const side = at.h < 0 ? -1 : 1;
    const along = thrust.x * n.x + thrust.y * n.y + thrust.z * n.z;
    const away = along * side;
    if (away <= LET_GO) {
      this.held = -1;
      return;
    }
    if (this.held >= 0) this.held += dt;
    if (standsOnRings(p, t)) {
      // The push jumps from here: it is counted from its start, across landings
      if (this.held < 0 && away > JUMP_AT) this.held = 0;
      return;
    }
    const over = at.rho >= RING_COURT.inner && at.rho <= RING_COURT.outer;
    const near = over && Math.abs(at.h) <= RING_COURT.reach;
    if (!near || this.held < 0 || this.held >= HOP_HOLD) return;
    thrust.x -= along * n.x;
    thrust.y -= along * n.y;
    thrust.z -= along * n.z;
  }
}

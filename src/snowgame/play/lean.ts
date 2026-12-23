/** Somebody runs or rolls ahead of the rider: the eye steps aside, so that both are in the picture. */
import type { Ride } from "../sim/ride";

/** How far it steps aside, and how far off something is too far to matter, metres */
const ASIDE = 1.5;
const FAR = 40;

export class Lean {
  private side = 1;

  /** Metres to the right that the eye should stand; 0 when there is nothing to see */
  of(ride: Ride, ahead: { x: number; z: number } | null): number {
    if (!ahead) return 0;
    const [dx, dz] = [ahead.x - ride.x, ahead.z - ride.z];
    const far = Math.hypot(dx, dz);
    if (far > FAR) return 0;
    const right = dx * Math.cos(ride.course) + dz * Math.sin(ride.course);
    if (Math.abs(right) > 1.2) this.side = Math.sign(right);
    return this.side * ASIDE * Math.min(1, (FAR - far) / 12);
  }
}

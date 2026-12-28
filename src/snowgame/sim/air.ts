/** Off the snow: how long it lasts, and what it costs to come down crooked. */
import type { Ride } from "./ride";
import { AIR } from "./tuning";

/** Landing from a jump so far askew, in degrees, one wavers and keeps so much of one's speed */
export const WAVER = { askew: 32, cost: 0.82 } as const;

/** Seconds until the board is on the snow again, going on like this */
export function airLeft(ride: Pick<Ride, "mode" | "moon" | "mountain" | "x" | "y" | "z" | "vx" | "vy" | "vz">): number {
  if (ride.mode !== "air") return 0;
  const pull = AIR.gravity * (ride.moon?.pull ?? 1);
  for (let t = 0.04; t < 2; t += 0.04) {
    const y = ride.y + ride.vy * t - 0.5 * pull * t * t;
    if (y <= ride.mountain.height(ride.x + ride.vx * t, ride.z + ride.vz * t)) return t;
  }
  return 2;
}

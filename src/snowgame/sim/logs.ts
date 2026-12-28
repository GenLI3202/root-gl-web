/**
 * Logs under a cap of snow, across the line that good turns take: something to jump over. The
 * coins over them hang where a jump gets to. Whoever runs into one stumbles and loses speed, and
 * that is all.
 */
import type { Item } from "./course";
import type { Ride } from "./ride";

export const LOG = {
  /** Metres: half its length, how high it lies */
  half: 1.7,
  high: 0.42,
  /** Seconds before it from when it is told, and between which one had better jump */
  told: 1.6,
  jump: [0.24, 0.8],
  /** Coins for being over it */
  over: 3,
  /** Coins hang so many metres over the snow, so far apart */
  coins: 2.35,
  apart: 1.7,
} as const;

/** Metres to a log along the way it lies across, and beside its middle */
export function beside(log: Item, x: number, z: number): { before: number; aside: number } {
  const [sin, cos] = [Math.sin(log.yaw), Math.cos(log.yaw)];
  const [dx, dz] = [x - log.x, z - log.z];
  return { before: -(dx * sin - dz * cos), aside: dx * cos + dz * sin };
}

/** The next log somebody will run into, going on like this, and in how many seconds */
export function logAhead(items: readonly Item[], ride: Pick<Ride, "x" | "z" | "vx" | "vz" | "speed">): { item: Item; seconds: number } | null {
  if (ride.speed < 1.5) return null;
  let next: { item: Item; seconds: number } | null = null;
  for (const item of items) {
    if (item.kind !== "log" || item.taken || Math.abs(item.z - ride.z) > 40) continue;
    const { before, aside } = beside(item, ride.x, ride.z);
    if (before <= 0) continue;
    const closing = ride.vx * Math.sin(item.yaw) - ride.vz * Math.cos(item.yaw);
    if (closing < 1) continue;
    const seconds = before / closing;
    const drift = ride.vx * Math.cos(item.yaw) + ride.vz * Math.sin(item.yaw);
    if (Math.abs(aside + drift * seconds) > LOG.half + 0.3) continue;
    if (!next || seconds < next.seconds) next = { item, seconds };
  }
  return next;
}

/** What has become of a log since the last look: jumped over, run into, or nothing */
export function crossed(log: Item, ride: Ride, was: { x: number; z: number }): "over" | "into" | null {
  const [from, to] = [beside(log, was.x, was.z), beside(log, ride.x, ride.z)];
  if (from.before <= 0 || to.before > 0 || Math.abs(to.aside) > LOG.half + 0.15) return null;
  if (ride.mode === "ride") return "into";
  const height = ride.y - (log.y - LOG.high / 2);
  if (ride.mode === "air") return height > LOG.high * 0.6 ? "over" : "into";
  return null;
}

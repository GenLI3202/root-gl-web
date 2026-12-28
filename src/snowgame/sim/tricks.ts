/**
 * What comes after a move: the same key once more, at its moment, and the next one follows. A carve
 * is linked to the next as its bend comes round; a jump is turned round in the air; the other foot in
 * front is slid back to on the snow, and that spin goes on over the tail. The first press never waits
 * to see whether a second one comes.
 */
import type { Ride } from "./ride";
import { AIR } from "./tuning";

/** Turned round in the air, on the flat base, over the tail */
export type Trick = "half" | "slide" | "butter";

export const TRICK = {
  /** Linking carves: the bend is round from so many degrees on, and the moment lasts so many seconds;
   *  a good one gives speed, and the carve goes on, faster and stronger each time */
  link: { round: 34, stays: 1, gift: 0.5, grows: 0.18, most: 1.5 },
  /** Leaning by itself for so many seconds after the bend has come round, the board lets go */
  leans: 1.7,
  /** The tail is pressed for so many seconds, then it springs up, m/s; how much steering turns one
   *  in the air compared with a leap off a roll */
  ollie: { load: 0.15, up: 4.3, steer: 0.35 },
  /** Half a turn takes so many seconds, and is not begun with less air left than that */
  half: { seconds: 0.34, needs: 0.18 },
  slide: { seconds: 0.5, rubs: 0.7 },
  /** Faster than `fast`, m/s, nobody stays over the tail */
  butter: { seconds: 0.85, rubs: 1.1, fast: 12.5 },
  /** On the snow the board only slides round flat: further on its edge than this, or steered for so
   *  many seconds meanwhile, it catches a little */
  flat: { edge: 0.4, steered: 0.16 },
  /** Seconds after a turn round in which the next one still belongs to it */
  again: 1.4,
  /** Landing with so much of the turn left, or so far askew in degrees, one wavers and loses speed */
  waver: { left: 0.18, askew: 32, cost: 0.82 },
  /** What a stumble over a log leaves of one's speed */
  stumble: 0.62,
} as const;

/** Seconds until the board is on the snow again, going on like this */
export function airLeft(ride: Ride): number {
  if (ride.mode !== "air") return 0;
  const pull = AIR.gravity * (ride.moon?.pull ?? 1);
  for (let t = 0.04; t < 2; t += 0.04) {
    const y = ride.y + ride.vy * t - 0.5 * pull * t * t;
    if (y <= ride.mountain.height(ride.x + ride.vx * t, ride.z + ride.vz * t)) return t;
  }
  return 2;
}

/** The move that this key would go on to now, if there is one */
export function follows(ride: Ride, key: "carve" | "help" | "switch"): "link" | Trick | null {
  const { can } = ride;
  if (!ride.turning) return null;
  if (key === "carve") return ride.carving > 0 && ride.mode === "ride" && can.link ? "link" : null;
  if (ride.mode === "air") return ride.roundable ? "half" : null;
  if (key === "help" || ride.mode !== "ride" || ride.spin > 0 || ride.again <= 0) return null;
  if (ride.row === 1 && can.slide) return "slide";
  return ride.row === 2 && can.butter ? "butter" : null;
}

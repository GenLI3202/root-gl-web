/**
 * How somebody has ridden today: on which edge, with which foot in front, and how many turns hung
 * together. It counts along and never touches the ride. No three.js, no page.
 */
import type { Ride, RideEvent } from "./ride";

export const TALLY = {
  /** Metres a second below which one stands, and how far the board is tipped to be on an edge */
  moves: 1,
  tipped: 0.25,
  /** Seconds without a change of edges after which the next turn begins a new row */
  apart: 5,
  /** Seconds on the edges below which there is nothing to say about a day */
  least: 15,
  /** Share of the day below which the other foot has not really led */
  led: 0.05,
} as const;

export class Tally {
  /** Seconds on the edges, and with either foot in front */
  heel = 0;
  toe = 0;
  left = 0;
  right = 0;
  /** The most turns in a row */
  row = 0;
  private now = 0;
  private since = 0;

  step(dt: number, ride: Pick<Ride, "mode" | "speed" | "edge" | "side" | "heel" | "goofy" | "turning">): void {
    this.since += dt;
    if (this.since > TALLY.apart || (ride.mode === "ride" && ride.speed < TALLY.moves)) this.now = 0;
    if (ride.mode !== "ride" || ride.speed < TALLY.moves) return;
    if (ride.goofy) this.right += dt;
    else this.left += dt;
    // The leaf lies on one edge all the way; in turns the base is flat between them
    if (ride.turning && Math.abs(ride.edge) < TALLY.tipped) return;
    const side = ride.turning ? Math.sign(ride.edge) : ride.side;
    if (side === ride.heel) this.heel += dt;
    else this.toe += dt;
  }

  hear(event: RideEvent): void {
    if (event.kind === "fall") this.now = 0;
    const turned = event.kind === "link" || (event.kind === "change" && event.verdict !== "shaky");
    if (!turned) return;
    this.now += 1;
    this.since = 0;
    this.row = Math.max(this.row, this.now);
  }

  /** The heel edge's share, 0 … 1; null on a day too short to say */
  get heels(): number | null {
    const all = this.heel + this.toe;
    return all < TALLY.least ? null : this.heel / all;
  }

  /** The share of the foot that led less, if both have */
  get other(): { foot: "left" | "right"; share: number } | null {
    const all = this.left + this.right;
    const foot = this.left < this.right ? "left" : "right";
    const share = all > 0 ? this[foot] / all : 0;
    return share < TALLY.led ? null : { foot, share };
  }
}

/**
 * Someone who knows how to ride, moved by the same rules as the player. Where they went, the
 * coins lie, so that whoever follows the coins makes good turns; and the other people on the
 * piste ride like this too, slower.
 */
import type { PisteId } from "./map";
import type { Mountain } from "./mountain";
import { wrap } from "./ride";
import type { Controls, Ride, Side } from "./ride";

const DEG = Math.PI / 180;

export type Way = readonly PisteId[];
/** The way that somebody takes who does not choose, and the other one */
export const WAYS = {
  open: ["top", "wide", "mid", "kickers", "saddle", "bowl", "last", "home"],
  daring: ["top", "trees", "mid", "ice", "saddle", "gully", "last", "home"],
} as const satisfies Record<string, Way>;

export interface Style {
  /** How far round a turn goes, in degrees from the fall line */
  round: number;
  /** Metres right of the middle where they like to be */
  lane: number;
  way: Way;
  /** How many seconds ahead they look for the edge */
  sight?: number;
}

/** Linked turns down one way */
export class Guide {
  private side: Side = 1;
  private holding = true;
  /** Half the width of the piste under them */
  private half = 15;

  constructor(
    private readonly mountain: Mountain,
    readonly style: Style,
  ) {}

  /** Rides on from where another one is in its turn */
  follow(other: Guide): void {
    [this.side, this.holding, this.half] = [other.side, other.holding, other.half];
  }

  /** Metres right of the lane, in halves of the piste's width */
  private aside(x: number, z: number): number {
    let best: { d: number; half: number; over: number } | null = null;
    for (const id of this.style.way) {
      const on = this.mountain.beside(id, x, z);
      if (on && (!best || Math.abs(on.over) < Math.abs(best.over))) best = on;
    }
    // Whoever has ended up on another piste after all follows that one, not a line in the wood
    const here = this.mountain.piste(x, z);
    const astray = !best || Math.abs(best.d) > best.half + 4;
    if (astray) best = { d: here.d, half: here.half, over: 0 };
    if (!best) return 0;
    // Turns need room on both sides: on a narrow piste the lane moves to the middle
    const room = Math.max(0, best.half - 10);
    this.half = best.half;
    const lane = Math.max(-room, Math.min(room, this.style.lane));
    return (best.d - lane) / best.half;
  }

  steer(ride: Ride): Partial<Controls> {
    const { sight = 0.7 } = this.style;
    const off = this.aside(ride.x + ride.vx * sight, ride.z + ride.vz * sight);
    // Where it is narrow the turns are smaller
    const round = this.style.round * Math.min(1, 0.5 + 0.5 * (this.half / 14));
    // Two metres from the flags the others do not wait for the end of their turn
    const here = this.mountain.piste(ride.x, ride.z);
    const near = here.d * this.side > here.half - 2;
    if (this.style.sight && near && ride.heading * this.side > 0) {
      this.side = -this.side as Side;
      this.holding = true;
      return { steer: this.side };
    }
    if (this.holding) {
      // Further round toward the middle, less far toward the edge
      const far = round - 30 * Math.max(-0.7, Math.min(1.1, off * this.side));
      // Counted from the way the piste goes, which in a bend is not straight down the hill
      const bend = wrap(ride.downhill - this.mountain.piste(ride.x, ride.z).yaw);
      const turned = ((ride.heading + bend * 0.8) * this.side) / DEG;
      if (turned > Math.max(9, far)) this.holding = false;
      return { steer: this.side };
    }
    if (Math.abs(ride.heading) / DEG > 12) return {};
    this.side = -this.side as Side;
    this.holding = true;
    return { steer: this.side };
  }
}

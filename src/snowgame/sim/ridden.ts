/**
 * What somebody has ridden: it watches the ride and names a move of the snow school as soon as it has
 * been done, by whatever way one came to it. No key does a move, so this is the only place that knows.
 */
import type { RideEvent } from "./ride";
import type { Skill } from "./skills";
import type { Did, StanceRide } from "./stance";
import { STEP } from "./tuning";

const DEG = 180 / Math.PI;

const RIDDEN = {
  /** A stop: from so fast, m/s, down to standing */
  stop: { from: 3, to: 0.5 },
  /** Across the hill: so many degrees from the fall line, for so many metres aside, never slower than this */
  across: { round: 40, metres: 9, speed: 2 },
  /** A turn is a round one from so many degrees on */
  round: 48,
} as const;

/** What a move that the ride tells of is called in the school; the leaf has two names */
const OF: Record<Exclude<Did, "leaf">, Skill> = {
  carve: "carve",
  slalom: "carve-link",
  ollie: "ollie",
  half: "hop-half",
  drift: "drift",
  switch: "switch",
};

export class Ridden {
  /** How fast one was when the board was put across, 0: it is not */
  private braked = 0;
  private aside = 0;
  /** Over ice just now; whether one pressed the edge in there */
  private iced: { slipped: boolean } | null = null;

  reset(): void {
    [this.braked, this.aside, this.iced] = [0, 0, null];
  }

  /** The ride has told of a move */
  tell(did: Did, ride: StanceRide): Skill {
    if (did === "leaf") return ride.side === ride.heel ? "leaf" : "leafToe";
    return OF[did];
  }

  /** Something has happened on the ride */
  hear(event: RideEvent): Skill[] {
    if (event.kind === "saved") return ["fall"];
    if (event.kind !== "change" || event.verdict !== "perfect") return [];
    return event.round >= RIDDEN.round ? ["turn", "shape"] : ["turn"];
  }

  /** One step of the ride has passed */
  step(ride: StanceRide): Skill[] {
    const { mode, speed, stance } = ride;
    const { stop, across } = RIDDEN;
    const done: Skill[] = [];
    if (mode !== "ride" || stance.across < 0.9) this.braked = 0;
    else {
      this.braked = Math.max(this.braked, speed);
      if (this.braked >= stop.from && speed < stop.to) {
        done.push(ride.side === ride.heel ? "slip" : "slipToe");
        this.braked = 0;
      }
    }
    const crosses = mode === "ride" && stance.across < 0.1 && Math.abs(ride.heading) * DEG > across.round && speed > across.speed;
    this.aside = crosses ? this.aside + Math.abs(Math.sin(ride.course - ride.downhill)) * speed * STEP : 0;
    if (this.aside > across.metres) {
      done.push("traverse");
      this.aside = -Infinity;
    }
    if (ride.icy !== null) (this.iced ??= { slipped: false }).slipped ||= ride.slipping > 0;
    else if (this.iced) {
      if (!this.iced.slipped && mode === "ride") done.push("ice");
      this.iced = null;
    }
    return done;
  }
}

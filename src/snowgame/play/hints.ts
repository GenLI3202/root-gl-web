/**
 * A word beside the keys at the moment one of them is good for something: the first two times, one at a
 * time. Afterwards the key speaks for itself.
 */
import { KNOWN } from "../sim/skills";
import type { SkillBook } from "../sim/skills";
import type { StanceRide } from "../sim/stance";
import type { Moment } from "./moments";

/** How to steer at all; low into a turn, over a log, out of a fall and up again; where the brake is */
export type Hint = "steer" | "press" | "log" | "roll" | "rise" | "brake";

const HINT = {
  /** Seconds it stays at least, and the quiet after it */
  stays: 1.8,
  rest: 3.5,
  /** So often it is shown on one day, whether somebody does it or not */
  most: 4,
  /** Seconds after the start when the first one comes */
  steer: 0.8,
} as const;

/** What a hint is about that the slowed moments do not say already */
const OF: Partial<Record<Moment["id"], Hint>> = { carve: "press", log: "log", people: "brake", fast: "brake" };

/** What would help now. It never speaks of anything else than what is asked for */
export function moment(
  ride: StanceRide,
  ask: Pick<Moment, "id" | "press"> | null,
  book: SkillBook,
  time: number,
  /** The slowed moments say the rest */
  coached = false,
): Hint | null {
  if (ride.mode === "fall" || ride.mode === "rise") return ride.saving > 0 ? (coached ? null : "roll") : "rise";
  if (ask) {
    const hint = coached ? null : (OF[ask.id] ?? null);
    return hint === "brake" && ask.press.key !== "across" ? null : hint;
  }
  if (ride.mode !== "ride") return null;
  return (book.used?.steer ?? 0) < KNOWN && time > HINT.steer ? "steer" : null;
}

export class Hints {
  now: Hint | null = null;
  /** Seconds ridden today */
  time = 0;
  private left = 0;
  private rest = 0;
  private readonly shown = new Map<Hint, number>();

  /** A new day */
  reset(): void {
    this.now = null;
    [this.time, this.left, this.rest] = [0, 0, 0];
    this.shown.clear();
  }

  /** That was it: the word for it has nothing left to say */
  done(what: string): void {
    if (this.now === what) this.left = 0;
  }

  step(dt: number, wants: Hint | null, book: SkillBook): void {
    this.time += dt;
    this.left = Math.max(0, this.left - dt);
    this.rest = Math.max(0, this.rest - dt);
    const urgent = (wants === "roll" || wants === "rise") && this.now !== wants;
    // Done often enough, or over: gone
    const enough = (hint: Hint): boolean => (book.used?.[hint] ?? 0) >= KNOWN;
    const known = this.now !== null && enough(this.now);
    if (this.now && (known || urgent || (wants !== this.now && this.left === 0))) {
      this.rest = HINT.rest;
      this.now = null;
    }
    if (this.now || !wants || (this.rest > 0 && !urgent)) return;
    const seen = this.shown.get(wants) ?? 0;
    if (seen >= HINT.most || enough(wants)) return;
    this.shown.set(wants, seen + 1);
    [this.now, this.left] = [wants, HINT.stays];
  }
}

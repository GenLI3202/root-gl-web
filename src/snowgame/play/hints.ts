/**
 * A word beside a key at the moment it is good for something: the first two times, one key at a
 * time. Afterwards the key speaks for itself.
 */
import type { Ride } from "../sim/ride";
import { KNOWN, has } from "../sim/skills";
import type { SkillBook } from "../sim/skills";
import type { Move } from "./input";
import type { Moment } from "./moments";

/** A move on its key, how to steer at all, or what somebody who learns is told first: how to drift
 *  sideways, where the brake is, and then where turning is to be had */
export type Hint = Move | "steer" | First;
export type First = "drift" | "brake" | "book";
/** The first ones in their order, each with the second after which it gives way to the next */
const FIRSTS: readonly (readonly [First, number])[] = [
  ["drift", 10],
  ["brake", 19],
  ["book", 28],
];

const HINT = {
  /** Seconds it stays at least, and the quiet after it */
  stays: 1.8,
  rest: 3.5,
  /** So often it is shown on one day, whether somebody does it or not */
  most: 4,
  /** Seconds after the start when the first one comes, and the quiet between the very first */
  steer: 0.8,
  soon: 1,
} as const;

const MOVES: readonly string[] = ["slip", "leaf", "turn", "carve", "switch", "help", "hop"] satisfies readonly Move[];

/** What would help now. It never speaks of another key than the one that is asked for */
export function moment(
  ride: Ride,
  ask: Pick<Moment, "press"> | null,
  book: SkillBook,
  time: number,
  /** The slowed moments say the rest */
  coached = false,
): Hint | null {
  if (ride.mode === "fall" || ride.mode === "rise") {
    const helps = ride.saving > 0 ? has(book, "fall") : has(book, "rise");
    return helps && !(coached && ride.saving > 0) ? "help" : null;
  }
  if (ask) {
    const { key } = ask.press;
    return !coached && MOVES.includes(key) ? (key as Move) : null;
  }
  if (book.way === "learn" && !has(book, "turn")) return time > HINT.steer ? first(book, time) : null;
  if (ride.mode !== "ride" || !ride.turning) return null;
  return (book.used?.steer ?? 0) < KNOWN && time > HINT.steer ? "steer" : null;
}

/** What somebody who has only just begun does not know yet: once done, a thing is known */
function first(book: SkillBook, time: number): First | null {
  return FIRSTS.find(([what, until]) => !book.used?.[what] && time < until)?.[0] ?? null;
}

const isFirst = (hint: Hint | null): boolean => FIRSTS.some(([what]) => what === hint);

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

  step(dt: number, wants: Hint | null, book: SkillBook): void {
    this.time += dt;
    this.left = Math.max(0, this.left - dt);
    this.rest = Math.max(0, this.rest - dt);
    const urgent = wants === "help" && this.now !== "help";
    // Done often enough, or over: gone
    const enough = (hint: Hint): boolean => (book.used?.[hint] ?? 0) >= (isFirst(hint) ? 1 : KNOWN);
    const known = this.now !== null && enough(this.now);
    if (this.now && (known || urgent || (wants !== this.now && this.left === 0))) {
      this.rest = isFirst(this.now) ? HINT.soon : HINT.rest;
      this.now = null;
    }
    if (this.now || !wants || (this.rest > 0 && !urgent)) return;
    const seen = this.shown.get(wants) ?? 0;
    if (seen >= HINT.most || enough(wants)) return;
    this.shown.set(wants, seen + 1);
    [this.now, this.left] = [wants, HINT.stays];
  }
}

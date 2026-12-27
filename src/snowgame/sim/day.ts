/**
 * One game is one day on the mountain: four runs from dawn to night, three lives, coins, and a
 * lift that closes. Only counts and rules, no picture and no input.
 */
import { RUNS } from "./prints";
import { Tally } from "./tally";

export const HOURS = ["dawn", "noon", "dusk", "night"] as const;

/** How hard the pistes are frozen: at dawn from the night, soft at noon, harder toward the night */
export const HARD: Record<(typeof HOURS)[number], number> = { dawn: 0.35, noon: 0, dusk: 0.6, night: 0.85 };

export const DAY = {
  lives: 3,
  /** Seconds of riding and lifts after which the lift takes nobody up any more */
  closes: 262,
  /** So many seconds before, the last call */
  call: 30,
  pack: 1,
  /** Coins for cocoa when there is nothing to fill with it */
  cocoa: 8,
  /** Coins: a pack nobody needs, a well-timed seat, a steady way off the chair, … */
  spare: 10,
  seat: 5,
  steady: 5,
  polite: 2,
  soft: 3,
  /** … and what a fall that was caught, and a bump into somebody, cost */
  saved: 5,
  bumped: 5,
} as const;

export type End = "night" | "closed" | "falls" | "people";

export class Day {
  run = 0;
  lives: number = DAY.lives;
  /** Wears a helmet: the next fall costs nothing */
  helmet = false;
  coins = 0;
  /** Seconds that count: riding and lifts, not learning */
  clock = 0;
  called = false;
  perfect = 0;
  readonly tally = new Tally();
  end: End | null = null;

  get hour(): (typeof HOURS)[number] {
    return HOURS[Math.min(this.run, HOURS.length - 1)];
  }

  get left(): number {
    return Math.max(0, DAY.closes - this.clock);
  }

  /** Lets time pass; true once, when the last call comes */
  pass(seconds: number): boolean {
    this.clock += seconds;
    // On the last run there is no lift to catch any more
    if (this.called || this.run >= RUNS - 1 || this.left > DAY.call) return false;
    this.called = true;
    return true;
  }

  earn(coins: number): void {
    this.coins = Math.max(0, this.coins + coins);
  }

  /** A fall that nothing softened; true when it was the last */
  hurt(): boolean {
    if (this.helmet) {
      this.helmet = false;
      return false;
    }
    this.lives -= 1;
    if (this.lives > 0) return false;
    this.lives = 0;
    this.end = "falls";
    return true;
  }

  /** A rescue pack: a life back, or coins for somebody who has them all */
  heal(): "life" | "coins" {
    if (this.lives < DAY.lives) {
      this.lives += DAY.pack;
      return "life";
    }
    this.earn(DAY.spare);
    return "coins";
  }

  /** At the lodge: up again, or the day is over */
  arrive(): boolean {
    if (this.run >= RUNS - 1) this.end = "night";
    else if (this.left <= 0) this.end = "closed";
    return this.end === null;
  }

  /** Off the chair, onto the next run */
  next(): void {
    this.run += 1;
  }
}

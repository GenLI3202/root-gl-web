/** What one brings back from among the stars, by the baskets made there, until the next run ends. */
export type Gift = "moon" | "lens" | "meteor";

export const GIFTS: readonly Gift[] = ["moon", "lens", "meteor"];

/** Baskets that bring the second and the third; whoever has floated out there has light legs */
const NEEDS = { lens: 2, meteor: 3 } as const;

/** Light legs: a hop up, metres per second, and how much of the pull is left in the air */
export const MOON = { hop: 5.6, pull: 0.36 } as const;
/** How slow the world goes where it is narrow, and how quickly it gets there, per second */
export const LENS = { slow: 0.46, eases: 7, trees: 3.6, people: 13, narrow: 7.5, speed: 5 } as const;
/** From so many metres coins come flying to a board that rides on stars */
export const METEOR = { reach: 7 } as const;

export class Gifts {
  private has = new Set<Gift>();
  private until = -1;

  get all(): readonly Gift[] {
    return GIFTS.filter((g) => this.has.has(g));
  }

  own(gift: Gift): boolean {
    return this.has.has(gift);
  }

  /** Back in run `run` after `made` baskets: these last to the end of the run after it */
  bring(made: number, run: number): readonly Gift[] {
    this.has.add("moon");
    if (made >= NEEDS.lens) this.has.add("lens");
    if (made >= NEEDS.meteor) this.has.add("meteor");
    this.until = run + 1;
    return this.all;
  }

  /** A run is over; true when the gifts have gone with it */
  over(run: number): boolean {
    if (this.has.size === 0 || run < this.until) return false;
    this.clear();
    return true;
  }

  clear(): void {
    this.has = new Set();
    this.until = -1;
  }
}

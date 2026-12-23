/**
 * The throws of the last while and the step at which each meets one of the three suns, if it
 * does. The world does not know those suns, so the game calls the ball home at that step. A burn
 * belongs to its throw, not to a clock that runs out once: run back into the flight, the same
 * ball is burnt again, whatever was thrown after it.
 */
interface Throw {
  /** The step the ball left the hand. */
  release: number;
  /** The step it meets a sun, or 0 when it meets none. */
  at: number;
}

export class BurnWatch {
  private readonly throws: Throw[] = [];

  /** `reach` is how many steps time can be run back: older throws are forgotten. */
  constructor(private readonly reach = Infinity) {}

  /**
   * A throw was made at step `release`. It meets a sun `after` steps into its flight, or none
   * when `after` is 0. A throw that meets none is kept too: it is the one in the air from then
   * on, and no earlier sun may send it home.
   */
  thrown(release: number, after = 0): void {
    this.rewindTo(release);
    const throws = this.throws;
    // A throw's flight lasts until the next throw at most: it is forgotten only once that next
    // throw, too, lies before the furthest a rewind can reach
    while (throws.length > 1 && throws[1].release <= release - this.reach) throws.shift();
    throws.push({ release, at: after > 0 ? release + after : 0 });
  }

  /** True from the step the ball in the air meets its sun, for as long as it is still in the air. */
  due(step: number, flying: boolean): boolean {
    if (!flying) return false;
    // The ball in the air is the last one thrown before this step
    const throws = this.throws;
    for (let i = throws.length - 1; i >= 0; i--) {
      if (throws[i].release < step) return throws[i].at > 0 && step >= throws[i].at;
    }
    return false;
  }

  /** The step of the last throw made before `step`; null when none is remembered. */
  lastThrow(step: number): number | null {
    const throws = this.throws;
    for (let i = throws.length - 1; i >= 0; i--) if (throws[i].release < step) return throws[i].release;
    return null;
  }

  /** Time was run back to `step`: a throw made at or after it has not been made. */
  rewindTo(step: number): void {
    const throws = this.throws;
    while (throws.length > 0 && throws[throws.length - 1].release >= step) throws.pop();
  }
}

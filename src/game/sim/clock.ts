/**
 * Turns real frame time into whole simulation steps. Time scale runs from -4 (rewind at four
 * times real speed) to 1 (real time); slow motion such as 1/7 or 1/20 lies between.
 */
import { STEPS_PER_SECOND } from "./system";

/**
 * Longest real frame the clock accepts, in seconds; longer frames are cut to this. It is long on
 * purpose: a page that is drawn once a second (a pane that is open but covered, a starved
 * machine) still plays in real time, because the steps are cheap and only the drawing is slow.
 * With a tenth of a second here, a five-second throw took most of a minute on such a page.
 */
export const MAX_FRAME = 1;
export const MIN_SCALE = -4;
export const MAX_SCALE = 1;

export class SimClock {
  /** Fraction of a step not yet taken, 0..1. */
  private remainder = 0;

  /**
   * Adds a frame of `realSeconds` at time scale `scale` and returns the signed number of whole
   * steps to take: positive steps forward, negative rewinds. The displayed time is always the
   * current step plus `alpha`, so a rewind of a fraction of a step already moves one step back.
   */
  advance(realSeconds: number, scale: number): number {
    const real = Math.min(Math.max(realSeconds, 0), MAX_FRAME);
    const k = Math.min(Math.max(scale, MIN_SCALE), MAX_SCALE);
    if (!(real > 0) || !Number.isFinite(k)) return 0;
    const total = this.remainder + real * STEPS_PER_SECOND * k;
    let whole = Math.floor(total);
    let rest = total - whole;
    // A total just below a whole number can round the remainder up to exactly 1.
    if (rest >= 1) {
      whole += 1;
      rest = 0;
    }
    this.remainder = rest;
    return whole;
  }

  /** How far the displayed time lies past the current step, 0..1, for render interpolation. */
  get alpha(): number {
    return this.remainder;
  }

  reset(): void {
    this.remainder = 0;
  }
}

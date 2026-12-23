/**
 * Keeps the game fluent by drawing it coarser when the device cannot follow. It steps down and
 * stays there, as a picture that sharpens and blurs again is worse than one that stays a little
 * coarse; only a step that did not help is taken back, once and for all.
 * The snow game's own copy: it goes online without the rest of the site's games.
 */

export interface PaceOptions {
  /** Device pixels per CSS pixel to begin with, and the fewest to go down to. */
  top: number;
  floor: number;
  /** Seconds a frame may take on average. */
  frame: number;
}

/** Seconds of frames one judgement is made from, and how long after a start or a step to wait. */
const WINDOW = 1.2;
const SETTLE = 1.5;
/** A frame longer than this is a hitch or a hidden tab, not the pace of the device. */
const HITCH = 0.2;
/** A step has to make frames at least this much quicker, or it is not the drawing that is slow. */
const HELPED = 0.94;
/** How much coarser one step is. */
const STEP = 0.82;

export class Pace {
  private value: number;
  private wait = SETTLE;
  private seconds = 0;
  private frames = 0;
  /** Before the last step: what was drawn at, and how long a frame took. */
  private before: { scale: number; mean: number } | null = null;
  private given = false;

  constructor(private readonly options: PaceOptions) {
    this.value = options.top;
  }

  /** Device pixels per CSS pixel to draw at now. */
  get scale(): number {
    return this.value;
  }

  /** Counts a frame of `dt` seconds; true when `scale` has changed. */
  frame(dt: number): boolean {
    if (dt > HITCH || this.given) return false;
    if (this.wait > 0) {
      this.wait -= dt;
      return false;
    }
    this.seconds += dt;
    this.frames += 1;
    if (this.seconds < WINDOW) return false;
    const mean = this.seconds / this.frames;
    this.seconds = 0;
    this.frames = 0;
    if (this.before && mean > this.before.mean * HELPED) {
      // The display, or something else, sets the pace: a coarse picture would be for nothing
      this.value = this.before.scale;
      this.given = true;
      return true;
    }
    this.before = null;
    if (mean <= this.options.frame || this.value <= this.options.floor) return false;
    this.before = { scale: this.value, mean };
    this.value = Math.max(this.options.floor, this.value * STEP);
    this.wait = SETTLE;
    return true;
  }
}

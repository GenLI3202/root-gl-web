/**
 * The last seconds of the ride, kept while one rides, so that they can run backwards. Time on the
 * way back is a rubber band: it hesitates, snaps, races and overshoots into a stop.
 */
export interface Stamped {
  /** Seconds on the tape */
  at: number;
}

export class Tape<T extends Stamped> {
  readonly frames: T[] = [];

  constructor(private readonly seconds: number) {}

  keep(frame: T): void {
    const last = this.frames[this.frames.length - 1];
    if (last && frame.at <= last.at) return;
    this.frames.push(frame);
    while (this.frames.length > 2 && this.frames[1].at < frame.at - this.seconds) this.frames.shift();
  }

  clear(): void {
    this.frames.length = 0;
  }

  get long(): number {
    const { frames } = this;
    return frames.length ? frames[frames.length - 1].at - frames[0].at : 0;
  }

  /** The frame so many seconds before the end */
  back(seconds: number): T | null {
    const { frames } = this;
    if (!frames.length) return null;
    const wanted = frames[frames.length - 1].at - seconds;
    let [lo, hi] = [0, frames.length - 1];
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (frames[mid].at <= wanted) lo = mid;
      else hi = mid - 1;
    }
    return frames[lo];
  }
}

/** Seconds the way back takes on the screen */
export const REWIND = 2.9;

/**
 * How much of the tape has run back after `u` (0 … 1) of the way: a tug and a slip at first, then
 * all at once, a little too far, and back
 */
export function rubber(u: number): number {
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  if (u < 0.2) {
    const v = u / 0.2;
    return 0.05 * Math.sin(v * Math.PI * 1.5) ** 2 * v + 0.02 * v;
  }
  const v = (u - 0.2) / 0.8;
  const run = v * v * (3 - 2 * v);
  const from = 0.05 + 0.02;
  return Math.min(1, from + (1 - from) * (run + 0.045 * Math.sin(v * Math.PI * 3) * v * (1 - v) * 4));
}

/**
 * Dribbling in space: there is no floor, so the ball is bounced off an orbit line, which is a
 * string. This is the timing of it and nothing else: when the ball is out, when it strikes the
 * string, and whether the next bounce came on the beat.
 */

/** Seconds from the hand to the string and back. */
export const BOUNCE_SECONDS = 0.5;
/** A press this long after the ball is back still counts as on the beat. */
export const BEAT_WINDOW = 0.22;
/** A press this long before the ball is back is kept and played as it lands. */
export const BEAT_BUFFER = 0.16;

export interface BounceEvents {
  /** The ball struck the string during this update. */
  struck: boolean;
  /** The ball came back to the hand during this update. */
  back: boolean;
}

export class Dribble {
  /** Bounces in a row that each came on the beat of the one before. */
  combo = 0;
  /** The longest such row so far. */
  best = 0;
  /** Seconds into the bounce; negative while the ball is in the hand. */
  private clock = -1;
  /** Seconds the ball has been back in the hand. */
  private rest = Infinity;
  private struck = false;
  private queued = false;
  /** A press came too early in this bounce: the row starts again with the next one. */
  private early = false;
  private readonly events: BounceEvents = { struck: false, back: false };

  /** True while the ball is away from the hand. */
  get bouncing(): boolean {
    return this.clock >= 0;
  }

  /** How far toward the string the ball is, 0 (in the hand) to 1 (on the string). */
  get reach(): number {
    if (this.clock < 0) return 0;
    const u = Math.min(1, this.clock / BOUNCE_SECONDS);
    return Math.pow(1 - Math.abs(2 * u - 1), 0.8);
  }

  /** The bounce button went down. Returns true when a bounce starts or is booked. */
  press(): boolean {
    if (this.clock < 0) {
      this.start(this.rest <= BEAT_WINDOW && !this.early);
      return true;
    }
    if (this.clock >= BOUNCE_SECONDS - BEAT_BUFFER) {
      this.queued = true;
      return true;
    }
    this.early = true;
    return false;
  }

  update(dt: number): BounceEvents {
    const events = this.events;
    events.struck = false;
    events.back = false;
    if (this.clock < 0) {
      this.rest += dt;
      // The beat was missed: the row is over
      if (this.rest > BEAT_WINDOW) this.combo = 0;
      return events;
    }
    this.clock += dt;
    if (!this.struck && this.clock >= BOUNCE_SECONDS / 2) {
      this.struck = true;
      events.struck = true;
    }
    if (this.clock >= BOUNCE_SECONDS) {
      const over = this.clock - BOUNCE_SECONDS;
      events.back = true;
      this.clock = -1;
      this.rest = over;
      if (this.queued) {
        this.start(!this.early);
        this.clock = over;
      }
    }
    return events;
  }

  /** The ball is taken back at once: a throw is being wound up, or the ball is gone. */
  cancel(): void {
    this.clock = -1;
    this.rest = Infinity;
    this.combo = 0;
    this.queued = false;
    this.early = false;
  }

  private start(onBeat: boolean): void {
    this.combo = onBeat ? this.combo + 1 : 1;
    this.best = Math.max(this.best, this.combo);
    this.clock = 0;
    this.struck = false;
    this.queued = false;
    this.early = false;
  }
}

/** Ink a bounce earns: a drop for any bounce, more for each one of a row on the beat. */
export function inkForBounce(combo: number): number {
  return combo <= 1 ? 0.02 : Math.min(0.12, 0.03 + 0.01 * combo);
}

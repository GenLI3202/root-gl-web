/**
 * The step at which a flying ball is called home by itself, a while after it went in. Time can
 * run backward, so the call remembers when it was set: back before that moment it was never
 * set.
 */
export class RecallTimer {
  private at = 0;
  private armed = 0;

  /** Sets the call for `after` steps from step `now`. */
  arm(now: number, after: number): void {
    this.armed = now;
    this.at = now + after;
  }

  /** True when a call is set and its step has come. It stays set until cleared. */
  due(step: number): boolean {
    return this.at > 0 && step >= this.at;
  }

  clear(): void {
    this.at = 0;
  }

  /** Time was run back to `step`: a call set after that step is forgotten. */
  rewindTo(step: number): void {
    if (this.at > 0 && step < this.armed) this.at = 0;
  }
}

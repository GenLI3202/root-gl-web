/**
 * What was done at a step of the world and has to be taken back when time runs back before that
 * step: a basket's point, its line in the store, the ink it paid, its panel.
 */
export class UndoLog {
  private readonly entries: { step: number; undo: () => void }[] = [];

  /** `reach` is how many steps time can run back at most: older entries can never be undone. */
  constructor(private readonly reach: number) {}

  /** Notes that `undo` takes back what was done at `step`. */
  add(step: number, undo: () => void): void {
    this.entries.push({ step, undo });
    while (this.entries.length > 0 && this.entries[0].step < step - this.reach) this.entries.shift();
  }

  /** Time was run back to `step`: everything done after it is taken back, newest first. */
  rewindTo(step: number): number {
    let undone = 0;
    for (let last = this.entries[this.entries.length - 1]; last && step < last.step; undone++) {
      this.entries.pop();
      last.undo();
      last = this.entries[this.entries.length - 1];
    }
    return undone;
  }
}

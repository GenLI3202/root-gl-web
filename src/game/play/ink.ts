/**
 * The four pots of ink: cyan, magenta, yellow and black, the plates of the print. Ink is earned
 * by playing well (bounces on the beat, made shots) and spent on bullet time.
 */

export const INK_NAMES = ["cyan", "magenta", "yellow", "black"] as const;
export const POTS = INK_NAMES.length;
/** Ink a new game starts with: one pot, enough to try bullet time once. */
export const STARTING_INK = 1;

export class InkPots {
  /** How full each pot is, 0..1, filled in the order of the plates. */
  readonly levels: number[] = INK_NAMES.map(() => 0);

  constructor(start = STARTING_INK) {
    this.add(start);
  }

  /** All the ink there is, 0..4. */
  get total(): number {
    return this.levels.reduce((sum, level) => sum + level, 0);
  }

  /** Pours `amount` into the first pots that have room; returns how much went in. */
  add(amount: number): number {
    let left = Math.max(0, amount);
    for (let i = 0; i < POTS && left > 0; i++) {
      const room = 1 - this.levels[i];
      const poured = Math.min(room, left);
      this.levels[i] += poured;
      left -= poured;
    }
    return Math.max(0, amount) - left;
  }

  /** Takes `amount` from the last pots that hold any; returns how much there was to take. */
  spend(amount: number): number {
    let left = Math.max(0, amount);
    for (let i = POTS - 1; i >= 0 && left > 0; i--) {
      const taken = Math.min(this.levels[i], left);
      this.levels[i] -= taken;
      left -= taken;
    }
    return Math.max(0, amount) - left;
  }
}

/** Why slow time does not come: no ink to pay for it, or no ball in hand. */
export type SlowRefusal = "ink" | "ball";

/** The key of slow time: on while it is held with a ball in hand and ink to spend. */
export class SlowSwitch {
  on = false;
  private asked = false;

  /** One frame; the reason when it was just asked for and did not come, or has just run out. */
  update(asked: boolean, held: boolean, ink: number): SlowRefusal | null {
    const ran = this.on;
    const pressed = asked && !this.asked;
    this.asked = asked;
    this.on = asked && held && ink > 0;
    if (this.on || !asked || !(pressed || (ran && held))) return null;
    return ink > 0 ? "ball" : "ink";
  }
}

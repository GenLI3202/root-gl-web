/**
 * What the board leaves in the snow: a list of places along the path, each with how wide the
 * track is there and how deep. The same list is the groove behind the board, the lines seen from
 * the chairlift and the drawing at the end.
 */
import type { Ride } from "./ride";
import { STEP } from "./tuning";

/** Numbers per mark: x, z, right of the way (x, z), half width, scraping, flat, metres, run (and a
 *  quarter more where the line is of stars) */
export const MARK = 9;
export const MARKS = 24000;
/** Runs of a day, each with a pencil of its own */
export const RUNS = 4;

/** A new mark after so many metres, or when the way or the width has changed this much */
const APART = 0.45;
const TURNED = 0.05;
const WIDER = 0.035;
/** How far a skid's strokes reach to each side, and half the board's width */
const REACH = 0.26;
const WAIST = 0.13;
/** A board put right across the way leaves half its length to each side */
const ACROSS = 0.62;
/** Half the width of a line of stars at least */
const STARRY = 0.17;
/** After so many marks in one run they stand further and further apart, so that four runs fit */
const MANY = 3000;
/** How quickly width and place follow the board, per second */
const EVEN = 11;

export class Prints {
  readonly data = new Float32Array(MARKS * MARK);
  /** Whole marks in the list */
  count = 0;
  /** The pencil in use: which run of the day this is */
  run = 0;
  /** The board rides on stars: the snow opens onto the night under it */
  stars = false;
  /** From this mark on others may stand in the places of those that were drawn */
  fresh = Infinity;
  private open = false;
  /** Marks there were when this run began */
  private began = 0;
  private wayX = 0;
  private wayZ = 0;
  private metres = 0;
  private lastX = 0;
  private lastZ = 0;
  /** Width and place beside the board's middle, evened out: a line has no steps in it */
  private half = 0;
  private off = 0;

  /** Takes up the next pencil; after the last the snow is fresh again */
  next(): void {
    this.lift();
    this.run = (this.run + 1) % RUNS;
    if (this.run === 0) this.count = 0;
    this.began = this.count;
    this.fresh = Math.min(this.fresh, this.count);
  }

  /** Time runs backwards: only the first `count` marks were ever made */
  cut(count: number): void {
    if (count >= this.count) return;
    this.count = Math.max(0, count);
    this.began = Math.min(this.began, this.count);
    this.fresh = Math.min(this.fresh, this.count);
    this.lift();
  }

  /** Fresh snow and the first pencil */
  clear(): void {
    this.lift();
    this.run = 0;
    this.count = 0;
    this.began = 0;
    this.stars = false;
    this.fresh = 0;
  }

  /** Lifts the pencil: the next mark begins a new line */
  lift(): void {
    this.open = false;
  }

  /** Call after every step of the ride */
  follow(ride: Ride): void {
    const speed = ride.speed;
    const lying = ride.mode === "fall";
    if (ride.mode === "air" || ride.mode === "rise") {
      this.lift();
      return;
    }
    if (speed < 0.25 || this.count >= MARKS - 1) return;
    const dx = ride.vx / speed;
    const dz = ride.vz / speed;
    const skid = Math.abs(Math.sin(ride.skid));
    const flat = lying ? 0 : 1 - Math.min(1, Math.abs(ride.edge) * 2.5);
    // A carve is one thin line, a flat base a few faint ones, a skid a loose band of strokes
    // Moved by the body's own keys a turn that is not cut is a broad rough band from its first metre
    const own = ride.stance ? 0.62 * Math.min(1, Math.abs(ride.edge) * 1.4) * (1 - ride.stance.cut) : 0;
    const scrape = lying ? 1 : Math.min(1, Math.max(own, Math.max(0, skid - 0.1) * 1.9));
    // Whose board is put across sweeps the snow aside as wide as it is long
    const reach = REACH + (ACROSS - REACH) * (ride.stance?.across ?? 0) * skid;
    const line = lying ? 0.3 + 0.1 * Math.sin(this.metres * 5) : 0.045 - 0.015 * (ride.stance?.cut ?? 0) + 0.07 * flat + reach * scrape;
    const wide = this.stars ? Math.max(line, STARRY) : line;
    const side = Math.sign(ride.edge) || ride.side;
    // The edge lies beside the middle of the board
    const beside = lying ? 0 : side * WAIST * 0.8 * (1 - flat) * Math.sqrt(1 - skid * skid);
    const ease = this.open ? 1 - Math.exp(-STEP * EVEN) : 1;
    this.half += (wide - this.half) * ease;
    this.off += (beside - this.off) * ease;
    const { half, off } = this;
    const x = ride.x - dz * off;
    const z = ride.z + dx * off;

    if (this.open) {
      const last = (this.count - 1) * MARK;
      const far = Math.hypot(x - this.lastX, z - this.lastZ);
      const turned = Math.abs(this.wayX * dz - this.wayZ * dx);
      const wider = Math.abs(half - this.data[last + 4]);
      const rare = 1 + ((this.count - this.began) / MANY) ** 2;
      if (far < 0.1 * rare) return;
      if (far < APART * rare && turned < TURNED * rare && wider < WIDER * rare) return;
      this.metres += far;
    }
    const at = this.count * MARK;
    const d = this.data;
    d[at] = x;
    d[at + 1] = z;
    d[at + 2] = -dz;
    d[at + 3] = dx;
    d[at + 4] = half;
    d[at + 5] = scrape;
    d[at + 6] = flat;
    // A negative length marks the beginning of a line
    d[at + 7] = this.open ? this.metres : -1 - this.metres;
    d[at + 8] = this.run + (this.stars ? 0.25 : 0);
    this.count++;
    this.open = true;
    this.wayX = dx;
    this.wayZ = dz;
    this.lastX = x;
    this.lastZ = z;
  }
}

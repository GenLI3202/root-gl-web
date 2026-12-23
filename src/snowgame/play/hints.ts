/**
 * A word beside a key at the moment it is good for something: the first two times, one key at a
 * time. Afterwards the key speaks for itself.
 */
import type { People } from "../sim/people";
import type { Mountain } from "../sim/mountain";
import type { Ride } from "../sim/ride";
import { KNOWN, has } from "../sim/skills";
import type { SkillBook } from "../sim/skills";
import type { Move } from "./input";

/** A move on its key, how to steer at all, or where the book of moves is */
export type Hint = Move | "steer" | "book";

const HINT = {
  /** Seconds it stays at least, and the quiet after it */
  stays: 1.8,
  rest: 3.5,
  /** So often it is shown on one day, whether somebody does it or not */
  most: 4,
  /** Seconds after the start: how to steer; for whoever learns, where the moves are, and for how long */
  steer: 0.8,
  book: 4,
  reads: 6,
  /** Metres per second at which one had better brake; so near somebody ahead, in one's way */
  fast: 12.5,
  near: 15,
  beside: 2.2,
  /** Half a piste as narrow as this is one to drift down */
  narrow: 7,
  slow: 8.5,
  /** A swap is for quiet, wide snow, after a few good turns */
  wide: 12,
  flow: 3,
} as const;

/** What would help now: the most pressing first */
export function moment(
  ride: Ride,
  mountain: Pick<Mountain, "piste">,
  people: Pick<People, "all">,
  book: SkillBook,
  time: number,
): Hint | null {
  const down = ride.mode === "fall" || ride.mode === "rise";
  if (down) {
    const helps = ride.saving > 0 ? has(book, "fall") : has(book, "rise");
    return helps ? "help" : null;
  }
  if (book.way === "learn" && !has(book, "turn") && time > HINT.book && time < HINT.book + HINT.reads) return "book";
  if (ride.mode !== "ride") return null;
  if (ride.speed > HINT.fast || crowded(ride, people)) return "slip";
  if (!ride.turning) return null;
  if ((book.used?.steer ?? 0) < KNOWN) return time > HINT.steer ? "steer" : null;
  if (ride.ripe) return "turn";
  if (has(book, "carve") && ride.charge >= 1 && ride.carving === 0) return "carve";
  const { half } = mountain.piste(ride.x, ride.z);
  if (has(book, "leaf") && half < HINT.narrow && ride.speed < HINT.slow) return "leaf";
  const calm = Math.abs(ride.edge) < 0.2 && Math.abs(ride.heading) < 0.25 && half > HINT.wide;
  if (has(book, "switch") && calm && !ride.switched && ride.flow >= HINT.flow) return "switch";
  return null;
}

/** Somebody ahead, in the way */
function crowded(ride: Ride, people: Pick<People, "all">): boolean {
  if (ride.speed < 5) return false;
  const [dx, dz] = [Math.sin(ride.course), -Math.cos(ride.course)];
  return people.all.some((p) => {
    const [ox, oz] = [p.ride.x - ride.x, p.ride.z - ride.z];
    const ahead = ox * dx + oz * dz;
    return p.awake && ahead > 1 && ahead < HINT.near && Math.abs(ox * -dz + oz * dx) < HINT.beside;
  });
}

export class Hints {
  now: Hint | null = null;
  /** Seconds ridden today */
  time = 0;
  private left = 0;
  private rest = 0;
  private readonly shown = new Map<Hint, number>();

  /** A new day */
  reset(): void {
    this.now = null;
    [this.time, this.left, this.rest] = [0, 0, 0];
    this.shown.clear();
  }

  step(dt: number, wants: Hint | null, book: SkillBook): void {
    this.time += dt;
    this.left = Math.max(0, this.left - dt);
    this.rest = Math.max(0, this.rest - dt);
    const urgent = wants === "help" && this.now !== "help";
    // Done often enough, or over: gone
    const known = this.now !== null && (book.used?.[this.now] ?? 0) >= KNOWN;
    if (this.now && (known || urgent || (wants !== this.now && this.left === 0))) {
      this.now = null;
      this.rest = HINT.rest;
    }
    if (this.now || !wants || (this.rest > 0 && !urgent)) return;
    const seen = this.shown.get(wants) ?? 0;
    if (seen >= HINT.most || (book.used?.[wants] ?? 0) >= KNOWN) return;
    this.shown.set(wants, seen + 1);
    [this.now, this.left] = [wants, HINT.stays];
  }
}

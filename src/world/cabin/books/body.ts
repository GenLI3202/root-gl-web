/**
 * Whoever stands before a case and takes a book from it: they keep to its end, where no real book
 * stands, step along it as far as an arm does not reach, and lay a hand on the book. What it looks
 * like, as a `Stance`; where the feet go is reckoned here. At rest nothing of it moves.
 */
import type { Vec3 } from "../../camera";
import { clamp, lerp } from "../../noise";
import type { Handling } from "../../stage";
import {
  BODY, blendStances, facing, leaned, pairOf, standing, unit, withFeet, withHands,
} from "../../stance";
import type { Pair, Stance } from "../../stance";
import { CASES, caseInValley, headingTo } from "./plan";
import type { BookCase } from "./plan";
import type { Volume } from "./shelve";
import type { CaseId } from "./library";

/** At which end of its case one stands, seen from before it: the other one is where the next case is */
const SIDE: Readonly<Record<CaseId, 1 | -1>> = { ideas: -1, literature: 1, polecon: 1, wuxia: -1, scifi: 1 };
/** Metres past the last of the books, and out from the wall */
const PAST = 0.33;
/** And at least so far from the case's middle, however few they are, by the end of a wide one */
const LEAST = 0.46;
const BEFORE_END = 0.08;
const OUT = 0.72;
/** How far to the side an arm takes a book without a step */
const REACH = 0.6;
/** A book in both hands: beside the body where it is seen past it, so high, and before the chest */
const HELD = { aside: 0.36, high: 1.36, ahead: 0.22 } as const;
/** A hand that goes lower than this, over the floor, takes the body down with it */
const LOW = 1.15;
/** Turned a little toward the books */
const TURNED = 0.42;
/** Seconds in which the body and the hand are most of the way where they go, and a foot takes for a step */
const EASE = { body: 0.09, hand: 0.035, grip: 0.012, share: 0.03 } as const;
const STEP = 0.17;
/** A foot follows once the body has gone so far on from it */
const STRIDE = 0.2;

/** Where one stands at a case, along it: clear of every book that is in it today, and not beside the case */
export function standsAt(one: BookCase, volumes: readonly Volume[]): number {
  const side = SIDE[one.id];
  const clear = Math.max(...volumes.map(({ u, thick }) => side * u + thick / 2 + PAST));
  return side * Math.min(Math.max(clear, LEAST, one.wide / 2 - BEFORE_END), one.wide / 2 + 0.2);
}
export const placeAt = (one: BookCase, volumes: readonly Volume[]): Vec3 =>
  caseInValley(one, standsAt(one, volumes), 0, OUT);

/** What the hands are at: the place they reach for in the case, and what is held before the chest */
export interface Task {
  /** Middle of the book's spine; null when there is none to reach for */
  to: { u: number; y: number; d: number } | null;
  /** The hand has it and goes with it */
  grips: boolean;
  /** Along the case, from where to where the picture shows it: a book is held in there */
  seen: readonly [from: number, to: number];
  /** 0..1: a book lies in both hands */
  held: number;
}

interface Foot {
  /** Along the case: where it stands or went from, where it goes, and how far it is */
  from: number;
  to: number;
  t: number;
}

const near = (from: number, to: number, seconds: number, dt: number): number => {
  const next = lerp(from, to, 1 - Math.exp(-dt / seconds));
  return Math.abs(next - to) < 5e-4 ? to : next;
};
const smooth = (t: number): number => t * t * (3 - 2 * t);

export class Body {
  private readonly one: BookCase;
  private readonly side: 1 | -1;
  private readonly home: number;
  private u: number;
  private feet: Pair<Foot>;
  private hand: { u: number; y: number; d: number };
  private share = 0;
  private held = 0;
  private turn = 0;

  constructor(id: CaseId, volumes: readonly Volume[]) {
    this.one = CASES[id];
    this.side = SIDE[id];
    this.home = standsAt(this.one, volumes);
    this.u = this.home;
    const foot = (k: 0 | 1): Foot => ({ from: this.home + this.footing(k), to: this.home + this.footing(k), t: 1 });
    this.feet = [foot(0), foot(1)];
    this.hand = { u: this.home, y: 1, d: 0.6 };
  }

  /** A foot's place beside the body's middle, along the case; the left one is to the left */
  private footing(k: 0 | 1): number {
    return k === 0 ? -0.1 : 0.1;
  }

  /** Where a book is held: before the chest, on the side of the books */
  get holds(): { u: number; y: number; d: number } {
    return { u: this.u - this.side * HELD.aside, y: HELD.high, d: OUT - HELD.ahead };
  }

  /** `dt` seconds on; whether anything of it has moved */
  step(task: Task, dt: number, flies: boolean): boolean {
    const before = [this.u, this.share, this.held, this.turn, this.hand.u, this.hand.y, this.hand.d, this.feet[0].t, this.feet[1].t].join();
    const quick = flies ? dt : 1;
    const { to } = task;
    const off = to ? to.u - this.home : 0;
    const steps = this.home + Math.sign(off) * Math.max(0, Math.abs(off) - REACH);
    const [from, till] = task.seen;
    const aside = this.side * HELD.aside;
    const goal = clamp(steps, Math.min(steps, from + aside), Math.max(from + aside, till + aside));
    this.u = near(this.u, to ? goal : this.home, EASE.body, quick);
    this.turn = near(this.turn, to ? 1 : 0, EASE.body, quick);
    this.share = near(this.share, to && task.held < 0.5 ? 1 : 0, EASE.share, quick);
    this.held = near(this.held, task.held, EASE.share, quick);
    if (to) {
      const ease = task.grips ? EASE.grip : EASE.hand;
      this.hand = {
        u: near(this.hand.u, to.u, ease, quick),
        y: near(this.hand.y, to.y, ease, quick),
        d: near(this.hand.d, to.d, ease, quick),
      };
    } else if (this.share === 0) this.hand = { ...this.holds };
    this.walk(quick);
    return before !== [this.u, this.share, this.held, this.turn, this.hand.u, this.hand.y, this.hand.d, this.feet[0].t, this.feet[1].t].join();
  }

  /** The feet go after the body one at a time, and at rest they stand under it */
  private walk(dt: number): void {
    const [a, b] = this.feet;
    this.feet = pairOf((k): Foot => {
      const foot = this.feet[k];
      if (foot.t < 1) return { ...foot, t: Math.min(1, foot.t + dt / STEP) };
      const other = k === 0 ? b : a;
      const want = this.u + this.footing(k);
      const far = Math.abs(want - foot.to);
      const settled = other.t === 1 && far > 0.012 && Math.abs(this.u - this.home) < 0.01;
      if (other.t < 0.55 || !(far > STRIDE || settled)) return foot;
      return { from: foot.to, to: want, t: 1e-3 };
    });
  }

  /** What one sees of it: where the body stands in the valley, which way it looks, how it holds itself */
  handling(): Handling {
    const [x, , z] = caseInValley(this.one, this.u, 0, OUT);
    // Turned toward the books: to the left of the case's right end, to the right of its left
    const turned = -this.side * TURNED * (0.45 + 0.55 * this.turn);
    const [c, s] = [Math.cos(turned), Math.sin(turned)];
    /** A place in the case as the body has it: its left +x, ahead +z */
    const own = ({ u, y, d }: { u: number; y: number; d: number }): Vec3 => {
      const [right, ahead] = [u - this.u, OUT - d];
      return [-(right * c - ahead * s), y, right * s + ahead * c];
    };
    // For the lowest board one bends to it, and goes a little into the knees
    const low = clamp(LOW - this.hand.y, 0, 0.5);
    const sinks = 0.32 * low * this.share;
    const rest = standing();
    const chestUp = leaned(0.03 + 0.02 * this.held);
    const eyes = own(this.share > 0.01 ? this.hand : this.holds);
    const look = clamp(Math.atan2(eyes[0], Math.max(0.2, eyes[2])), -0.9, 0.9) * Math.max(this.share, this.held);
    const down = 0.32 * this.held;
    let stance: Stance = { ...rest, pelvis: [0, BODY.standing - 0.014 - sinks, 0], chestUp, chestFront: facing(chestUp, look * 0.35), headUp: leaned(down), headFront: facing(leaned(down), look) };
    if (this.held > 0) {
      const book = own(this.holds);
      const grip = (side: number): Vec3 => [book[0] + side * 0.085, book[1], book[2]];
      const both = withHands(stance, [grip(1), grip(-1)], [unit([-0.25, 0.5, 1]), unit([0.25, 0.5, 1])], [0.7, -1, -0.1]);
      stance = blendStances(stance, both, this.held);
    }
    if (this.share > 0) {
      const at = own(this.hand);
      // The arm on the side of the book, and the body goes over after it a little
      const k = at[0] >= 0 ? 0 : 1;
      const over = clamp(at[0] * 0.38, -0.3, 0.3) * this.share;
      const leaning = leaned(0.05 + (0.1 + 0.9 * low) * this.share, over);
      const bent: Stance = { ...stance, hipsUp: leaned(0.02 + 0.5 * low * this.share, over * 0.4), chestUp: leaning, chestFront: facing(leaning, look * 0.5) };
      const way = unit([at[0] * 0.4, 0.05, 1]);
      const reaching = withHands(bent, [at, at], [way, way], [0.6, -1, 0]);
      const other = stance;
      const arm: Stance = {
        ...bent,
        upperArm: pairOf((n) => (n === k ? reaching.upperArm[n] : other.upperArm[n])),
        forearm: pairOf((n) => (n === k ? reaching.forearm[n] : other.forearm[n])),
        hand: pairOf((n) => (n === k ? reaching.hand[n] : other.hand[n])),
      };
      stance = blendStances(stance, arm, this.share);
    }
    // The feet stay where they stand while the body goes over them
    const ankles = pairOf((k): Vec3 => {
      const foot = this.feet[k];
      const t = smooth(foot.t);
      const [ax, , az] = own({ u: lerp(foot.from, foot.to, t), y: 0, d: OUT - (k === 0 ? 0.03 : -0.02) });
      return [ax, BODY.ankle + 0.07 * Math.sin(Math.PI * foot.t), az];
    });
    return {
      at: { x, z },
      heading: headingTo(this.one) + turned,
      stance: withFeet({ ...stance, pelvis: [clamp(own(this.hand)[0] * 0.12, -0.07, 0.07) * this.share, BODY.standing - 0.014 - sinks, 0] }, ankles),
    };
  }
}

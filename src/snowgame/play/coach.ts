/**
 * The help one can ride with: when the moment for a move comes, time goes slowly while one line
 * says which key; when one falls, the picture holds at what caused it. It decides how fast time
 * goes and what is shown, and never touches the ride: the same hands at the same moments of the
 * ride do the same with it and without it.
 */
import type { Side, Why } from "../sim/ride";
import { ENOUGH, timesRight } from "../sim/skills";
import type { SkillBook } from "../sim/skills";
import { CAUSE, answered, culprit, moments, resolved } from "./moments";
import type { Mark, Moment, MomentId, Sight } from "./moments";
import type { Press } from "./encounter";

export const COACH = {
  /** How fast time goes in a slowed moment, and seconds of the clock on the wall it lasts at most */
  slow: 0.25,
  most: 1.9,
  /** A moment that is over in a blink: slower, and there at once */
  blink: 0.1,
  /** A fall that can still be rolled off lasts so long that one finds the key */
  save: 0.32,
  /** Seconds in which time slows down, and in which it is itself again */
  into: 0.15,
  out: 0.25,
  /** Seconds at full speed between two slowed moments, and with each of them so many more up to a
   *  quarter of a minute; in the first minute of whoever learns */
  rest: 6,
  longer: 1,
  longest: 15,
  soon: 2,
  first: 60,
  /** Seconds the picture holds at a fall and how fast time goes, the first times and later */
  hold: 1.1,
  still: 0.03,
  held: 0.34,
  heavy: 0.14,
  /** Anything pressed goes on at once, except what was on its way already as one fell */
  reflex: 0.25,
  /** The same cause is told in full so many times a day */
  told: 3,
  /** Seconds one can read a fall's two lines once nothing is left to press, and on one's feet
   *  again; how quickly a sign comes and goes */
  reads: 3.4,
  lingers: 1.2,
  fades: 0.14,
} as const;

/** What a slowed moment says */
export interface Line {
  id: MomentId;
  press: Press;
  left?: number;
}

/** What a fall came from; `short`: told often enough today, a word will do */
export interface Fall {
  why: Why;
  heel: boolean;
  short: boolean;
  /** It can still be rolled off: that comes first */
  roll: boolean;
}

interface Slowed {
  id: MomentId;
  line: Line;
  /** Seconds it has lasted */
  since: number;
}

export class Coach {
  /** Slow-motion help is wanted */
  on = true;
  /** How fast time goes now */
  pace = 1;
  /** What is said now, and what one has just fallen by */
  slowed: Slowed | null = null;
  fall: Fall | null = null;
  /** Everything the ride is ripe for, the most pressing first */
  now: Moment[] = [];
  /** Causes of today's falls, by how often */
  readonly fell = new Map<Why, number>();
  private readonly owed = new Set<MomentId>();
  /** Moments whose time has come, whether they were answered or let pass already */
  private readonly met = new Map<MomentId, "open" | "done">();
  /** On ice since it began: whether a key was pressed there */
  private crossing: { slipped: boolean } | null = null;
  private rest = 0;
  /** Moments slowed today, and how often each was let pass */
  private count = 0;
  private readonly passed = new Map<MomentId, number>();
  private hold = 0;
  private heldFor = 0;
  private stays = 0;
  /** Seconds ridden today, as the wall counts them */
  private time = 0;
  private readonly signs = new Map<string, { mark: Mark; level: number }>();
  private causes: readonly Mark[] = [];

  constructor(
    private readonly book: () => SkillBook,
    /** Something was done at the right moment; `slowed`: with the help */
    private readonly did: (id: MomentId, slowed: boolean) => void,
  ) {}

  /** A new day */
  reset(): void {
    this.fell.clear();
    this.owed.clear();
    this.passed.clear();
    this.count = 0;
    this.time = 0;
    this.rest = 0;
    this.cut();
  }

  /** The picture jumps to another place */
  cut(): void {
    [this.pace, this.slowed, this.fall, this.now, this.causes] = [1, null, null, [], []];
    [this.hold, this.stays, this.crossing] = [0, 0, null];
    this.met.clear();
    this.signs.clear();
  }

  /** Wanted or not: whatever goes slowly now ends with it */
  help(on: boolean): void {
    this.on = on;
    if (!on) this.end();
  }

  /** Whether this moment is still new to the player, or has just made them fall */
  fresh(id: MomentId): boolean {
    const enough = timesRight(this.book(), id) + (this.passed.get(id) ?? 0) >= ENOUGH;
    return this.owed.has(id) || !enough;
  }

  /** Done as it should be */
  right(id: MomentId): void {
    if (this.met.get(id) === "done") return;
    this.met.set(id, "done");
    this.owed.delete(id);
    const slowed = this.slowed?.id === id;
    if (slowed) this.end();
    // Rolled off: no need to look at the fall any longer
    if (id === "save") [this.hold, this.stays] = [0, 2];
    this.did(id, slowed);
  }

  /** One goes down: what it came from stays in the picture for a moment */
  down(why: Why, edge: Side | null, sight: Sight): void {
    const often = (this.fell.get(why) ?? 0) + 1;
    this.fell.set(why, often);
    this.end();
    // Red is for what the fall came from alone now
    this.signs.clear();
    this.causes = culprit(why, sight, edge);
    const { ride } = sight;
    const side = edge ?? ride.side;
    this.fall = { why, heel: side === ride.heel, short: often > COACH.told, roll: false };
    for (const id of CAUSE[why]) this.owed.add(id);
    const full = this.on && !this.fall.short;
    this.hold = full ? COACH.hold : COACH.held;
    this.heldFor = 0;
    this.stays = COACH.reads;
  }

  /** A key or a touch: nobody is kept waiting */
  goOn(): void {
    if (this.heldFor > COACH.reflex) this.hold = 0;
  }

  /** Up again: what was said about the fall is over */
  up(): void {
    this.stays = Math.min(this.stays, COACH.lingers);
  }

  private end(): void {
    if (!this.slowed) return;
    const { id } = this.slowed;
    // Let pass: shown so many times today is enough of it
    if (this.met.get(id) !== "done") this.passed.set(id, (this.passed.get(id) ?? 0) + 1);
    this.met.set(id, "done");
    this.owed.delete(id);
    this.slowed = null;
    this.count += 1;
    this.rest = Math.min(COACH.longest, COACH.rest + COACH.longer * (this.count - 1));
  }

  /** A picture has passed; `dt`: seconds as the wall counts them */
  step(dt: number, sight: Sight): void {
    this.time += dt;
    this.heldFor += dt;
    this.hold = Math.max(0, this.hold - dt);
    const roll = sight.ride.mode === "fall" && sight.ride.saving > 0 && sight.can("fall");
    if (!roll) this.stays = Math.max(0, this.stays - dt);
    if (this.fall && this.fall.roll !== roll) this.fall = { ...this.fall, roll };
    if (this.stays === 0 && this.hold === 0) [this.fall, this.causes] = [null, []];
    this.now = moments(sight);
    this.watch(sight);
    this.choose(dt);
    this.flow(dt);
    this.fade(dt);
  }

  /** What is due, and whether it is being done */
  private watch(sight: Sight): void {
    const ripe = new Map(this.now.filter((m) => m.ripe).map((m) => [m.id, m]));
    for (const id of this.met.keys()) {
      if (ripe.has(id)) continue;
      if (this.met.get(id) === "open" && resolved(id, sight)) this.right(id);
      this.met.delete(id);
    }
    for (const [id, moment] of ripe) {
      if (!this.met.has(id)) this.met.set(id, "open");
      // The ride itself says whether an edge was changed well, and a fall rolled off
      if (["change", "save", "early"].includes(id) || this.met.get(id) === "done") continue;
      if (answered(moment, sight)) this.right(id);
    }
    // Over the ice with no key down is right without a word
    const { icy, mode } = sight.ride;
    if (icy !== null) (this.crossing ??= { slipped: false }).slipped ||= ripe.has("ice");
    else if (this.crossing) {
      if (!this.crossing.slipped && mode === "ride") this.right("ice");
      this.met.delete("ice");
      this.crossing = null;
    }
  }

  private choose(dt: number): void {
    const { slowed } = this;
    if (slowed) {
      slowed.since += dt;
      const still = this.now.find((m) => m.id === slowed.id && m.ripe);
      if (still) slowed.line = { id: still.id, press: still.press, left: still.left };
      if (!still || slowed.since > COACH.most) this.end();
      return;
    }
    if (this.hold === 0) this.rest = Math.max(0, this.rest - dt);
    if (!this.on) return;
    const due = this.now.find((m) => m.ripe);
    if (!due || this.met.get(due.id) === "done") return;
    const { id, press, left } = due;
    if (id === "save" && this.hold > 0) return;
    // A fall is slowed every time: that is how one gets to its key at all
    if (id !== "save") {
      if (!this.fresh(id) || (this.wait > 0 && !this.owed.has(id))) return;
      // When to let go only matters to whoever has set the other edge once
      if (id === "round" && timesRight(this.book(), "change") === 0) return;
    }
    this.slowed = { id, line: { id, press, left }, since: 0 };
  }

  /** Seconds still to go at full speed; whoever begins to learn is helped sooner */
  private get wait(): number {
    const learns = this.book().way === "learn" && this.time < COACH.first;
    return learns ? Math.min(this.rest, this.rest - COACH.rest + COACH.soon) : this.rest;
  }

  private flow(dt: number): void {
    const { slowed, hold, fall } = this;
    let want: number = 1;
    if (hold > 0) want = this.on && fall && !fall.short ? COACH.still : COACH.heavy;
    else if (slowed) want = slowed.id === "save" ? COACH.save : slowed.id === "early" ? COACH.blink : COACH.slow;
    // A fall is there at once
    if (hold > 0 || slowed?.id === "early") this.pace = Math.min(this.pace, want);
    else if (this.pace > want) this.pace = Math.max(want, this.pace - (dt * (1 - COACH.slow)) / COACH.into);
    else this.pace = Math.min(want, this.pace + (dt * (1 - COACH.slow)) / COACH.out);
  }

  /** Signs come and go softly; what a fall came from stays as it is */
  private fade(dt: number): void {
    const by = dt / COACH.fades;
    const seen = new Set<string>();
    for (const { marks } of this.fall ? [] : this.now) {
      for (const mark of marks) {
        const key = `${mark.kind}${mark.tone}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const before = this.signs.get(key)?.level ?? 0;
        this.signs.set(key, { mark, level: before + Math.max(-by, Math.min(by, mark.level - before)) });
      }
    }
    for (const [key, sign] of this.signs) {
      if (seen.has(key)) continue;
      sign.level -= by;
      if (sign.level <= 0) this.signs.delete(key);
    }
  }

  /** What is drawn on the snow now */
  get marks(): Mark[] {
    const live = [...this.signs.values()].map(({ mark, level }) => ({ ...mark, level }));
    return [...this.causes, ...live];
  }

  /** What one fell by most today */
  get most(): Why | null {
    let [most, often]: [Why | null, number] = [null, 0];
    for (const [why, n] of this.fell) if (n > often) [most, often] = [why, n];
    return most;
  }

  /** Something pressing is on: other hints keep quiet */
  get busy(): boolean {
    return this.slowed !== null || this.fall !== null || this.now.some((m) => m.tone === "bad" && m.ripe);
  }
}

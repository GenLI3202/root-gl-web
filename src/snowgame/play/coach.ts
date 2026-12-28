/**
 * The help one can ride with: when the moment for a move comes, time goes slowly while one line
 * says which key; when one falls, the picture holds at what caused it. It decides how fast time
 * goes and what is shown, and never touches the ride: the same hands at the same moments of the
 * ride do the same with it and without it.
 */
import type { Side, Why } from "../sim/ride";
import { ENOUGH, timesRight } from "../sim/skills";
import type { SkillBook } from "../sim/skills";
import { CAUSE, FREE, answered, asked, culprit, free, moments, resolved, signs } from "./moments";
import type { Mark, Moment, MomentId, Sight, Tone } from "./moments";
import type { Press } from "./encounter";
import type { Move } from "./input";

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
  /** The same cause is told in full so many times a day; afterwards only what to do about it */
  told: 3,
  /** Seconds after a fall has hurt in which the key for rolling it off was meant for that */
  late: 0.45,
  /** Seconds one stands there with a key held until it is said that one does */
  stands: 1.5,
  /** Seconds what a colour means can be read, and the days it is said on */
  means: 2.2,
  days: 2,
  /** Seconds one can read a fall's two lines once nothing is left to press, and on one's feet
   *  again; how quickly a sign comes and goes */
  reads: 3.4,
  lingers: 1.2,
  fades: 0.14,
} as const;

/** The ride itself says whether an edge was changed well, and a fall rolled off */
const JUDGED: readonly MomentId[] = ["change", "save", "early", "stands", "link", "half"];

/** What a slowed moment says */
export interface Line {
  id: MomentId;
  press: Press;
  /** Another key that goes with it */
  with?: Move;
  left?: number;
}

/** What a fall has cost: rolled off for coins, a life, or nothing, for one of three reasons */
export type Cost = "saved" | "heart" | "first" | "soft" | "helmet";

/** What a fall came from; `short`: told often enough today, what to do is enough */
export interface Fall {
  why: Why;
  heel: boolean;
  short: boolean;
  /** It can still be rolled off: that comes first */
  roll: boolean;
  /** Known once it can be rolled off no more */
  cost: Cost | null;
  /** The key for it came too late */
  late: boolean;
  /** Coins that rolling it off has taken */
  coins?: number;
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
  /** What each of them asked for last: a danger is gone as soon as the right key is down */
  private readonly told = new Map<MomentId, Moment>();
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
  /** Seconds since the fall under way has cost something, as the ride counts them */
  private costs = 0;
  /** Seconds one has been standing there with a key held */
  private stood = 0;
  /** Colours that have been explained today, the one that is being explained, and for how long */
  private readonly explained = new Set<Tone>();
  private explains: { tone: Tone; left: number } | null = null;

  constructor(
    private readonly book: () => SkillBook,
    /** Something was done at the right moment; `slowed`: with the help */
    private readonly did: (id: MomentId, slowed: boolean) => void,
    /** A colour has been explained to the end */
    private readonly known: (tone: Tone) => void = () => undefined,
  ) {}

  /** A new day */
  reset(): void {
    this.fell.clear();
    this.owed.clear();
    this.passed.clear();
    this.explained.clear();
    this.count = 0;
    this.time = 0;
    this.rest = 0;
    this.cut();
  }

  /** The picture jumps to another place */
  cut(): void {
    [this.pace, this.slowed, this.fall, this.now, this.causes] = [1, null, null, [], []];
    [this.hold, this.stays, this.crossing, this.stood, this.explains] = [0, 0, null, 0, null];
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
    this.fall = { why, heel: side === ride.heel, short: often > COACH.told, roll: false, cost: null, late: false };
    for (const id of CAUSE[why]) this.owed.add(id);
    const full = this.on && !this.fall.short;
    this.hold = full ? COACH.hold : COACH.held;
    this.heldFor = 0;
    this.stays = COACH.reads;
  }

  /** What the fall has come to */
  paid(cost: Cost, coins = 0): void {
    if (this.fall) this.fall = { ...this.fall, cost, coins, late: false };
    this.costs = 0;
  }

  /** The key for rolling it off, pressed when that does nothing any more */
  late(): void {
    const { fall } = this;
    if (!fall || !fall.cost || fall.cost === "saved" || this.costs > COACH.late) return;
    this.fall = { ...fall, late: true };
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
    const roll = sight.ride.mode === "fall" && sight.ride.saving > 0;
    if (!roll) this.stays = Math.max(0, this.stays - dt);
    if (this.fall && this.fall.roll !== roll) this.fall = { ...this.fall, roll };
    if (this.stays === 0 && this.hold === 0) [this.fall, this.causes] = [null, []];
    this.costs += dt * this.pace;
    this.now = moments(sight);
    this.stand(dt, sight);
    this.watch(sight);
    this.choose(dt);
    this.flow(dt);
    this.fade(dt);
    this.explain(dt);
  }

  /** The one thing that is asked for now */
  get ask(): Moment | null {
    return asked(this.now);
  }

  /** What is said about it: while time goes slowly, and without that where saying nothing would
   *  leave one standing or falling */
  get line(): Line | null {
    if (this.slowed) return this.slowed.line;
    const { ask } = this;
    if (!ask || this.fall || !["flat", "stands"].includes(ask.id) || this.met.get(ask.id) === "done") return null;
    return { id: ask.id, press: ask.press, with: ask.with };
  }

  /** What a colour means, said once a day while it is new */
  get means(): Tone | null {
    return this.fall ? null : (this.explains?.tone ?? null);
  }

  private explain(dt: number): void {
    const { explains } = this;
    // The one that is asked for comes first
    const [seen] = this.marks.filter((mark) => mark.level > 0.4 && !this.explained.has(mark.tone) && (this.book().used?.[`sign-${mark.tone}`] ?? 0) < COACH.days);
    if (explains) {
      explains.left -= dt;
      const other = seen && seen.tone !== explains.tone && this.ask !== null && explains.tone === "bad";
      if (explains.left > 0 && !other) return;
      this.explains = null;
      if (explains.left > 0) return;
      this.explained.add(explains.tone);
      this.known(explains.tone);
      return;
    }
    if (seen && !this.fall) this.explains = { tone: seen.tone, left: COACH.means };
  }

  /** On the snow and not moving, because a key is held: that has to be said */
  private stand(dt: number, { ride, controls }: Sight): void {
    this.stood = ride.mode === "ride" && ride.speed < 0.6 && !free(controls) ? this.stood + dt : 0;
    if (this.stood > COACH.stands && !this.ask) this.now = [...this.now, { id: "stands", tone: "good", ripe: true, press: FREE, marks: [] }];
  }

  /** What is due, and whether it is being done */
  private watch(sight: Sight): void {
    const ripe = new Map(this.now.filter((m) => m.ripe).map((m) => [m.id, m]));
    for (const id of this.met.keys()) {
      if (ripe.has(id)) continue;
      const told = this.told.get(id);
      const does = told && !JUDGED.includes(id) && answered(told, sight);
      if (this.met.get(id) === "open" && (does || resolved(id, sight))) this.right(id);
      this.met.delete(id);
    }
    for (const [id, moment] of ripe) {
      if (!this.met.has(id)) this.met.set(id, "open");
      this.told.set(id, moment);
      if (JUDGED.includes(id) || this.met.get(id) === "done") continue;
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
    // An edge about to trip one does not wait until something else has been said
    if (slowed && slowed.id !== "early" && this.ask?.id === "early" && this.fresh("early")) this.end();
    else if (slowed) {
      slowed.since += dt;
      const still = this.now.find((m) => m.id === slowed.id && m.ripe);
      if (still) slowed.line = { id: still.id, press: still.press, with: still.with, left: still.left };
      if (!still || slowed.since > COACH.most) this.end();
      return;
    }
    if (this.hold === 0) this.rest = Math.max(0, this.rest - dt);
    if (!this.on) return;
    const due = this.ask;
    if (!due || due.id === "stands" || this.met.get(due.id) === "done") return;
    const { id } = due;
    const line: Line = { id, press: due.press, with: due.with, left: due.left };
    if (id === "save" && this.hold > 0) return;
    // A fall is slowed every time: that is how one gets to its key at all
    if (id !== "save") {
      // Whoever has never changed edges holds the first arrow for ever: that cannot wait
      const first = id === "round" && timesRight(this.book(), "change") === 0;
      if (!this.fresh(id) || (this.wait > 0 && id !== "early" && !first && !this.owed.has(id))) return;
    }
    this.slowed = { id, line, since: 0 };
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
    for (const mark of this.fall ? [] : signs(this.now)) {
      const key = `${mark.kind}${mark.tone}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const before = this.signs.get(key)?.level ?? 0;
      this.signs.set(key, { mark, level: before + Math.max(-by, Math.min(by, mark.level - before)) });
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

  /** Something pressing is said here: other hints keep quiet */
  get busy(): boolean {
    return this.slowed !== null || this.fall !== null || (this.on && this.ask !== null && this.ask.tone !== "good");
  }
}

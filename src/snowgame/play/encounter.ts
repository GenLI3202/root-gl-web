/**
 * Practising a move where a real slope asks for it. Four beats, under a minute: first one sees how
 * it goes without the move; then it is one's own turn, and at every step time all but stands still
 * until the right key is down, or all are let go; then once more without a word, unless one waits:
 * then it says what for. At last the one sentence to take along. The steps stand in a row all the
 * while, each marked right as it is done, and the one that went wrong. The keys are the game's own,
 * and those still down from the last try count only once they have been let go.
 */
import type { Sheet } from "../sim/ice";
import type { Item } from "../sim/course";
import { crossed } from "../sim/logs";
import type { PisteId } from "../sim/map";
import type { Mountain } from "../sim/mountain";
import { part } from "../sim/people";
import type { Person } from "../sim/people";
import { Prints } from "../sim/prints";
import { Ride } from "../sim/ride";
import type { Controls, RideEvent, RideOptions, Side, Tree, Why } from "../sim/ride";
import type { Rope } from "../sim/lift";
import type { Skill } from "../sim/skills";
import { STEP } from "../sim/tuning";
import { ChairRide } from "./chair";
import type { Hands, Move, Name } from "./input";
import { free } from "./moments";
import type { MomentId } from "./moments";
import { MEET } from "./tips";
import type { Text } from "./tips";
import { SITUATIONS } from "./situations";

export type Beat = "see" | "do" | "again";

/** A key as a lesson asks for it: a move, or an arrow: to a side of the picture, or of the board */
export interface Press {
  key: Move | "heel" | "toe" | "left" | "right" | "none";
  how: "hold" | "tap" | "often" | "free";
}

/** One step of an exercise, at its moment */
export interface Cue {
  when: (s: Stage) => boolean;
  /** Its name in the row of steps */
  name: Text;
  /** What one sees, and what to do about it */
  body: Text;
  /** The key for it, or the sign for letting go */
  press: Press;
  /** Another key that has to stay down meanwhile */
  with?: Move;
  /** Said once this step is done and its key may be let go; without it the key is to be kept */
  done?: Text;
  /** The key counts only once this has come true; without it as soon as it is down */
  until?: (s: Stage) => boolean;
  /** Metres that are still to go */
  left?: (s: Stage) => number | null;
}

/** What went wrong, and at which step; without one it was the step one was at */
export interface Miss {
  text: Text;
  step: number;
}

/** A step as the row of them shows it */
export type Mark = "todo" | "now" | "right" | "wrong";

export interface Situation {
  /** Where it happens; `d` metres toward the heels' side of the middle, and how fast one comes */
  at: { piste: PisteId; s: number; d: number };
  /** Something stands on the right for everybody: there `d` counts to the right */
  right?: boolean;
  speed: number;
  /** What this teaches, in one line */
  about: Text;
  /** Said as one's own turn begins, where there is something to know before the first step */
  ready?: Text;
  /** Which signs the ride draws on the snow here */
  shows?: readonly MomentId[];
  /** The step that goes wrong for whoever does without the move, and what they do instead */
  wrong: { step: number; name: Text };
  /** What one meets, and how somebody without the move fares: their hands, and what becomes of it */
  see: Text;
  seconds: number;
  without: (s: Stage) => Partial<Controls>;
  wreck?: (s: Stage) => void;
  /** Whoever cannot turn yet, or drifts all the way */
  ride?: RideOptions;
  /** Drifting on one edge: all the time, or while the key for it is held */
  leaf?: "always" | "held";
  begin?: (s: Stage) => void;
  /** Every step, whoever rides */
  goes?: (s: Stage) => void;
  /** The way to the moment, before the player has the board */
  lead?: (s: Stage) => Partial<Controls>;
  cues: readonly Cue[];
  /** Nothing as long as it is open */
  judge: (s: Stage) => "good" | Text | Miss | null;
  /** On the real slope: what one sees, what one does */
  take: { when: Text; then: Text };
}

/** Somebody who stands or comes along */
export type Bystander = Pick<Person, "ride" | "look" | "awake"> & { hands?: Partial<Controls> };

export type Meeting =
  | { kind: "beat"; beat: Beat; skill: Skill }
  | { kind: "good" }
  /** `met`: by running into something that stands there, not by a mistake with the move */
  | { kind: "fix"; text: Text; met?: boolean }
  | { kind: "passed"; skill: Skill };

/** Keys for the page, not for the ride */
const PAGE: readonly string[] = ["Escape", "KeyP", "KeyM", "KeyH", "KeyB", "Tab"];

const TIME = {
  /** How slowly it goes while the teacher speaks, and how quickly it gets there and back */
  slow: 0.02,
  eases: 9,
  falls: 0.32,
  /** Seconds a step is read by whoever does the right thing already, and with nothing to press; the
   *  most one can think about it */
  reads: 0.9,
  frees: 1.7,
  thinks: 14,
  /** Seconds one waits without a word, whatever for */
  silent: 1.5,
  /** Seconds a key from the last try may still be down before that is said, and the most it is waited for */
  drops: 0.35,
  lets: 8,
  /** Seconds after which a try that leads nowhere is over */
  most: 25,
  /** So many metres beyond the edge of the run nothing can be practised any more */
  lost: 6,
  /** Seconds a mistake is looked at, and a success enjoyed */
  fix: 2.8,
  good: 1.1,
  /** Seconds one sits before what one has run into, and how fast time goes meanwhile */
  met: 2.2,
  sits: 0.5,
  drifts: 1.5,
  /** Whoever has to be told again after so many tries is shown it again */
  tries: 2,
} as const;

/** What one can run into there; one's own falls have other names */
const STANDS: readonly Why[] = ["tree", "tower", "hut"];
export const runsInto = (e: RideEvent): boolean => e.kind === "net" || (e.kind === "fall" && STANDS.includes(e.why));

/** What a situation sees of the ride, and what it may do with it */
export class Stage {
  /** Seconds since this try began, as the ride counts them */
  t = 0;
  /** Whether the player has the board by now, and for how long */
  own = false;
  since = 0;
  readonly people: Bystander[] = [];
  /** Logs across the way */
  readonly items: Item[] = [];
  /** Metres down this run where a sheet of ice begins and ends */
  sheet: { from: number; to: number } | null = null;
  /** What a situation counts */
  n: Record<string, number> = {};
  events: readonly RideEvent[] = [];
  controls: Controls = { steer: 0, crouch: 0, tall: 0 };
  /** What the player presses, whether it counts yet or not */
  played: Controls = { steer: 0, crouch: 0, tall: 0 };
  tapped = false;
  /** When a move was pressed before its time */
  hasty = -9;

  constructor(
    readonly mountain: Mountain,
    readonly ride: Ride,
    readonly what: Situation,
    readonly chair: ChairRide | null,
  ) {}

  /** Which way `d` counts */
  private get way(): Side {
    return this.what.right ? 1 : this.heel;
  }

  /** The place so many metres down, so many aside */
  at(s: number, d: number): { x: number; z: number; yaw: number } {
    return this.mountain.place(this.what.at.piste, s, d * this.way);
  }

  /** The side of one's heels: left with the left foot in front */
  get heel(): Side {
    return this.ride.switched ? (-this.ride.heel as Side) : this.ride.heel;
  }

  get toe(): Side {
    return -this.heel as Side;
  }

  /** Degrees the nose points to the heels' side of the fall line */
  get round(): number {
    return (this.ride.heading * this.heel * 180) / Math.PI;
  }

  /** Metres down this piste, metres toward the heels' side of its middle, metres beyond its edge */
  get s(): number {
    return this.mountain.piste(this.ride.x, this.ride.z).s;
  }

  get d(): number {
    return this.mountain.piste(this.ride.x, this.ride.z).d * this.way;
  }

  get past(): number {
    return this.mountain.past(this.ride.x, this.ride.z);
  }

  /** Somebody at a place: standing across the hill, or on their way */
  put(s: number, d: number, speed = 0, hands?: Partial<Controls>): void {
    const { x, z } = this.at(s, d);
    const ride = new Ride(this.mountain, { turns: speed > 0, goofy: this.people.length % 2 === 1 });
    ride.put(x, z, speed);
    this.people.push({ ride, look: this.people.length, awake: true, hands });
  }

  /** Metres to the nearest of them */
  get near(): number {
    const { x, z } = this.ride;
    return Math.min(Infinity, ...this.people.map((p) => Math.hypot(p.ride.x - x, p.ride.z - z)));
  }

  /** Hands that keep the nose so many degrees to the heels' side of the fall line */
  keep(degrees: number): Partial<Controls> {
    const off = (degrees - this.round) / 22;
    return { steer: Math.max(-1, Math.min(1, off)) * this.heel };
  }
}

export class Encounter {
  readonly ride: Ride;
  readonly prints = new Prints();
  beat: Beat = "see";
  passed = false;
  /** How fast time goes */
  pace = 1;
  /** What the teacher says now, and the key it is about; the last one stays until the next */
  cue: Cue | null = null;
  /** The step that went wrong in this try */
  missed: number | null = null;
  /** The key that is due, said or not */
  due: Press | null = null;
  /** Keys still held from the last try that have to be let go before this one goes on */
  old: readonly Name[] = [];
  /** Seconds on the wall since what is due has been waited for, since one stands there, since an old
   *  key is waited for, all of this try */
  private waits = 0;
  private stood = 0;
  private lets = 0;
  readonly what: Situation;
  stage: Stage;
  readonly chair: ChairRide | null = null;
  private next = 0;
  /** Seconds as the clock on the wall counts them: since the cue came, since the try was decided */
  private said = 0;
  /** What was asked for was being done before it was asked for */
  private already = false;
  private played: Controls = { steer: 0, crouch: 0, tall: 0 };
  private decided: { good: boolean; left: number; met: boolean } | null = null;
  private misses = 0;
  private readonly taps = new Set<Move>();

  constructor(
    private readonly mountain: Mountain,
    readonly skill: Skill,
    goofy: boolean,
    rope: Rope,
    /** What stands near a place, as out on the mountain */
    trees: (x: number, z: number) => readonly Tree[],
    private readonly told: (news: Meeting, met: Encounter) => void,
    /** The picture jumps to another place */
    private readonly cut: () => void,
  ) {
    this.what = SITUATIONS[skill];
    this.ride = new Ride(mountain, { goofy, trees });
    if (skill === "lift") this.chair = new ChairRide(mountain, rope, goofy, mountain.place("top", 6));
    this.stage = new Stage(mountain, this.ride, this.what, this.chair);
    this.start("see");
  }

  private tell(news: Meeting): void {
    this.told(news, this);
  }

  private start(beat: Beat): void {
    this.beat = beat;
    this.again();
  }

  /** The same try from its beginning */
  private again(): void {
    const { ride, what, mountain } = this;
    const able = { save: true, rise: true, slipToe: true, leafToe: true, traverse: true, ice: true, carve: true, switch: true, ollie: true, half: true, slide: true, butter: true, link: this.skill !== "carve" };
    ride.learn({ ...able, ...what.ride, ...(this.beat === "see" && { save: false }) });
    Object.assign(ride, { switched: false, spin: 0, carving: 0, charge: 0, power: 0, boost: 0, toes: false, crouch: 0, tall: 0, shake: 0, safe: 0, drift: 0, swings: 0 });
    ride.saving = 0;
    ride.leafing = what.leaf !== undefined;
    this.stage = new Stage(mountain, ride, what, this.chair);
    const p = this.stage.at(what.at.s, what.at.d);
    ride.put(p.x, p.z, what.speed);
    ride.events.length = 0;
    ride.pardons = 0;
    what.begin?.(this.stage);
    ride.sheets = this.ice;
    this.missed = null;
    this.prints.clear();
    this.taps.clear();
    [this.next, this.said, this.cue, this.due, this.decided] = [0, 0, null, null, null];
    [this.waits, this.stood, this.lets, this.old] = [0, 0, 0, []];
    this.pace = 1;
    this.tell({ kind: "beat", beat: this.beat, skill: this.skill });
    this.cut();
  }

  /** On to one's own turn: whoever has seen enough touches the screen or a key */
  skip(): void {
    if (this.beat === "see" && !this.decided && this.stage.t > 0.6) this.start("do");
  }

  touch(code: string | null): void {
    if (this.beat === "see") {
      if (code === null || !PAGE.includes(code)) this.skip();
    }
    // On to the chair one sits down with the space bar, or with a touch anywhere
    else if (this.chair && (code === null || code === "Space")) this.taps.add("slip");
  }

  move(move: Move, hands: Hands): void {
    if (this.beat === "see") return;
    if (!this.stage.own) {
      this.stage.hasty = this.stage.t;
      return;
    }
    const { ride } = this;
    this.taps.add(move);
    if (move === "turn" && !ride.flip() && ride.turning) hands.tapTo(-ride.side);
    if (move === "carve") ride.tip();
    if (move === "switch") ride.swap();
    if (move === "help" && ride.help() === null) ride.pop();
  }

  /** Seconds a step is read by whoever was doing the right thing before it was asked for */
  private get reads(): number {
    if (this.beat !== "do" || !this.already) return 0;
    return this.cue?.press.key === "none" ? TIME.frees : TIME.reads;
  }

  /** Whether the key that is due is down, or was pressed since it has been due */
  private answered(press: Press, controls: Controls): boolean {
    const { heel, toe } = this.stage;
    if (press.key === "none") return free(controls);
    if (press.key === "left") return controls.steer < -0.4;
    if (press.key === "right") return controls.steer > 0.4;
    if (press.key === "heel") return controls.steer * heel > 0.4;
    if (press.key === "toe") return controls.steer * toe > 0.4;
    if (press.key === "slip" && press.how === "hold") return controls.crouch > 0.5;
    if (press.key === "turn" && this.stage.ride.turning) return this.taps.has("turn") || controls.steer * -this.stage.ride.side > 0.4;
    // Pressing again and again goes on until it has helped
    return press.how !== "often" && this.taps.has(press.key);
  }

  /** Time as the visitor feels it: a picture has passed */
  frame(dt: number, hands: Partial<Pick<Hands, "stale">> = {}): void {
    if (this.passed) return;
    const { decided, cue, due, said } = this;
    if (decided) {
      decided.left -= dt;
      if (decided.left <= 0) this.after(decided.good);
      return;
    }
    // Whoever still holds a key from before lets go first; that much time there is
    this.lets += dt;
    this.old = this.beat !== "see" && this.lets > TIME.drops && this.lets < TIME.lets ? (hands.stale ?? []) : [];
    if (!this.old.length && this.lets > TIME.drops) this.lets = TIME.lets;
    this.silence(dt);
    let slow = this.old.length > 0;
    if (cue && this.beat === "do") {
      this.said += dt;
      const begun = due?.how === "often" && this.taps.size > 0;
      const doing = !due || begun || this.answered(due, this.played);
      slow = said < (doing ? this.reads : TIME.thinks);
    }
    // A fall can be rolled off while it lasts, and it lasts as long as out on the mountain
    const falling = this.ride.saving > 0 ? TIME.falls : 1;
    this.pace += ((slow ? TIME.slow : falling) - this.pace) * (1 - Math.exp(-dt * TIME.eases));
  }

  /** Nobody waits without knowing what for: not in the try without help either */
  private silence(dt: number): void {
    const { beat, due, next, what, stage, ride, played } = this;
    if (beat === "see" || !stage.own) return;
    const does = due && (this.answered(due, played) || (due.how === "often" && this.taps.size > 0));
    this.waits = due && !does ? this.waits + dt : 0;
    const still = !due && !this.chair && ride.mode === "ride" && ride.speed < 0.5 && !free(played);
    this.stood = still ? this.stood + dt : 0;
    if (beat !== "again") return;
    if (this.waits > TIME.silent) this.cue = what.cues[next - 1] ?? null;
    else if (!due) this.cue = null;
  }

  /** One stands there with a key held, and nothing goes on until it is let go */
  get stuck(): boolean {
    return this.stood > TIME.silent;
  }

  /** This try is decided, and what became of it is being said */
  get over(): boolean {
    return this.decided !== null || this.passed;
  }

  private after(good: boolean): void {
    if (this.beat === "see") this.start("do");
    else if (!good) {
      if (!this.decided?.met) this.misses += 1;
      if (this.beat === "again" && this.misses >= TIME.tries) {
        this.misses = 0;
        this.start("do");
      } else this.again();
    } else if (this.beat === "do") {
      this.misses = 0;
      this.start("again");
    } else {
      this.passed = true;
      this.tell({ kind: "passed", skill: this.skill });
    }
  }

  private decide(how: "good" | Text | Miss, met = false): void {
    const good = how === "good";
    if (!good && !met) this.missed = "step" in how ? how.step : Math.max(0, this.next - 1);
    this.decided = { good, met, left: good ? TIME.good : met ? TIME.met : TIME.fix };
    this.pace = good ? 1 : met ? TIME.sits : 0.12;
    [this.cue, this.due] = [null, null];
    this.tell(good ? { kind: "good" } : { kind: "fix", text: "text" in how ? how.text : how, met });
  }

  /** How it stands with every step: done, due now, or the one that went wrong */
  get steps(): Mark[] {
    const { beat, stage, what, missed, due } = this;
    const count = what.cues.length;
    const all = (is: (i: number) => Mark): Mark[] => Array.from({ length: count }, (_, i) => is(i));
    if (beat === "see") {
      const down = stage.t > what.seconds - 0.9 || (stage.ride.mode === "fall" && this.skill !== "rise");
      return all((i) => (down && i === what.wrong.step ? "wrong" : "todo"));
    }
    if (this.passed || this.decided?.good) return all(() => "right");
    const done = this.next - (due ? 1 : 0);
    return all((i) => (i === missed ? "wrong" : i < done && (missed === null || i < missed) ? "right" : i === done && due ? "now" : "todo"));
  }

  /** Metres the step that is due still takes */
  get left(): number | null {
    const { beat, cue, due, stage } = this;
    return beat === "do" && due && cue?.left ? cue.left(stage) : null;
  }

  /** One step of the ride with the player's hands */
  step(hands: Hands): void {
    const { stage, ride, what } = this;
    const played = hands.read(ride.time, STEP);
    this.played = played;
    if (this.passed) {
      ride.step({ steer: 0, crouch: 1, tall: 0 });
      stage.events = ride.events.splice(0);
      return;
    }
    stage.t += STEP;
    let controls: Controls = { steer: 0, crouch: 0, tall: 0 };
    if (this.beat === "see") controls = { ...controls, ...what.without(stage) };
    else if (!stage.own) controls = { ...controls, ...what.lead?.(stage) };
    else {
      controls = played;
      stage.since += STEP;
    }
    if (this.decided?.good) controls = { ...controls, crouch: Math.max(controls.crouch, 0.4) };
    if (stage.own && hands.held.has("leaf")) stage.n.drifts = 1;
    // Until the key for it is found the board stays across a moment longer
    const waits = !stage.n.drifts && stage.since < TIME.drifts;
    ride.leafing = what.leaf === "always" || (what.leaf === "held" && (waits || hands.held.has("leaf")));
    stage.controls = controls;
    stage.played = played;
    stage.tapped = this.taps.size > 0;
    const was = { x: ride.x, z: ride.z };
    ride.step(controls);
    for (const item of stage.items) if (crossed(item, ride, was) === "into") ride.stumble();
    for (const p of stage.people) {
      if (p.hands) p.ride.step({ steer: 0, crouch: 0, tall: 0, ...p.hands });
      // Whoever stands there stays there, and nobody slides through them
      part(ride, p.ride, 1);
    }
    what.goes?.(stage);
    this.prints.follow(ride);
    stage.events = ride.events.splice(0);
    if (this.decided) return;
    if (this.beat === "see") {
      what.wreck?.(stage);
      if (stage.t >= what.seconds) this.start("do");
      return;
    }
    // It stops one, and that is all it does: no mistake is counted, and the same try begins anew
    if (stage.events.some(runsInto)) {
      this.decide(MEET.met, true);
      return;
    }
    this.cues(played);
    if (!stage.own) return;
    const lost = stage.since > TIME.most || stage.past > TIME.lost;
    const how = what.judge(stage) ?? (lost ? MEET.lost : null);
    if (how) this.decide(how);
  }

  /** The teacher's words, each at its moment; without them the moments count all the same */
  private cues(played: Controls): void {
    const { stage, what } = this;
    const asked = what.cues[this.next - 1];
    const read = this.said >= this.reads;
    if (this.due && read && this.answered(this.due, played) && (asked.until?.(stage) ?? true)) this.due = null;
    const coming = what.cues[this.next];
    if (this.due || !coming?.when(stage)) return;
    stage.own = true;
    this.next += 1;
    this.taps.clear();
    this.due = coming.press;
    this.cue = this.beat === "do" ? coming : null;
    this.said = 0;
    this.already = this.answered(coming.press, played);
  }

  get iced(): boolean {
    const { sheet, s } = this.stage;
    return sheet !== null && s > sheet.from && s < sheet.to;
  }

  /** The ice that lies across the way */
  get ice(): readonly Sheet[] {
    const { sheet } = this.stage;
    if (!sheet) return [];
    return [{ ...this.mountain.place(this.what.at.piste, sheet.from), long: sheet.to - sheet.from, wide: 8 }];
  }

  /** Which round buttons a phone has to show for this */
  get asks(): readonly Move[] {
    const arrows: readonly string[] = ["heel", "toe", "left", "right", "none"];
    if (this.chair) return [];
    return this.what.cues.flatMap(({ press }) => (!arrows.includes(press.key) ? [press.key as Move] : []));
  }

  aboard(): ChairRide | null {
    return this.chair;
  }
}

/**
 * A training ground: a stretch of the game's own mountain, one skill, its steps one after the
 * other. The clock of the day stands still. It never asks for a mistake; one that happens costs
 * a repetition and shows what the lesson says about it.
 */
import type { PerspectiveCamera } from "three";
import { boardAt } from "../body/board";
import { FALLS, RISE } from "../body/falls";
import { Body } from "../body/present";
import type { Figure } from "../body/present";
import { keyOf, poseKeys, posed } from "../body/poses";
import type { PoseKey } from "../body/poses";
import { ride as riding } from "../body/rider";
import { V } from "../body/vec";
import type { Sheet } from "../render/icesheet";
import type { Rope } from "../sim/lift";
import type { Mountain } from "../sim/mountain";
import { HOLDS, Practice } from "../sim/practice";
import type { Skill } from "../sim/skills";
import { STEP } from "../sim/tuning";
import { CHAIR, ChairRide } from "./chair";
import { DRILLS } from "./drills";
import type { Drill } from "./drills";
import type { Hands, Move } from "./input";
import { STEPS } from "./lessons";
import type { Cap, Fix, Live, StepText } from "./lessons";

export type TrainerNews =
  | { kind: "step"; skill: Skill; index: number; step: StepText; done: number }
  | { kind: "good"; done: number }
  | { kind: "fix"; fix: Fix }
  | { kind: "passed"; skill: Skill };

/** The ground: a wide even stretch with room to slip, drift and turn */
const GROUND = { piste: "wide", s: 24, end: 150 } as const;
/** Metres from the start to the line one has to stop before, and to the next one */
const LINE = { first: 13, next: 11, room: 1.4 } as const;
/** The beats of a good fall, in seconds of the school's own pose, how slowly it runs, how near */
const BEATS = { at: [0.3, 0.62, 0.98], slow: 0.34, near: 0.2, end: 1.45 } as const;
const LEAD = 1.4;
/** Seconds to read why a try has failed */
const STUN = 1.3;
/** Seconds at most that a good turn is still ridden on */
const KEPT = 2.4;
/** Where the edge should be: slipping on the heel edge, holding on it, flat, over on the toe edge */
const EDGE = { slip: [-0.56, -0.16], hold: [-1, -HOLDS], flat: [-0.12, 0.12], over: [0.3, 1] } as const;
const BEAT_KEYS: readonly Cap[] = ["S", "F", "W"];
const RISE_KEYS: readonly Cap[] = ["A", "S", "W"];

/** A pose of the school that runs, and how the keys have met its beats */
interface Beats {
  at: (t: number) => PoseKey;
  t: number;
  next: number;
  hits: number;
  early: boolean;
}

export class Trainer {
  readonly ride: Practice;
  index = 0;
  done = 0;
  passed = false;
  /** The key that has to be pressed now, lit on the page */
  lit: Cap | null = null;
  /** The keys pressed at the right moment in this try */
  readonly hit = new Set<Cap>();
  /** What to do right now, instead of the step's own words, and where the edge should be for it */
  live: Live | null = null;
  goal: readonly [number, number] | null = null;
  /** Where the orange line lies: metres down the ground */
  line: { x: number; z: number; yaw: number } | null = null;
  private lineAt = 0;
  private wait = 0;
  private from = 0;
  private misses = 0;
  private readonly body = new Body();
  private chair: ChairRide;
  private pose: Beats | null = null;
  private readonly taps: Cap[] = [];
  private readonly downCaps = new Set<Cap>();
  private still = true;
  /** Whether this time on the snow the key has helped */
  private helped = false;
  /** Seconds to look round before the first exercise begins */
  private lead = LEAD;
  /** The change was right: the turn is ridden to its end before the next */
  private kept = 0;
  /** One turn has been ridden with both hands as one */
  private linked = false;
  private drill: Drill | null = null;
  /** Seconds that everything still stands after a mistake */
  private stun = 0;

  constructor(
    private readonly mountain: Mountain,
    readonly skill: Skill,
    goofy: boolean,
    rope: Rope,
    private readonly tell: (news: TrainerNews) => void,
  ) {
    this.ride = new Practice(mountain, { goofy, save: true, rise: true, carve: true, switch: true });
    const to = mountain.place("top", 6);
    this.chair = new ChairRide(mountain, rope, goofy, to);
    this.begin(0);
  }

  get step_(): StepText {
    return STEPS[this.skill][this.index];
  }

  private begin(index: number): void {
    this.index = index;
    this.done = 0;
    this.misses = 0;
    this.tell({ kind: "step", skill: this.skill, index, step: this.step_, done: 0 });
    this.again();
  }

  /** Back to the start of this step */
  again(): void {
    const { id } = this.step_;
    this.ride.switched = false;
    this.ride.carving = 0;
    this.ride.sheet = null;
    this.ride.lazy = 1;
    this.stun = 0;
    const p = this.mountain.place(GROUND.piste, GROUND.s);
    const toe = id === "heel" || this.toes;
    // From the second step on the leaf drifts with an edge that is eased already: only the eyes count
    const eased = id === "right" || id === "both";
    this.ride.stand(p.x, p.z, toe ? "toe" : "heel", eased ? 0.36 : HOLDS);
    this.body.reset();
    this.from = this.along;
    this.wait = 0;
    this.lit = null;
    this.pose = null;
    this.line = null;
    this.still = true;
    this.live = null;
    this.goal = null;
    this.kept = 0;
    this.linked = false;
    this.hit.clear();
    this.drill = DRILLS[id]?.() ?? null;
    this.drill?.begin(this);
    if (id === "stop") this.draw(LINE.first);
    if (id === "beats") this.fallPose();
    if (id === "order") this.risePose();
    if (id === "save" || id === "quick") this.wait = 1.1;
    if (id === "link") {
      this.ride.across = false;
      this.ride.put(p.x, p.z, 4);
    }
    if (id === "sit") this.chair.t = CHAIR.line - 0.75;
    if (id === "off") this.chair.t = CHAIR.stand - 1.4;
  }

  /** Across the hill on the heel edge, with so much of it set */
  stand(set: number): void {
    const p = this.mountain.place(GROUND.piste, GROUND.s);
    this.ride.stand(p.x, p.z, "heel", set);
  }

  /** Down the hill, both edges free */
  glide(speed: number): void {
    const p = this.mountain.place(GROUND.piste, GROUND.s);
    this.ride.across = false;
    this.ride.put(p.x, p.z, speed);
  }

  /** The grounds of the toe edge are those of the heel edge the other way round */
  private get toes(): boolean {
    return this.skill === "slipToe" || this.skill === "leafToe";
  }

  get past(): number {
    return this.mountain.past(this.ride.x, this.ride.z);
  }

  /** Metres down the ground */
  get along(): number {
    return this.mountain.piste(this.ride.x, this.ride.z).run;
  }

  /** The sheet of ice of this step, if there is one */
  get ice(): Sheet | null {
    const { sheet } = this.ride;
    if (!sheet || this.passed) return null;
    return { ...this.at(sheet.from), long: sheet.to - sheet.from };
  }

  /** The middle of the ground, so many metres from the summit */
  private at(run: number): { x: number; z: number; yaw: number } {
    const start = this.mountain.lines.find((l) => l.spec.id === GROUND.piste)?.start ?? 0;
    return this.mountain.place(GROUND.piste, run - start);
  }

  private draw(metres: number): void {
    this.lineAt = this.along + metres;
    this.line = this.at(this.lineAt);
  }

  /** `said`: the page has been told already */
  good(said = false): void {
    this.done += 1;
    const last = this.index + 1 >= STEPS[this.skill].length;
    if (!said && (this.done < this.step_.reps || !last)) {
      this.tell({ kind: "good", done: this.done });
    }
    if (this.done < this.step_.reps) return;
    if (!last) {
      this.begin(this.index + 1);
      return;
    }
    this.passed = true;
    this.lit = null;
    this.tell({ kind: "passed", skill: this.skill });
  }

  miss(fix: Fix): void {
    this.misses += 1;
    this.tell({ kind: "fix", fix });
  }

  fail(fix: Fix): void {
    this.miss(fix);
    this.stun = STUN;
    this.lit = null;
  }

  /** After a few misses it looks less closely */
  private get kind(): number {
    return 1 + Math.min(1, this.misses * 0.3);
  }

  move(move: Move): void {
    if (move === "hop") return;
    const cap = { slip: "space", leaf: "Q", turn: "E", help: "F", carve: "C", switch: "X" } as const;
    this.taps.push(cap[move]);
  }

  /** A touch anywhere counts as a press where only the moment matters */
  touch(): void {
    if (this.step_.id === "sit") this.taps.push("space");
  }

  /** One step of the ground with the player's hands */
  step(hands: Hands): void {
    const fine = hands.fine();
    for (const [cap, on] of [
      ["A", fine.toe < -0.4],
      ["D", fine.toe > 0.4],
      ["W", fine.high > 0.4],
      ["S", fine.high < -0.4],
    ] as const) {
      if (on && !this.downCaps.has(cap)) this.taps.push(cap);
      if (on) this.downCaps.add(cap);
      else this.downCaps.delete(cap);
    }
    if (hands.busy) {
      this.still = false;
      // Whoever has begun has looked round
      this.lead = 0;
    }
    const taps = this.taps.splice(0);
    this.lead = Math.max(0, this.lead - STEP);
    if (this.passed || this.lead > 0) {
      this.ride.fine({ toe: 0, high: 0, look: 0 });
      return;
    }
    if (this.stun > 0) {
      this.stun = Math.max(0, this.stun - STEP);
      if (this.stun === 0) this.again();
      return;
    }
    this.wait = Math.max(0, this.wait - STEP);
    const { id } = this.step_;
    if (this.drill) {
      this.drill.step(this, hands, taps);
      const end = this.along > GROUND.end + (this.ride.across ? 20 : 110);
      if (!this.passed && this.ride.mode === "ride" && end) this.again();
      return;
    }
    if (id === "beats" || id === "order") this.posing(taps);
    else if (id === "sit" || id === "off") this.lifting(taps);
    else if (id === "link") this.linking(hands);
    else this.riding(id, fine, taps);
  }

  private riding(id: string, fine: { toe: number; high: number; look: number }, taps: Cap[]): void {
    const { ride } = this;
    ride.fine(fine);
    const events = ride.events.splice(0);
    if (taps.includes("F")) {
      // Pressed on one's feet it is no answer to a fall: the next one waits
      if (id === "save" && ride.mode === "ride" && this.wait < 0.8) {
        this.miss("early");
        this.wait = 1.1;
      }
      if (ride.help() === "up") this.helped = true;
    }
    if (id === "save" || id === "quick") {
      this.lit = ride.saving > 0 || (id === "quick" && ride.mode !== "ride") ? "F" : null;
      if (this.wait === 0 && ride.mode === "ride" && this.from >= 0) {
        this.from = -1;
        this.helped = false;
        ride.topple("back", "edge");
        if (id === "quick") ride.saving = 0;
      }
      if (id === "save" && events.some((e) => e.kind === "hurt")) this.miss("late");
      if (events.some((e) => e.kind === "saved")) this.good();
      if (events.some((e) => e.kind === "up")) {
        if (id === "quick" && this.helped) this.good();
        else if (id === "quick") this.miss("alone");
        if (!this.passed) [this.from, this.wait] = [0, 1.2];
      }
      return;
    }
    if (events.some((e) => e.kind === "caught")) {
      this.miss(id === "toe" || id === "heel" ? "caught" : "flat");
      return;
    }
    if (events.some((e) => e.kind === "up")) this.again();
    if (ride.mode !== "ride") return;
    const { along } = this;
    this.guide(id);
    const flat = !ride.across && (id === "ease" || id === "stop" || this.drifts);
    if (flat && ride.speed > 3.4) {
      this.miss("flat");
      this.again();
      return;
    }
    if (id === "ease" && along - this.from > 5 && ride.across) this.good();
    else if (id === "stop") {
      if (along > this.lineAt + LINE.room * (this.kind - 1)) {
        this.miss("over");
        this.again();
      } else if (ride.speed < 0.25 && this.lineAt - along < 4.5 * this.kind) {
        if (this.along > GROUND.end) this.again();
        this.good();
        if (!this.passed && this.step_.id === "stop") this.draw(LINE.next);
      }
    } else if (id === "left" || id === "right" || id === "both") {
      const side = id === "left" ? -1 : id === "right" ? 1 : this.from < 0 ? 1 : -1;
      const over = ride.drift * side > 0.6 && ride.speed > 1.3;
      this.wait = over ? this.wait + 2 * STEP : this.wait;
      if (this.wait < 1.3 / this.kind) return;
      this.wait = 0;
      if (id === "both" && side === -1) this.from = -1;
      else {
        this.from = 0;
        this.good();
      }
    } else if (id === "toe" || id === "heel") {
      this.lit = !ride.across && ride.ripeFine ? (id === "toe" ? "D" : "A") : null;
      if (this.kept === 0 && events.some((e) => e.kind === "change")) {
        // Said at once; the turn is ridden to its end, standing across the hill again
        this.kept = KEPT;
        this.tell({ kind: "good", done: this.done + 1 });
      } else if (this.kept > 0) {
        this.kept = Math.max(STEP / 2, this.kept - STEP);
        if (!ride.across && this.kept > STEP / 2) return;
        this.kept = 0;
        this.good(true);
        if (!this.passed && this.step_.id === id) this.again();
      }
    }
    if (along > GROUND.end + 60) this.again();
  }

  private get drifts(): boolean {
    return this.skill === "leaf" || this.skill === "leafToe";
  }

  /** What the teacher calls out now */
  private guide(id: string): void {
    const { ride } = this;
    this.live = null;
    this.goal = null;
    if (id === "ease" || id === "stop" || this.drifts) {
      const near = id === "stop" && this.lineAt - this.along < 4.4;
      const [from, to] = near ? EDGE.hold : EDGE.slip;
      this.goal = this.toes ? [-to, -from] : [from, to];
      if (near) this.live = "hold";
      else if ((this.toes ? -ride.set : ride.set) > EDGE.slip[1]) this.live = "back";
      return;
    }
    const toe = id === "toe" ? 1 : -1;
    const mirrored = ([a, b]: readonly [number, number]): [number, number] =>
      toe > 0 ? [a, b] : [-b, -a];
    if (this.kept > 0) this.live = "round";
    else if (ride.ripeFine) [this.live, this.goal] = ["now", mirrored(EDGE.over)];
    else {
      this.goal = EDGE.flat;
      if (Math.abs(ride.set) < 0.13) this.live = "wait";
    }
  }

  /** The two hands as one, as in the game */
  private linking(hands: Hands): void {
    const { ride } = this;
    ride.leafing = false;
    ride.pardons = 1;
    const controls = hands.read(ride.time, STEP);
    ride.step(controls);
    const round = (ride.heading * ride.side * 180) / Math.PI;
    if (controls.steer !== 0 && round > 30) this.linked = true;
    const down = controls.steer === 0 && Math.abs(round) < 14;
    // Until the first turn is round, the step's own words stand
    if (controls.steer !== 0) this.live = round > 44 ? "free" : this.linked ? "round" : null;
    else if (down) this.live = this.linked ? "other" : null;
    else this.live = "free";
    this.lit = down && this.linked ? (ride.side > 0 ? "left" : "right") : null;
    for (const e of ride.events.splice(0)) {
      if (e.kind === "caught") this.miss("caught");
      if (e.kind === "swerve" || (e.kind === "fall" && e.why === "flat")) this.miss("straight");
      // A little late is a turn all the same
      if (e.kind === "change" && !["early", "shaky"].includes(e.verdict)) this.good();
    }
    if (!this.passed && this.along > GROUND.end + 120 && ride.mode === "ride") {
      const p = this.mountain.place(GROUND.piste, GROUND.s);
      ride.put(p.x, p.z, 4);
    }
  }

  // ── poses with beats ──

  private standKey(): { key: PoseKey; psi: number } {
    const sl = this.slope();
    const o = { a: 0, c: 0, psi: -90, phi: -20 };
    const b = boardAt(sl, o);
    const P = riding(sl, b, V(0, 1, 0), { knee: 60, lean: 17, look: 0 });
    return { key: keyOf(sl, o, P, b), psi: -90 };
  }

  private slope(): Figure["sl"] {
    return this.body.figure(this.ride, 0, STEP).sl;
  }

  private fallPose(): void {
    const { key } = this.standKey();
    const at = poseKeys([{ ...key, t: 0 }, ...FALLS.back.filter((k) => k.t < 1.6)]);
    this.pose = { at, t: -0.35, next: 0, hits: 0, early: false };
  }

  private risePose(): void {
    const { key } = this.standKey();
    const rise = RISE.heel.filter((k) => k.t >= 1.3);
    const last = rise[rise.length - 1].t + 1;
    this.pose = { at: poseKeys([...rise, { ...key, t: last }]), t: 1.3, next: 0, hits: 0, early: false };
  }

  private posing(taps: Cap[]): void {
    const p = this.pose;
    if (!p) return;
    if (this.step_.id === "order") {
      // Each right key takes the body one part further; nothing hurries
      const parts = [1.3, 2.9, 4.2, 6.1];
      const key = RISE_KEYS[p.next];
      if (key && RISE_KEYS.slice(p.next + 1).some((later) => taps.includes(later))) {
        this.miss("order");
        this.again();
        return;
      }
      this.lit = p.t >= parts[p.next] - 0.02 ? (key ?? null) : null;
      if (key && taps.includes(key) && p.t >= parts[p.next] - 0.3) {
        this.hit.add(key);
        p.next += 1;
      }
      p.t = Math.min(parts[p.next], p.t + STEP * 1.9);
      if (p.next < RISE_KEYS.length || p.t < parts[3] - 0.01) return;
      this.wait += STEP * 2;
      if (this.wait < 0.7) return;
      this.good();
      if (!this.passed && this.step_.id === "order") this.again();
      return;
    }
    p.t += STEP * BEATS.slow;
    const beat = BEATS.at[p.next];
    const near = BEATS.near * this.kind;
    if (beat !== undefined) {
      this.lit = Math.abs(p.t - beat) < near ? BEAT_KEYS[p.next] : null;
      if (taps.includes(BEAT_KEYS[p.next]) && this.lit) {
        p.hits += 1;
        this.hit.add(BEAT_KEYS[p.next]);
        p.next += 1;
      } else if (taps.includes(BEAT_KEYS[p.next])) {
        // Too early, and this beat is gone
        p.early = true;
        p.next += 1;
      } else if (p.t > beat + near) p.next += 1;
    } else this.lit = null;
    if (p.t < BEATS.end + 0.25) return;
    if (p.hits >= 2) this.good();
    else this.miss(p.early ? "early" : "late");
    if (!this.passed && this.step_.id === "beats") this.again();
  }

  // ── the chair ──

  private lifting(taps: Cap[]): void {
    const { chair } = this;
    const before = chair.t;
    if (this.step_.id === "sit") {
      const ring = chair.ring;
      this.lit = ring !== null && CHAIR.sit - chair.t < CHAIR.near * this.kind ? "space" : null;
      if (taps.length > 0 && chair.t < CHAIR.sit) {
        if (this.lit) this.wait = -1;
        else this.miss("early");
        chair.t = this.lit ? CHAIR.sit : CHAIR.line - 0.75;
        if (this.wait === -1) {
          this.wait = 0;
          this.good();
        }
        return;
      }
      chair.step(STEP);
      if (before < CHAIR.sit && chair.t >= CHAIR.sit && taps.length === 0 && !this.lit) {
        this.miss("late");
      }
      if (chair.t > CHAIR.sit + 0.9) chair.t = CHAIR.line - 0.75;
      return;
    }
    if (before < CHAIR.stand && chair.t + STEP >= CHAIR.stand) this.still = true;
    chair.step(STEP);
    if (chair.t < CHAIR.done - 0.05) return;
    if (this.still) this.good();
    else this.miss("moved");
    if (!this.passed) chair.t = CHAIR.stand - 1.4;
  }

  /** The rider where the ride's own body does not say it */
  figure(): Figure | null {
    if (!this.pose || this.passed) return null;
    const figure = this.body.figure(this.ride, 0, STEP);
    const o = { a: 0, c: 0, psi: -90, phi: 0 };
    return { ...figure, ...posed(figure.sl, o, this.pose.at(this.pose.t)) };
  }

  /** On the chair the picture is the lift's own */
  aboard(): ChairRide | null {
    return this.skill === "lift" && !this.passed ? this.chair : null;
  }

  see(camera: PerspectiveCamera, calm: boolean): boolean {
    const chair = this.aboard();
    if (!chair) return false;
    chair.see(camera, calm);
    return true;
  }

  /** How much edge is set, for the page's little gauge */
  get gauge(): { set: number; goal: readonly [number, number] | null } | null {
    if (["shape", "carve", "switch"].includes(this.skill) || this.step_.id === "link") {
      // The arrow keys' edge, with the toe edge on the right here as well
      return { set: -this.ride.edge * this.ride.heel, goal: null };
    }
    const edges: readonly Skill[] = ["slip", "leaf", "turn", "slipToe", "leafToe", "traverse", "ice"];
    return edges.includes(this.skill) ? { set: this.ride.set, goal: this.goal } : null;
  }
}

/**
 * The ride: one rider on the mountain, moved in fixed steps from the player's controls.
 *
 * The left and right keys are the board's two edges. Held, an edge bites and the board turns to
 * that side; held long enough it comes round across the hill and stops. With no key the base lies
 * flat and the nose falls into the fall line. A change of edges is perfect when the new edge is
 * set as the nose points down the hill. Pressed before that, the board is still sliding toward
 * the new edge: slowly it only waits, faster it shakes, too fast the edge catches and trips the
 * rider. That is the snow school's rule, and it follows from the sideways speed alone.
 *
 * Without the edge change the rider stays on the heel edge and drifts like a falling leaf.
 */
import { CARVE, SWITCH, rail } from "./carve";
import { ICE, iceLeft } from "./ice";
import type { Sheet } from "./ice";
import type { Ground, Mountain } from "./mountain";
import type {
  Controls,
  Mode,
  RideEvent,
  RideOptions,
  Side,
  Tree,
  Tumble,
  Verdict,
  Why,
} from "./riding";
import { nearest } from "./solids";
import { TRICK, airLeft } from "./tricks";
import type { Trick } from "./tricks";
import { AIR, BOOST, CHANGE, CLEAR, FALL, FLAT, HILL, IDLE, LEAF, NET, RIDE, SKILLED, STEP } from "./tuning";

export type { Controls, Mode, RideEvent, RideOptions, Side, Tree, Tumble, Verdict, Why } from "./riding";

const DEG = Math.PI / 180;
export const wrap = (a: number): number => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));
const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x));
const smooth = (lo: number, hi: number, x: number): number => {
  const t = clamp((x - lo) / (hi - lo), 0, 1);
  return t * t * (3 - 2 * t);
};
const toward = (from: number, to: number, by: number): number =>
  from < to ? Math.min(to, from + by) : Math.max(to, from - by);

/** So low on the edge, 0 … 1, one is braking */
const BRAKES = 0.4;

/** A change of edges under way */
interface Change {
  to: Side;
  t: number;
  verdict: Verdict;
  /** The new edge is about to trip the rider unless it is let go */
  tripping: boolean;
}

/** What has been learned */
type Can = Exclude<keyof RideOptions, "goofy" | "turns" | "pardons" | "hard" | "trees" | "sheets">;

const known = (options: RideOptions): Record<Can, boolean> => ({
  slip: options.slip ?? true,
  leaf: options.leaf ?? true,
  save: options.save ?? false,
  rise: options.rise ?? false,
  slipToe: options.slipToe ?? false,
  leafToe: options.leafToe ?? false,
  traverse: options.traverse ?? false,
  ice: options.ice ?? false,
  carve: options.carve ?? false,
  switch: options.switch ?? false,
  link: options.link ?? false,
  ollie: options.ollie ?? false,
  half: options.half ?? false,
  slide: options.slide ?? false,
  butter: options.butter ?? false,
});

export class Ride {
  x = 0;
  y = 0;
  z = 0;
  vx = 0;
  vy = 0;
  vz = 0;
  /** Where the nose points: a yaw, 0 toward -z, positive to the right */
  yaw = 0;
  yawRate = 0;
  /** The edge, -1 … 1: positive turns to the right */
  edge = 0;
  /** The edge last ridden on */
  side: Side = -1;
  mode: Mode = "ride";
  /** Seconds in this mode */
  t = 0;
  time = 0;
  crouch = 0;
  tall = 0;
  flow = 0;
  safe = 0;
  /** Shaking after an early edge, dying away */
  shake = 0;
  tumble: Tumble = "back";
  /** Where the nose pointed when the fall began, and how far it turns until the rider lies */
  fellAt = 0;
  fellTurn = 0;
  /** The way straight down the hill, and how steep it is there (rise over run) */
  downhill = 0;
  grade = 0;
  /** Where the piste itself leads, back to its middle from the sides */
  private way = 0;
  /** The push of the snow, evened out: along x and z, m/s² */
  pushX = 0;
  pushZ = 0;
  /** Which way the leaf drifts, and how many clean swings in a row */
  drift = 0;
  swings = 0;
  turns: boolean;
  /** So many edges that would have tripped only shake: first the warning, then the fall */
  pardons: number;
  private readonly foot: boolean;
  /** The other foot is in front now, and how much of the turn round to it is left, 1 … 0; in what
   *  way one turns, hopping or as a trick */
  switched = false;
  spin = 0;
  twirl: "hop" | Trick = "hop";
  /** Turns round in this row, and seconds left in which the next one belongs to it */
  row = 0;
  again = 0;
  /** Good turns saved up for the next carve, 0 … 1; seconds left of the one under way, and how much
   *  had been saved up for it */
  charge = 0;
  carving = 0;
  power = 0;
  /** The side it leans to by itself; carves linked in a row; seconds since this bend has been round */
  lean: Side | 0 = 0;
  links = 0;
  private bent = 0;
  /** On the way over to the other edge */
  private over = false;
  /** Which arrow was held last */
  private steered: Side | 0 = 0;
  /** Seconds until the pressed tail lets go; this air is a jump of one's own, and turned round in */
  load = 0;
  jumped = false;
  private halved = false;
  /** Seconds steered while the board slid round; 1: it was on its edge as that began */
  private rough = 0;
  /** The leaf drifts on the toe edge */
  toes = false;
  readonly events: RideEvent[] = [];
  /** Someone who can turn may still drift like a leaf, for as long as they want to */
  leafing = false;
  /** Light legs from out there: a hop, and little pull in the air */
  moon: { hop: number; pull: number } | null = null;
  private hopped = false;
  /** Asked for in the air: done as soon as the board is on the snow again */
  private later: "tip" | "swap" | "pop" | null = null;
  /** A net has taken one out of the air: what follows is no landing that can go wrong */
  private dropped = false;
  /** Seconds left to roll off this fall */
  saving = 0;
  /** How deep and untouched the snow under the board is, 0 … 1 */
  soft = 0;
  /** How hard the evening has frozen the piste, 0 … 1 */
  readonly hard: number;
  /** Seconds a strip of fresh grooves still pushes */
  boost = 0;
  /** Where ice lies that this rider has to look out for; metres of it still ahead under the board */
  sheets: readonly Sheet[];
  icy: number | null = null;
  /** How nearly the board has slipped away on it: 0 … 1 */
  slipping = 0;
  private hurtDue = false;
  private presses = 0;
  /** Seconds spent fast on a flat base, counted the quicker the faster */
  private rashly = 0;
  /** Seconds since the last change of edges */
  private rested = 0;
  private quick = 1;
  can: Record<Can, boolean>;
  private change: Change | null = null;
  /** The side whose edge was already judged in the change under way */
  private judged: Side | null = null;
  private letGo = 9;
  protected settled = 0;
  /** How far the nose came round on the edge last ridden, in degrees */
  protected round = 0;
  private lastDrift: -1 | 0 | 1 = 0;
  /** Where and since when one touches trees, and seconds left to slip between them */
  private wedged = { x: 1e9, z: 1e9, since: 0 };
  private through = 0;
  /** Seconds a net still holds one */
  private caught = 0;
  private readonly ground: Ground = { y: 0, gx: 0, gz: 0 };
  private readonly trees: ((x: number, z: number) => readonly Tree[]) | null;

  constructor(
    readonly mountain: Mountain,
    options: RideOptions = {},
  ) {
    this.foot = options.goofy ?? false;
    this.turns = options.turns ?? true;
    this.pardons = options.pardons ?? 0;
    this.hard = options.hard ?? 0;
    this.trees = options.trees ?? null;
    this.sheets = options.sheets ?? [];
    this.can = known(options);
  }

  /** Other moves from here on, in the middle of a ride */
  learn(options: RideOptions): void {
    this.turns = options.turns ?? true;
    this.can = known(options);
    if (!this.can.leafToe) this.toes = false;
    if (!this.can.carve) this.charge = 0;
  }

  /** Becomes the ride that another one is just now, to be ridden on from there by itself */
  follow(other: Ride): void {
    const { events, ground, wedged, mountain } = this;
    Object.assign(this, other);
    Object.assign(this, {
      ...{ events, mountain },
      ground: Object.assign(ground, other.ground),
      wedged: Object.assign(wedged, other.wedged),
      change: other.change && { ...other.change },
    });
    events.length = 0;
  }

  /** The right foot is in front */
  get goofy(): boolean {
    return this.foot !== this.switched;
  }

  /** The side the heel edge is on: left for someone with the left foot in front */
  get heel(): Side {
    return this.goofy ? 1 : -1;
  }

  get speed(): number {
    return Math.hypot(this.vx, this.vz);
  }

  /** The way the rider moves; down the hill when standing still */
  get course(): number {
    return this.speed > 0.4 ? Math.atan2(this.vx, -this.vz) : this.downhill;
  }

  /** The nose from the fall line, and from the way the rider moves */
  get heading(): number {
    return wrap(this.yaw - this.downhill);
  }

  get skid(): number {
    return this.speed > 0.4 ? wrap(this.yaw - this.course) : 0;
  }

  /** Hands off for a while: 0 … 1 */
  get idle(): number {
    return this.turning ? smooth(IDLE.from, IDLE.to, this.letGo) * (1 - this.tall) : 0;
  }

  /** Whether the nose points down the hill now, so that a new edge would be set perfectly */
  get ripe(): boolean {
    return (
      this.turning &&
      this.speed > CHANGE.calm &&
      this.round >= CHANGE.round &&
      Math.abs(this.heading) < CHANGE.before * this.tight * DEG &&
      this.settled < CHANGE.after * this.tight
    );
  }

  /** What setting the edge that turns to `to` would do now: trip the rider, shake them, or no harm */
  risk(to: Side): "fall" | "shake" | null {
    const rides = this.mode === "ride" && this.turning && this.carving === 0;
    if (!rides || to === this.side || this.speed < CHANGE.calm) return null;
    const [left, slide] = [this.left(to), this.slideTo(to)];
    if (left < CHANGE.before * this.tight || slide <= CHANGE.shake) return null;
    return slide > CHANGE.trip && left > CHANGE.far && this.safe === 0 ? "fall" : "shake";
  }

  /** An edge that was set too early and trips the rider unless it is let go: which one */
  get catching(): Side | null {
    return this.change?.tripping ? this.change.to : null;
  }

  /** How nearly a board run flat and fast has tripped: 0 … 1; from `FLAT.shakes` seconds on it shakes */
  get wavers(): number {
    return this.rashly / FLAT.trips;
  }

  /** The good moment is shorter with the other foot in front */
  private get tight(): number {
    return this.switched ? SWITCH.tight : 1;
  }

  /** The bend of this carve is round: now over onto the other edge */
  get linkable(): boolean {
    return this.carving > 0 && this.can.link && !this.over && this.bent > 0 && this.bent < TRICK.link.stays;
  }

  /** High enough, and long enough in the air, to turn round once */
  get roundable(): boolean {
    return this.can.half && this.turning && !this.halved && this.spin === 0 && airLeft(this) > TRICK.half.needs;
  }

  /** Low on the edge, to stop */
  get braking(): boolean {
    return this.crouch > BRAKES;
  }

  /** Riding on both edges, not drifting on one */
  get turning(): boolean {
    return this.turns && !this.leafing;
  }

  get changing(): boolean {
    return this.change !== null;
  }

  put(x: number, z: number, speed = 0): void {
    this.x = x;
    this.z = z;
    this.feel();
    this.y = this.ground.y;
    this.side = this.heel;
    this.edge = this.turns ? 0 : this.side * 0.6;
    this.yaw = this.turns ? this.downhill : this.downhill + this.side * 90 * DEG;
    this.vx = Math.sin(this.downhill) * speed;
    this.vz = -Math.cos(this.downhill) * speed;
    this.vy = this.ground.gx * this.vx + this.ground.gz * this.vz;
    this.yawRate = 0;
    this.mode = "ride";
    this.t = 0;
    this.change = null;
    this.judged = null;
    this.flow = 0;
    this.letGo = 0;
    this.rashly = 0;
    this.caught = 0;
    this.slipping = 0;
    this.icy = null;
    this.calm();
  }

  /** Nothing begun that could still go on */
  private calm(): void {
    [this.load, this.lean, this.links, this.bent, this.row, this.again] = [0, 0, 0, 0, 0, 0];
    [this.over, this.jumped, this.halved, this.later] = [false, false, false, null];
  }

  /** The lie of the snow under the board; the piste's own direction helps where it is level */
  protected feel(): void {
    const g = this.mountain.ground(this.x, this.z, this.ground);
    const piste = this.mountain.piste(this.x, this.z);
    this.soft = this.mountain.soft(this.x, this.z) * (1 - smooth(0, 2.5, this.mountain.past(this.x, this.z)));
    const aside = piste.d / piste.half;
    const way = piste.yaw - clamp(aside, -2, 2) * HILL.home;
    this.way = way;
    const guide = HILL.guide + Math.max(0, Math.abs(piste.d) - piste.half) * HILL.lost;
    const dx = -g.gx + Math.sin(way) * guide;
    const dz = -g.gz - Math.cos(way) * guide;
    this.downhill = Math.atan2(dx, -dz);
    this.grade = Math.hypot(g.gx, g.gz);
  }

  step(controls: Controls): void {
    const dt = STEP;
    this.time += dt;
    this.t += dt;
    this.safe = Math.max(0, this.safe - dt);
    this.shake = Math.max(0, this.shake - dt * 1.7);
    this.boost = Math.max(0, this.boost - dt);
    this.twist(dt);
    this.count(dt);
    const dig = clamp(controls.crouch, 0, 1) * (this.can.slip ? 1 : SKILLED.brake);
    this.crouch = toward(this.crouch, dig, dt * 6);
    this.tall = toward(this.tall, clamp(controls.tall, 0, 1), dt * 5);
    const beforeX = this.vx;
    const beforeZ = this.vz;
    this.feel();
    this.slip(controls, dt);
    // Whoever drifts, falls or lies does not carve any more
    if (this.carving > 0 && (!this.turning || this.mode === "fall" || this.mode === "rise")) this.flatten();
    if (this.mode === "air") {
      this.fly(clamp(controls.steer, -1, 1), dt);
      // It ends on the snow
      if (this.carving > 0 && !this.jumped) this.carving = Math.max(dt, this.carving - dt);
    } else if (this.mode === "fall") this.lie(dt);
    else if (this.mode === "rise") this.getUp(dt);
    else if (this.turning) this.turnOn(clamp(controls.steer, -1, 1), dt);
    else this.leafOn(clamp(controls.steer, -1, 1), dt);
    this.caught = Math.max(0, this.caught - dt);
    this.meetThings();
    if (this.caught > 0) [this.vx, this.vz] = [0, 0];
    this.move(dt);
    const k = 1 - Math.exp(-dt / 0.09);
    this.pushX += ((this.vx - beforeX) / dt - this.pushX) * k;
    this.pushZ += ((this.vz - beforeZ) / dt - this.pushZ) * k;
  }

  /** On ice no edge holds: pressing one slips, and after a moment the board shoots away */
  private slip(controls: Controls, dt: number): void {
    this.icy = this.mode === "ride" && this.sheets.length ? iceLeft(this.sheets, this.x, this.z) : null;
    const presses = controls.crouch > 0.3 || Math.abs(controls.steer) > 0.3;
    if (this.icy === null || !presses || this.speed < ICE.calm || this.safe > 0) {
      this.slipping = Math.max(0, this.slipping - dt * ICE.over);
      return;
    }
    if (this.slipping === 0) this.events.push({ kind: "slips" });
    this.slipping += dt / (this.can.ice ? ICE.learned : ICE.slips);
    this.shake = Math.max(this.shake, this.slipping * 0.8);
    if (this.slipping >= 1) this.topple(this.side === this.heel ? "back" : "front", "ice");
  }

  // ── turning ──

  /** Degrees the nose still has to turn to the fall line for a change to `to`; less than 0 after */
  left(to: Side): number {
    return (-to * this.heading) / DEG;
  }

  /** How fast the board slides toward the edge that turns to `to` */
  slideTo(to: Side): number {
    return to * (this.vx * Math.cos(this.yaw) + this.vz * Math.sin(this.yaw));
  }

  private judge(to: Side): Verdict {
    if (this.speed < CHANGE.calm) return "clean";
    const left = this.left(to);
    if (left < CHANGE.before * this.tight) {
      if (this.round < CHANGE.round) return "clean";
      return this.settled < CHANGE.after * this.tight ? "perfect" : "late";
    }
    const slide = this.slideTo(to);
    if (slide > CHANGE.shake) return "shaky";
    return slide > CHANGE.safe ? "early" : "clean";
  }

  private begin(to: Side): void {
    if (this.judged === to) {
      // Let go for a blink and taken up again: still the same change, judged once
      this.change = { to, t: 0, verdict: "clean", tripping: false };
      return;
    }
    this.judged = to;
    this.rested = 0;
    const verdict = this.judge(to);
    let tripping =
      verdict === "shaky" &&
      this.slideTo(to) > CHANGE.trip &&
      this.left(to) > CHANGE.far &&
      this.safe === 0;
    if (tripping && this.pardons > 0) {
      this.pardons--;
      tripping = false;
    }
    this.change = { to, t: 0, verdict, tripping };
    if (tripping) return;
    if (verdict === "perfect") {
      this.flow = Math.min(CHANGE.flow, this.flow + 1);
      if (this.can.carve) this.charge = Math.min(1, this.charge + 1 / CARVE.needs);
      this.vx += Math.sin(this.yaw) * CHANGE.gift;
      this.vz -= Math.cos(this.yaw) * CHANGE.gift;
    } else if (verdict === "shaky") {
      this.flow = 0;
      this.shake = 1;
      this.vx *= CHANGE.cost;
      this.vz *= CHANGE.cost;
    } else if (verdict === "early") {
      this.flow = Math.max(0, this.flow - 1);
    }
    this.events.push({ kind: "change", verdict, side: to, flow: this.flow, round: this.round });
  }

  private turnOn(steer: number, dt: number): void {
    const wants: -1 | 0 | 1 = Math.abs(steer) < 0.15 ? 0 : steer < 0 ? -1 : 1;
    if (this.carving > 0) {
      // An arrow taken up anew has the say again
      if (wants !== 0 && wants !== this.steered) this.lean = 0;
      this.steered = wants;
      this.carve(this.lean || steer, dt);
      return;
    }
    this.steered = wants;
    if (this.spin > 0 && this.twirl !== "hop" && this.twirl !== "half") {
      this.skate(dt);
      return;
    }
    this.letGo = wants === 0 ? this.letGo + dt : 0;
    // A row of good turns is lost bit by bit when no more follow
    this.rested += dt;
    if (this.rested > CHANGE.keeps && this.flow > 0) {
      this.flow -= 1;
      this.rested = CHANGE.keeps - 1;
    }
    this.settled =
      Math.abs(this.heading) < CHANGE.settled * DEG && Math.abs(this.edge) < 0.1
        ? this.settled + dt
        : 0;
    this.round = Math.max(this.round, (this.side * this.heading) / DEG);
    if (wants === this.side) this.judged = null;
    if (wants !== 0 && wants !== this.side && this.change?.to !== wants) this.begin(wants);
    if (this.change && wants !== this.change.to) {
      // Let go in time, an edge that was about to trip only shakes
      if (this.change.tripping) this.shake = 1;
      this.change = null;
    }

    let edge = 0;
    let swing = 0;
    if (this.change) {
      const c = this.change;
      c.t += dt;
      const slide = this.slideTo(c.to);
      if (c.tripping && c.t > CHANGE.mercy) {
        this.catchEdge(c.to);
        return;
      }
      // The base stays flat and the nose is swung round until the new edge can bite
      const flat = Math.abs(this.edge) < 0.02 || Math.sign(this.edge) === c.to;
      if (flat && !c.tripping && (slide < CHANGE.safe || c.t > CHANGE.longest)) {
        this.side = c.to;
        this.change = null;
        this.judged = null;
        this.round = 0;
        edge = steer;
      } else {
        swing = c.to;
      }
    } else if (wants !== 0) {
      edge = steer;
    } else if (this.crouch > 0.3) {
      // Low without a direction: across the hill on the edge one is on, until it stops
      edge = this.side * this.crouch;
    }
    edge *= 1 - 0.35 * this.tall;
    const off = Math.abs(edge) < Math.abs(this.edge) || edge * this.edge < 0;
    this.edge = toward(this.edge, edge, dt * (off ? RIDE.release : RIDE.set));

    this.swingNose(swing, dt);
    this.slide(dt, Math.abs(this.edge));
    this.chatter(wants === 0 && this.crouch < 0.3, dt);
  }

  private carve(steer: number, dt: number): void {
    if (this.braking) {
      // Whoever brakes wants to stop, not to run on along the edge
      this.flatten();
      return;
    }
    const to = Math.abs(steer) < 0.15 ? 0 : (Math.sign(steer) as Side);
    if (to !== 0 && to !== this.side && !this.over) this.tipOver();
    else if (to === this.side) this.over = false;
    rail(this, steer, RIDE.pull, RIDE.air);
    const round = !this.over && (this.side * this.heading) / DEG > TRICK.link.round && Math.abs(this.edge) > 0.5;
    this.bent = round ? this.bent + dt : 0;
    if (this.bent > TRICK.leans) this.lean = 0;
    this.carving = Math.max(0, this.carving - dt);
    this.change = null;
    this.judged = null;
    this.round = 0;
    this.rested = 0;
    this.rashly = 0;
    if (this.carving === 0) this.flatten();
  }

  /** From one edge over onto the other: linked, if the bend had come round */
  private tipOver(): void {
    const good = this.linkable;
    this.over = true;
    this.bent = 0;
    if (!good) return;
    const { gift, grows, most } = TRICK.link;
    this.links += 1;
    this.power = Math.min(most, this.power + grows);
    this.carving = Math.max(this.carving, CARVE.seconds);
    this.vx += Math.sin(this.yaw) * gift;
    this.vz -= Math.cos(this.yaw) * gift;
    this.events.push({ kind: "link", count: this.links });
  }

  /** Off the edge alone again */
  private flatten(): void {
    this.carving = 0;
    [this.lean, this.links, this.bent, this.over] = [0, 0, 0, false];
    this.events.push({ kind: "carved" });
    this.safe = Math.max(this.safe, 1);
  }

  /** Onto the edge alone, and once on it over to the other one. Off the snow it is remembered, and
   *  done on landing */
  tip(): boolean {
    if (!this.can.carve || !this.turning) return false;
    // In the air, or while the board still slides round under one
    if (this.mode === "air" || (this.mode === "ride" && this.spin > 0)) {
      this.later = "tip";
      return true;
    }
    if (this.carving > 0 && this.mode === "ride" && this.can.link) {
      this.lean = -(this.lean || this.steered || this.side) as Side;
      return true;
    }
    const holds = this.speed >= CARVE.slow && this.icy === null && !this.braking;
    if (this.mode !== "ride" || this.carving > 0 || !holds) return false;
    this.power = this.charge;
    this.charge = 0;
    this.carving = CARVE.seconds + CARVE.gift.seconds * this.power;
    this.links = 0;
    this.lean = this.steered === 0 ? this.freer : 0;
    this.events.push({ kind: "carve" });
    return true;
  }

  /** The side with more room to lean to, or the one that one is on already */
  private get freer(): Side {
    const { d, half } = this.mountain.piste(this.x, this.z);
    const on = Math.sign(this.edge) as Side;
    if (Math.abs(this.edge) > 0.15 && d * on < half * 0.4) return on;
    return d > 0 ? -1 : 1;
  }

  /** The board turns round under one; as it is round, what was asked for meanwhile follows */
  private twist(dt: number): void {
    if (this.mode === "ride" && this.spin === 0) this.again = Math.max(0, this.again - dt);
    if (this.again === 0 && this.spin === 0) this.row = 0;
    if (this.spin > 0) {
      const { half, slide, butter } = TRICK;
      const seconds = { hop: SWITCH.seconds, half: half.seconds, slide: slide.seconds, butter: butter.seconds };
      this.spin = Math.max(0, this.spin - dt / seconds[this.twirl]);
      const { twirl } = this;
      if (this.spin === 0 && this.mode === "ride" && (twirl === "slide" || twirl === "butter")) {
        const why = this.rough > TRICK.flat.steered ? "edge" : twirl === "butter" && this.speed > butter.fast ? "fast" : null;
        if (why) {
          this.waver(TRICK.waver.cost);
          this.row = 0;
          this.events.push({ kind: "waver", why });
        } else this.events.push({ kind: "trick", trick: twirl });
      }
    }
    if (this.load > 0 && (this.mode === "ride" || this.mode === "air")) {
      this.load = Math.max(0, this.load - dt);
      if (this.load === 0) this.lift();
    }
    const { later } = this;
    if (!later || this.mode !== "ride" || this.spin > 0) return;
    this.later = null;
    this[later]();
  }

  /** Round to the other foot, in one way or another; the next one in the row may follow */
  private turnRound(how: "hop" | Trick, row: number): void {
    this.switched = !this.switched;
    [this.spin, this.twirl, this.row, this.again] = [1, how, row, TRICK.again];
    this.rough = Math.abs(this.edge) > TRICK.flat.edge ? 1 : 0;
    this.change = null;
    this.rashly = 0;
    this.rested = 0;
  }

  /** Flat on the base, the board sliding round under one */
  private skate(dt: number): void {
    if (this.steered !== 0) this.rough += dt;
    const { rubs } = TRICK[this.twirl === "butter" ? "butter" : "slide"];
    this.edge = toward(this.edge, 0, dt * RIDE.release);
    this.change = null;
    this.rashly = 0;
    this.swingNose(0, dt);
    this.slide(dt, 0);
    const drag = Math.max(0, 1 - (rubs * dt) / Math.max(1, this.speed));
    this.vx *= drag;
    this.vz *= drag;
  }

  /** Down on the tail, and up off it; once in the air, round */
  pop(): boolean {
    if (this.mode === "air") return this.half();
    const free = this.mode === "ride" && this.turning && this.icy === null && this.load === 0;
    if (!this.can.ollie || !free) return false;
    if (this.spin > 0) {
      this.later = "pop";
      return true;
    }
    this.load = TRICK.ollie.load;
    return true;
  }

  private lift(): void {
    this.mode = "air";
    [this.hopped, this.jumped, this.halved, this.t] = [true, true, false, 0];
    this.vy += TRICK.ollie.up;
    this.change = null;
    this.rashly = 0;
    this.events.push({ kind: "ollie" });
  }

  /** Half a turn in the air */
  private half(): boolean {
    if (!this.roundable) return false;
    this.halved = true;
    this.turnRound("half", 1);
    return true;
  }

  /** Into a log across the way: one stumbles over it */
  stumble(): void {
    if (this.mode !== "ride") return;
    if (this.carving > 0) this.flatten();
    this.waver(TRICK.stumble);
    this.flow = 0;
    this.load = 0;
    this.events.push({ kind: "stumble" });
  }

  private waver(keeps: number): void {
    this.shake = 1;
    this.vx *= keeps;
    this.vz *= keeps;
  }

  /** A small hop, and the other foot is in front. Pressed again in time the board slides round on the
   *  snow, and once more over its tail */
  swap(): boolean {
    if (!this.can.switch || !this.turning) return false;
    if (this.mode === "air" && this.half()) return true;
    if (this.mode === "air" || (this.mode === "ride" && this.spin > 0)) {
      this.later = "swap";
      return true;
    }
    if (this.mode !== "ride") return false;
    if (this.carving > 0) this.flatten();
    const goesOn = this.again > 0;
    if (goesOn && this.row === 1 && this.can.slide) {
      this.turnRound("slide", 2);
      return true;
    }
    if (goesOn && this.row === 2 && this.can.butter) {
      this.turnRound("butter", 0);
      return true;
    }
    this.turnRound("hop", 1);
    this.mode = "air";
    this.hopped = true;
    this.t = 0;
    this.vy += SWITCH.hop;
    this.events.push({ kind: "swap" });
    return true;
  }

  /** While drifting, over onto the other edge */
  flip(): boolean {
    if (!this.can.leafToe || !this.leafing || this.mode !== "ride") return false;
    this.toes = !this.toes;
    return true;
  }

  /** A board run flat and fast shakes, then swerves, and in the end one of its edges catches */
  private chatter(idle: boolean, dt: number): void {
    const fast = this.speed - FLAT.calm;
    // On ice a flat base is what is wanted
    if (!idle || fast <= 0 || Math.abs(this.edge) > 0.12 || this.safe > 0 || this.icy !== null) {
      this.rashly = Math.max(0, this.rashly - dt * FLAT.over);
      return;
    }
    const before = this.rashly;
    this.rashly += dt * (1 + fast * FLAT.quicker);
    if (before < FLAT.shakes && this.rashly >= FLAT.shakes) this.events.push({ kind: "chatter" });
    const near = smooth(FLAT.shakes, FLAT.trips, this.rashly);
    this.shake = Math.max(this.shake, near * 0.75);
    this.yawRate += Math.sin(this.time * 31) * near * FLAT.waver * dt;
    if (this.rashly < FLAT.trips) return;
    this.rashly = 0;
    this.flow = 0;
    if (this.pardons > 0) {
      this.pardons -= 1;
      this.shake = 1;
      this.vx *= FLAT.cost;
      this.vz *= FLAT.cost;
      this.events.push({ kind: "swerve" });
      return;
    }
    this.topple((this.heading > 0 ? 1 : -1) === this.heel ? "back" : "front", "flat");
  }

  /** Turns the nose: by the edge that bites, or, on a flat base, into the fall line */
  protected swingNose(swing: number, dt: number): void {
    const e = this.edge;
    const bite = Math.min(1, Math.abs(e) * 1.6);
    const side = Math.sign(e) || this.side;
    const ahead = (side * this.skid) / DEG;
    const most = RIDE.ahead + (RIDE.aheadBrake - RIDE.ahead) * this.crouch;
    // The further the nose is ahead of the path, the less it still gains on it
    const gain = clamp(1.25 - ahead / most, -0.4, 1.25);
    // Past straight across the hill it goes no further
    const stop = 1 - smooth(74, 97, (side * this.heading) / DEG);
    const quick = 0.55 + 0.45 * smooth(1, 6, this.speed);
    const kick = 1 + RIDE.kick * this.crouch;
    const carved = e * RIDE.turn * kick * quick * gain * (gain > 0 ? stop : 1);
    const lean = Math.min(1, this.grade / 0.16);
    const fall = -clamp(this.heading / (24 * DEG), -1, 1) * RIDE.fall * (0.35 + 0.65 * lean);
    const slack = swing ? swing * RIDE.swing * smooth(-8, 20, this.left(swing as Side)) : fall;
    const want = carved * bite + slack * (1 - bite);
    this.yawRate += (want - this.yawRate) * (1 - Math.exp(-dt / (RIDE.answer * (1 + RIDE.lazy * this.soft))));
    this.yaw = wrap(this.yaw + this.yawRate * dt);
  }

  /** The forces of the snow on a board that points along `yaw`, `edge` of its edge set */
  protected slide(dt: number, edge: number): void {
    const { gx, gz } = this.ground;
    const k = RIDE.pull / (1 + gx * gx + gz * gz);
    this.vx -= gx * k * dt;
    this.vz -= gz * k * dt;
    const past = this.mountain.past(this.x, this.z);
    if (this.speed < (past > 0 ? 3 : 1) && edge < 0.3) {
      // On a flat base one is never left standing, on a level spot or in a hollow in the wood:
      // enough to get over what holds and what rises that way
      const dx = Math.sin(this.downhill);
      const dz = -Math.cos(this.downhill);
      const rise = Math.max(0, gx * dx + gz * dz) * k;
      const push = (past > 0 ? 3.2 : 1) + 9.81 * RIDE.glide + rise;
      this.vx += dx * push * dt;
      this.vz += dz * push * dt;
    }
    const nx = Math.sin(this.yaw);
    const nz = -Math.cos(this.yaw);
    let along = this.vx * nx + this.vz * nz;
    // Right of the nose
    let aside = this.vx * -nz + this.vz * nx;
    const deep = smooth(0, 2.5, this.mountain.past(this.x, this.z));
    const slick = this.mountain.ice(this.x, this.z) * (1 - deep) * (this.can.ice ? SKILLED.ice : 1);
    // An edge that scrapes far across its way holds less than one that cuts along it
    const torn = 1 - RIDE.torn * smooth(18, 55, Math.abs(this.skid) / DEG);
    const press = RIDE.press * (this.can.slipToe && this.side !== this.heel ? SKILLED.toe : 1);
    const grip = RIDE.smear + RIDE.bite * torn * edge ** 0.8 * (1 + press * this.crouch);
    const frozen = this.hard * (1 - this.soft) * (1 - deep);
    const scrape = RIDE.pull * 0.69 * grip * (1 - 0.45 * slick) * (1 - RIDE.float * this.soft) * (1 - frozen * RIDE.frozen) * (this.icy === null ? 1 : ICE.holds);
    aside = toward(aside, 0, scrape * Math.min(1, Math.abs(aside) / RIDE.hold) * dt);
    const far = this.can.traverse && this.crouch < 0.3 ? smooth(45, 65, Math.abs(this.heading) / DEG) : 0;
    const slides = RIDE.glide * (1 - far * (1 - SKILLED.across)) * (1 - frozen * RIDE.fast);
    const glide = 9.81 * (slides * (1 - 0.6 * slick) + RIDE.deep * deep + RIDE.powder * this.soft);
    along = toward(along, 0, glide * dt);
    aside = toward(aside, 0, 9.81 * RIDE.deep * deep * dt);
    const speed = Math.hypot(along, aside);
    const wind = RIDE.air * (1 - 0.25 * this.crouch) * (1 + IDLE.sail * this.idle);
    const drag = Math.max(0, 1 - wind * speed * dt);
    along *= drag;
    aside *= drag;
    if (this.boost > 0 && along < BOOST.most) along += BOOST.push * dt;
    this.vx = nx * along - nz * aside;
    this.vz = nz * along + nx * aside;
  }

  // ── the falling leaf ──

  private leafOn(steer: number, dt: number): void {
    const side = this.toes ? (-this.heel as Side) : this.heel;
    this.side = side;
    const wants: -1 | 0 | 1 = Math.abs(steer) < 0.15 ? 0 : steer < 0 ? -1 : 1;
    if (wants === 0) {
      this.letGo += dt;
    } else {
      if (wants !== this.lastDrift) {
        const clean = this.letGo > LEAF.rest[0] && this.letGo < LEAF.rest[1];
        if (this.lastDrift !== 0) {
          this.swings = clean ? Math.min(LEAF.swings, this.swings + 1) : Math.max(0, this.swings);
          if (clean) this.events.push({ kind: "swing", count: this.swings });
        }
        this.lastDrift = wants;
      }
      this.letGo = 0;
    }
    if (this.letGo > 1.4) this.swings = 0;
    this.drift += (steer - this.drift) * (1 - Math.exp(-dt / 0.16));

    // How fast it wants to go down and across: more edge, less speed
    // Hands off, one only slips; whoever swings from side to side gets on
    const own = LEAF.idle + (LEAF.down - LEAF.idle) * Math.min(1, Math.abs(this.drift) * 1.6);
    const down = (own + (LEAF.tall - own) * this.tall) * (1 - this.crouch);
    const far = LEAF.drift * (this.can.leaf ? 1 : SKILLED.leaf);
    const across = far * (1 + LEAF.swing * this.swings) * steer * (1 - this.crouch);
    const lean = 0.55 + 0.45 * Math.min(1, this.grade / 0.2);
    const deep = (1 - 0.55 * smooth(0, 2.5, this.mountain.past(this.x, this.z))) * (1 - 0.2 * this.soft);
    // The valley's own fall, not the raised rim's: along a rim one would swing for ever
    const fall = this.downhill + wrap(this.way - this.downhill) * LEAF.way;
    const dx = Math.sin(fall);
    const dz = -Math.cos(fall);
    let fore = this.vx * dx + this.vz * dz;
    let aside = this.vx * -dz + this.vz * dx;
    // On ice nothing brakes, and nothing drives one on either
    const holds = this.icy === null ? 1 : ICE.holds;
    const eases = this.icy === null ? 3.6 : ICE.keeps;
    fore = toward(fore, down * lean * deep, (this.crouch > 0.3 ? LEAF.brake * holds : eases) * dt);
    aside = toward(aside, across * deep, LEAF.gather * holds * (this.crouch > 0.3 ? 1.3 : 1) * dt);
    this.vx = dx * fore - dz * aside;
    this.vz = dz * fore + dx * aside;

    const tilt = 0.42 + 0.34 * this.crouch - 0.14 * this.tall - 0.1 * Math.abs(this.drift);
    this.edge = toward(this.edge, side * tilt, dt * 2.4);
    // The end the rider drifts toward drops a little below the other
    const turned = fall + side * LEAF.across * DEG - this.drift * LEAF.dip * DEG;
    // From edge to edge the nose goes round by way of the valley, never by way of the summit
    const off = wrap(turned - this.yaw);
    const want = clamp((Math.abs(off) > 2.2 ? side * Math.abs(off) : off) * 7, -4, 4);
    this.yawRate += (want - this.yawRate) * (1 - Math.exp(-dt / 0.08));
    this.yaw = wrap(this.yaw + this.yawRate * dt);
  }

  // ── falling ──

  protected catchEdge(to: Side): void {
    this.events.push({ kind: "caught", edge: to, angle: this.left(to) });
    this.topple(to === this.heel ? "back" : "front", "edge");
  }

  topple(how: Tumble, why: Why): void {
    if (this.mode === "fall" || this.mode === "rise") return;
    this.mode = "fall";
    this.t = 0;
    this.tumble = how;
    this.change = null;
    this.judged = null;
    this.flow = 0;
    this.swings = 0;
    this.edge = 0;
    this.fellAt = this.yaw;
    // Backwards one ends up sitting with the board below, forwards kneeling with it below: the
    // board across the hill, toes down the hill after the one and up it after the other
    const lies = how === "back" ? this.heel * 90 * DEG : -this.heel * 90 * DEG;
    this.fellTurn = wrap(this.downhill + lies - this.yaw);
    this.quick = 1;
    this.presses = 0;
    this.boost = 0;
    this.carving = 0;
    this.calm();
    this.saving = this.can.save ? SKILLED.save : 0;
    this.slipping = 0;
    this.hurtDue = true;
    this.events.push({ kind: "fall", how, why });
  }

  /** Down after running into somebody: nothing rolls this off, and it is no life that it costs */
  knock(vx: number, vz: number): void {
    this.topple("back", "people");
    [this.vx, this.vz] = [vx, vz];
    this.saving = 0;
    this.hurtDue = false;
  }

  /** A fall that nobody rolled off in time hurts */
  protected count(dt: number): void {
    if (!this.hurtDue) return;
    this.saving = Math.max(0, this.saving - dt);
    if (this.saving > 0) return;
    this.hurtDue = false;
    this.events.push({ kind: "hurt" });
  }

  /** The one key for falling: rolls the fall off while there is time, afterwards helps one up */
  help(): "saved" | "up" | null {
    if (this.mode !== "fall" && this.mode !== "rise") return null;
    if (this.saving > 0) {
      this.saving = 0;
      this.hurtDue = false;
      this.quick = SKILLED.roll;
      this.events.push({ kind: "saved" });
      return "saved";
    }
    if (!this.can.rise || this.presses >= SKILLED.presses) return null;
    this.presses += 1;
    this.t += SKILLED.up;
    return "up";
  }

  /** Up into the air, with legs that are light enough */
  hop(): boolean {
    if (!this.moon || this.mode !== "ride") return false;
    this.mode = "air";
    this.hopped = true;
    this.t = 0;
    this.vy += this.moon.hop;
    this.change = null;
    this.rashly = 0;
    return true;
  }

  /** A strip of fresh grooves pushes whoever runs along it */
  push(yaw: number): boolean {
    const along = Math.abs(wrap(this.yaw - yaw)) < BOOST.along * DEG;
    if (!along || this.mode !== "ride" || !this.turning || this.boost > 0) return false;
    this.boost = BOOST.seconds;
    return true;
  }

  /** Whether a fall is over soon: 0 as it begins, 1 on one's feet again */
  get recovered(): number {
    if (this.mode === "fall") return Math.min(1, this.t / FALL.down) * 0.5;
    return this.mode === "rise" ? 0.5 + 0.5 * Math.min(1, this.t / FALL.rise) : 1;
  }

  protected lie(dt: number): void {
    const speed = this.speed;
    const left = Math.max(0, speed - FALL.slide * dt);
    if (speed > 0) {
      this.vx *= left / speed;
      this.vz *= left / speed;
    }
    const u = smooth(0.12, FALL.down * 0.85, this.t);
    this.yaw = wrap(this.fellAt + this.fellTurn * u);
    if (this.quick < 1) this.t += dt * (1 / this.quick - 1);
    if (this.t >= FALL.down && left < 0.3) {
      this.vx = 0;
      this.vz = 0;
      this.mode = "rise";
      this.t = 0;
    }
  }

  protected getUp(dt: number): void {
    this.vx = 0;
    this.vz = 0;
    this.side = this.tumble === "back" ? this.heel : (-this.heel as Side);
    this.edge = toward(this.edge, this.side * 0.7, dt * 2);
    this.yawRate = 0;
    if (this.quick < 1) this.t += dt * (1 / this.quick - 1);
    if (this.t < FALL.rise) return;
    this.mode = "ride";
    this.t = 0;
    this.safe = FALL.safe;
    this.events.push({ kind: "up" });
  }

  /** Whether one has been touching trees for a while without getting away from the spot */
  private caughtHere(): boolean {
    const { x, z, since } = this.wedged;
    if (Math.hypot(this.x - x, this.z - z) > 1.2) {
      this.wedged = { x: this.x, z: this.z, since: this.time };
      return false;
    }
    if (this.time - since < FALL.wedged) return false;
    this.wedged = { x: 1e9, z: 1e9, since: 0 };
    return true;
  }

  /** Trees, towers, huts, nets: nobody gets through them, riding, sliding or in the air */
  protected meetThings(): void {
    if (!this.trees || this.mode === "rise") return;
    this.through = Math.max(0, this.through - STEP);
    for (const thing of this.trees(this.x, this.z)) {
      // Between two trees one squeezes through in the end, but never through what somebody built
      const built = thing.what !== undefined;
      if (this.through > 0 && !built) continue;
      const at = nearest(thing, this.x, this.z);
      const dx = this.x - at.x;
      const dz = this.z - at.z;
      const far = Math.hypot(dx, dz);
      const reach = thing.r + 0.35;
      if (far >= reach || far === 0) continue;
      if (this.mode === "air" && this.y > (thing.top ?? -Infinity)) continue;
      if (this.mode === "ride" && !built && this.caughtHere()) {
        this.through = FALL.through;
        return;
      }
      const nx = dx / far;
      const nz = dz / far;
      const into = -(this.vx * nx + this.vz * nz);
      this.x = at.x + nx * reach;
      this.z = at.z + nz * reach;
      if (this.mode === "fall") {
        // Sliding on the back one comes to rest against it
        this.vx += nx * Math.max(0, into);
        this.vz += nz * Math.max(0, into);
      } else if (thing.what === "net") this.hang(thing, into);
      else if (into > 0) this.run(thing, nx, nz, into);
    }
  }

  /** Into something round and firm */
  private run(thing: Tree, nx: number, nz: number, into: number): void {
    if (this.speed < 2 && this.mode === "ride") {
      // Leaning against it at walking pace, one slips round it on the downhill side
      const [ax, az] = [Math.sin(this.downhill), -Math.cos(this.downhill)];
      const round = -nz * ax + nx * az < 0 ? -1 : 1;
      this.vx += nx * into - nz * round * 1.1;
      this.vz += nz * into + nx * round * 1.1;
      return;
    }
    const fast = this.speed > FALL.bump && into > FALL.bump * 0.6 && this.safe === 0;
    // Just over a roll of the snow counts as on it
    const low = this.mode === "ride" || this.y - this.ground.y < 0.5;
    const hard = fast && low && !thing.soft;
    this.vx += nx * into * 1.35;
    this.vz += nz * into * 1.35;
    this.vx *= 0.6;
    this.vz *= 0.6;
    if (hard) {
      if (thing.what) {
        const clear = Math.max(0, CLEAR - into * 0.35 * 0.6);
        this.vx += nx * clear;
        this.vz += nz * clear;
      }
      this.topple("back", thing.what === "tower" || thing.what === "hut" ? thing.what : "tree");
    } else if (into > 1) this.events.push({ kind: "bump" });
  }

  /** Into a net: it holds one for a moment, then one glides along it, the way the hill falls */
  private hang(net: Tree, into: number): void {
    const { along = { x: 1, z: 0 } } = net;
    const long = Math.hypot(along.x, along.z);
    const [ax, az] = [along.x / long, along.z / long];
    const falls = ax * Math.sin(this.downhill) - az * Math.cos(this.downhill);
    const end = falls < 0 ? -1 : 1;
    const had = this.vx * ax + this.vz * az;
    const goes = into > NET.from || Math.abs(had) < NET.along ? end * NET.along : had;
    [this.vx, this.vz] = [ax * goes, az * goes];
    // Out of the air one drops down before it, and from the snow nothing throws one up
    if (this.mode === "air") this.dropped = true;
    else this.vy = 0;
    if (into <= NET.from) return;
    this.caught = NET.holds;
    this.safe = Math.max(this.safe, NET.safe);
    this.flow = 0;
    this.boost = 0;
    this.rashly = 0;
    this.change = null;
    if (this.carving > 0) this.flatten();
    this.events.push({ kind: "net" });
  }

  // ── on the snow and off it ──

  protected fly(steer: number, dt: number): void {
    this.vy -= AIR.gravity * (this.moon?.pull ?? 1) * dt;
    const spin = AIR.spin * (this.jumped ? TRICK.ollie.steer : 1);
    this.yawRate += (steer * spin - this.yawRate) * (1 - Math.exp(-dt / 0.18));
    this.yaw = wrap(this.yaw + this.yawRate * dt);
    this.edge = toward(this.edge, 0, dt * 4);
  }

  protected move(dt: number): void {
    this.x += this.vx * dt;
    this.z += this.vz * dt;
    const g = this.mountain.ground(this.x, this.z, this.ground);
    const onSnow = g.gx * this.vx + g.gz * this.vz;
    if (this.mode === "air") {
      this.y += this.vy * dt;
      if (this.y > g.y) return;
      const hard = onSnow - this.vy;
      const askew = Math.abs(wrap(this.yaw - this.course)) / DEG;
      const turned = Math.min(askew, 180 - askew);
      const long = this.t;
      this.y = g.y;
      this.vy = onSnow;
      this.mode = "ride";
      this.t = 0;
      this.events.push({ kind: "land", hard, hopped: this.hopped });
      this.hopped = false;
      const { dropped } = this;
      this.dropped = false;
      const falls = long > AIR.long && turned > AIR.askew && !this.moon && !dropped;
      const { jumped } = this;
      this.touch(turned, falls);
      // The first jumps that come down askew are only a warning
      if (!falls) return;
      if (jumped && this.pardons > 0) this.pardons -= 1;
      else this.topple("back", "landing");
      return;
    }
    // On the edge alone the legs swallow the rolls
    const free = this.mode === "ride" && this.carving === 0;
    if (free && onSnow < this.vy - AIR.gravity * dt && this.falls()) {
      this.y = Math.max(g.y, this.y + this.vy * dt);
      this.vy -= AIR.gravity * dt;
      this.mode = "air";
      this.t = 0;
      this.change = null;
      return;
    }
    this.y = g.y;
    this.vy = onSnow;
  }
  /** Down from a jump of one's own: clean, or crooked */
  private touch(askew: number, falls: boolean): void {
    const { jumped, halved } = this;
    [this.jumped, this.halved] = [false, false];
    if (!jumped && !halved) return;
    const { left, askew: most, cost } = TRICK.waver;
    if (falls || askew > most || (halved && this.spin > left)) {
      this.waver(cost);
      this.events.push({ kind: "waver", why: "late" });
    } else if (halved) this.events.push({ kind: "trick", trick: "half" });
  }

  /** Whether the snow falls away under a rider who goes on through the air for a moment */
  private falls(): boolean {
    const t = AIR.look;
    const thrown = this.y + this.vy * t - 0.5 * AIR.gravity * t * t;
    const under = this.mountain.height(this.x + this.vx * t, this.z + this.vz * t);
    return thrown - under > AIR.gap;
  }
}

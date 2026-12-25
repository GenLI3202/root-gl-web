/**
 * What becomes of the ride if the hands stay as they are: a second rider, never seen, goes on from
 * where the first one is for the next two seconds, by the same rules, among the same trees and
 * people. So a warning is given when it is true, and the key it names is one that helps.
 */
import { Guide } from "../sim/guide";
import { iceLeft } from "../sim/ice";
import type { Sheet } from "../sim/ice";
import { PEOPLE, handsOf } from "../sim/people";
import type { Mountain } from "../sim/mountain";
import type { Person } from "../sim/people";
import { Ride } from "../sim/ride";
import type { Controls, Side, Tree, Why } from "../sim/ride";
import { nearest } from "../sim/solids";
import { CHANGE, STEP } from "../sim/tuning";
import type { Press } from "./encounter";
import type { Sight } from "./moments";

export interface Comes {
  /** Seconds until it happens */
  seconds: number;
}
/** The key that helps, and to which side it leads */
export interface Cure {
  press: Press;
  to?: Side;
}
export interface Ahead {
  /** A fall against something that stands there: where that is, and the key that spares one it */
  tree?: Comes & { x: number; z: number; r: number; cure: Cure };
  people?: Comes & { who: Ride };
  /** Off the piste */
  side?: Comes & { cure: Cure };
  flat?: Comes;
  /** On to which ice, and how fast by then; off one's feet on it */
  iceAhead?: Comes & { speed: number; sheet: Sheet };
  ice?: Comes;
  landing?: Comes;
}
type Kind = keyof Ahead;
type Found = { [K in Kind]?: Omit<NonNullable<Ahead[K]>, "cure"> };

const LOOK = {
  /** Seconds ahead, and between two looks */
  far: 2.3,
  every: 0.09,
  /** With the same hands, a danger that is gone for a moment is still there */
  keeps: 0.25,
  /** Whoever is told needs so long to press, and has to be out of it for so long afterwards */
  answers: 0.35,
  after: 0.9,
  /** Seconds that a tap on the key for the other edge steers */
  taps: 1.1,
  /** Metres beyond the edge of a piste: a board that only cuts across it is no matter */
  off: 1.2,
  /** People further away than this do not matter */
  near: 32,
  /** So many metres on, the piste under one is looked up anew */
  coarse: 0.6,
} as const;

const OFF: Controls = { steer: 0, crouch: 0, tall: 0 };
const HITS: readonly Why[] = ["tree", "tower", "hut"];
const HOLD = (key: Press["key"]): Press => ({ key, how: "hold" });
const FREE: Press = { key: "none", how: "free" };
export const TURN: Press = { key: "turn", how: "tap" };
export const BRAKE: Press = HOLD("slip");

/** The one key that steers to a side now: the one for the other edge, if that is what it takes, or
 *  the arrow; nothing if that edge would catch */
export function steerTo(ride: Ride, to: Side, can: Sight["can"]): Cure | null {
  if (ride.risk(to) || ride.catching) return null;
  const other = ride.mode === "ride" && ride.turning && ride.carving === 0 && to !== ride.side && can("turn");
  return { press: other ? TURN : HOLD(to < 0 ? "left" : "right"), to };
}

/** The hands that do what is asked, `t` seconds after they have begun to */
function doing({ press, to = 1 }: Cure): (t: number) => Controls {
  if (press.key === "slip") return () => ({ ...OFF, crouch: 1 });
  if (press.key === "turn") return (t) => (t < LOOK.taps ? { ...OFF, steer: to } : OFF);
  if (press.key === "left" || press.key === "right") return () => ({ ...OFF, steer: to });
  return () => OFF;
}

/** The mountain for a double: the same snow, but where on which piste one is, the one question that
 *  takes long to answer, is asked again only after a stretch */
function cheaper(mountain: Mountain): Mountain {
  const easy = Object.create(mountain) as Mountain;
  let [at, on]: [{ x: number; z: number }, ReturnType<Mountain["piste"]> | null] = [{ x: 0, z: 0 }, null];
  easy.piste = (x, z) => {
    if (on && Math.abs(x - at.x) + Math.abs(z - at.z) < LOOK.coarse) return on;
    [at, on] = [{ x, z }, mountain.piste(x, z)];
    return on;
  };
  return easy;
}

/** Somebody else, ridden on ahead */
interface Double {
  ride: Ride;
  guide: Guide | null;
}

export class Seer {
  private self: Ride | null = null;
  private readonly doubles = new WeakMap<Ride, Double>();
  /** Whose way is looked at, and with what hands the last time */
  private of: Ride | null = null;
  private hands: Controls = OFF;
  private looked = -9;
  /** What is coming, when, and when it was last seen to come: seconds of the ride */
  private readonly seen = new Map<Kind, { at: number; last: number }>();
  private ahead: Ahead = {};

  /** The picture jumps to another place */
  cut(): void {
    this.seen.clear();
    [this.of, this.looked, this.ahead] = [null, -9, {}];
  }

  look(sight: Omit<Sight, "ahead">): Ahead {
    const { ride, controls } = sight;
    if (ride !== this.of || ride.time < this.looked) this.cut();
    this.of = ride;
    const now = ride.time;
    const moved = Math.abs(controls.steer - this.hands.steer) + Math.abs(controls.crouch - this.hands.crouch) > 0.5;
    if (now === this.looked) return this.ahead;
    const down = ride.mode === "fall" || ride.mode === "rise";
    if (down || ride.speed < CHANGE.calm) {
      this.cut();
      return this.ahead;
    }
    const due = moved || now - this.looked >= LOOK.every;
    if (due) {
      [this.looked, this.hands] = [now, { ...controls }];
      const found = this.run(sight, (t) => (sight.tap !== undefined && t > sight.tap ? { ...controls, steer: 0 } : controls), LOOK.far);
      if (moved) this.seen.clear();
      this.keep(found, sight, now);
    }
    // Between two looks it comes nearer
    const ahead: Record<string, Comes> = {};
    for (const [kind, what] of Object.entries(this.ahead)) {
      const { at = now } = this.seen.get(kind as Kind) ?? {};
      ahead[kind] = { ...what, seconds: Math.max(0, at - now) };
    }
    return (this.ahead = ahead as Ahead);
  }

  private keep(found: Found, sight: Omit<Sight, "ahead">, now: number): void {
    const before = this.ahead;
    const ahead: Ahead = {};
    for (const kind of ["tree", "people", "side", "flat", "iceAhead", "ice", "landing"] as const) {
      const what = found[kind];
      const was = this.seen.get(kind);
      if (what) this.seen.set(kind, { at: now + what.seconds, last: now });
      else if (!was || now - was.last > LOOK.keeps) {
        this.seen.delete(kind);
        continue;
      }
      const old = before[kind];
      const own = kind === "tree" || kind === "side" ? { cure: this.goes((old as Ahead["side"])?.cure, sight.ride) ?? this.cure(kind, sight, found) } : {};
      Object.assign(ahead, { [kind]: { ...(what ?? old), ...own } });
    }
    this.ahead = ahead;
  }

  /** What helped a moment ago still does; once over on the other edge the same way goes on by arrow */
  private goes(cure: Cure | undefined, ride: Ride): Cure | undefined {
    if (cure?.press !== TURN || cure.to === undefined) return cure;
    // By now that edge would catch: another key has to be found
    if (ride.risk(cure.to) || ride.catching) return undefined;
    if (cure.to !== ride.side) return cure;
    return { ...cure, press: HOLD(ride.side < 0 ? "left" : "right") };
  }

  /** Of the keys one could press, the first that really spares one this */
  private cure(kind: "tree" | "side", sight: Omit<Sight, "ahead">, found: Found): Cure {
    const { ride, controls, mountain, can } = sight;
    const on = mountain.piste(ride.x, ride.z);
    const [back, out]: Side[] = on.d > 0 ? [-1, 1] : [1, -1];
    const { tree } = found;
    const [dx, dz] = [Math.sin(ride.course), -Math.cos(ride.course)];
    const aside = tree ? (tree.x - ride.x) * -dz + (tree.z - ride.z) * dx : out;
    const away: Side = kind === "side" ? back : aside > 0 ? -1 : 1;
    // Whoever steers that way lets go first
    const steers = controls.steer * away < -0.3;
    const ways = [steers ? { press: FREE } : null, steerTo(ride, away, can), { press: BRAKE }, kind === "tree" ? steerTo(ride, -away as Side, can) : null];
    const keys = ways.filter((way): way is Cure => way !== null);
    const far = (found[kind]?.seconds ?? 1) + LOOK.after;
    const spares = keys.find((way) => {
      const hands = doing(way);
      const then = this.run(sight, (t) => (t < LOOK.answers ? controls : hands(t - LOOK.answers)), far);
      return !then.tree && !then.people && !then[kind];
    });
    return spares ?? (kind === "side" ? (steerTo(ride, back, can) ?? { press: FREE }) : { press: BRAKE });
  }

  /** The next seconds with these hands: what happens first of each kind */
  private run(sight: Omit<Sight, "ahead">, hands: (t: number) => Controls, far: number): Found {
    const { ride, mountain, people, trees } = sight;
    const self = (this.self ??= new Ride(cheaper(ride.mountain)));
    self.follow(ride);
    // Whom one has met or passed already is no danger any more
    const others = people.filter((p) => p.awake && !p.passed && p.ride.z < ride.z + 3 && Math.hypot(p.ride.x - ride.x, p.ride.z - ride.z) < LOOK.near);
    const folk = others.map((p) => ({ ...p, ...this.double(p) }));
    const found: Found = {};
    let on = mountain.past(ride.x, ride.z) < LOOK.off;
    let dry = ride.icy === null;
    const flies = ride.mode === "air";
    for (let t = STEP, i = 1; t < far; t += STEP, i++) {
      const { x, z } = self;
      self.step(hands(t));
      for (const p of folk) {
        p.ride.step(p.guide ? handsOf({ ride: p.ride, guide: p.guide }, self) : { ...OFF, ...p.hands });
        p.ride.events.length = 0;
      }
      if (dry && self.icy !== null) found.iceAhead ??= { seconds: t, speed: self.speed, sheet: under(self) };
      if (self.icy !== null) dry = false;
      if (i % 4 === 0) {
        if (on && mountain.past(self.x, self.z) > LOOK.off) [on, found.side] = [false, { seconds: t }];
        const who = self.mode === "ride" && self.safe === 0 ? folk.findIndex((p) => Math.hypot(p.ride.x - self.x, p.ride.z - self.z) < PEOPLE.touch) : -1;
        if (who >= 0) found.people ??= { seconds: t, who: others[who].ride };
      }
      for (const e of self.events.splice(0)) {
        if (e.kind === "swerve") found.flat ??= { seconds: t };
        if (e.kind !== "fall") continue;
        if (HITS.includes(e.why)) found.tree = { seconds: t, ...thing(trees, x, z) };
        else if (e.why === "flat" || e.why === "ice") found[e.why] = { seconds: t };
        else if (e.why === "landing" && flies) found.landing = { seconds: t };
      }
      if (self.mode === "fall" || found.people) break;
    }
    return found;
  }

  private double(p: Pick<Person, "ride"> & { guide?: Guide }): Double {
    let double = this.doubles.get(p.ride);
    if (!double) {
      const easy = cheaper(p.ride.mountain);
      double = { ride: new Ride(easy), guide: p.guide ? new Guide(easy, p.guide.style) : null };
      this.doubles.set(p.ride, double);
    }
    double.ride.follow(p.ride);
    if (p.guide) double.guide?.follow(p.guide);
    return double;
  }
}

/** The sheet of ice somebody is on */
const under = ({ sheets, x, z }: Ride): Sheet => sheets.find((sheet) => iceLeft([sheet], x, z) !== null) ?? sheets[0];

/** What one has run into at a place */
function thing(trees: (x: number, z: number) => readonly Tree[], x: number, z: number): { x: number; z: number; r: number } {
  let [best, far] = [{ x, z, r: 0.5 }, Infinity];
  for (const tree of trees(x, z)) {
    if (tree.soft || tree.what === "net" || tree.what === "sign") continue;
    const at = nearest(tree, x, z);
    const d = Math.hypot(at.x - x, at.z - z) - tree.r;
    if (d < far) [best, far] = [{ x: at.x, z: at.z, r: tree.r }, d];
  }
  return best;
}

/**
 * What the ride is about to run into, and what it is ripe for: read off the ride at every picture
 * and never changing it. One language for all of it: green is good now, red is what makes one fall
 * if it is pressed now or goes on like this. Each moment names one key, or hands off, and may leave
 * a sign on the snow where one looks anyway.
 */
import { CARVE } from "../sim/carve";
import { iceAhead } from "../sim/ice";
import type { Sheet } from "../sim/ice";
import type { Mountain } from "../sim/mountain";
import type { Person } from "../sim/people";
import { wrap } from "../sim/ride";
import type { Controls, Ride, Side, Tree, Why } from "../sim/ride";
import type { Skill } from "../sim/skills";
import { nearest } from "../sim/solids";
import { AIR, CHANGE, FALL, FLAT } from "../sim/tuning";
import type { Press } from "./encounter";
import type { Move } from "./input";

export type Tone = "good" | "bad";

/** A sign on the snow. The first four go along with the rider, the others have a place */
export type Mark = { tone: Tone; level: number } & (
  | { kind: "edge"; side: Side }
  /** Round the board: it fills as the danger grows */
  | { kind: "arc" }
  /** From the board, the way that `yaw` points */
  | { kind: "arrow"; yaw: number }
  /** Where the board itself points */
  | { kind: "bar"; yaw: number }
  | { kind: "ring"; x: number; z: number; r: number }
  /** A strip across the piste; `x`, `z`: the middle of its upper end */
  | ({ kind: "band" } & Sheet)
);

export type MomentId =
  /** A fall that can still be rolled off; an edge set too early that can still be let go */
  | "save"
  | "early"
  /** On ice with a key down; ice ahead and too fast for it */
  | "ice"
  | "iceAhead"
  | "landing"
  | "people"
  | "tree"
  | "side"
  | "flat"
  | "change"
  /** The turn has come all the way round: time to let go */
  | "round"
  | "fast"
  | "leaf"
  | "carve"
  | "switch";

/** The most pressing first */
export const MOMENTS: readonly MomentId[] = [
  ...(["save", "early", "ice", "landing", "people", "tree", "iceAhead", "side", "flat"] as const),
  ...(["change", "round", "fast", "leaf", "carve", "switch"] as const),
];

export interface Moment {
  id: MomentId;
  tone: Tone;
  /** This is the moment itself, not only its coming */
  ripe: boolean;
  press: Press;
  marks: Mark[];
  /** Metres of ice still ahead */
  left?: number;
}

/** Everything a moment is read from */
export interface Sight {
  ride: Ride;
  mountain: Pick<Mountain, "piste" | "past" | "height">;
  people: readonly Pick<Person, "ride" | "awake">[];
  trees: (x: number, z: number) => readonly Tree[];
  controls: Controls;
  held: ReadonlySet<Move>;
  can: (skill: Skill) => boolean;
  /** A tap goes on steering by itself: nothing one could let go of */
  latched: boolean;
}

export const SEE = {
  /** Metres per second at which one had better brake, and slow enough for ice */
  fast: 12.5,
  ice: 5,
  /** Seconds ahead: somebody is looked out for, and has to be braked for; the same for ice, a tree */
  people: [2.4, 1.5],
  sheet: [2.4, 1.3],
  tree: [1.4, 0.95],
  /** Metres to the side at which somebody is in the way */
  beside: 1.9,
  /** Degrees round at which a turn is finished */
  round: 62,
  /** Half a piste as narrow as this is one to drift down, slower than this */
  narrow: 7,
  slow: 8.5,
  /** A swap wants room, the board running straight, and a few good turns before it */
  wide: 12,
  flow: 3,
  /** Metres free ahead for a carve */
  free: 26,
  /** Metres that the places before and behind a sheet of ice reach */
  before: 7,
  after: 8,
} as const;

const DEG = 180 / Math.PI;
const clamp = (x: number): number => Math.min(1, Math.max(0, x));
const HOLD = (key: Press["key"]): Press => ({ key, how: "hold" });
const TAP = (key: Press["key"]): Press => ({ key, how: "tap" });
export const FREE: Press = { key: "none", how: "free" };

/** Neither braking nor steering */
export const free = ({ steer, crouch }: Controls): boolean => Math.abs(steer) < 0.15 && crouch < 0.3;

/** The three places round a sheet of ice: where one brakes, the ice itself, where one stops */
export function places(sheet: Sheet, before: number = SEE.before): { brake: Sheet; ice: Sheet; stop: Sheet } {
  const [sin, cos] = [Math.sin(sheet.yaw), -Math.cos(sheet.yaw)];
  const on = (from: number, long: number): Sheet => ({
    ...sheet,
    x: sheet.x + sin * from,
    z: sheet.z + cos * from,
    long,
  });
  return { brake: on(-before, before), ice: sheet, stop: on(sheet.long, SEE.after) };
}

/** Who is ahead in one's way, and in how many seconds one is there */
export function inTheWay({ ride, people }: Pick<Sight, "ride" | "people">): { ride: Ride; seconds: number } | null {
  if (ride.speed < 2) return null;
  const [dx, dz] = [Math.sin(ride.course), -Math.cos(ride.course)];
  let first: { ride: Ride; seconds: number } | null = null;
  for (const p of people) {
    if (!p.awake) continue;
    const [ox, oz] = [p.ride.x - ride.x, p.ride.z - ride.z];
    const ahead = ox * dx + oz * dz;
    const closing = (ride.vx - p.ride.vx) * dx + (ride.vz - p.ride.vz) * dz;
    if (ahead < 0.8 || closing < 1.5 || Math.abs(ox * -dz + oz * dx) > SEE.beside) continue;
    const seconds = ahead / closing;
    if (seconds < SEE.people[0] && seconds < (first?.seconds ?? 99)) first = { ride: p.ride, seconds };
  }
  return first;
}

/** What firm thing one rides straight at, in how many seconds, and which way is free */
function ahead({ ride, trees }: Sight): { x: number; z: number; r: number; seconds: number; away: Side } | null {
  if (ride.speed < FALL.bump) return null;
  const [dx, dz] = [ride.vx / ride.speed, ride.vz / ride.speed];
  for (let d = 1; d < ride.speed * SEE.tree[0]; d += 1) {
    const [x, z] = [ride.x + dx * d, ride.z + dz * d];
    for (const thing of trees(x, z)) {
      if (thing.soft || thing.what === "net" || thing.what === "sign") continue;
      const at = nearest(thing, x, z);
      if (Math.hypot(at.x - x, at.z - z) > thing.r + 0.6) continue;
      const aside = (at.x - ride.x) * -dz + (at.z - ride.z) * dx;
      return { x: at.x, z: at.z, r: thing.r, seconds: d / ride.speed, away: aside > 0 ? -1 : 1 };
    }
  }
  return null;
}

/** Seconds until the snow is reached from the air */
function lands({ ride, mountain }: Sight): number {
  for (let t = 0.05; t < 1.6; t += 0.05) {
    const y = ride.y + ride.vy * t - 0.5 * AIR.gravity * t * t;
    if (y <= mountain.height(ride.x + ride.vx * t, ride.z + ride.vz * t)) return t;
  }
  return 1.6;
}

const arrow = (side: Side): Press => HOLD(side < 0 ? "left" : "right");

/** Down in the snow there is one thing to do, or nothing */
function lying({ ride, can }: Sight): Moment[] {
  if (ride.mode !== "fall" || ride.saving <= 0 || !can("fall")) return [];
  return [{ id: "save", tone: "good", ripe: true, press: TAP("help"), marks: [] }];
}

function flying(sight: Sight): Moment[] {
  const { ride } = sight;
  if (ride.moon || ride.spin > 0) return [];
  const rest = lands(sight);
  if (ride.t + rest <= AIR.long) return [];
  // The board goes on turning for a moment after the key is let go
  const off = wrap(ride.yaw + ride.yawRate * Math.min(rest, 0.25) - ride.course);
  const askew = Math.abs(off) * DEG;
  // Backwards is straight as well
  const turned = Math.min(askew, 180 - askew);
  if (turned < AIR.askew * 0.45) return [];
  const back: Side = askew < 90 === off > 0 ? -1 : 1;
  const level = clamp(turned / AIR.askew);
  const marks: Mark[] = [
    { kind: "arrow", yaw: ride.course, tone: "good", level: 0.8 },
    { kind: "bar", yaw: ride.yaw, tone: "bad", level },
  ];
  return [{ id: "landing", tone: "bad", ripe: turned > AIR.askew * 0.7, press: arrow(back), marks }];
}

/** The change of edges: when it is good, and which edge would catch before that */
function changing({ ride, controls, can, latched }: Sight): Moment[] {
  const { catching } = ride;
  if (catching) {
    const marks: Mark[] = [{ kind: "edge", side: catching, tone: "bad", level: 1 }];
    return [{ id: "early", tone: "bad", ripe: !latched, press: FREE, marks }];
  }
  if (!ride.turning || ride.carving > 0 || ride.speed < CHANGE.calm) return [];
  const to = -ride.side as Side;
  const down = (tone: Tone, level: number): Mark => ({ kind: "arrow", yaw: ride.downhill, tone, level });
  if (ride.ripe && !ride.changing) {
    const marks: Mark[] = [{ kind: "edge", side: to, tone: "good", level: 1 }, down("good", 1)];
    return [{ id: "change", tone: "good", ripe: can("turn"), press: TAP("turn"), marks }];
  }
  const found: Moment[] = [];
  const turned = ride.side * ride.heading * DEG;
  if (controls.steer * ride.side > 0.4 && turned > SEE.round && ride.speed > 4 && controls.crouch < 0.3) {
    found.push({ id: "round", tone: "good", ripe: true, press: FREE, marks: [down("good", 0.7)] });
  }
  // Off the edge and not down yet: the board still slides toward the edge that comes next
  if (free(controls) && ride.risk(to)) {
    const level = clamp((ride.slideTo(to) - CHANGE.safe) / (CHANGE.trip - CHANGE.safe));
    const marks: Mark[] = [{ kind: "edge", side: to, tone: "bad", level }, down("bad", level * 0.7)];
    found.push({ id: "change", tone: "bad", ripe: false, press: FREE, marks });
  }
  return found;
}

function icy(sight: Sight): Moment[] {
  const { ride, controls } = sight;
  if (ride.icy !== null) {
    const pressing = !free(controls);
    const marks: Mark[] = pressing ? [{ kind: "edge", side: ride.side, tone: "bad", level: 0.45 + 0.55 * ride.slipping }] : [];
    return [{ id: "ice", tone: pressing ? "bad" : "good", ripe: pressing && ride.speed > 1, press: FREE, marks, left: ride.icy }];
  }
  if (ride.speed < 1.5 || !ride.sheets.length) return [];
  const [sees, brakes] = SEE.sheet;
  const next = iceAhead(ride.sheets, ride.x, ride.z, ride.course, Math.max(SEE.before, ride.speed * sees));
  if (!next) return [];
  const fast = ride.speed > SEE.ice;
  const { brake } = places(next.sheet);
  const near = clamp(1.25 - next.far / (ride.speed * sees));
  const marks: Mark[] = [{ ...brake, kind: "band", tone: fast ? "bad" : "good", level: 0.35 + 0.65 * near }];
  return [{ id: "iceAhead", tone: fast ? "bad" : "good", ripe: fast && next.far < ride.speed * brakes, press: HOLD("slip"), marks }];
}

/** What stands or rides in the way, and the end of the piste */
function blocked(sight: Sight): Moment[] {
  const { ride, mountain } = sight;
  const found: Moment[] = [];
  const hop = ride.moon ? TAP("hop") : HOLD("slip");
  const who = inTheWay(sight);
  if (who) {
    const [sees, brakes] = SEE.people;
    const level = 0.35 + 0.65 * clamp((sees - who.seconds) / (sees - 0.6));
    const marks: Mark[] = [{ kind: "ring", x: who.ride.x, z: who.ride.z, r: 1.45, tone: "bad", level }];
    found.push({ id: "people", tone: "bad", ripe: who.seconds < brakes, press: hop, marks });
  }
  const thing = ahead(sight);
  // Whoever cannot set the other edge yet brakes
  const turnTo = (to: Side): Press | null => (ride.risk(to) || ride.catching ? null : arrow(to));
  if (thing) {
    const level = 0.35 + 0.65 * clamp((SEE.tree[0] - thing.seconds) / 0.9);
    const marks: Mark[] = [{ kind: "ring", x: thing.x, z: thing.z, r: thing.r + 0.7, tone: "bad", level }];
    found.push({ id: "tree", tone: "bad", ripe: thing.seconds < SEE.tree[1], press: turnTo(thing.away) ?? HOLD("slip"), marks });
  }
  const on = mountain.piste(ride.x, ride.z);
  const now = mountain.past(ride.x, ride.z);
  const then = mountain.past(ride.x + ride.vx * 0.9, ride.z + ride.vz * 0.9);
  if (!thing && ride.speed > 4 && now > -5 && now < 0.5 && then > 0.4 && then > now + 1) {
    const back: Side = on.d > 0 ? -1 : 1;
    const marks: Mark[] = [{ kind: "arrow", yaw: on.yaw + back * 0.6, tone: "good", level: 0.8 }];
    // Turning back already, or on the edge that leads back
    const turns = ride.side === back && Math.abs(ride.edge) > 0.3;
    if (!turns) found.push({ id: "side", tone: "bad", ripe: true, press: turnTo(back) ?? FREE, marks });
  }
  return found;
}

/** Everything there is to say about this moment, the most pressing first */
export function moments(sight: Sight): Moment[] {
  const { ride, mountain, can } = sight;
  if (ride.mode === "fall" || ride.mode === "rise") return lying(sight);
  if (ride.mode === "air") return flying(sight);
  const found = [...icy(sight), ...blocked(sight), ...changing(sight)];
  const danger = found.some((m) => m.tone === "bad");
  // Before ice and on it a flat base is what is wanted
  const ice = found.some((m) => m.id === "ice" || (m.id === "iceAhead" && m.tone === "bad"));
  if (ride.turning && ride.wavers > 0.16 && !ice) {
    const level = clamp(ride.wavers);
    const side = mountain.piste(ride.x, ride.z).d > 0 ? -1 : 1;
    const ripe = ride.wavers * FLAT.trips >= FLAT.shakes;
    found.push({ id: "flat", tone: "bad", ripe, press: arrow(side), marks: [{ kind: "arc", tone: "bad", level }] });
  }
  if (ride.speed > SEE.fast && ride.carving === 0 && ride.boost === 0 && ride.icy === null) {
    found.push({ id: "fast", tone: "good", ripe: true, press: HOLD("slip"), marks: [] });
  }
  const { half } = mountain.piste(ride.x, ride.z);
  if (!danger && ride.turning && can("leaf") && half < SEE.narrow && ride.speed < SEE.slow) {
    found.push({ id: "leaf", tone: "good", ripe: true, press: HOLD("leaf"), marks: [] });
  }
  if (!danger && ride.turning && ride.carving === 0) {
    if (can("carve") && ride.charge >= 1 && open(sight)) {
      found.push({ id: "carve", tone: "good", ripe: true, press: TAP("carve"), marks: [] });
    }
    const straight = Math.abs(ride.edge) < 0.2 && Math.abs(ride.heading) < 0.25 && half > SEE.wide;
    if (can("switch") && straight && !ride.switched && ride.flow >= SEE.flow) {
      found.push({ id: "switch", tone: "good", ripe: true, press: TAP("switch"), marks: [] });
    }
  }
  return found.sort((a, b) => MOMENTS.indexOf(a.id) - MOMENTS.indexOf(b.id));
}

/** Room for a carve: wide, nobody and no ice ahead */
function open({ ride, mountain, people }: Sight): boolean {
  if (ride.icy !== null || mountain.piste(ride.x, ride.z).half < 9) return false;
  const far = CARVE.most * 1.6;
  if (iceAhead(ride.sheets, ride.x, ride.z, ride.downhill, far)) return false;
  return !people.some((p) => {
    const gap = ride.z - p.ride.z;
    return p.awake && gap > -1 && gap < SEE.free && Math.abs(p.ride.x - ride.x) < 6;
  });
}

/** Whether what a moment asks for is being done */
export function answered({ id, press }: Moment, { controls, held, ride }: Sight): boolean {
  switch (press.key) {
    case "none":
      return free(controls);
    case "slip":
      return controls.crouch > 0.5;
    case "left":
    case "right":
      // Straight on, either side will do; elsewhere only the one that leads away
      return Math.abs(controls.steer) > 0.4 && (id === "flat" || controls.steer < 0 === (press.key === "left"));
    case "carve":
      return ride.carving > 0;
    case "switch":
      return ride.spin > 0;
    case "hop":
      return ride.mode === "air";
    case "turn":
      return ride.changing;
    default:
      return held.has(press.key as Move);
  }
}

/** Whether a moment is over because what it asked for was done, and not because it passed by */
export function resolved(id: MomentId, { ride, controls, held }: Sight): boolean {
  switch (id) {
    case "early":
      return ride.mode === "ride" && ride.catching === null;
    case "ice":
      return ride.mode === "ride" && ride.icy !== null && free(controls);
    case "round":
      return ride.mode === "ride" && free(controls);
    case "carve":
      return ride.carving > 0;
    case "switch":
      return ride.spin > 0;
    case "leaf":
      return held.has("leaf");
    case "people":
      // Over their heads, on light legs
      return ride.moon !== null && ride.mode === "air";
    default:
      return false;
  }
}

/** Keys that would make one fall if they were pressed now */
export function perils(ride: Ride): ReadonlySet<Move> {
  const bad = new Set<Move>();
  if (ride.mode !== "ride") return bad;
  if (ride.icy !== null && ride.speed > 1) {
    for (const move of ["slip", "turn"] as const) bad.add(move);
    if (ride.charge >= 1) bad.add("carve");
  }
  if (ride.catching || ride.risk(-ride.side as Side) === "fall") bad.add("turn");
  return bad;
}

/** What a fall comes from, as the moment in which it could have been helped */
export const CAUSE: Record<Why, readonly MomentId[]> = {
  edge: ["change", "early"],
  flat: ["flat"],
  ice: ["ice", "iceAhead"],
  tree: ["tree", "side"],
  tower: ["tree"],
  hut: ["tree"],
  people: ["people"],
  landing: ["landing"],
};

/** Where a fall is practised away; nothing teaches landing alone */
export const REMEDY: Partial<Record<Why, Skill>> = {
  ...({ edge: "turn", flat: "turn", tree: "turn", tower: "turn", hut: "turn" } as const),
  ...({ ice: "ice", people: "slip" } as const),
};

/** What has made one fall, as signs that stay where they are while it is looked at */
export function culprit(why: Why, sight: Sight, edge: Side | null): Mark[] {
  const { ride, trees } = sight;
  const went = Math.atan2(ride.vx, -ride.vz);
  const on = edge ?? ride.side;
  const caught: Mark = { kind: "edge", side: on, tone: "bad", level: 1 };
  const way: Mark = { kind: "arrow", yaw: went, tone: "bad", level: 1 };
  if (why === "edge") return [caught, way];
  if (why === "flat") return [{ kind: "arc", tone: "bad", level: 1 }, caught];
  if (why === "ice") return [caught, ...ride.sheets.filter((s) => Math.hypot(s.x - ride.x, s.z - ride.z) < 22).map((s): Mark => ({ ...s, kind: "band", tone: "bad", level: 0.8 }))];
  if (why === "landing") return [{ kind: "bar", yaw: ride.yaw, tone: "bad", level: 1 }, { ...way, tone: "good" }];
  if (why === "people") {
    const far = (p: Pick<Person, "ride">): number => Math.hypot(p.ride.x - ride.x, p.ride.z - ride.z);
    const [who] = [...sight.people].sort((a, b) => far(a) - far(b));
    return who ? [{ kind: "ring", x: who.ride.x, z: who.ride.z, r: 1.3, tone: "bad", level: 1 }] : [];
  }
  const [thing] = trees(ride.x, ride.z)
    .map((t) => ({ ...nearest(t, ride.x, ride.z), r: t.r }))
    .sort((a, b) => Math.hypot(a.x - ride.x, a.z - ride.z) - Math.hypot(b.x - ride.x, b.z - ride.z));
  return thing ? [{ kind: "ring", x: thing.x, z: thing.z, r: thing.r + 0.7, tone: "bad", level: 1 }] : [];
}

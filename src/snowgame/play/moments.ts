/**
 * What the ride is about to run into, and what it is ripe for: read off the ride at every picture
 * and never changing it. One language for all of it. Green: now, this key. Red: not now, this makes
 * one fall. Amber, and growing: something goes wrong unless one acts, always with the green of what
 * to do. Of all that is found only one thing is asked for at a time: `asked` says which, `signs`
 * what is then drawn, and the words and the lit key follow the same one.
 */
import { CARVE } from "../sim/carve";
import { iceAhead } from "../sim/ice";
import type { Sheet } from "../sim/ice";
import { LOG, logAhead } from "../sim/logs";
import type { Item } from "../sim/course";
import type { Mountain } from "../sim/mountain";
import type { Person } from "../sim/people";
import type { Controls, Ride, Side, Tree, Why } from "../sim/ride";
import type { Skill } from "../sim/skills";
import { nearest } from "../sim/solids";
import { follows } from "../sim/tricks";
import { CHANGE, FLAT } from "../sim/tuning";
import { BRAKE, TURN, steerTo } from "./ahead";
import type { Ahead, Cure } from "./ahead";
import type { Press } from "./encounter";
import type { Move } from "./input";

export type Tone = "good" | "warn" | "bad";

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
  | "switch"
  /** The next move after one: over onto the other edge as the carve is round; round in the air, on
   *  the base, over the tail */
  | "link"
  | "half"
  | "slide"
  | "butter"
  /** A log across the way: over it */
  | "log"
  /** Standing there, because a key is held */
  | "stands";

/** The most pressing first */
export const MOMENTS: readonly MomentId[] = [
  ...(["save", "early", "ice", "landing", "people", "tree", "iceAhead", "log", "side", "flat"] as const),
  ...(["half", "slide", "butter", "link", "change", "round", "fast", "leaf", "carve", "switch", "stands"] as const),
];

export interface Moment {
  id: MomentId;
  tone: Tone;
  /** This is the moment itself, not only its coming */
  ripe: boolean;
  press: Press;
  /** The side it leads to */
  to?: Side;
  marks: Mark[];
  /** Metres of ice still ahead */
  left?: number;
}

/** Everything a moment is read from */
export interface Sight {
  ride: Ride;
  mountain: Pick<Mountain, "piste" | "past" | "height">;
  people: readonly (Pick<Person, "ride" | "awake"> & Partial<Pick<Person, "guide" | "passed">> & { hands?: Partial<Controls> })[];
  trees: (x: number, z: number) => readonly Tree[];
  controls: Controls;
  held: ReadonlySet<Move>;
  can: (skill: Skill) => boolean;
  /** A tap goes on steering by itself: nothing one could let go of; for so many seconds more */
  latched: boolean;
  tap?: number;
  /** What comes if the hands stay as they are */
  ahead: Ahead;
  /** What lies on the snow */
  items?: readonly Item[];
}

export const SEE = {
  /** Metres per second at which one had better brake, and slow enough for ice */
  fast: 12.5,
  ice: 5,
  /** Seconds before it happens in which one is told */
  before: { tree: 1.6, people: 1.8, side: 1.4, flat: 2.2, iceAhead: 2.1 },
  /** Degrees round at which a turn is finished */
  round: 62,
  /** Half a piste as narrow as this is one to drift down, slower than this */
  narrow: 7,
  slow: 8.5,
  /** A swap wants room, the board running straight, and a few good turns before it */
  wide: 12,
  flow: 3,
  /** Metres free ahead for a carve, and how fast one had better be for it */
  free: 26,
  carves: 5,
  /** Metres that the places before and behind a sheet of ice reach, and from where on one that is
   *  met slowly enough says so */
  brakes: 7,
  after: 8,
  slowly: 9,
} as const;

const DEG = 180 / Math.PI;
const clamp = (x: number): number => Math.min(1, Math.max(0, x));
const HOLD = (key: Press["key"]): Press => ({ key, how: "hold" });
const TAP = (key: Press["key"]): Press => ({ key, how: "tap" });
export const FREE: Press = { key: "none", how: "free" };

/** The one thing asked for now */
export const asked = (found: readonly Moment[]): Moment | null => found.find((m) => m.ripe) ?? null;

/** What is drawn on the snow: what belongs to the one thing that is asked for, or, while nothing is,
 *  what one had better not do */
export function signs(found: readonly Moment[]): readonly Mark[] {
  const ask = asked(found);
  if (ask) return ask.marks;
  const marks = found.flatMap((m) => m.marks);
  const red = marks.filter((mark) => mark.tone === "bad");
  return red.length ? red : marks;
}

/** The green of a key: the edge that is good now, or the way to steer, or to be let go into */
export function green({ key }: Press, ride: Ride): Mark[] {
  if (key === "turn") return [{ kind: "edge", side: -ride.side as Side, tone: "good", level: 1 }];
  if (key === "left" || key === "right") return [{ kind: "arrow", yaw: ride.course + (key === "left" ? -0.7 : 0.7), tone: "good", level: 1 }];
  if (key === "none" && ride.icy === null) return [{ kind: "arrow", yaw: ride.downhill, tone: "good", level: 0.8 }];
  return [];
}

const arrow = (side: Side): Press => HOLD(side < 0 ? "left" : "right");

/** Neither braking nor steering */
export const free = ({ steer, crouch }: Controls): boolean => Math.abs(steer) < 0.15 && crouch < 0.3;

/** The three places round a sheet of ice: where one brakes, the ice itself, where one stops */
export function places(sheet: Sheet, before: number = SEE.brakes): { brake: Sheet; ice: Sheet; stop: Sheet } {
  const [sin, cos] = [Math.sin(sheet.yaw), -Math.cos(sheet.yaw)];
  const on = (from: number, long: number): Sheet => ({
    ...sheet,
    x: sheet.x + sin * from,
    z: sheet.z + cos * from,
    long,
  });
  return { brake: on(-before, before), ice: sheet, stop: on(sheet.long, SEE.after) };
}

/** Down in the snow there is one thing to do, or nothing */
function lying({ ride, can }: Sight): Moment[] {
  if (ride.mode !== "fall" || ride.saving <= 0 || !can("fall")) return [];
  return [{ id: "save", tone: "good", ripe: true, press: TAP("help"), marks: [] }];
}

/** How far something has grown that comes in so many seconds and is told so long before */
const grown = (seconds: number, before: number): number => 0.25 + 0.75 * clamp(1 - seconds / before);

function flying({ ride, ahead }: Sight): Moment[] {
  // Up by one's own jump: now it can be turned round
  if (ride.jumped && follows(ride, "help") === "half" && !ahead.landing) {
    return [{ id: "half", tone: "good", ripe: true, press: TAP("help"), marks: [] }];
  }
  if (!ahead.landing || ride.moon || ride.spin > 0) return [];
  const off = ride.yaw - ride.course;
  const askew = Math.abs(off - 2 * Math.PI * Math.round(off / (2 * Math.PI))) * DEG;
  // Backwards is straight as well
  const back: Side = askew < 90 === Math.sin(off) > 0 ? -1 : 1;
  const press = arrow(back);
  const marks: Mark[] = [
    { kind: "arrow", yaw: ride.course, tone: "good", level: 1 },
    { kind: "bar", yaw: ride.yaw, tone: "warn", level: 1 },
  ];
  return [{ id: "landing", tone: "warn", ripe: true, press, marks }];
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
  if (ride.ripe && !ride.changing) return [{ id: "change", tone: "good", ripe: can("turn"), press: TURN, marks: green(TURN, ride) }];
  const found: Moment[] = [];
  const turned = ride.side * ride.heading * DEG;
  if (controls.steer * ride.side > 0.4 && turned > SEE.round && ride.speed > 4 && controls.crouch < 0.3) {
    found.push({ id: "round", tone: "good", ripe: true, press: FREE, marks: green(FREE, ride) });
  }
  // Off the edge and not down yet: the board still slides toward the edge that comes next
  if (free(controls) && ride.risk(to)) {
    const level = clamp((ride.slideTo(to) - CHANGE.safe) / (CHANGE.trip - CHANGE.safe));
    found.push({ id: "change", tone: "bad", ripe: false, press: FREE, marks: [{ kind: "edge", side: to, tone: "bad", level }] });
  }
  return found;
}

function icy({ ride, controls, ahead }: Sight): Moment[] {
  if (ride.icy !== null) {
    const ripe = !!ahead.ice && !free(controls);
    const marks: Mark[] = ripe ? [{ kind: "edge", side: ride.side, tone: "bad", level: 0.45 + 0.55 * ride.slipping }] : [];
    return [{ id: "ice", tone: ripe ? "bad" : "good", ripe, press: FREE, marks, left: ride.icy }];
  }
  if (ride.speed < 1.5 || !ride.sheets.length) return [];
  const band = (sheet: Sheet, tone: Tone, level: number): Mark[] => [{ ...places(sheet).brake, kind: "band", tone, level }];
  // Slow enough, and the strip says so; else it grows until one brakes
  if (ride.speed <= SEE.ice) {
    const next = iceAhead(ride.sheets, ride.x, ride.z, ride.course, SEE.slowly);
    return next ? [{ id: "iceAhead", tone: "good", ripe: false, press: BRAKE, marks: band(next.sheet, "good", 0.9) }] : [];
  }
  const comes = ahead.iceAhead;
  const { before } = SEE;
  if (!comes || comes.speed <= SEE.ice || comes.seconds > before.iceAhead) return [];
  const marks = band(comes.sheet, "warn", grown(comes.seconds, before.iceAhead));
  return [{ id: "iceAhead", tone: "warn", ripe: true, press: BRAKE, marks }];
}

/** What stands or rides in the way, and the end of the piste */
function blocked({ ride, ahead }: Sight): Moment[] {
  const found: Moment[] = [];
  const { before } = SEE;
  const { people, tree, side } = ahead;
  const warns = (id: MomentId, { press: key, to }: Cure, marks: Mark[]): void => {
    // Never the key that would make one fall
    const press = key === TURN && ride.risk(-ride.side as Side) === "fall" ? BRAKE : key;
    found.push({ id, tone: "warn", ripe: true, press, to, marks: [...marks, ...green(press, ride)] });
  };
  if (people && people.seconds < before.people) {
    const { x, z } = people.who;
    warns("people", { press: ride.moon ? TAP("hop") : BRAKE }, [{ kind: "ring", x, z, r: 1.45, tone: "warn", level: grown(people.seconds, before.people) }]);
  }
  if (tree && tree.seconds < before.tree) {
    const { x, z, r, cure } = tree;
    warns("tree", cure, [{ kind: "ring", x, z, r: r + 0.7, tone: "warn", level: grown(tree.seconds, before.tree) }]);
  } else if (side && side.seconds < before.side) warns("side", side.cure, []);
  return found;
}

/** The next move after the one just done, as long as it still belongs to it */
function onward({ ride }: Sight): Moment[] {
  const next = follows(ride, "switch");
  if (next === "slide" || next === "butter") return [{ id: next, tone: "good", ripe: true, press: TAP("switch"), marks: [] }];
  if (!ride.linkable) return [];
  const marks: Mark[] = [{ kind: "edge", side: -ride.side as Side, tone: "good", level: 1 }];
  return [{ id: "link", tone: "good", ripe: true, press: TAP("carve"), marks }];
}

/** A log across the way, and the place before it from where one jumps */
function logs({ ride, items, can }: Sight): Moment[] {
  if (!items || !can("ollie") || !ride.turning || ride.load > 0) return [];
  const log = logAhead(items, ride);
  if (!log || log.seconds > LOG.told) return [];
  const { x, z, yaw } = log.item;
  const [sin, cos] = [Math.sin(yaw), -Math.cos(yaw)];
  const from = ride.speed * LOG.jump[1];
  const ripe = log.seconds < LOG.jump[1] && log.seconds > LOG.jump[0];
  const marks: Mark[] = [{ kind: "band", x: x - sin * from, z: z - cos * from, yaw, long: from * 0.8, wide: LOG.half, tone: ripe ? "good" : "warn", level: 0.9 }];
  return [{ id: "log", tone: "warn", ripe, press: TAP("help"), marks }];
}

/** Everything there is to say about this moment, the most pressing first */
export function moments(sight: Sight): Moment[] {
  const { ride, mountain, can, ahead } = sight;
  if (ride.mode === "fall" || ride.mode === "rise") return lying(sight);
  if (ride.mode === "air") return flying(sight);
  // There no key does any good
  if (ride.icy !== null) return icy(sight);
  const found = [...icy(sight), ...blocked(sight), ...logs(sight), ...onward(sight), ...changing(sight)];
  const danger = found.some((m) => m.tone !== "good");
  if (ride.turning && ahead.flat && ahead.flat.seconds < SEE.before.flat && ride.wavers * FLAT.trips >= FLAT.shakes) {
    const { d, half } = mountain.piste(ride.x, ride.z);
    const back: Side = d > 0 ? -1 : 1;
    // Either side will do, except off the piste
    const out = -ride.side !== back && Math.abs(d) > half * 0.55;
    const { press, to } = steerTo(ride, out ? back : (-ride.side as Side), can) ?? { press: arrow(back), to: back };
    const level = clamp((ride.wavers * FLAT.trips - FLAT.shakes) / (FLAT.trips - FLAT.shakes));
    found.push({ id: "flat", tone: "warn", ripe: true, press, to, marks: [{ kind: "arc", tone: "warn", level }, ...green(press, ride)] });
  }
  if (ride.speed > SEE.fast && ride.carving === 0 && ride.boost === 0 && ride.icy === null) {
    found.push({ id: "fast", tone: "warn", ripe: true, press: BRAKE, marks: [] });
  }
  const { half } = mountain.piste(ride.x, ride.z);
  if (!danger && ride.turning && can("leaf") && half < SEE.narrow && ride.speed < SEE.slow) {
    found.push({ id: "leaf", tone: "good", ripe: true, press: HOLD("leaf"), marks: [] });
  }
  if (!danger && ride.turning && ride.carving === 0) {
    const straight = Math.abs(ride.edge) < 0.2 && Math.abs(ride.heading) < 0.25 && half > SEE.wide;
    // It can be had at any time. It is asked for after a good turn, never before somebody turns at all
    const best = ride.charge >= 1 || (straight && ride.flow > 0 && ride.flow < SEE.flow && ride.speed > SEE.carves);
    if (can("carve") && best && open(sight)) {
      found.push({ id: "carve", tone: "good", ripe: true, press: TAP("carve"), marks: [] });
    }
    if (can("switch") && straight && !ride.switched && ride.flow >= SEE.flow) {
      found.push({ id: "switch", tone: "good", ripe: true, press: TAP("switch"), marks: [] });
    }
  }
  return found.sort((a, b) => MOMENTS.indexOf(a.id) - MOMENTS.indexOf(b.id));
}

/** Room for a carve: wide, nobody and no ice ahead */
function open({ ride, mountain, people }: Sight): boolean {
  if (ride.icy !== null || mountain.piste(ride.x, ride.z).half < 9) return false;
  const far = (CARVE.most + CARVE.gift.most) * 1.6;
  if (iceAhead(ride.sheets, ride.x, ride.z, ride.downhill, far)) return false;
  return !people.some((p) => {
    const gap = ride.z - p.ride.z;
    return p.awake && gap > -1 && gap < SEE.free && Math.abs(p.ride.x - ride.x) < 6;
  });
}

/** Whether what a moment asks for is being done */
export function answered({ id, press, to = 1 }: Moment, { controls, held, ride }: Sight): boolean {
  // Straight on, either side will do; elsewhere only the one that leads away
  if (id === "flat") return Math.abs(controls.steer) > 0.4;
  switch (press.key) {
    case "none":
      return free(controls);
    case "slip":
      return controls.crouch > 0.5;
    case "left":
    case "right":
      return controls.steer < 0 === (press.key === "left") && Math.abs(controls.steer) > 0.4;
    case "carve":
      return ride.carving > 0;
    case "switch":
      return ride.spin > 0;
    case "help":
      return ride.load > 0 || ride.spin > 0 || ride.mode === "air";
    case "hop":
      return ride.mode === "air";
    case "turn":
      return ride.changing || controls.steer * to > 0.4;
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
    case "log":
      return ride.load > 0 || ride.jumped;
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

/** Where a fall is practised away */
export const REMEDY: Partial<Record<Why, Skill>> = {
  ...({ edge: "turn", flat: "turn", tree: "turn", tower: "turn", hut: "turn" } as const),
  ...({ ice: "ice", people: "slip", landing: "ollie" } as const),
};

/** What has made one fall, as signs that stay where they are while it is looked at */
export function culprit(why: Why, sight: Sight, edge: Side | null): Mark[] {
  const { ride, trees } = sight;
  const on = edge ?? ride.side;
  const caught: Mark = { kind: "edge", side: on, tone: "bad", level: 1 };
  if (why === "edge") return [caught];
  if (why === "flat") return [{ kind: "arc", tone: "bad", level: 1 }, caught];
  if (why === "ice") return [caught, ...ride.sheets.filter((s) => Math.hypot(s.x - ride.x, s.z - ride.z) < 22).map((s): Mark => ({ ...s, kind: "band", tone: "bad", level: 0.8 }))];
  if (why === "landing") return [{ kind: "bar", yaw: ride.yaw, tone: "bad", level: 1 }];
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

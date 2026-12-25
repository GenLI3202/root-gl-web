/**
 * Someone about in the valley, on foot or on the bike: how they walk, run, leap and ride, step by
 * step. Pure arithmetic over a `WalkGrid`; what they look like doing it is `stance.ts`.
 *
 * A heading is 0 to the north (-z) and grows to the right. Ground and road are those of the
 * stage one is on: climbing slows, falling away hastens, and a bend is leaned into, wherever it
 * lies.
 */
import type { Vec3 } from "./camera";
import { clamp, lerp, smoothstep } from "./noise";
import { FRESH, WHEEL_RADIUS, atEase, canSprint, stepLegs } from "./ride-power";
import type { Legs } from "./ride-power";
import { shiftPlace, shiftWay } from "./stage";
import type { Road, Shift, Stage } from "./stage";
import { GOES_ON, climbAt, climbOver } from "./step-up";
import type { Climb } from "./step-up";
import { HIP, KNEE } from "./walk";
import type { Ledge, Leg, Step, WalkGrid } from "./walk";

/** What the visitor asks for: ahead and aside as the camera sees it, -1..1 */
export interface Steering {
  forward: number;
  side: number;
  /** Turn the view, -1..1 */
  turn: number;
  run: boolean;
}

export const STANDING: Steering = { forward: 0, side: 0, turn: 0, run: false };

/** What a rover needs to know of the stage it is on */
export type Terrain = Road & Pick<Stage, "grid" | "rideable" | "uphill" | "wayToRoad">;

export interface Leap {
  from: Step;
  to: Step;
  t: number;
  seconds: number;
  y0: number;
  y1: number;
}

export interface Bike {
  at: Step;
  /** Height of the ground under the bottom bracket, and the slope from hub to hub */
  y: number;
  slope: number;
  heading: number;
  speed: number;
  /** How sharply it turns: one over the radius, to the right positive */
  bend: number;
  lean: number;
  /** How far wheels and cranks have turned, in radians */
  rolled: number;
  crank: number;
  /** 0..1 out of the saddle */
  stood: number;
  /** Whether the rider is on the pedals */
  pushing: boolean;
  /** The rider's watts, cadence and what is left for a sprint; kept while the bike stands */
  legs: Legs;
  /** The speed the bends ahead allow, as the rider judges it: evenly, and not metre by metre */
  allows: number;
  /** Seconds for which it still goes round something, before the road leads it again */
  dodge: number;
  /** The side it goes round by meanwhile, 1 the right: held to, or it would dither before a gap */
  round: 1 | -1 | 0;
  /** 0..1, how long the bars have been held over: beside the road a tap is a nudge, no farewell */
  hand: number;
  /** Whether it is being lifted round to the road beside something that stands in its way */
  lifted: boolean;
  /** Where it was when it last got anywhere, and the seconds the rider has pushed on since then */
  got: Step;
  held: number;
  /** The way the rider walks it out of a place it cannot ride out of */
  out: readonly Step[];
  /** The way by which the pedals alone bring it on to the road from beside the cabin, as corners */
  home: readonly Step[];
  /** Whether it pedals there while that way is still being looked for, and until it is taken up */
  waits: boolean;
  /** Seconds of going round things for which it still goes where the hand has aimed it */
  aimed: number;
}

export interface Rover {
  at: Step;
  /** Height of the soles, and how fast they rise or fall when they are off the ground */
  y: number;
  rising: number | null;
  leap: Leap | null;
  /** On the way up a step, down from it or over it */
  climb: Climb | null;
  /** Seconds for which one has pushed on against something that takes the hands to get up on */
  press: number;
  /** Seconds until it is worth looking for a step again, after there was none where one is */
  sees: number;
  heading: number;
  speed: Step;
  /** 0 at a stroll, 1 at a run */
  run: number;
  /** Where in the cycle of two steps one is, 0..1 */
  phase: number;
  /** 0..1, knees still giving under a landing */
  give: number;
  /** The way still to go, when the ground was clicked, and what to turn to in the end */
  way: Leg[];
  face: Vec3 | null;
  bike: Bike;
  /** 0 beside the bike, 1 in the saddle; between the two one is getting on or off */
  seat: number;
  riding: boolean;
  /** Which side of the bike one stands on when off it: 1 its left */
  beside: 1 | -1;
}

/** Metres a second at a stroll and at a run */
const STROLL = 2.1;
const RUN = 4.9;
/** How quickly the pace is taken up and lost, per second, and how fast one turns round */
const TAKE_UP = 8;
const TURN = 9;
/** Seconds of getting on or off the bike */
export const MOUNT_SECONDS = 0.62;
/** The leap: metres a second off the ground, and what pulls one back */
const SPRING = 4.5;
const PULL = 12.5;
/** What a leap clears, and how far it carries */
export const CLEARS = 1.12;
const CARRIES = 3.4;
const HOP = 2.7;
/** So long, in seconds, one goes on pushing before the hands go to an edge over the knee */
const PRESSES = 0.22;
/** Seconds between two looks for a step where there was none: they are the dearest part of all */
const LOOKS_AGAIN = 0.15;
/** What is no higher or lower than this is not worth going aside for */
const EVEN_GROUND = 0.12;
const STRAIGHT = 0.35;
/** Radians aside in which a step is looked for that does not lie straight ahead */
const ASIDES = [0, 0.3, -0.3, 0.6, -0.6, 0.9, -0.9] as const;
/** A step of a way is done this near its end, in metres, if one is as high as it but for so much */
const BESIDE_LEG = 0.5;
const LEVEL = 0.12;
/** So much of what was meant has to be made ahead, or one is held up */
const HELD_UP = 0.5;
/** Metres a second at which the body rises and sinks at most over a kerb or a low step */
const SINKS = 2.2;
/** So little higher than the feet a top may be for one to come down on it out of the air */
const LANDS = 0.2;
/** Room ahead, in metres, for going on without a halt after a step */
const ROOM_ON = 0.5;

const GRAVITY = 9.8;
/** The grade felt from which on one stands up without being asked to */
const STEEP = 0.13;
const BRAKE = 6.5;
/** How quickly one takes in how a bend goes on, per second, how much faster than now one ever thinks
 *  of going, and by how much one has to be too fast to brake at once */
const TAKES_IN = 4;
const ALLOWS_MORE = 3;
const FAR_TOO_FAST = 1.5;
/** Metres a second at which the feet push the bike, back or up a bank too steep to start on */
const ON_FOOT = 0.9;
/** Seconds one keeps to the side taken round something, and radians a second the bike is lifted round */
const DODGE_SECONDS = 0.7;
/** The same against the visitor's own hand, which gets the bike back sooner */
const DODGE_BY_HAND = 0.3;
const TURN_ON_SPOT = 3;
/**
 * Who has pushed for so many seconds without getting further than so many metres walks the bike to
 * the next place with room to turn in: so far away at most, and with so much room about it, or
 * `scant` if need be. A second at a standstill counts for two of going to and fro
 */
const HELD = { seconds: 3.2, within: 1.7, still: 0.3, reach: 18, room: 2.1, scant: 0.9 } as const;
/** Sideways pull one still leans into, in m/s², and the tightest circle, in metres */
const GRIP = 5.6;
const TIGHTEST = 2.3;
/** How far from its middle the road leads the bike with all it has, and where it lets go of it */
const ROAD_LEADS = { firmly: 4.6, last: 7.5 } as const;
/** Radians off the road's own way within which a bike at its end is let out, and not turned round */
const LEAVES = 0.45;
/** Seconds of holding the bars over until the road lets go, and of letting them go until it is back */
const HAND_TAKES = 0.5;
const HAND_GIVES = 0.25;
/** How far ahead on the road one aims, as shares of the usual way */
const AIMS = [1, 0.6, 0.25] as const;
/** Radians off the nose within which the road takes a bike back that is going round something */
const CLEAR_AHEAD = 0.9;
/** Seconds after it last touched something until the road may turn it round altogether */
const TOUCHED = 0.3;
/** Radians off the nose from which on the road lies at one's back */
const AT_ONES_BACK = 1.25;
/** The same for a bike that is lifted round already: beside a wall there is no room for a wide bend */
const LIFTED_TO = 0.4;
/** Metres a second while the road brings in a bike that points across it */
const BROUGHT_IN = 2.8;
/**
 * Whoever sets off beside the cabin with nothing but the pedals is brought on to the road. A thumb
 * that pushes the stick ahead a little askew does not steer yet; one that does has the bike to
 * itself, until it stands again or has rubbed along something for so many seconds
 */
const HOME = {
  askew: 0.22,
  rubs: 1.5,
  /** Metres from the road's middle within which one is on it, and from its end that are hard by it */
  onRoad: 2.4,
  fromEnd: 9,
  /** Radians off the way up the road that still count as going up it */
  up: 1.1,
  /** Metres a second up to which one is only setting off; straight on, and round a sharp corner */
  setsOff: 1.2,
  brisk: 6.5,
  bends: 1.7,
} as const;
/** Radians off the nose from which on it is turned on the spot first, and until when */
const HOME_TURNS = { from: 0.95, to: 0.25 } as const;
/** Metres between two looks whether that way is free: it leads close by the corners of things */
const CLOSELY = 0.07;
/** How far right of the middle one rides */
const LANE = 0.6;
/** From the bottom bracket to the hubs, and to where the front tyre meets something */
const FRONT = 0.59;
const REAR = 0.4;
const NOSE = 0.85;

const wrap = (a: number): number => {
  const full = Math.PI * 2;
  return ((((a + Math.PI) % full) + full) % full) - Math.PI;
};
/** The shorter way round from one heading to another */
export const turnBetween = (from: number, to: number): number => wrap(to - from);
export const headingTo = (from: Step, to: Step): number => Math.atan2(to.x - from.x, from.z - to.z);
export const ahead = (heading: number): Step => ({ x: Math.sin(heading), z: -Math.cos(heading) });
const between = (a: Step, b: Step): number => Math.hypot(b.x - a.x, b.z - a.z);
const along = (at: Step, heading: number, far: number): Step => ({
  x: at.x + Math.sin(heading) * far,
  z: at.z - Math.cos(heading) * far,
});

export function parkedBike(grid: WalkGrid, at: Step, heading: number, y: number): Bike {
  const own = grid.heightAt(at.x, at.z);
  return {
    at, heading, y: Number.isNaN(own) ? y : own, slope: 0, speed: 0, bend: 0, lean: 0, rolled: 0,
    crank: 0.6, stood: 0, pushing: false, legs: FRESH, allows: ALLOWS_MORE, dodge: 0, round: 0, hand: 0,
    lifted: false, got: at, held: 0, out: [], home: [], waits: false, aimed: 0,
  };
}

export function roverAt(grid: WalkGrid, at: Step, heading: number, bike: Bike): Rover {
  return {
    at, y: grid.heightAt(at.x, at.z), rising: null, leap: null, climb: null, press: 0, sees: 0, heading, speed: { x: 0, z: 0 }, run: 0,
    phase: 0, give: 0, way: [], face: null, bike, seat: 0, riding: false, beside: 1,
  };
}

/** Whether nothing about the rover is in motion */
export function atRest(r: Rover): boolean {
  if (r.seat !== (r.riding ? 1 : 0)) return false;
  if (r.riding) {
    const { speed, lean, stood, bend, legs } = r.bike;
    return r.way.length === 0 && Math.abs(speed) < 0.02 && Math.abs(lean) < 0.004 && stood < 0.01 &&
      Math.abs(bend) < 0.004 && legs.cadence === 0 && r.rising === null;
  }
  return r.way.length === 0 && r.face === null && r.rising === null && r.leap === null && r.climb === null && r.give < 0.01 &&
    Math.hypot(r.speed.x, r.speed.z) < 0.02;
}

/** Off the ground: straight up, over whatever low thing lies ahead, or a hop on the bike */
export function leapUp(r: Rover, grid: WalkGrid): Rover {
  if (r.rising !== null || r.leap || r.climb || (r.seat > 0 && r.seat < 1)) return r;
  if (r.riding) return { ...r, rising: HOP };
  const pace = Math.hypot(r.speed.x, r.speed.z);
  const heading = pace > 0.6 ? Math.atan2(r.speed.x, -r.speed.z) : r.heading;
  const way = ahead(heading);
  // On to what is higher than the knee the hands help; at a run one leaps over it if one can
  const up = findStep(grid, r, heading, HIP);
  const to = grid.beyond(r.at, way.x, way.z, CLEARS, CARRIES, r.y);
  if (up && up.y > r.y + KNEE && !(to && pace > STROLL * 1.3)) return stepOver(grid, r, up, pace, true, 0);
  if (!to) return { ...r, rising: SPRING, way: [], face: null };
  const seconds = Math.max(0.72, between(r.at, to) / 4.6);
  const leap = { from: r.at, to, t: 0, seconds, y0: r.y, y1: grid.heightAt(to.x, to.z) };
  return { ...r, leap, heading, way: [], face: null, speed: { x: 0, z: 0 } };
}

/** The step up, down or over something that lies ahead, or a little to either side of it */
function findStep(grid: WalkGrid, r: Rover, heading: number, most: number): Ledge | null {
  let best: Ledge | null = null;
  for (const aside of ASIDES) {
    const way = ahead(heading + aside);
    const found = grid.ledge(r.at, r.y, way.x, way.z, most);
    if (!found) continue;
    // A step up a little to one side before a mere stride straight on over uneven ground; but
    // nobody who is held up by something goes down or over anything far off their way
    if (found.y > r.y + EVEN_GROUND) return found;
    if (Math.abs(aside) > STRAIGHT) continue;
    if (Math.max(r.y - found.y, found.lip - r.y) > EVEN_GROUND) return found;
    best ??= found;
  }
  return best;
}

/**
 * Which way to edge along what holds one up, as a unit vector, when a post stands just where one
 * wants to step up and it goes on beside it; null where there is no such place
 */
function roundPost(grid: WalkGrid, r: Rover, heading: number): Step | null {
  const way = ahead(heading);
  for (const off of [0.3, 0.55]) {
    for (const side of [1, -1]) {
      const at = { x: r.at.x - way.z * off * side, z: r.at.z + way.x * off * side };
      if (Number.isNaN(grid.floorAt(at.x, at.z, r.y))) continue;
      const found = grid.ledge(at, r.y, way.x, way.z, KNEE);
      if (found && found.y > r.y + EVEN_GROUND) return { x: -way.z * side, z: way.x * side };
    }
  }
  return null;
}

/** Begin a step over an edge, `dt` seconds into it; `on` when one means to go on behind it */
function stepOver(grid: WalkGrid, r: Rover, ledge: Ledge, pace: number, on: boolean, dt: number): Rover {
  const way = ahead(headingTo(r.at, ledge.to));
  const further = { x: ledge.to.x + way.x * ROOM_ON, z: ledge.to.z + way.z * ROOM_ON };
  const goes = on && !Number.isNaN(grid.floorAt(further.x, further.z, ledge.y));
  const climb = climbOver(r.at, r.y, ledge, r.phase, Math.min(pace, RUN), goes ? Math.max(STROLL * 0.8, pace * 0.7) : 0,
    (x, z) => grid.soleAt(x, z, ledge.y, 0.45, 0.45));
  return stepClimb({ ...r, press: 0, face: null }, climb, dt);
}

function stepClimb(r: Rover, climb: Climb, dt: number): Rover {
  const t = Math.min(1, climb.t + dt / climb.seconds);
  const { at, y } = climbAt(climb, t);
  const { way, leave } = climb;
  const heading = r.heading + turnBetween(r.heading, Math.atan2(way.x, -way.z)) * Math.min(1, dt * TURN * 1.4);
  const on = { ...r, at, y, heading, run: r.run * Math.max(0, 1 - dt * 5) };
  if (t < 1) return { ...on, climb: { ...climb, t } };
  return {
    ...on, climb: null, speed: { x: way.x * leave, z: way.z * leave },
    // The second foot has just come down, and the next step goes on from there
    phase: leave > 0 ? GOES_ON[climb.lead] : r.phase,
    give: climb.hop && climb.y1 < climb.y0 ? 0.5 : 0,
  };
}

/**
 * One step over the ground and the tops of things, sliding along what is in the way: where it leads
 * and how high the floor there is
 */
function goOn(grid: WalkGrid, r: Rover, dx: number, dz: number): { at: Step; floor: number } {
  // In the air one comes over whatever is lower than the feet, and down on it
  const flies = r.rising !== null;
  const own = flies ? floorUnder(grid, r) : grid.floorAt(r.at.x, r.at.z, r.y);
  let floor = Number.isNaN(own) ? r.y : own;
  // Who has got into something all the same can get out of it any way
  const within = grid.inThing(r.at.x, r.at.z, floor);
  const at = grid.move(r.at, dx, dz, (x, z) => {
    const next = flies ? grid.floorAt(x, z, r.y, LANDS, Infinity) : grid.floorAt(x, z, floor);
    if (Number.isNaN(next) || (!flies && !within && grid.inThing(x, z, next))) return false;
    floor = next;
    return true;
  });
  return { at, floor };
}

/** What lies under somebody, however far down */
const floorUnder = (grid: WalkGrid, { at, y, rising }: Rover): number =>
  grid.floorAt(at.x, at.z, y, rising === null ? KNEE : LANDS, Infinity);

/** How high over the straight line between its ends a leap goes */
const LEAP_RISE = 0.92;

function stepLeap(r: Rover, leap: Leap, dt: number): Rover {
  const t = Math.min(1, leap.t + dt / leap.seconds);
  const at = { x: lerp(leap.from.x, leap.to.x, t), z: lerp(leap.from.z, leap.to.z, t) };
  const y = lerp(leap.y0, leap.y1, t) + 4 * LEAP_RISE * t * (1 - t);
  if (t < 1) return { ...r, at, y, leap: { ...leap, t } };
  const pace = between(leap.from, leap.to) / leap.seconds;
  const way = ahead(r.heading);
  return { ...r, at: leap.to, y: leap.y1, leap: null, give: 0.6, speed: { x: way.x * pace * 0.6, z: way.z * pace * 0.6 } };
}

/** Pace on a clicked way: at a run when it is far, slowly round the bends and to the end */
function wayPace(left: number, off: number): number {
  const most = lerp(STROLL, RUN, smoothstep(5, 9, left));
  return Math.min(most, 0.8 + left * 1.7) * clamp(1.3 - Math.abs(off) * 0.8, 0.3, 1);
}

const wayLeft = (at: Step, way: readonly Step[]): number =>
  way.reduce((sum, step, n) => sum + between(n === 0 ? at : way[n - 1], step), 0);

/** Along a clicked way, exactly: it was found clear, so nothing on it can hold one up */
function followWay(r: Rover, dt: number): Pick<Rover, "at" | "way" | "speed" | "heading"> {
  let { at, way } = r;
  const heading = between(at, way[0]) > 0.02 ? headingTo(at, way[0]) : r.heading;
  const off = turnBetween(r.heading, heading);
  const before = Math.hypot(r.speed.x, r.speed.z);
  const pace = lerp(before, wayPace(wayLeft(at, way), off), Math.min(1, dt * TAKE_UP));
  let go = pace * dt;
  while (way.length > 0 && go > 0) {
    const far = between(at, way[0]);
    if (way[0].steps) break;
    if (far <= go) {
      at = way[0];
      way = way.slice(1);
      go -= far;
    } else {
      at = { x: lerp(at.x, way[0].x, go / far), z: lerp(at.z, way[0].z, go / far) };
      go = 0;
    }
  }
  const dir = ahead(heading);
  return {
    at, way,
    speed: { x: dir.x * pace, z: dir.z * pace },
    heading: r.heading + off * Math.min(1, dt * TURN),
  };
}

/** On foot, `dt` seconds on. `view` is the way the camera looks: ahead is away from it */
export function stepOnFoot(terrain: Terrain, r: Rover, steering: Steering, view: number, dt: number): Rover {
  const { grid } = terrain;
  if (r.leap) return stepLeap(r, r.leap, dt);
  if (r.climb) return stepClimb(r, r.climb, dt);
  const { forward, side, run } = steering;
  const byHand = forward !== 0 || side !== 0;
  let next: Rover = { ...r, give: Math.max(0, r.give - dt * 3.2) };
  let floor: number | null = null;
  if (byHand) {
    const size = Math.min(1, Math.hypot(forward, side));
    const pace = (run ? RUN : STROLL) * size * (1 - 0.6 * r.give);
    const want = view + Math.atan2(side, forward);
    const dir = ahead(want);
    const take = Math.min(1, dt * (r.rising === null ? TAKE_UP : 2));
    const speed = { x: lerp(r.speed.x, dir.x * pace, take), z: lerp(r.speed.z, dir.z * pace, take) };
    const gone = goOn(grid, r, speed.x * dt, speed.z * dt);
    let { at } = gone;
    floor = gone.floor;
    const meant = Math.hypot(speed.x, speed.z) * dt;
    const made = (at.x - r.at.x) * dir.x + (at.z - r.at.z) * dir.z;
    const barred = between(at, { x: r.at.x + speed.x * dt, z: r.at.z + speed.z * dt }) > meant * 0.3;
    if (r.rising === null && meant > 0.004 && barred && made < meant * HELD_UP) {
      const looks = r.sees <= dt;
      const step = looks ? findStep(grid, r, want, HIP) : null;
      const high = step && Math.max(Math.abs(step.y - r.y), step.lip - Math.min(step.y, r.y)) > KNEE;
      if (step && (!high || r.press + dt > PRESSES)) return stepOver(grid, r, step, Math.hypot(r.speed.x, r.speed.z), true, dt);
      next.press = step ? r.press + dt : 0;
      const beside = step || !looks ? null : roundPost(grid, r, want);
      next.sees = !looks ? r.sees - dt : step || beside ? 0 : LOOKS_AGAIN;
      if (beside) at = goOn(grid, r, beside.x * STROLL * 0.7 * dt, beside.z * STROLL * 0.7 * dt).at;
    } else {
      next.press = 0;
      next.sees = 0;
    }
    const held = meant > 0.004 && between(r.at, at) < meant * 0.2;
    next = {
      ...next, at, way: [], face: null,
      speed: held ? { x: speed.x * 0.5, z: speed.z * 0.5 } : speed,
      heading: r.heading + turnBetween(r.heading, want) * Math.min(1, dt * TURN),
    };
  } else if (r.way.length > 0 && r.rising === null) {
    const [{ x, z, steps }, ...rest] = r.way;
    if (steps) {
      const over = grid.ledge(r.at, r.y, x - r.at.x, z - r.at.z, HIP);
      const left = between(r.at, { x, z });
      // The last step came down beside it: what is left is walked, or one would stride to and fro over it
      const there = left < BESIDE_LEG && over && Math.abs(over.y - r.y) < LEVEL &&
        over.lip < Math.max(over.y, r.y) + LEVEL && Math.abs(grid.heightAt(x, z) - r.y) < LEVEL;
      if (over && !there && between(r.at, over.to) < left + 0.3) {
        return stepOver(grid, r, over, Math.hypot(r.speed.x, r.speed.z), rest.length > 0, dt);
      }
    }
    // Over all the edges on the way there it is one like any other
    next = { ...next, ...followWay(steps ? { ...r, way: [{ x, z }, ...rest] } : r, dt) };
  } else {
    const keep = Math.max(0, 1 - dt * (r.rising === null ? TAKE_UP : 0.6));
    const speed = { x: r.speed.x * keep, z: r.speed.z * keep };
    const still = Math.hypot(speed.x, speed.z) < 0.05;
    const gone = still ? null : goOn(grid, r, speed.x * dt, speed.z * dt);
    floor = gone && gone.floor;
    next = {
      ...next,
      at: gone ? gone.at : r.at,
      speed: still ? { x: 0, z: 0 } : speed,
    };
    if (r.face) {
      const off = turnBetween(r.heading, headingTo(r.at, { x: r.face[0], z: r.face[2] }));
      next.heading = r.heading + off * Math.min(1, dt * 6);
      if (Math.abs(off) < 0.015) next.face = null;
    }
  }
  return settleFoot(r, next, floor ?? floorUnder(grid, { ...next, y: r.y, rising: r.rising }), dt);
}

/** Height, pace and the cycle of the steps after a move on to ground so high */
function settleFoot(before: Rover, r: Rover, ground: number, dt: number): Rover {
  const moved = between(before.at, r.at);
  const pace = moved / Math.max(dt, 1e-4);
  const run = lerp(before.run, smoothstep(2.5, 4.2, pace), Math.min(1, dt * 7));
  const phase = (before.phase + moved / lerp(1.42, 2.55, run)) % 1;
  const floor = Number.isNaN(ground) ? before.y : ground;
  if (before.rising !== null) {
    const rising = before.rising - PULL * dt;
    const y = before.y + (before.rising + rising) * 0.5 * dt;
    if (y > floor || rising > 0) return { ...r, run, phase, y, rising };
    return { ...r, run, phase, y: floor, rising: null, give: clamp(-rising / 6.5, 0.2, 0.8) };
  }
  // On from a cell to the next the ground is a step: the body takes it in its stride
  const falls = Math.max(SINKS, pace * 1.3) * dt;
  const y = before.y + clamp((floor - before.y) * Math.min(1, dt * 14), -falls, falls);
  return { ...r, run, phase, y };
}

/** Where one gets off: at the bike's left, or its right, or wherever there is room */
export function besideBike(grid: WalkGrid, bike: Bike): { at: Step; side: 1 | -1 } | null {
  for (const side of [1, -1] as const) {
    const at = along(along(bike.at, bike.heading - (side * Math.PI) / 2, 0.52), bike.heading, -0.08);
    if (grid.canStand(at.x, at.z)) return { at, side };
  }
  const near = grid.nearest(bike.at.x, bike.at.z, 2.5);
  return near && { at: near, side: 1 };
}

/** Swing a leg over; the bike has to be at hand */
export function getOn(r: Rover): Rover {
  if (r.riding || r.seat > 0 || r.rising !== null || r.leap || r.climb) return r;
  const off = turnBetween(r.bike.heading, headingTo(r.bike.at, r.at));
  return { ...r, riding: true, way: [], face: null, speed: { x: 0, z: 0 }, beside: off < 0 ? 1 : -1 };
}

export function getOff(r: Rover, grid: WalkGrid): Rover {
  if (!r.riding || r.seat < 1 || r.rising !== null) return r;
  const spot = besideBike(grid, r.bike);
  if (!spot) return r;
  return {
    ...r, riding: false, way: [], beside: spot.side, at: spot.at, heading: r.bike.heading,
    y: grid.heightAt(spot.at.x, spot.at.z), speed: { x: 0, z: 0 }, run: 0,
    bike: {
      ...r.bike, speed: 0, bend: 0, lean: 0, stood: 0, pushing: false, legs: atEase(r.bike.legs),
      lifted: false, held: 0, out: [], home: [], waits: false, aimed: 0,
    },
  };
}

interface Course {
  /** How sharply to turn, to the right positive */
  bend: number;
  /** Speed the bend ahead allows */
  most: number;
  /** 0..1, how firmly the road leads */
  firm: number;
  /** How far off the nose the place is that it leads to, in radians, to the right positive */
  turn: number;
}

/**
 * Where the road wants the bike to go: to a point of its own lane a little way ahead. Whoever
 * pedals near it need not aim well: they are brought on to it, toward the end they point to more
 * or less. At an end of the road they are turned back into it, unless they plainly ride out;
 * a hand (`side`) that turns the bars toward the road does not mean to leave it.
 */
export function roadCourse(terrain: Terrain, bike: Bike, side = 0): Course {
  const free = { bend: 0, most: Infinity, firm: 0, turn: 0 };
  const near = terrain.nearestRoad(bike.at.x, bike.at.z);
  if (near.distance > ROAD_LEADS.last) return free;
  const here = terrain.roadAt(near.s);
  const own = Math.atan2(here.dirX, -here.dirZ);
  const off = Math.abs(turnBetween(own, bike.heading));
  const length = terrain.roadLength();
  const look = clamp(bike.speed * 0.75, 2.6, 7) + 0.6 * near.distance;
  const ends = (way: number): boolean => near.s + way * look < 0 || near.s + way * look > length;
  let way = off < Math.PI / 2 ? 1 : -1;
  let askew = way === 1 ? off : Math.PI - off;
  if (ends(way)) {
    const back = turnBetween(bike.heading, headingTo(bike.at, terrain.roadAt(near.s - way * look)));
    if ((askew < LEAVES && side * back <= 0) || ends(-way)) return free;
    way = -way;
    askew = Math.PI - askew;
  }
  // To the right of the middle, whichever way one goes; where something stands before that place,
  // to a nearer one. The road beyond a fence leads nobody into the fence
  const lane = AIMS.map((share) => {
    const point = terrain.roadAt(near.s + way * look * share);
    return { x: point.x - point.dirZ * LANE * way, z: point.z + point.dirX * LANE * way };
  }).find((place) => openTo(terrain, bike.at, place));
  if (!lane) return free;
  const turn = turnBetween(bike.heading, headingTo(bike.at, lane));
  // What lies at one's back is turned to as sharply as one can, not in a wide sweep past it
  const far = Math.max(1.5, lerp(between(bike.at, lane), TIGHTEST * 2, smoothstep(0.7, 1.2, Math.abs(turn))));
  let sharpest = 0;
  for (let step = 2; step <= 14; step += 3) {
    const a = terrain.roadAt(clamp(near.s + way * (step - 1.5), 0, length));
    const b = terrain.roadAt(clamp(near.s + way * (step + 1.5), 0, length));
    const bent = Math.abs(wrap(Math.atan2(b.dirX, -b.dirZ) - Math.atan2(a.dirX, -a.dirZ))) / 3;
    // What is still far off leaves time to slow down
    sharpest = Math.max(sharpest, bent * (1 - Math.max(0, step - 8) * 0.04));
  }
  return {
    bend: (2 * Math.sin(clamp(turn, -1.4, 1.4))) / far,
    most: Math.min(
      sharpest > 0.01 ? Math.sqrt(GRIP / sharpest) : Infinity,
      askew > LEAVES ? lerp(9, BROUGHT_IN, smoothstep(LEAVES, 1.3, askew)) : Infinity
    ),
    firm: 1 - smoothstep(ROAD_LEADS.firmly, ROAD_LEADS.last, near.distance),
    turn,
  };
}

/**
 * Whether a bike can go on from here the way it points, or back. Only the end that goes first
 * counts, and it may hang over a kerb: the other one may have swung over something while the bike
 * was turned on the spot, and must not hold it there
 */
function rolls(terrain: Terrain, at: Step, heading: number, back = false): boolean {
  const first = along(at, heading, back ? -NOSE : NOSE);
  return rollsAt(terrain, at.x, at.z) && terrain.grid.canStand(first.x, first.z) &&
    terrain.rideable(first.x, first.z);
}

const rollsAt = (terrain: Terrain, x: number, z: number): boolean =>
  terrain.grid.canRoll(x, z) && terrain.rideable(x, z);

/** The same for one that is pushed, over a kerb or steps */
const pushesAt = (terrain: Terrain, x: number, z: number): boolean =>
  terrain.grid.canStand(x, z) && terrain.rideable(x, z);

/** Out of a place no bike should be in, over any ground one can stand on */
const getsOut = (terrain: Terrain, from: Step, to: Step): boolean =>
  !rollsAt(terrain, from.x, from.z) && terrain.grid.canStand(to.x, to.z);

/** Whether nothing lies between a bike and a place a few metres off: a fence, say */
function openTo(terrain: Terrain, from: Step, to: Step, goes = rollsAt, every = 0.3): boolean {
  const steps = Math.ceil(between(from, to) / every);
  for (let n = 1; n <= steps; n += 1) {
    if (!goes(terrain, lerp(from.x, to.x, n / steps), lerp(from.z, to.z, n / steps))) return false;
  }
  return true;
}

/** How far ahead, in metres, a way round has to be free before it is taken */
const FREE_AHEAD = [0.1, 0.25, 0.4] as const;

/**
 * The least turn after which a bike held up here can roll on, by the side it has begun to go round
 * if there is one; null where there is none
 */
function wayRound(terrain: Terrain, at: Step, heading: number, begun: Bike["round"]): number | null {
  const sides = begun === 0 ? [1, -1] : [begun];
  for (let turn = 0.15; turn < Math.PI; turn += 0.2) {
    for (const side of sides) {
      const way = heading + side * turn;
      if (FREE_AHEAD.every((far) => rolls(terrain, along(at, way, far), way))) return side * (turn + 0.1);
    }
  }
  return begun === 0 ? null : wayRound(terrain, at, heading, 0);
}

/** Whether a bike has so much room here, in metres, to nearly every side */
function hasRoom(terrain: Terrain, at: Step, room: number): boolean {
  let open = 0;
  for (let k = 0; k < 8; k += 1) {
    if (openTo(terrain, at, along(at, (k * Math.PI) / 4, room))) open += 1;
  }
  return open >= 7;
}

/**
 * The way on foot out of a place where the bike is held: to where it can be ridden again, the
 * nearer the better, and the nearer to the road if there is one about. Over steps and rough ground
 * one can walk it, but not where no bike is let in. Empty where there is no such way
 */
function wayOut(terrain: Terrain, at: Step): Step[] {
  const price = (place: Step): number => {
    if (between(at, place) < HELD.within || !rollsAt(terrain, place.x, place.z)) return Infinity;
    if (!hasRoom(terrain, place, HELD.scant)) return Infinity;
    const road = Math.min(HELD.reach, terrain.nearestRoad(place.x, place.z).distance);
    // Where there is only just room, only if there is nothing better near
    return road + (hasRoom(terrain, place, HELD.room) ? 0 : HELD.reach);
  };
  return terrain.grid.wayTo(at, price, terrain.rideable, HELD.reach) ?? [];
}

/**
 * Whether the road leads the bike from here on by itself. Who comes on to it is brought round to go
 * up it, and not back down to the cabin; so is who sets off across it, or down it hard by its end.
 * Who rides down it, or sets off down it from farther up, goes the way they point
 */
function roadHasIt(terrain: Terrain, bike: Bike, course: Course): boolean {
  const { distance, s } = terrain.nearestRoad(bike.at.x, bike.at.z);
  const { dirX, dirZ } = terrain.roadAt(s);
  const off = Math.abs(turnBetween(Math.atan2(dirX, -dirZ), bike.heading));
  if (bike.home.length === 0 && distance < HOME.onRoad) {
    if (bike.speed > HOME.setsOff) return true;
    if (off > Math.PI - HOME.up) return course.firm > 0.5 && s > HOME.fromEnd;
  }
  return course.firm > 0.9 && Math.abs(course.turn) < HOME_TURNS.from && off < HOME.up;
}

interface Lead {
  bend: number;
  most: number;
  turn: number;
  /** The place it is led to for now, with nothing between */
  goal: Step;
  /** Over a kerb it is pushed: there is no even way out of where it is */
  pushed: boolean;
  home: readonly Step[];
}

const toward = (from: Step, to: Step, share: number): Step => ({
  x: lerp(from.x, to.x, share),
  z: lerp(from.z, to.z, share),
});

/** Whether somebody has just been by the first corner of a way, and goes to the second */
const passed = (at: Step, first: Step, second: Step): boolean =>
  between(at, first) < 0.8 || (between(at, first) < 2.5 &&
  (at.x - first.x) * (second.x - first.x) + (at.z - first.z) * (second.z - first.z) > 0);

/** Along the way to the road: toward a place a little way on, slowly round the corners */
function homeCourse(terrain: Terrain, bike: Bike, way: readonly Step[]): Lead | null {
  let home = way;
  // Round a tight corner one goes to its very tip, until what comes next lies open
  const onward = (to: Step): boolean => {
    const step = toward(bike.at, to, Math.min(1, 1.4 / between(bike.at, to)));
    return openTo(terrain, bike.at, step, pushesAt, CLOSELY);
  };
  while (home.length > 1 && passed(bike.at, home[0], home[1]) &&
    (between(bike.at, home[0]) < 0.12 || onward(home[1]))) home = home.slice(1);
  const look = clamp(bike.speed * 0.7, 1.4, 4.5);
  const near = between(bike.at, home[0]);
  let goal = near > look ? toward(bike.at, home[0], look / near) : home[0];
  if (near < look && home.length > 1) {
    const on = Math.min(1, (look - near) / between(home[0], home[1]));
    const past = toward(home[0], home[1], on);
    if (openTo(terrain, bike.at, past, rollsAt, CLOSELY)) goal = past;
  }
  const pushed = !openTo(terrain, bike.at, goal, rollsAt, CLOSELY);
  if (pushed && !openTo(terrain, bike.at, goal, pushesAt, CLOSELY)) return null;
  const turn = turnBetween(bike.heading, headingTo(bike.at, goal));
  const corner = home.length > 1
    ? Math.abs(turnBetween(headingTo(bike.at, home[0]), headingTo(home[0], home[1])))
    : 0;
  const round = lerp(HOME.brisk, HOME.bends, smoothstep(0.25, 1.3, corner));
  return {
    bend: (2 * Math.sin(clamp(turn, -1.4, 1.4))) / Math.max(1, Math.min(between(bike.at, goal), look)),
    most: Math.min(
      Math.sqrt(round * round + 5 * Math.max(0, near - 1)),
      lerp(HOME.brisk, HOME.bends, smoothstep(0.2, 1, Math.abs(turn)))
    ),
    turn,
    goal,
    pushed,
    home,
  };
}

/** In the saddle, `dt` seconds on */
export function stepRiding(terrain: Terrain, r: Rover, steering: Steering, dt: number): Rover {
  const { grid } = terrain;
  const { bike } = r;
  const byHand = steering.forward !== 0 || steering.side !== 0;
  let way = byHand ? [] : r.way;
  while (way.length > 0 && between(bike.at, way[0]) < (way.length > 1 ? 1.4 : 0.7)) way = way.slice(1);
  const course = roadCourse(terrain, bike, steering.side);
  const steers = Math.abs(steering.side) > HOME.askew;
  const still = steering.forward <= 0 && Math.abs(bike.speed) < 0.05;
  let aimed = steers ? HOME.rubs : still ? 0 : Math.max(0, bike.aimed - (bike.dodge > 0 ? dt : 0));
  let lead: Lead | null = null;
  // Kept over a moment in which nothing leads there, or the road would take it back where it stands
  let home: readonly Step[] = [];
  let waits = false;
  // Help that was waited for finds the bike at speed: it slows down before it is led
  let brakes = false;
  if (steering.forward > 0 && aimed === 0 && way.length === 0 && terrain.wayToRoad &&
    !roadHasIt(terrain, bike, course)) {
    home = bike.home;
    lead = home.length > 0 && bike.out.length === 0 ? homeCourse(terrain, bike, home) : null;
    const found = lead || bike.out.length > 0 ? null : terrain.wayToRoad(bike.at);
    brakes = bike.waits && bike.speed > HOME.setsOff + 0.3 && !!found?.length;
    waits = brakes || found?.length === 0;
    if (found && found.length > 0 && !brakes) lead = homeCourse(terrain, bike, found);
  }
  // Once the way to the road is free again and lies before the nose, the road has it back at once
  // (against the hand it goes round for a shorter time, all of which counts as having touched)
  const touched = steering.side * bike.round < 0 ? 0 : DODGE_SECONDS - TOUCHED;
  const dodging = !lead && bike.dodge > 0 &&
    (course.firm < 0.3 || (Math.abs(course.turn) > CLEAR_AHEAD && bike.dodge > touched));
  // With the road at one's back one slows down and lifts the bike round on the spot: a bend that
  // wide would lead into whatever stands beside the road
  const about = lead
    ? Math.abs(lead.turn) > (bike.lifted ? HOME_TURNS.to : HOME_TURNS.from)
    : !dodging && way.length === 0 && steering.forward > 0 && course.firm > 0.3 &&
    Math.abs(course.turn) > (bike.lifted ? LIFTED_TO : AT_ONES_BACK) && steering.side * course.turn >= 0;
  const v = bike.speed;
  const tight = Math.min(1 / TIGHTEST, GRIP / Math.max(0.1, v * v));

  const allows = course.most < v - FAR_TOO_FAST
    ? course.most
    : lerp(bike.allows, Math.min(course.most, Math.max(0, v) + ALLOWS_MORE), Math.min(1, dt * TAKES_IN));
  const hand = clamp(bike.hand + (steering.side !== 0 ? dt / HAND_TAKES : -dt / HAND_GIVES), 0, 1);
  let bend = steering.side * tight;
  let most = Infinity;
  const pushing = steering.forward > 0 || way.length > 0;
  if (way.length > 0) {
    const turn = turnBetween(bike.heading, headingTo(bike.at, way[0]));
    const far = Math.max(1.5, between(bike.at, way[0]));
    bend = (2 * Math.sin(clamp(turn, -1.5, 1.5))) / Math.min(far, 5);
    most = Math.max(1.4, Math.min(wayLeft(bike.at, way) * 1.1, 8)) * clamp(1.4 - Math.abs(turn), 0.3, 1);
  } else if (lead) {
    bend = lead.bend;
    most = lead.most;
  } else {
    const led = dodging ? 0 : course.firm;
    const firm = led * (1 - Math.min(1, Math.abs(steering.side) * 1.3) * smoothstep(0.15, 0.9, hand));
    bend = lerp(bend, course.bend, firm);
    most = firm > 0.5 ? allows : Infinity;
  }
  if (brakes) most = Math.min(most, HOME.setsOff);
  bend = clamp(bend, -tight, tight);
  // Neither the hand nor the road turns it back into what it is going round
  const round = dodging ? bike.round : 0;
  const against = (side: number): boolean => side * round < 0;
  if (against(bend)) bend = 0;
  if (about) {
    bend = 0;
    most = Math.min(most, 0.6);
  }

  // Watts against slope, air and ground
  const onRoad = terrain.nearestRoad(bike.at.x, bike.at.z).distance < 2;
  const felt = bike.slope * (terrain.uphill ?? 1);
  const up = pushing && ((steering.run && canSprint(bike.legs)) || felt > STEEP);
  const { legs, gain: pushed } = stepLegs(bike.legs, {
    speed: Math.max(0, v), grade: felt, pushing, sprint: steering.run, stood: up, most, grass: !onRoad,
  }, dt);
  let gain = pushed;
  if (steering.forward < 0 || (!pushing && way.length === 0 && r.way.length > 0)) gain -= BRAKE;
  if (v > most) gain = Math.min(gain, -Math.min(BRAKE, (v - most) * 5));
  // Too steep to start on the pedals: a foot on the ground helps, as slowly as one walks
  if (pushing && steering.forward >= 0 && v < ON_FOOT) gain = Math.max(gain, (ON_FOOT - v) * 4);
  let speed = Math.max(0, v + gain * dt);
  // From a standstill the feet push it back, to get away from the water or a wall
  if (steering.forward < 0 && v < 0.05) speed = Math.max(-ON_FOOT, Math.min(0, v) - dt * 2.5);
  else if (v < 0) speed = Math.min(0, v + dt * 4);
  // Nobody rolls backward or away: feet down
  if (!pushing && speed > 0 && speed < 0.5 && bike.slope > -0.05) speed = Math.max(0, speed - dt * 1.5);

  let heading = bike.heading + bend * speed * dt;
  const turnTo = lead ? lead.turn : course.turn;
  if (about && speed < 0.9) heading += clamp(turnTo, -dt * TURN_ON_SPOT, dt * TURN_ON_SPOT);
  // As good as standing, one lifts the bike round
  if (!about && !lead && speed >= 0 && speed < 0.9 && steering.side !== 0 && !against(steering.side)) {
    heading += steering.side * 1.7 * dt * (1 - speed / 0.9) * smoothstep(0, 0.7, hand);
  }
  // Held for good otherwise: one walks it out, as long as one goes on pushing
  const got = between(bike.at, bike.got) > HELD.within || !pushing || steering.forward < 0;
  // On the way to the road going to and fro is no being held yet: it is turning round
  let held = got ? 0 : bike.held + (Math.abs(v) < HELD.still ? 2 : lead ? 0.5 : 1) * dt;
  let walked = steering.forward > 0 ? bike.out : [];
  if (walked.length === 0 && held > HELD.seconds && steering.forward > 0) {
    walked = wayOut(terrain, bike.at);
    aimed = 0;
    held = 0;
  }
  if (walked.length > 0) {
    held = 0;
    heading = bike.heading;
    speed = Math.min(ON_FOOT, Math.max(0, v) + 2.5 * dt);
  }
  let at = along(bike.at, heading, speed * dt);
  let dodge = Math.max(0, bike.dodge - dt);
  let by: Bike["round"] = dodge > 0 ? bike.round : 0;
  let lifted = about && (bike.lifted || lead !== null);
  const out = getsOut(terrain, bike.at, at);
  if (walked.length > 0) {
    // The nose follows the way a little ahead: its corners are those of the grid
    const turn = turnBetween(heading, headingTo(bike.at, walked[Math.min(2, walked.length - 1)]));
    heading += clamp(turn, -dt * TURN_ON_SPOT, dt * TURN_ON_SPOT);
    // It is turned first and then pushed, and set down exactly where the way was found clear
    const left = between(bike.at, walked[0]);
    if (Math.abs(turn) > 0.5) speed = 0;
    const go = Math.min(left, speed * dt);
    at = left > 0 ? {
      x: lerp(bike.at.x, walked[0].x, go / left), z: lerp(bike.at.z, walked[0].z, go / left),
    } : bike.at;
    if (left - go < 0.01) walked = walked.slice(1);
    dodge = 0;
    by = 0;
  } else if (!out && speed < 0 && !rolls(terrain, at, heading, true)) {
    at = bike.at;
    speed = 0;
  } else if (!out && lead && !about && !rolls(terrain, at, heading)) {
    // Something before the nose: it is turned to where the way is clear, and pushed on past that
    speed = Math.min(speed, ON_FOOT);
    heading += clamp(turnTo, -dt * TURN_ON_SPOT, dt * TURN_ON_SPOT);
    // Straight to where nothing lies between: the nose may still point a little beside it
    const left = Math.max(0.01, between(bike.at, lead.goal));
    const go = Math.abs(turnTo) < 0.3 ? Math.min(1, (speed * dt) / left) : 0;
    const on = toward(bike.at, lead.goal, go);
    const goes = lead.pushed ? pushesAt : rollsAt;
    at = grid.move(bike.at, on.x - bike.at.x, on.z - bike.at.z, (x, z) => goes(terrain, x, z));
    // Past the tip of a corner that is thinner than a look: the way beyond it was found clear
    if (go > 0 && between(bike.at, at) < 1e-4) at = on;
    lifted = true;
  } else if (!out && about && !rolls(terrain, at, heading)) {
    // Something before the nose while it is lifted round to the road, which is in plain reach: it
    // is lifted on where it stands. Going round that thing would turn it back as fast
    at = bike.at;
    speed = Math.min(speed, 0.6);
    lifted = true;
  } else if (!out && speed > 0 && !rolls(terrain, at, heading)) {
    // Along what is in the way, to the side where there is less of it
    const turn = wayRound(terrain, bike.at, heading, by);
    at = bike.at;
    if (turn === null) {
      // Nowhere to turn: the feet push it back a little, and it is tried again from there
      const back = along(bike.at, heading, -ON_FOOT * dt);
      if (pushing && rolls(terrain, back, heading, true)) at = back;
      speed = 0;
      way = [];
    } else {
      by = turn > 0 ? 1 : -1;
      dodge = steering.side * by < 0 ? DODGE_BY_HAND : DODGE_SECONDS;
      heading += clamp(turn, -dt * TURN_ON_SPOT, dt * TURN_ON_SPOT);
      speed = Math.min(speed, Math.max(0.8, v - dt * 9));
      const on = along(bike.at, heading, speed * dt);
      if (rolls(terrain, on, heading)) at = on;
    }
  }
  const front = along(at, heading, FRONT);
  const rear = along(at, heading, -REAR);
  const level = (p: Step): number => {
    const y = grid.heightAt(p.x, p.z);
    return Number.isNaN(y) ? bike.y : y;
  };
  const [yf, yr] = [level(front), level(rear)];
  const ease = Math.min(1, dt * 10);
  const slope = lerp(bike.slope, (yf - yr) / (FRONT + REAR), ease);
  const ground = lerp(yr, yf, REAR / (FRONT + REAR));
  const y = Math.abs(ground - bike.y) > 1.5 ? ground : lerp(bike.y, ground, Math.min(1, dt * 16));
  const eased = lerp(bike.bend, speed > 0.05 ? bend : 0, Math.min(1, dt * 6));
  const next: Bike = {
    at, heading, y, slope, speed,
    bend: Math.abs(eased) < 1e-4 ? 0 : eased,
    lean: lerp(bike.lean, Math.atan((speed * speed * eased) / GRAVITY), Math.min(1, dt * 6)),
    rolled: bike.rolled + (speed * dt) / WHEEL_RADIUS,
    crank: bike.crank + (legs.cadence / 60) * dt * Math.PI * 2,
    stood: lerp(bike.stood, up && legs.cadence > 0 && speed > 1 ? 1 : 0, Math.min(1, dt * 4)),
    pushing,
    legs,
    allows,
    dodge,
    round: by,
    hand,
    lifted,
    got: got ? bike.at : bike.got,
    held,
    out: walked,
    home: lead?.home ?? home,
    waits,
    aimed,
  };
  let { rising } = r;
  let lift = Math.max(0, r.y - bike.y);
  if (rising !== null) {
    const after = rising - PULL * dt;
    lift += (rising + after) * 0.5 * dt;
    rising = lift > 0 || after > 0 ? after : null;
    lift = Math.max(0, lift);
  }
  return { ...r, bike: next, way, at, heading, y: y + (rising === null ? 0 : lift), rising, speed: { x: 0, z: 0 } };
}

/** What the board on the bars shows */
export interface RideReading {
  /** Metres a second, rise over run, watts, turns of the cranks a minute */
  speed: number;
  grade: number;
  watts: number;
  cadence: number;
  /** 0..1 left for a sprint, and whether it ran out and is not back yet */
  reserve: number;
  spent: boolean;
}

/** Metres to either side of the bike over which its grade is told */
const GRADE_REACH = 5;

/** The grade the legs feel over the ten metres about the bike: along the road, or the way it points */
function gradeAbout(terrain: Terrain, { at, heading, slope }: Bike): number {
  const near = terrain.nearestRoad(at.x, at.z);
  const here = terrain.roadAt(near.s);
  const way = here.dirX * Math.sin(heading) - here.dirZ * Math.cos(heading) < 0 ? -1 : 1;
  const place = (far: number): Step => near.distance < 2.5
    ? terrain.roadAt(clamp(near.s + way * far, 0, terrain.roadLength()))
    : along(at, heading, far);
  const [front, rear] = [place(GRADE_REACH), place(-GRADE_REACH)];
  const rise = terrain.grid.heightAt(front.x, front.z) - terrain.grid.heightAt(rear.x, rear.z);
  const far = between(front, rear);
  return (Number.isNaN(rise) || far < GRADE_REACH ? slope : rise / far) * (terrain.uphill ?? 1);
}

export function rideReading(terrain: Terrain, { bike }: Rover): RideReading {
  const { watts, cadence, reserve, spent } = bike.legs;
  return { speed: Math.max(0, bike.speed), grade: gradeAbout(terrain, bike), watts, cadence, reserve, spent };
}

/** The longest piece of time anybody is moved by at once: few pictures a second go the same line */
const STEP = 1 / 30;

/** Everything `dt` seconds on */
export function stepRover(terrain: Terrain, r: Rover, steering: Steering, view: number, dt: number): Rover {
  if (r.riding && r.seat < 1) return { ...r, seat: Math.min(1, r.seat + dt / MOUNT_SECONDS) };
  if (!r.riding && r.seat > 0) return { ...r, seat: Math.max(0, r.seat - dt / MOUNT_SECONDS) };
  const pieces = Math.max(1, Math.ceil(dt / STEP - 1e-6));
  let on = r;
  for (let n = 0; n < pieces; n += 1) {
    on = r.riding ? stepRiding(terrain, on, steering, dt / pieces) : stepOnFoot(terrain, on, steering, view, dt / pieces);
  }
  return on;
}

/** The same rover in the same motion, as another stage tells it */
export function shiftRover(r: Rover, shift: Shift): Rover {
  const { turn, move } = shift;
  const { bike } = r;
  return {
    ...r,
    at: shiftPlace(shift, r.at),
    y: r.y + move[1],
    heading: r.heading + turn,
    speed: shiftWay(shift, r.speed),
    way: [],
    face: null,
    leap: null,
    climb: null,
    bike: {
      ...bike, at: shiftPlace(shift, bike.at), y: bike.y + move[1], heading: bike.heading + turn,
      got: shiftPlace(shift, bike.got), out: bike.out.map((step) => shiftPlace(shift, step)),
      home: [], waits: false,
    },
  };
}

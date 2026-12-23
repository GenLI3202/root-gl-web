/**
 * Who is about in the valley, by the cabin's clock and the weather: the neighbour walks a
 * round on the west bank, takes the bike up the road, climbs the boulder, shoots at the
 * hoop on the gable or reads on the porch, the rower takes the boat out. Nobody is in a hurry:
 * whatever they do, they rest longer than they move, and the valley is still in between. Pure
 * arithmetic; no three.js here.
 */
import { roadAt, roadPath } from "./terrain";
import type { Sky } from "./weather";

export type Pastime = "home" | "walk" | "ride" | "read" | "climb" | "shoot";

export interface Residents {
  /** What the neighbour is doing */
  neighbour: Pastime;
  /** The rower takes the boat out onto the lake and back */
  rowing: boolean;
}

const within = (hour: number, from: number, to: number): boolean => hour >= from && hour < to;

/**
 * The day by Munich's clock (hours, 0..24): a walk after breakfast, a ride before lunch and
 * another in the afternoon with the boulder in between, a few shots at the hoop before the
 * first ride and after the second, a walk in the evening and a last turn at nine, and a
 * book on the porch over lunch and from eight to nine; the boat goes out mid-morning and
 * late afternoon. Nobody rides in fog, rain or snow, nobody climbs snowed-up rock, and in
 * the rain the day is spent reading under the porch roof.
 */
export function residentsAt(hour: number, sky: Sky): Residents {
  if (sky === "rain") {
    return { neighbour: within(hour, 8, 21) ? "read" : "home", rowing: false };
  }
  const riding = within(hour, 10, 12) || within(hour, 15.5, 17.5);
  const walking =
    within(hour, 7, 9.5) ||
    within(hour, 13.5, 14.25) ||
    within(hour, 18, 20) ||
    within(hour, 21, 22);
  const climbing = within(hour, 14.25, 15.5);
  const shooting = within(hour, 9.5, 10) || within(hour, 17.5, 18);
  const reading = within(hour, 12, 13.5) || within(hour, 20, 21);
  const rowing = within(hour, 8, 11.5) || within(hour, 14.5, 18.5);
  const fair = sky === "clear";
  const neighbour: Pastime = riding
    ? fair ? "ride" : "walk"
    : walking ? "walk"
    : climbing ? (sky === "snow" ? "read" : "climb")
    : shooting ? "shoot"
    : reading ? "read" : "home";
  return { neighbour, rowing: rowing && sky !== "snow" };
}

/** Seconds the climber holds on with both hands, and then shakes one arm out */
const CLIMB_HOLD = 11;
const CLIMB_REST = 3;

/** Which drawing of the climber shows `seconds` in: 0 holding on, 1 shaking an arm out */
export function climbDrawing(seconds: number): number {
  const lap = CLIMB_HOLD + CLIMB_REST;
  return (((seconds % lap) + lap) % lap) < CLIMB_HOLD ? 0 : 1;
}

type Point = readonly [number, number, number];

/** Where the ball is at the turns of one shot: all in one frame, whichever the caller likes */
export interface ShotPoints {
  /** In the hands before the shot, and as it leaves them */
  held: Point;
  release: Point;
  /** The middle of the rim */
  rim: Point;
  /** Where it comes down in front of the wall, the ball's middle a radius above the ground */
  bounce: Point;
}

export interface Shot {
  /** Which drawing of the shooter shows: 0 set, 1 arm up */
  drawing: number;
  ball: Point;
}

/** Seconds of one shot: set, lift, the flight, the fall from the net, the bounce back, a breath */
const SHOT = { set: 1.6, lift: 0.3, flight: 1, fall: 0.62, back: 1, rest: 9.48 } as const;
export const SHOT_SECONDS =
  SHOT.set + SHOT.lift + SHOT.flight + SHOT.fall + SHOT.back + SHOT.rest;
/** How far the flight and the bounce rise above the straight line between their ends */
const FLIGHT_RISE = 1.1;
const BOUNCE_RISE = 0.45;

const between = (a: Point, b: Point, u: number, lift = 0): Point => [
  a[0] + (b[0] - a[0]) * u,
  a[1] + (b[1] - a[1]) * u + lift,
  a[2] + (b[2] - a[2]) * u,
];

/**
 * One shot, over and over: up from the hands, an arc into the rim, down through the net to
 * the ground in front of the wall, and one bounce back into the hands.
 */
export function shotAt(seconds: number, points: ShotPoints): Shot {
  const { held, release, rim, bounce } = points;
  let t = ((seconds % SHOT_SECONDS) + SHOT_SECONDS) % SHOT_SECONDS;
  if (t < SHOT.set) return { drawing: 0, ball: held };
  t -= SHOT.set;
  if (t < SHOT.lift) {
    const u = t / SHOT.lift;
    return { drawing: 1, ball: between(held, release, u * u * (3 - 2 * u)) };
  }
  t -= SHOT.lift;
  if (t < SHOT.flight) {
    const u = t / SHOT.flight;
    return { drawing: 1, ball: between(release, rim, u, FLIGHT_RISE * 4 * u * (1 - u)) };
  }
  t -= SHOT.flight;
  if (t < SHOT.fall) {
    const u = t / SHOT.fall;
    // Falling, fastest at the ground; straight down through the net first, and only
    // below it out toward where it lands
    const out = u * u * u;
    const drop = (bounce[1] - rim[1]) * (u * u - out);
    return { drawing: u < 0.5 ? 1 : 0, ball: between(rim, bounce, out, drop) };
  }
  t -= SHOT.fall;
  if (t < SHOT.back) {
    const u = t / SHOT.back;
    return { drawing: 0, ball: between(bounce, held, u, BOUNCE_RISE * 4 * u * (1 - u)) };
  }
  return { drawing: 0, ball: held };
}

/** Points of the lake the boat rows out toward, turn about */
export const OUTINGS: readonly (readonly [number, number, number])[] = [
  [-2, 0, 8],
  [-25, 0, 11],
  [13, 0, 3],
];
/** Metres per second at the oars, and the seconds spent out there and back at the jetty */
export const ROW_PACE = 0.9;
export const ROW_STAY = 45;
export const ROW_REST = 120;

/** A stop on the neighbour's round on the west bank, and how long they stand there */
interface Stop {
  x: number;
  z: number;
  rest: number;
}

/** From the porch to the signpost, the mailbox, the bank toward the bridge, and home */
const ROUND: readonly Stop[] = [
  { x: -25.6, z: -7.6, rest: 32 },
  { x: -23.6, z: -4.2, rest: 18 },
  { x: -19.6, z: -6.2, rest: 16 },
  { x: -13.8, z: -12.6, rest: 36 },
  { x: -20.2, z: -8.9, rest: 0 },
];

/** Metres per second on foot */
export const WALK_SPEED = 1.15;

export interface WalkPlace {
  x: number;
  z: number;
  /** Heading about y; the figure walks toward its own +z */
  yaw: number;
  moving: boolean;
  /** Metres walked on this leg of the round */
  walked: number;
}

interface Leg {
  from: Stop;
  to: Stop;
  length: number;
  seconds: number;
}

const LEGS: readonly Leg[] = ROUND.map((from, index) => {
  const to = ROUND[(index + 1) % ROUND.length];
  const length = Math.hypot(to.x - from.x, to.z - from.z);
  return { from, to, length, seconds: from.rest + length / WALK_SPEED };
});

/** Seconds for one whole round */
export const ROUND_SECONDS = LEGS.reduce((sum, leg) => sum + leg.seconds, 0);

/** Where the walker is `seconds` into the round: standing at a stop, then on to the next */
export function walkAt(seconds: number): WalkPlace {
  let t = ((seconds % ROUND_SECONDS) + ROUND_SECONDS) % ROUND_SECONDS;
  for (const leg of LEGS) {
    if (t < leg.seconds) {
      const walked = Math.max(0, t - leg.from.rest) * WALK_SPEED;
      const u = walked / leg.length;
      return {
        x: leg.from.x + (leg.to.x - leg.from.x) * u,
        z: leg.from.z + (leg.to.z - leg.from.z) * u,
        yaw: Math.atan2(leg.to.x - leg.from.x, leg.to.z - leg.from.z),
        moving: t >= leg.from.rest,
        walked,
      };
    }
    t -= leg.seconds;
  }
  const first = ROUND[0];
  return { x: first.x, z: first.z, yaw: 0, moving: false, walked: 0 };
}

/** The stretch of road the bike keeps to, as distance along it, and its pace in m/s */
const RIDE_FROM = 5;
const RIDE_PACE = 6.5;
/** Seconds the rider stands at home by the road, and up on the pass */
const RIDE_HOME = 80;
const RIDE_PASS = 40;
/** How far right of the middle of the road the rider keeps */
const RIDE_KERB = 0.9;

export interface RidePlace {
  at: readonly [number, number, number];
  /** The way the bike rolls, a unit vector */
  heading: readonly [number, number, number];
}

/** Metres from the cabin to where the rider turns */
function rideReach(): number {
  const path = roadPath();
  return path[path.length - 1].s - 12 - RIDE_FROM;
}

/** Seconds on the road one way */
const wayUp = (): number => rideReach() / RIDE_PACE;

/** Seconds of one round: waiting at home, up the road, on the pass, and back down */
export function rideSeconds(): number {
  return RIDE_HOME + RIDE_PASS + 2 * wayUp();
}

/** 0..1 up the road and 1..2 down again, after `seconds` of the round */
function rideTurn(seconds: number): number {
  const lap = rideSeconds();
  const up = wayUp();
  const t = ((seconds % lap) + lap) % lap;
  if (t < RIDE_HOME) return 0;
  if (t < RIDE_HOME + up) return (t - RIDE_HOME) / up;
  if (t < RIDE_HOME + up + RIDE_PASS) return 1;
  return 1 + (t - RIDE_HOME - up - RIDE_PASS) / up;
}

/**
 * Where the bike is `seconds` into its round: at home first, then up the road to the pass and
 * back down, slowing to a stand at either end.
 */
export function rideAt(seconds: number): RidePlace {
  const turn = rideTurn(seconds) * Math.PI;
  const s = RIDE_FROM + (rideReach() * (1 - Math.cos(turn))) / 2;
  const uphill = turn <= Math.PI ? 1 : -1;
  const here = roadAt(s);
  const ahead = roadAt(s + 0.6);
  const behind = roadAt(s - 0.6);
  const dx = (ahead.x - behind.x) * uphill;
  const dy = (ahead.y - behind.y) * uphill;
  const dz = (ahead.z - behind.z) * uphill;
  const length = Math.hypot(dx, dy, dz) || 1;
  const flat = Math.hypot(dx, dz) || 1;
  // Keep to the right of the way it is going
  return {
    at: [here.x - (dz / flat) * RIDE_KERB, here.y, here.z + (dx / flat) * RIDE_KERB],
    heading: [dx / length, dy / length, dz / length],
  };
}

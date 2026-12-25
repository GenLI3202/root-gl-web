/**
 * The camera that goes with whoever is about in the valley: behind them and a little above,
 * drawn in where a wall or a tree is in the way. Where that leaves it no room it goes higher, lower
 * or a step aside, and into the walker's head where there is none at all. Left alone it swings
 * round behind them as they go; a drag turns it, and for a while it stays where it was put. Pure
 * arithmetic.
 */
import type { Pose, Vec3 } from "./camera";
import { clamp, lerp } from "./noise";
import { turnBetween } from "./rover";
import type { Glance, Rest } from "./stage";
import type { WalkGrid } from "./walk";

export interface Followed {
  /** Soles on foot, wheels on the bike */
  at: Vec3;
  heading: number;
  /** Metres a second */
  pace: number;
  riding: boolean;
  /** The slope ahead, rise over run */
  slope: number;
  /** What lies aside of the way and is worth a look */
  glance?: Glance | null;
  /** In a room: how the camera rests there */
  rest?: Rest | null;
}

/** Something one has stopped before and looks at */
export interface Regard {
  at: Vec3;
  /** The side its sheet takes, if it has one: the walker is moved out of the middle to the other */
  sheet: "left" | "right" | null;
}

export interface Follow {
  yaw: number;
  /** Below the horizon is negative */
  pitch: number;
  /** How far back the visitor wants it on foot; the bike takes some more */
  reach: number;
  /** How far back it is */
  far: number;
  /** Height of the point it turns about, and how far that is off to the right */
  high: number;
  aside: number;
  /** The move that gives it room, as its place in `MOVES`; 0 where it needs none */
  move: number;
  /** How far of that move is made: radians higher (negative) or lower, and metres to the right */
  lift: number;
  step: number;
  /** How far right of the walker the point it turns about is in all */
  off: number;
  /** In a room, how much of its rest beside the walker there is room for, as its place in `BESIDE` */
  side: number;
  /** There is no room anywhere: it looks out of the walker's own eyes */
  inside: boolean;
  /** Seconds for which there has been too little room behind */
  short: number;
  /** Seconds since it last looked about for another place */
  looked: number;
  /** Seconds for which something has stood between it and the walker, and since anything did */
  hidden: number;
  freed: number;
  /** How fast it is going back, higher or lower and aside, a second */
  speeds: { far: number; lift: number; step: number };
  /** Which way it looked a moment ago, and how fast it is turning, in radians a second */
  seen: number;
  spin: number;
  lens: number;
  /** How far it has turned to what lies aside of the way: radians, and 0..1 how much of that */
  glance: Glance;
  /** Seconds since the visitor turned it by hand */
  since: number;
}

export const REACH = { least: 2.4, usual: 4.1, most: 7.5 } as const;
/** What the bike adds */
const BIKE_REACH = 1.7;
/** Looked at a little below the horizon, so that the ground ahead is seen */
const LEVEL = -0.17;
const PITCH = { least: -1.05, most: 0.62 } as const;
/**
 * To look aside over the wall of a mountain road it stands so much higher and further back, and
 * looks down a little more; on a tall screen, that shows less to either side, it turns a bit further
 */
export const LOOK_ASIDE = { lift: 1.5, back: 1.6, down: -0.07, narrow: 1.12 } as const;
/** The point it turns about, over the soles */
const PIVOT = 1.42;
const PIVOT_BIKE = 1.3;
/** Seconds a turn by hand holds before the camera follows again */
const HOLDS = 1.6;
const LENS = 44;
const LENS_WIDEST = 82;
/** Nearer than this one would look through the walker */
export const TOO_NEAR = 0.85;
/** How much air there has to be about the camera */
const ROOM = 0.22;
/** Metres between two looks whether there is still free air */
const LOOKS = 0.14;
/**
 * With less than `SCANT` metres behind it the camera looks for another place, `GOOD` if there is one,
 * and keeps to that until there is `AMPLE` room again where it came from
 */
const SCANT = 1.9;
const GOOD = 2.4;
const AMPLE = 2.8;
/** Another place has to give so much more to be worth going to */
const GAIN = 0.35;
/** Seconds between two looks about while there is no good place: they are the dearest part of all */
const LOOKS_ABOUT = 0.12;
/** With less than this at the best place it goes into the walker's head, and with more out again */
const CRAMPED = { in: 1.15, out: 1.5 } as const;
/**
 * Seconds for which whatever passes between it and the walker, a post or a trunk, is let pass while
 * the camera's own place is free, and for which the way back has to be free before it is taken
 */
const LETS_PASS = 0.45;
const FREE_FOR = 0.5;
/** So many seconds after anything was in the way it goes as it does in the open */
const AT_EASE = 1.6;
/** How fast the point it turns about gives way to a wall beside it, in metres a second */
const GIVES_WAY = 5;
/** Seconds a movement takes, and the fastest it gets, in metres or radians a second */
interface Going {
  time: number;
  most: number;
}
const GOING = {
  lift: { time: 0.45, most: 1 },
  step: { time: 0.45, most: 1 },
  /** Out again, in because something hides the walker, and out of something solid */
  back: { time: 0.6, most: 2.4 },
  /** Out again from so near that nothing is seen of the walker */
  out: { time: 0.35, most: 6 },
  draw: { time: 0.26, most: 5.5 },
  flee: { time: 0.07, most: 32 },
} as const satisfies Record<string, Going>;
/** So many seconds ahead it looks where the walker's way and its own turn will bring it */
const FORESEES = [0.25, 0.5, 0.75] as const;
/** The way in it may leave for later, in metres for each of those seconds */
const LATER = 3;
/** In a room walls are near on every side: it leaves less for later */
const LATER_INDOORS = 1;
/** Looked up by hand it is not lifted by more than this, or one would look at the ground */
const LOOKING_UP = { from: 0.12, most: 0.2 } as const;
/** No steeper than this in all */
const STEEPEST = -1.2;

/** In a room it stands so much of the way beside the walker, less where a wall is near */
const BESIDE = [1, 0.75, 0.5, 0.25, 0] as const;
/** And no more than so much of the metres it is behind them, or they would be out of the picture */
const IN_PICTURE = { wide: 0.42, narrow: 0.31 } as const;
/** With no more than this behind it in a room it still looks level, near as that is */
const SCANT_INDOORS = 1.3;
/** Nor does it go up under a room's roof for more, in radians: with a wall at one's back one looks out of one's own eyes */
const UNDER_ROOF = 0.36;
/** Seconds ahead it looks whether there is room for that while it turns */
const BESIDE_SOON = 0.35;

/** Where the camera may go for room, the least move first: radians higher or lower, metres aside */
const MOVES: readonly (readonly [lift: number, step: number])[] = [
  0, -0.18, -0.36, -0.56, -0.78, -1, 0.16, 0.32, 0.5,
]
  .flatMap((lift) => [0, 0.25, -0.25, 0.5, -0.5, 0.75, -0.75].map((step) => [lift, step] as const))
  .sort((a, b) => effort(a) - effort(b));

function effort([lift, step]: readonly [number, number]): number {
  return Math.abs(lift) * (lift > 0 ? 1.5 : 1) + Math.abs(step) * 0.7;
}

export function followFrom(yaw: number, at: Vec3, rest: Rest | null = null): Follow {
  return {
    yaw, pitch: restsAt(rest).level, reach: REACH.usual, far: REACH.usual, high: at[1] + PIVOT, aside: 0,
    move: 0, lift: 0, step: 0, off: 0, side: 0, inside: false, short: 0, looked: 0, hidden: 0, freed: AT_EASE,
    speeds: { far: 0, lift: 0, step: 0 }, seen: yaw, spin: 0,
    lens: LENS, glance: { turn: 0, share: 0 }, since: HOLDS,
  };
}

export function turnFollow(f: Follow, yaw: number, pitch: number): Follow {
  return { ...f, yaw: f.yaw + yaw, pitch: clamp(f.pitch + pitch, PITCH.least, PITCH.most), since: 0 };
}

export function reachFollow(f: Follow, more: number): Follow {
  return { ...f, reach: clamp(f.reach * Math.exp(more), REACH.least, REACH.most) };
}

/** What the camera keeps to on foot: outdoors, or as much as holds of a room's own rest */
function restsAt(rest: Rest | null | undefined): Pick<Rest, "share" | "high" | "level"> {
  if (!rest || rest.share <= 0) return { share: 0, high: PIVOT, level: LEVEL };
  const { share, high, level } = rest;
  return { share, high: lerp(PIVOT, high, share), level: lerp(LEVEL, level, share) };
}

/** From the pivot back to where the camera would stand, as a direction */
const backward = (yaw: number, pitch: number): Vec3 => [
  -Math.sin(yaw) * Math.cos(pitch),
  -Math.sin(pitch),
  Math.cos(yaw) * Math.cos(pitch),
];

type HeightOf = (x: number, z: number) => number;
/** What the camera asks of the ground: whether anything is at a point */
type Air = Pick<WalkGrid, "solidAt">;

/** How far back from `pivot` along `way` there is free air, at most `want` metres */
export function freeAir(grid: Air, pivot: Vec3, way: Vec3, want: number): number {
  let room = want;
  for (let far = 0.15; far <= want + ROOM; far += LOOKS) {
    if (grid.solidAt(pivot[0] + way[0] * far, pivot[1] + way[1] * far, pivot[2] + way[2] * far)) {
      room = Math.max(0, far - ROOM - LOOKS);
      break;
    }
  }
  // Nor may anything stand right beside the lens
  while (room > 0 && besideLens(grid, pivot, way, room)) room = Math.max(0, room - LOOKS);
  return room;
}

function besideLens(grid: Air, pivot: Vec3, way: Vec3, far: number): boolean {
  const [x, y, z] = [pivot[0] + way[0] * far, pivot[1] + way[1] * far, pivot[2] + way[2] * far];
  const flat = Math.hypot(way[0], way[2]) || 1;
  const [dx, dz] = [(-way[2] / flat) * ROOM, (way[0] / flat) * ROOM];
  return grid.solidAt(x + dx, y, z + dz) || grid.solidAt(x - dx, y, z - dz) ||
    grid.solidAt(x, y + ROOM, z) || grid.solidAt(x, y - ROOM, z);
}

/** The same, and not into the hillside: what the grid does not know, the bare ground does */
function roomBehind(
  grid: Air,
  pivot: Vec3,
  way: Vec3,
  want: number,
  heightOf: HeightOf
): number {
  const room = freeAir(grid, pivot, way, want);
  for (let far = 0.8; far < room; far += 0.4) {
    const y = pivot[1] + way[1] * far;
    if (y < heightOf(pivot[0] + way[0] * far, pivot[2] + way[2] * far) + 0.25) {
      return Math.max(0, far - 0.4);
    }
  }
  return room;
}

/** How far aside the point the camera turns about can go, of the `by` metres it is meant to */
function sidestep(grid: Air, at: Vec3, high: number, yaw: number, by: number): number {
  const way = Math.sign(by);
  for (let far = LOOKS; far < Math.abs(by) + ROOM; far += LOOKS) {
    if (grid.solidAt(at[0] + Math.cos(yaw) * way * far, high, at[2] + Math.sin(yaw) * way * far)) {
      return way * Math.max(0, far - LOOKS - ROOM);
    }
  }
  return by;
}

/** `dt` seconds on; `narrow` on a tall screen, where nothing is moved aside */
export function stepFollow(
  f: Follow,
  ground: WalkGrid,
  who: Followed,
  regard: Regard | null,
  heightOf: HeightOf,
  dt: number,
  narrow = false
): Follow {
  const since = f.since + dt;
  let { yaw, pitch } = f;
  const free = clamp((since - HOLDS) / 0.8, 0, 1);
  const wanted = (who.riding && who.glance) || { turn: f.glance.turn, share: 0 };
  const turning = Math.min(1, dt * 2.4);
  const glance: Glance = {
    turn: lerp(f.glance.turn, wanted.turn, f.glance.share < 0.02 ? 1 : turning),
    share: lerp(f.glance.share, wanted.share, turning),
  };
  const rest = who.riding ? null : who.rest;
  const rests = restsAt(rest);
  const grid: Air = rest?.keeps
    ? { solidAt: (x, y, z) => rest.keeps?.(x, z) === false || ground.solidAt(x, y, z) }
    : ground;
  const lookingAside = glance.turn * glance.share * (narrow ? LOOK_ASIDE.narrow : 1);
  if (regard && who.pace < 0.3) {
    const to = turnBetween(yaw, Math.atan2(regard.at[0] - who.at[0], who.at[2] - regard.at[2]));
    const flat = Math.hypot(regard.at[0] - who.at[0], regard.at[2] - who.at[2]) + f.reach * 0.6;
    const up = clamp(Math.atan2(regard.at[1] - who.at[1] - rests.high, flat) * 0.75 - 0.08, -0.5, 0.42);
    const ease = Math.min(1, dt * 2.6) * free;
    yaw += to * ease;
    pitch += (up - pitch) * ease;
  } else if (who.pace > 0.4) {
    const off = turnBetween(yaw, who.heading + lookingAside);
    // Coming toward the camera one is let come; on the bike it always swings round
    const toward = who.riding ? 1 : clamp((2.5 - Math.abs(off)) / 0.7, 0, 1);
    const swing = (who.riding ? 2.6 : 1.1) * clamp(who.pace / (who.riding ? 4 : 2), 0, 1);
    yaw += off * Math.min(1, dt * swing) * free * toward;
    const level = rests.level + clamp(who.slope, -0.25, 0.25) * 0.55 + LOOK_ASIDE.down * glance.share;
    pitch += (level - pitch) * Math.min(1, dt * (who.riding ? 1.6 : 0.7)) * free;
  }
  const pivotHigh = who.at[1] + (who.riding ? PIVOT_BIKE + LOOK_ASIDE.lift * glance.share : rests.high);
  const high = Math.abs(pivotHigh - f.high) > 3 ? pivotHigh : lerp(f.high, pivotHigh, Math.min(1, dt * 9));
  const beside = regard?.sheet && !narrow ? regard.sheet : null;
  const lens = lerp(f.lens, LENS + (who.riding ? clamp(who.pace - 5, 0, 8) * 0.9 : 0), Math.min(1, dt * 2));
  const indoorReach = rest ? Math.max(rest.least, f.reach * (narrow ? rest.nearNarrow : rest.near)) : f.reach;
  const reach = lerp(f.reach, indoorReach, rests.share);
  const want = reach + (who.riding ? BIKE_REACH + LOOK_ASIDE.back * glance.share : 0) -
    (beside ? 0.9 * (1 - rests.share) : 0);
  const indoors = rest ? rests.share * (narrow ? rest.asideNarrow : rest.aside) : 0;
  const { side, room: roomThere } = indoors > 0 ? sideFor(f, (part) => {
    const room = (at: number): number => {
      const off = sidestep(grid, who.at, high, at, indoors * part);
      return roomBehind(grid, pivotOf(who.at, high, at, off), backward(at, pitch), want, heightOf);
    };
    const now = room(yaw);
    return Math.abs(f.spin) > 0.1 ? Math.min(now, room(yaw + f.spin * BESIDE_SOON)) : now;
  }, want) : { side: 0, room: want };
  const most = roomThere * (narrow ? IN_PICTURE.narrow : IN_PICTURE.wide);
  const sideways = beside === null ? Math.min(indoors * BESIDE[side], most) : beside === "right" ? 0.85 : -0.85;
  const aside = lerp(f.aside, sideways, Math.min(1, dt * (indoors > 0 ? 4 : 2.8)));

  const behind = (lift: number, step: number): { off: number; room: number } => {
    const off = sidestep(grid, who.at, high, yaw, aside + step);
    // A step aside that a wall cuts short is no way out
    if (step !== 0 && Math.abs(off - aside - step) > 0.15) return { off, room: 0 };
    const pivot = pivotOf(who.at, high, yaw, off);
    return { off, room: roomBehind(grid, pivot, backward(yaw, pitch + lift), want, heightOf) };
  };
  /** Whether the walker is seen from there, who stands beside the point it turns about */
  const sees = (lift: number, step: number, room: number): boolean => {
    const [px, py, pz] = pivotOf(who.at, high, yaw, aside + step);
    const [wx, wy, wz] = backward(yaw, pitch + lift);
    const [x, y, z] = [px + wx * room, py + wy * room, pz + wz * room];
    const [dx, dy, dz] = [who.at[0] - x, high - y, who.at[2] - z];
    const long = Math.hypot(dx, dy, dz) || 1;
    for (let far = LOOKS / 2; far < long - ROOM; far += LOOKS / 2) {
      const t = far / long;
      if (grid.solidAt(x + dx * t, y + dy * t, z + dz * t)) return false;
    }
    return true;
  };
  const scant = lerp(Math.min(SCANT, want * 0.7), Math.min(SCANT_INDOORS, want * 0.7), rests.share);
  const ways = {
    pitch, want, scant, highest: rests.share > 0.5 ? UNDER_ROOF : Infinity, widest: narrow ? 0.5 : 0.75, aside: rests.share > 0 ? aside : 0,
    good: lerp(GOOD, Math.min(GOOD, want * 0.8), rests.share), rests: who.pace <= 0.4, behind, sees,
  };
  const plain = behind(0, 0);
  const short = plain.room < scant ? f.short + dt : 0;
  const waits = f.move === 0 && !f.inside && who.pace > 0.4 && short > 0 && short < LETS_PASS;
  const found = waits ? { move: 0, room: Infinity, looked: true } : moveFor(f, plain.room, ways);
  const inside = found.room < (f.inside ? CRAMPED.out : CRAMPED.in);
  const move = inside ? 0 : found.move;
  const lift = glide(f.lift, MOVES[move][0], f.speeds.lift, GOING.lift, dt);
  const step = glide(f.step, MOVES[move][1], f.speeds.step, GOING.step, dt);
  const { off: goes, room } = lift.at === 0 && step.at === 0 ? plain : behind(lift.at, step.at);
  // Out of the walker's own eyes it does not look from beside them
  const meant = inside && indoors > 0 ? 0 : goes;
  const off = f.off + clamp(meant - f.off, -GIVES_WAY * dt, GIVES_WAY * dt);
  const way = backward(yaw, pitch + lift.at);
  const clear = clearAt(grid, pivotOf(who.at, high, yaw, off), way, f.far, heightOf);
  const spin = dt > 0 ? lerp(f.spin, turnBetween(f.seen, yaw) / dt, Math.min(1, dt * 12)) : f.spin;
  // What it is about to run into it begins to leave now
  let to = inside ? 0 : room;
  if (clear && !inside && (who.pace > 0.4 || Math.abs(spin) > 0.1)) {
    for (const later of FORESEES) {
      const then = yaw + spin * later;
      const at: Vec3 = [
        who.at[0] + Math.sin(who.heading) * who.pace * later, who.at[1],
        who.at[2] - Math.cos(who.heading) * who.pace * later,
      ];
      const pivot = pivotOf(at, high, then, off);
      const back = backward(then, pitch + lift.at);
      if (clearAt(grid, pivot, back, f.far, heightOf)) continue;
      to = Math.min(to, roomBehind(grid, pivot, back, want, heightOf) + lerp(LATER, LATER_INDOORS, rests.share) * later);
    }
  }
  const comes = to < room;
  const blocked = room < want && f.far > room + 0.05;
  const hidden = blocked ? f.hidden + dt : 0;
  const freed = blocked || inside || (comes && f.far > to) ? 0 : f.freed + dt;
  // Too near to look at anything it does not wait
  const cramped = f.far < SCANT;
  const patience = cramped ? FREE_FOR * 0.5 : FREE_FOR;
  let far: { at: number; speed: number };
  if (freed >= AT_EASE) {
    // In at once, out again slowly
    const at = lerp(f.far, to, Math.min(1, dt * (to < f.far ? 16 : 2.4)));
    far = { at: Math.abs(at - to) < 0.004 ? to : at, speed: 0 };
  } else if (f.far > to && !clear) far = glide(f.far, to, f.speeds.far, GOING.flee, dt);
  else if (f.far > to && (inside || comes || hidden > LETS_PASS || !blocked)) {
    far = glide(f.far, to, f.speeds.far, GOING.draw, dt);
  } else if (f.far <= to && freed >= patience) {
    far = glide(f.far, to, f.speeds.far, cramped ? GOING.out : GOING.back, dt);
  } else {
    // Left where it is it comes to rest, not to a halt
    const slows = f.speeds.far * Math.max(0, 1 - dt * 9);
    far = { at: clamp(f.far + slows * dt, 0, want), speed: slows };
  }
  return {
    yaw, pitch, reach: f.reach, far: far.at, high, aside, move, lift: lift.at, step: step.at, off, side,
    inside, short, looked: found.looked ? 0 : f.looked + dt, hidden, freed,
    speeds: { far: far.speed, lift: lift.speed, step: step.speed },
    seen: yaw, spin, lens, glance, since,
  };
}

/**
 * From a value to another with a soft start and a soft end, as a spring that does not swing goes
 * there: where it is `dt` seconds on, and how fast it is
 */
function glide(
  from: number,
  to: number,
  speed: number,
  { time, most }: Going,
  dt: number
): { at: number; speed: number } {
  if (dt <= 0) return { at: from, speed };
  const stiff = 2 / time;
  const x = stiff * dt;
  const fades = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  const left = clamp(from - to, -most * time, most * time);
  const pull = (speed + stiff * left) * dt;
  const at = from - left + (left + pull) * fades;
  if (Math.abs(at - to) < 0.004 || (from - to) * (at - to) < 0) return { at: to, speed: 0 };
  return { at, speed: (speed - stiff * pull) * fades };
}

/**
 * How much of a room's rest beside the walker there is room for: all of it where that will do, or else
 * the first that does; the one it has is kept until there is room again for more
 */
function sideFor(f: Follow, roomAt: (part: number) => number, want: number): { side: number; room: number } {
  let [side, most] = [f.side, 0];
  for (const [n, part] of BESIDE.entries()) {
    const room = roomAt(part);
    if (room >= want * (n < f.side ? 0.97 : 0.8)) return { side: n, room };
    if (room > most + GAIN) [side, most] = [n, room];
  }
  return { side, room: most };
}

/** Whether the camera's own place is free, whatever lies between */
function clearAt(
  grid: Air,
  pivot: Vec3,
  way: Vec3,
  far: number,
  heightOf: HeightOf
): boolean {
  const [x, y, z] = [pivot[0] + way[0] * far, pivot[1] + way[1] * far, pivot[2] + way[2] * far];
  return !grid.solidAt(x, y, z) && !besideLens(grid, pivot, way, far) && y > heightOf(x, z) + 0.25;
}

interface Ways {
  pitch: number;
  want: number;
  /** Less room than this is too little */
  scant: number;
  /** Nor higher by more than this */
  highest: number;
  /** No further aside than this, or the walker would be out of the picture */
  widest: number;
  /** Metres it stands to the right of a walker in a room before it makes any move */
  aside: number;
  /** A place with so much room is good enough */
  good: number;
  /** Whether the walker stands: what hides them then does not go by of itself */
  rests: boolean;
  behind(lift: number, step: number): { room: number };
  sees(lift: number, step: number, room: number): boolean;
}

interface Found {
  move: number;
  room: number;
  /** Whether it has looked at all the places there are */
  looked: boolean;
}

/** Which move gives the camera room, and how much; the one it has made is kept while it will do */
function moveFor(f: Follow, plain: number, { pitch, want, scant, highest, widest, aside, good, rests, behind, sees }: Ways): Found {
  if (plain >= (f.move === 0 ? scant : Math.min(AMPLE, want * 0.7))) {
    return { move: 0, room: plain, looked: false };
  }
  const allowed = ([lift, step]: readonly [number, number]): boolean =>
    pitch + lift > STEEPEST && lift >= -highest && (step === 0 || Math.abs(aside + step) <= Math.max(widest, Math.abs(aside))) &&
    (pitch < LOOKING_UP.from || Math.abs(lift) <= LOOKING_UP.most);
  const move = allowed(MOVES[f.move]) ? f.move : 0;
  const room = move === 0 ? plain : behind(...MOVES[move]).room;
  const own: Found = { move, room, looked: false };
  const seen = move === 0 || !rests || sees(...MOVES[move], own.room);
  if (move !== 0 && own.room >= scant && seen) return own;
  if (f.looked < LOOKS_ABOUT && f.short > 0) return own;
  let best = own;
  let worth = own.room + GAIN;
  // Where a post hides the walker is better than nowhere
  let hidden: Found | null = null;
  for (let next = 1; next < MOVES.length; next += 1) {
    if (!allowed(MOVES[next])) continue;
    const { room } = behind(...MOVES[next]);
    const all = Math.min(room, good) - effort(MOVES[next]) * 0.3;
    if (seen && all <= worth && room < good) continue;
    const found = { move: next, room, looked: true };
    if (!sees(...MOVES[next], room)) {
      if (room >= good) hidden ??= found;
      continue;
    }
    if (room >= good) return found;
    worth = all;
    best = found;
  }
  return { ...(best.room < scant && hidden && seen ? hidden : best), looked: true };
}

function pivotOf(at: Vec3, high: number, yaw: number, off: number): Vec3 {
  return [at[0] + Math.cos(yaw) * off, high, at[2] + Math.sin(yaw) * off];
}

export function followPose(f: Follow, at: Vec3): Pose {
  const pivot = pivotOf(at, f.high, f.yaw, f.off);
  const way = backward(f.yaw, f.pitch + f.lift);
  return {
    position: [pivot[0] + way[0] * f.far, pivot[1] + way[1] * f.far, pivot[2] + way[2] * f.far],
    target: [pivot[0] - way[0] * 6, pivot[1] - way[1] * 6, pivot[2] - way[2] * 6],
    fov: f.lens,
    widest: LENS_WIDEST,
  };
}

/** Whether two moments of the camera show the same picture */
export function sameFollow(a: Follow, b: Follow): boolean {
  return Math.abs(turnBetween(a.yaw, b.yaw)) < 2e-4 && Math.abs(a.pitch - b.pitch) < 2e-4 &&
    Math.abs(a.far - b.far) < 1e-3 && Math.abs(a.high - b.high) < 5e-4 && Math.abs(a.off - b.off) < 1e-3 &&
    Math.abs(a.lift - b.lift) < 2e-4 &&
    Math.abs(a.lens - b.lens) < 0.01;
}

/** Somewhere on the straight way of the eye from one pose to another, `t` 0..1, its look turning along */
export function betweenPoses(a: Pose, b: Pose, t: number): Pose {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const mix = (x: Vec3, y: Vec3): Vec3 => [lerp(x[0], y[0], t), lerp(x[1], y[1], t), lerp(x[2], y[2], t)];
  const ahead = ({ position: [x, y, z], target }: Pose): Vec3 => {
    const long = Math.hypot(target[0] - x, target[1] - y, target[2] - z) || 1;
    return [(target[0] - x) / long, (target[1] - y) / long, (target[2] - z) / long];
  };
  const [position, way] = [mix(a.position, b.position), mix(ahead(a), ahead(b))];
  return {
    position,
    target: [position[0] + way[0] * 6, position[1] + way[1] * 6, position[2] + way[2] * 6],
    fov: lerp(a.fov, b.fov, t),
    widest: lerp(a.widest ?? LENS_WIDEST, b.widest ?? LENS_WIDEST, t),
  };
}

/** Whether two poses show the same picture */
export function samePose(a: Pose, b: Pose): boolean {
  return a.fov === b.fov && [0, 1, 2].every((n) =>
    Math.abs(a.position[n] - b.position[n]) < 1e-4 && Math.abs(a.target[n] - b.target[n]) < 1e-4);
}

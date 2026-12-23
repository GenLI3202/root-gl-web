/**
 * The camera that goes with whoever is about in the valley: behind them and a little above,
 * drawn in where a wall or a tree is in the way. Left alone it swings round behind them as they
 * go; a drag turns it, and for a while it stays where it was put. Pure arithmetic.
 */
import type { Pose, Vec3 } from "./camera";
import { clamp, lerp } from "./noise";
import { turnBetween } from "./rover";
import type { Glance } from "./stage";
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

export function followFrom(yaw: number, at: Vec3): Follow {
  return { yaw, pitch: LEVEL, reach: REACH.usual, far: REACH.usual, high: at[1] + PIVOT, aside: 0, lens: LENS, glance: { turn: 0, share: 0 }, since: HOLDS };
}

export function turnFollow(f: Follow, yaw: number, pitch: number): Follow {
  return { ...f, yaw: f.yaw + yaw, pitch: clamp(f.pitch + pitch, PITCH.least, PITCH.most), since: 0 };
}

export function reachFollow(f: Follow, more: number): Follow {
  return { ...f, reach: clamp(f.reach * Math.exp(more), REACH.least, REACH.most) };
}

/** From the pivot back to where the camera would stand, as a direction */
const backward = (yaw: number, pitch: number): Vec3 => [
  -Math.sin(yaw) * Math.cos(pitch),
  -Math.sin(pitch),
  Math.cos(yaw) * Math.cos(pitch),
];

/** How far back from `pivot` along `way` there is free air, at most `want` metres */
export function freeAir(grid: WalkGrid, pivot: Vec3, way: Vec3, want: number): number {
  for (let far = 0.45; far <= want + ROOM; far += 0.14) {
    if (grid.solidAt(pivot[0] + way[0] * far, pivot[1] + way[1] * far, pivot[2] + way[2] * far)) {
      return Math.max(0.35, far - ROOM - 0.14);
    }
  }
  return want;
}

/** `dt` seconds on; `narrow` on a tall screen, where nothing is moved aside */
export function stepFollow(
  f: Follow,
  grid: WalkGrid,
  who: Followed,
  regard: Regard | null,
  heightOf: (x: number, z: number) => number,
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
  const lookingAside = glance.turn * glance.share * (narrow ? LOOK_ASIDE.narrow : 1);
  if (regard && who.pace < 0.3) {
    const to = turnBetween(yaw, Math.atan2(regard.at[0] - who.at[0], who.at[2] - regard.at[2]));
    const flat = Math.hypot(regard.at[0] - who.at[0], regard.at[2] - who.at[2]) + f.reach * 0.6;
    const up = clamp(Math.atan2(regard.at[1] - who.at[1] - PIVOT, flat) * 0.75 - 0.08, -0.5, 0.42);
    const ease = Math.min(1, dt * 2.6) * free;
    yaw += to * ease;
    pitch += (up - pitch) * ease;
  } else if (who.pace > 0.4) {
    const off = turnBetween(yaw, who.heading + lookingAside);
    // Coming toward the camera one is let come; on the bike it always swings round
    const toward = who.riding ? 1 : clamp((2.5 - Math.abs(off)) / 0.7, 0, 1);
    const swing = (who.riding ? 2.6 : 1.1) * clamp(who.pace / (who.riding ? 4 : 2), 0, 1);
    yaw += off * Math.min(1, dt * swing) * free * toward;
    const level = LEVEL + clamp(who.slope, -0.25, 0.25) * 0.55 + LOOK_ASIDE.down * glance.share;
    pitch += (level - pitch) * Math.min(1, dt * (who.riding ? 1.6 : 0.7)) * free;
  }
  const pivotHigh = who.at[1] + (who.riding ? PIVOT_BIKE + LOOK_ASIDE.lift * glance.share : PIVOT);
  const high = Math.abs(pivotHigh - f.high) > 3 ? pivotHigh : lerp(f.high, pivotHigh, Math.min(1, dt * 9));
  const beside = regard?.sheet && !narrow ? regard.sheet : null;
  const sideways = beside === null ? 0 : beside === "right" ? 0.85 : -0.85;
  const aside = lerp(f.aside, sideways, Math.min(1, dt * 2.8));
  const lens = lerp(f.lens, LENS + (who.riding ? clamp(who.pace - 5, 0, 8) * 0.9 : 0), Math.min(1, dt * 2));
  const next: Follow = { yaw, pitch, reach: f.reach, far: f.far, high, aside, lens, glance, since };

  const want = f.reach + (who.riding ? BIKE_REACH + LOOK_ASIDE.back * glance.share : 0) - (beside ? 0.9 : 0);
  const pivot = pivotOf(next, who.at);
  const way = backward(yaw, pitch);
  let room = freeAir(grid, pivot, way, want);
  // Not into the hillside behind: what the grid does not know, the bare ground does
  for (let far = 0.8; far < room; far += 0.4) {
    const y = pivot[1] + way[1] * far;
    if (y < heightOf(pivot[0] + way[0] * far, pivot[2] + way[2] * far) + 0.25) {
      room = Math.max(0.5, far - 0.4);
      break;
    }
  }
  // In at once, out again slowly
  const far = room < f.far ? lerp(f.far, room, Math.min(1, dt * 16)) : lerp(f.far, room, Math.min(1, dt * 2.4));
  return { ...next, far: Math.abs(far - room) < 0.004 ? room : far };
}

function pivotOf(f: Follow, at: Vec3): Vec3 {
  return [at[0] + Math.cos(f.yaw) * f.aside, f.high, at[2] + Math.sin(f.yaw) * f.aside];
}

export function followPose(f: Follow, at: Vec3): Pose {
  const pivot = pivotOf(f, at);
  const way = backward(f.yaw, f.pitch);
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
    Math.abs(a.far - b.far) < 1e-3 && Math.abs(a.high - b.high) < 5e-4 && Math.abs(a.aside - b.aside) < 1e-3 &&
    Math.abs(a.lens - b.lens) < 0.01;
}

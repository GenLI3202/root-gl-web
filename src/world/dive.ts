/**
 * The way into the lake and back out of it, as pure functions: how long a press must be
 * held, where the boat goes while the circle is drawn, how the little figure leaves the bow
 * and how far the sheet has torn open. The app plays them; no three.js here.
 */
import { ease } from "./camera";
import type { Vec3 } from "./camera";
import { clamp, lerp } from "./noise";

/** Seconds a press on the water must be held for the circle to close */
export const HOLD_SECONDS = 5;
/** A press shorter than this is a tap: one bigger ripple, nothing else */
export const HOLD_TAP = 0.3;
/** Seconds the circle takes to withdraw when the press is let go early */
export const RING_RETREAT = 0.9;
/** Radius of the circle in metres */
export const RING_RADIUS = 8;

/** After the circle closes: it catches fire, the figure leaps, the sheet tears */
export const RING_BURN = 0.45;
export const LEAP_TIP = 0.95;
export const LEAP_TEAR = 0.9;
/** The tear starts while the figure is still in the air */
export const LEAP_TEAR_FROM = RING_BURN + 0.6;
export const LEAP_SECONDS = LEAP_TEAR_FROM + LEAP_TEAR;
/** The moment the figure meets the water */
export const LEAP_SPLASH_AT = RING_BURN + LEAP_TIP * 0.66;

/** Seconds of the way back: the sheet closing, climbing out, rowing home */
export const SURFACE_OPEN = 0.7;
export const SURFACE_CLIMB = 1.0;
export const SURFACE_ROW = 3.2;
export const SURFACE_SECONDS = SURFACE_OPEN + SURFACE_CLIMB + SURFACE_ROW;

/** Where the boat floats and which way its bow points */
export interface Berth {
  at: Vec3;
  yaw: number;
}

export interface Swimmer {
  at: Vec3;
  /** Turn about the boat's beam: pi is upright, 0 is head down */
  tilt: number;
}

export interface LakeScene {
  boat: Vec3;
  boatYaw: number;
  /** The figure sits at the oars */
  rowing: boolean;
  /** The figure in the air or in the water, when it is not at the oars */
  swimmer: Swimmer | null;
  /** 0..1, how far the sheet has torn open onto the fall */
  tear: number;
  /** The point on the water where the figure goes in or comes out */
  splash: Vec3;
}

function lerp3(a: Vec3, b: Vec3, t: number): Vec3 {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

/** Shortest way round from one heading to another */
function lerpAngle(a: number, b: number, t: number): number {
  const turn = ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  return a + turn * t;
}

/** Unit vector on the water for a heading: the way the bow points */
function ahead(yaw: number): Vec3 {
  return [Math.sin(yaw), 0, Math.cos(yaw)];
}

/** 0..1 of the circle drawn after holding for `held` seconds */
export function holdProgress(held: number): number {
  return clamp(held / HOLD_SECONDS, 0, 1);
}

/**
 * Where the boat lies when the circle around `target` closes: just outside it on the side
 * it came from, bow toward the middle.
 */
export function berthFor(from: Vec3, target: Vec3): Berth {
  const dx = target[0] - from[0];
  const dz = target[2] - from[2];
  const length = Math.hypot(dx, dz);
  const yaw = length < 0.01 ? 0 : Math.atan2(dx, dz);
  const way = ahead(yaw);
  const back = RING_RADIUS + 1.7;
  return { at: [target[0] - way[0] * back, 0, target[2] - way[2] * back], yaw };
}

/** The boat on its way from one berth to another, `progress` 0..1: it turns first, then glides */
export function glide(from: Berth, to: Berth, progress: number): Berth {
  const u = clamp(progress, 0, 1);
  const turned = ease(clamp(u * 3, 0, 1));
  return { at: lerp3(from.at, to.at, ease(u)), yaw: lerpAngle(from.yaw, to.yaw, turned) };
}

/** The point inside the circle where the figure goes in: the near half, in front of the bow */
export function splashPoint(berth: Berth, target: Vec3): Vec3 {
  const way = ahead(berth.yaw);
  return [target[0] - way[0] * RING_RADIUS * 0.5, 0, target[2] - way[2] * RING_RADIUS * 0.5];
}

/** The boat at a berth with the figure at the oars */
export function restingScene(berth: Berth, splash: Vec3 = berth.at): LakeScene {
  return { boat: berth.at, boatYaw: berth.yaw, rowing: true, swimmer: null, tear: 0, splash };
}

/** The leap, `t` seconds after the circle has closed */
export function leapScene(t: number, berth: Berth, target: Vec3): LakeScene {
  const splash = splashPoint(berth, target);
  const tear = clamp((t - LEAP_TEAR_FROM) / LEAP_TEAR, 0, 1);
  if (t < RING_BURN) return { ...restingScene(berth, splash), tear };

  // Up off the bow, over in an arc, head first into the circle
  const u = clamp((t - RING_BURN) / LEAP_TIP, 0, 1);
  const way = ahead(berth.yaw);
  const bow: Vec3 = [berth.at[0] + way[0] * 1.3, 0.85, berth.at[2] + way[2] * 1.3];
  const along = lerp3(bow, splash, u);
  const height = 0.85 + 7.2 * u * (1 - u) - 4.4 * u * u;
  return {
    boat: berth.at,
    boatYaw: berth.yaw,
    rowing: false,
    swimmer: { at: [along[0], height, along[2]], tilt: Math.PI * (1 - ease(u * 1.15)) },
    tear,
    splash,
  };
}

/** Metres from the mooring to where the figure comes back up on a page that saw no dive */
export const RETURN_REACH = 12;

/**
 * Where to come back up when this page has no dive to come back through (the visitor left
 * from another page of the valley and arrives on a fresh one): a little way off the mooring
 * toward the middle of the lake, where the lake's own view is looking.
 */
export function returnTarget(home: Vec3, middle: Vec3): Vec3 {
  const dx = middle[0] - home[0];
  const dz = middle[2] - home[2];
  const length = Math.hypot(dx, dz) || 1;
  return [home[0] + (dx / length) * RETURN_REACH, 0, home[2] + (dz / length) * RETURN_REACH];
}

/**
 * The way back, `t` seconds after arriving from the other side: up through the water where
 * the figure went in, over the side into the boat, and home to the jetty.
 */
export function surfaceScene(t: number, home: Berth, target: Vec3): LakeScene {
  const berth = berthFor(home.at, target);
  const splash = splashPoint(berth, target);
  const tear = 1 - clamp(t / SURFACE_OPEN, 0, 1);
  const climbed = clamp((t - SURFACE_OPEN * 0.5) / SURFACE_CLIMB, 0, 1);
  if (climbed < 1) {
    const way = ahead(berth.yaw);
    const bow: Vec3 = [berth.at[0] + way[0] * 1.3, 0.85, berth.at[2] + way[2] * 1.3];
    const along = lerp3(splash, bow, ease(clamp(climbed * 2 - 1, 0, 1)));
    return {
      boat: berth.at,
      boatYaw: berth.yaw,
      rowing: false,
      swimmer: {
        at: [along[0], lerp(-2.4, 0.85, ease(clamp(climbed * 1.6, 0, 1))), along[2]],
        tilt: Math.PI,
      },
      tear,
      splash,
    };
  }
  const rowed = (t - SURFACE_OPEN * 0.5 - SURFACE_CLIMB) / SURFACE_ROW;
  const pose = glide(berth, home, rowed);
  return { ...restingScene(pose, splash), tear: 0 };
}

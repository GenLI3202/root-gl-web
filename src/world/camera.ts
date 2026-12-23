/**
 * Camera flights between fixed poses, as pure functions: no three.js, no clock of its own.
 * The app owns one `Rig`, advances it every frame and copies the pose to the real camera.
 */
import { clamp, lerp } from "./noise";

export type Vec3 = readonly [number, number, number];

export interface Pose {
  position: Vec3;
  target: Vec3;
  /** Vertical field of view in degrees */
  fov: number;
  /** How far the lens may open on a tall, narrow screen, in degrees; `WIDEST_LENS` if absent */
  widest?: number;
}

/** The widest a view's lens opens on a tall screen unless the view says otherwise */
export const WIDEST_LENS = 78;

export interface Rig {
  from: Pose;
  to: Pose;
  elapsed: number;
  duration: number;
  /** Set on the look up: a way of its own instead of the straight one */
  look?: LookUp;
}

function lerp3(a: Vec3, b: Vec3, t: number): Vec3 {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

function distance(a: Vec3, b: Vec3): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

/** Slow start, slow arrival */
export function ease(t: number): number {
  const k = clamp(t, 0, 1);
  return k * k * k * (k * (6 * k - 15) + 10);
}

/** Two places farther apart than this, in metres, are not on one stage: nobody flies between them */
const ANOTHER_STAGE = 1000;

/** Seconds a flight takes: short hops are quick, the far bank takes a little longer */
export function flightDuration(from: Pose, to: Pose): number {
  return clamp(1.0 + distance(from.position, to.position) / 70, 1.0, 2.6);
}

/**
 * Pose part-way through a flight, `t` from 0 to 1. The camera rises over the middle of a long
 * flight so it clears trees and roofs instead of cutting through them.
 */
export function flightPose(from: Pose, to: Pose, t: number): Pose {
  const k = ease(t);
  const position = lerp3(from.position, to.position, k);
  const lift = Math.min(14, distance(from.position, to.position) * 0.1) * Math.sin(Math.PI * k);
  return {
    position: [position[0], position[1] + lift, position[2]],
    target: lerp3(from.target, to.target, k),
    fov: lerp(from.fov, to.fov, k),
    widest: lerp(from.widest ?? WIDEST_LENS, to.widest ?? WIDEST_LENS, k),
  };
}

/** Where one sits down on the way up, and what the eye then follows */
export interface LookUp {
  /** Behind the shoulder of whoever sits there */
  stand: Vec3;
  /** From below upward */
  line: readonly Vec3[];
  /** What it comes to rest on */
  at: Vec3;
}

/** Seconds of the look up: over to the bench, up along the line, a breath, and up to the face */
const LOOK = { over: 2.4, up: 3.4, breath: 0.9, rise: 3.2 } as const;
export const LOOK_SECONDS = LOOK.over + LOOK.up + LOOK.breath + LOOK.rise;
/** The lens at the bench: open enough for the whole figure overhead */
const LOOK_LENS = 50;

/** A point on a smooth line (Catmull-Rom) through `points`, `k` from 0 to 1 */
function alongLine(points: readonly Vec3[], k: number): Vec3 {
  const along = clamp(k, 0, 1) * (points.length - 1);
  const i = Math.min(points.length - 2, Math.floor(along));
  const u = along - i;
  const at = (n: number): Vec3 => points[clamp(n, 0, points.length - 1)];
  const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
  const on = (axis: 0 | 1 | 2): number => {
    const [a, b, c, d] = [p0[axis], p1[axis], p2[axis], p3[axis]];
    return 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u +
      (3 * b - a - 3 * c + d) * u * u * u);
  };
  return [on(0), on(1), on(2)];
}

const smooth = (t: number): number => {
  const k = clamp(t, 0, 1);
  return k * k * (3 - 2 * k);
};

/**
 * The look up, `t` from 0 to 1: the camera comes down behind whoever sits on the bench, the gaze
 * climbs along the line until it meets the face, rests there for a breath, and only then does
 * the camera rise to it.
 */
export function lookUpPose(from: Pose, to: Pose, look: LookUp, t: number): Pose {
  const s = clamp(t, 0, 1) * LOOK_SECONDS;
  const over = smooth(s / LOOK.over);
  const climb = smooth((s - LOOK.over * 0.75) / (LOOK.up + LOOK.over * 0.25));
  const rise = smooth((s - LOOK.over - LOOK.up - LOOK.breath) / LOOK.rise);
  const seated = lerp3(from.position, look.stand, over);
  const gaze = lerp3(from.target, alongLine([...look.line, look.at], climb), over);
  const lens = lerp(from.fov, LOOK_LENS, over);
  return {
    position: lerp3(seated, to.position, rise),
    target: lerp3(gaze, to.target, rise),
    fov: lerp(lens, to.fov, rise),
    widest: lerp(from.widest ?? WIDEST_LENS, to.widest ?? WIDEST_LENS, rise),
  };
}

/** How far `pushPose` goes at most, as shares of the distance to what is looked at */
const PUSH_SHARE = 0.13;
const PUSH_ASIDE = 0.042;

/**
 * The same view from a little nearer and to one side, `push` 0..1: enough for the near things
 * to slide past the far ones, while whatever it looks at stays about where it is.
 */
export function pushPose(pose: Pose, push: number): Pose {
  const [dx, dy, dz] = [0, 1, 2].map((i) => pose.target[i] - pose.position[i]);
  const length = Math.hypot(dx, dy, dz) || 1;
  const near = PUSH_SHARE * push;
  const across = PUSH_ASIDE * length * push;
  const flat = Math.hypot(dx, dz) || 1;
  const side: Vec3 = [(-dz / flat) * across, 0, (dx / flat) * across];
  return {
    ...pose,
    position: [
      pose.position[0] + dx * near + side[0],
      pose.position[1] + dy * near + side[1],
      pose.position[2] + dz * near + side[2],
    ],
    target: [pose.target[0] + side[0] * 0.35, pose.target[1], pose.target[2] + side[2] * 0.35],
  };
}

/**
 * The camera while the figure leaps into the lake: it pushes in from where it stood, half
 * the way to the place the figure goes in, and turns to look at it. `follow` runs 0 to 1; from
 * behind a walker, who leaps from right before the camera, it goes only a small `share` of it.
 */
export function leapPose(from: Pose, splash: Vec3, follow: number, share = 0.5): Pose {
  const near = share * follow;
  return {
    position: [
      lerp(from.position[0], splash[0], near),
      lerp(from.position[1], 3, near),
      lerp(from.position[2], splash[2], near),
    ],
    target: [
      lerp(from.target[0], splash[0], follow),
      lerp(from.target[1], 0.4, follow),
      lerp(from.target[2], splash[2], follow),
    ],
    fov: lerp(from.fov, 34, follow),
    // A view that opens its lens wider than most gives that up as the camera pushes in
    widest: lerp(from.widest ?? WIDEST_LENS, WIDEST_LENS, follow),
  };
}

export function createRig(pose: Pose): Rig {
  return { from: pose, to: pose, elapsed: 0, duration: 0 };
}

export function isFlying(rig: Rig): boolean {
  return rig.elapsed < rig.duration;
}

/** Where the camera is right now */
export function rigPose(rig: Rig): Pose {
  // Landed: exactly the pose asked for, not a rounding error away from it
  if (rig.elapsed >= rig.duration) return rig.to;
  const t = rig.elapsed / rig.duration;
  return rig.look ? lookUpPose(rig.from, rig.to, rig.look, t) : flightPose(rig.from, rig.to, t);
}

/**
 * Start a flight to `to` from wherever the camera is now, even in the middle of another
 * flight. `instant` jumps there (reduced motion, deep links on load); `look` takes the
 * slow way of the look up.
 */
export function flyTo(rig: Rig, to: Pose, instant = false, look?: LookUp): Rig {
  // The mountain beyond the pass lies far off in the same space: from there it is a cut
  const [ax, , az] = rigPose(rig).position;
  const apart = Math.hypot(to.position[0] - ax, to.position[2] - az) > ANOTHER_STAGE;
  if (instant || apart) return { from: to, to, elapsed: 0, duration: 0 };
  const from = rigPose(rig);
  if (look) return { from, to, elapsed: 0, duration: LOOK_SECONDS, look };
  return { from, to, elapsed: 0, duration: flightDuration(from, to) };
}

export function stepRig(rig: Rig, dt: number): Rig {
  if (!isFlying(rig)) return rig;
  return { ...rig, elapsed: Math.min(rig.duration, rig.elapsed + Math.max(0, dt)) };
}

/**
 * Turn the view by a small yaw and pitch (radians) around the camera, for looking around with
 * the pointer. Returns the new target; the position stays.
 */
export function lookOffset(pose: Pose, yaw: number, pitch: number): Vec3 {
  const dx = pose.target[0] - pose.position[0];
  const dy = pose.target[1] - pose.position[1];
  const dz = pose.target[2] - pose.position[2];
  const flat = Math.hypot(dx, dz);
  const heading = Math.atan2(dx, dz) + yaw;
  const elevation = clamp(Math.atan2(dy, flat) + pitch, -1.2, 1.2);
  const length = Math.hypot(flat, dy);
  return [
    pose.position[0] + Math.sin(heading) * Math.cos(elevation) * length,
    pose.position[1] + Math.sin(elevation) * length,
    pose.position[2] + Math.cos(heading) * Math.cos(elevation) * length,
  ];
}

/**
 * The court on Saturn's rings. The rings are a floor: inside a short reach they pull the player
 * down onto either face, where the player stands, runs with the thrust keys and jumps. A gate
 * stands across the rings as a hoop that travels with the planet, and a line across the rings
 * marks how far out a throw counts as a three.
 *
 * Nothing here is kept in the state of the world: where the rings are follows from the time,
 * so rewinding and predicting need nothing more.
 */
import { pathCrossing, type PathCrossing } from "./crossing";
import { BODIES, bodyPosition, bodyVelocity, DT } from "./system";
import type { CourtDef, HoopDef, Vec3 } from "./types";

/** Saturn. */
export const RING_BODY = 6;
/** Inner and outer edge of the rings, in radii of the planet. */
export const RING_INNER = 1.35;
export const RING_OUTER = 2.05;

const planet = BODIES[RING_BODY];
/** The axis of the planet: the rings lie across it. */
const NORMAL: Vec3 = Object.freeze({ x: -Math.sin(planet.tilt), y: Math.cos(planet.tilt), z: 0 });
/** Two axes in the plane of the rings; the gate stands out along the second and faces the first. */
const E1: Vec3 = Object.freeze({ x: Math.cos(planet.tilt), y: Math.sin(planet.tilt), z: 0 });
const E2: Vec3 = Object.freeze({ x: 0, y: 0, z: 1 });

export const RING_COURT = Object.freeze({
  normal: NORMAL,
  along: E1,
  out: E2,
  inner: RING_INNER * planet.radius,
  outer: RING_OUTER * planet.radius,
  /** Height of the middle of the player over the rings when standing on them. */
  stand: 1.5,
  /** How far from the rings their pull is felt. */
  reach: 4,
  /** Acceleration toward the rings inside that reach; less than the thrust, so one can leave. */
  pull: 26,
  /** Speed of a run on the rings. */
  run: 9,
  /** How fast a run takes hold or stops, per second. */
  grip: 60,
  /** Speed a jump leaves the rings with. */
  jump: 9,
  /** Arc along the middle of the rings from the gate to the three-point line. */
  threeArc: 9,
});

const MID = (RING_COURT.inner + RING_COURT.outer) / 2;
const GATE_UP = 2.4;
/** How near the floor counts as standing on it. */
const TOUCH = 0.05;
/** Share of the thrust along the axis that makes a jump. */
export const JUMP_AT = 0.5;

/** The gate across the rings, as a hoop in a frame that travels with the planet's centre. */
export const RING_HOOP: HoopDef = Object.freeze({
  center: Object.freeze({
    x: E2.x * MID + NORMAL.x * GATE_UP,
    y: E2.y * MID + NORMAL.y * GATE_UP,
    z: E2.z * MID + NORMAL.z * GATE_UP,
  }),
  normal: E1,
  radius: 1.9,
  tube: 0.14,
});

/** The gate as a hoop that rides the planet: a world with it in the sky judges a throw at it. */
export const RING_GATE: CourtDef = Object.freeze({ ...RING_HOOP, rides: RING_BODY });

const c: Vec3 = { x: 0, y: 0, z: 0 };
const cv: Vec3 = { x: 0, y: 0, z: 0 };

export interface RingCoords {
  /** Signed height over the plane of the rings, along the axis. */
  h: number;
  /** Distance from the axis. */
  rho: number;
  /** Angle round the axis from the gate toward the side the gate faces, -pi..pi. */
  angle: number;
}

const co: RingCoords = { h: 0, rho: 0, angle: 0 };

/** Where `p` is at time `t`, seen from the rings. */
export function ringCoords(p: Vec3, t: number, out: RingCoords): RingCoords {
  bodyPosition(RING_BODY, t, c);
  const dx = p.x - c.x;
  const dy = p.y - c.y;
  const dz = p.z - c.z;
  out.h = dx * NORMAL.x + dy * NORMAL.y + dz * NORMAL.z;
  const a = dx * E1.x + dy * E1.y + dz * E1.z;
  const b = dx * E2.x + dy * E2.y + dz * E2.z;
  out.rho = Math.hypot(a, b);
  out.angle = Math.atan2(a, b);
  return out;
}

function overRings(at: RingCoords): boolean {
  return at.rho >= RING_COURT.inner && at.rho <= RING_COURT.outer;
}

/** True when a player at `p` stands on the rings at time `t`. */
export function standsOnRings(p: Vec3, t: number): boolean {
  ringCoords(p, t, co);
  return overRings(co) && Math.abs(co.h) <= RING_COURT.stand + TOUCH;
}

/** Adds the pull of the rings on a player at `p` to the acceleration `a`. */
export function ringPull(p: Vec3, t: number, a: Vec3): void {
  ringCoords(p, t, co);
  if (!overRings(co) || Math.abs(co.h) > RING_COURT.reach) return;
  const s = co.h < 0 ? RING_COURT.pull : -RING_COURT.pull;
  a.x += NORMAL.x * s;
  a.y += NORMAL.y * s;
  a.z += NORMAL.z * s;
}

/**
 * The floor, applied after a step: a player who has come down to the rings stands on them,
 * travels with the planet, runs where the thrust (tx, ty, tz, length at most 1) points along
 * the rings and jumps when it points away from them. True when the player stands.
 */
export function ringFloor(p: Vec3, v: Vec3, tx: number, ty: number, tz: number, t: number): boolean {
  ringCoords(p, t, co);
  if (!overRings(co) || Math.abs(co.h) > RING_COURT.stand + TOUCH) return false;
  const side = co.h < 0 ? -1 : 1;
  const lift = side * RING_COURT.stand - co.h;
  p.x += NORMAL.x * lift;
  p.y += NORMAL.y * lift;
  p.z += NORMAL.z * lift;
  bodyVelocity(RING_BODY, t, cv);
  const rx = v.x - cv.x;
  const ry = v.y - cv.y;
  const rz = v.z - cv.z;
  const vn = rx * NORMAL.x + ry * NORMAL.y + rz * NORMAL.z;
  const tn = tx * NORMAL.x + ty * NORMAL.y + tz * NORMAL.z;
  const k = Math.min(1, RING_COURT.grip * DT);
  // Along the rings the velocity goes to that of the run; across them only a jump leads away
  const ax = rx - vn * NORMAL.x;
  const ay = ry - vn * NORMAL.y;
  const az = rz - vn * NORMAL.z;
  const up = tn * side > JUMP_AT ? side * RING_COURT.jump : vn * side > 0 ? vn : 0;
  v.x = cv.x + ax + ((tx - tn * NORMAL.x) * RING_COURT.run - ax) * k + NORMAL.x * up;
  v.y = cv.y + ay + ((ty - tn * NORMAL.y) * RING_COURT.run - ay) * k + NORMAL.y * up;
  v.z = cv.z + az + ((tz - tn * NORMAL.z) * RING_COURT.run - az) * k + NORMAL.z * up;
  return true;
}

/** True when a throw released at `p` at time `t` comes from beyond the three-point line. */
export function threeFrom(p: Vec3, t: number): boolean {
  ringCoords(p, t, co);
  const inside = co.angle >= 0 && co.angle * MID < RING_COURT.threeArc && co.rho <= RING_COURT.outer + 3;
  return !inside;
}

/** Where the gate is at time `t`. */
export function ringHoopAt(t: number, out: Vec3): Vec3 {
  bodyPosition(RING_BODY, t, c);
  out.x = c.x + RING_HOOP.center.x;
  out.y = c.y + RING_HOOP.center.y;
  out.z = c.z + RING_HOOP.center.z;
  return out;
}

/**
 * Moves a sampled path (x y z per sample, one sample every `stride` steps from `startStep`)
 * into the frame that travels with the planet, keeping sample 0 where it is: the path as it is
 * seen from the rings.
 */
export function seenFromRings(points: Float32Array, count: number, stride: number, startStep: number): void {
  bodyPosition(RING_BODY, startStep * DT, cv);
  for (let i = 1; i < count; i++) {
    bodyPosition(RING_BODY, (startStep + i * stride) * DT, c);
    points[i * 3] -= c.x - cv.x;
    points[i * 3 + 1] -= c.y - cv.y;
    points[i * 3 + 2] -= c.z - cv.z;
  }
}

/**
 * Where a sampled path passes the gate on the rings, which travels while the ball flies; the
 * place is given in the world. Null when the path never enters the gate's plane inside the rim.
 */
export function ringHoopCrossing(
  points: ArrayLike<number>,
  count: number,
  stride: number,
  startStep: number,
  ballRadius: number,
): PathCrossing | null {
  const seen = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    bodyPosition(RING_BODY, (startStep + i * stride) * DT, c);
    seen[i * 3] = points[i * 3] - c.x;
    seen[i * 3 + 1] = points[i * 3 + 1] - c.y;
    seen[i * 3 + 2] = points[i * 3 + 2] - c.z;
  }
  const cross = pathCrossing(seen, count, stride, startStep, RING_HOOP, ballRadius);
  if (cross === null) return null;
  bodyPosition(RING_BODY, cross.time, c);
  cross.pos.x += c.x;
  cross.pos.y += c.y;
  cross.pos.z += c.z;
  return cross;
}

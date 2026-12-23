/**
 * The alley-oop with one's own echo. While time runs, the path of the player is kept; when time
 * is run backward, that stretch stays in the sky as an echo of the player that flies it once
 * more. A ball that comes to the echo's hand while the echo is in front of the hoop is caught
 * and put in. Everything here is plain numbers.
 */
import { hoopCenterAt } from "../sim/flight";
import { predictFlight } from "../sim/predict";
import { ballRadiusOf, DT } from "../sim/system";
import { TUNING } from "../sim/tuning";
import type { CourtDef, Vec3 } from "../sim/types";

/** How near the ball has to come to the echo to be caught. */
export const CATCH_RADIUS = 4;
/** How far from the hoop an echo may be and still put the ball in. */
export const OOP_RANGE = 16;
/** Speed the echo sends the ball at the hoop with. */
export const OOP_SPEED = 26;
/** The shortest stretch worth an echo: one second. */
export const ECHO_MIN_STEPS = 120;

/** Where the player was, step by step: `points` holds x y z for `count` steps from `start`. */
export interface EchoTrack {
  start: number;
  count: number;
  points: Float32Array;
}

/** Remembers where the player was at each of the latest steps. */
export class SelfTrack {
  private readonly size = TUNING.rewindSteps + 1;
  private readonly points = new Float32Array(this.size * 3);
  private readonly steps = new Int32Array(this.size).fill(-1);

  record(step: number, p: Vec3): void {
    const slot = step % this.size;
    this.steps[slot] = step;
    this.points[slot * 3] = p.x;
    this.points[slot * 3 + 1] = p.y;
    this.points[slot * 3 + 2] = p.z;
  }

  /** The stretch from step `from` to step `to`, both included; null when part of it is not known. */
  cut(from: number, to: number): EchoTrack | null {
    const count = to - from + 1;
    if (count < 1 || count > this.size) return null;
    const points = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const slot = (from + i) % this.size;
      if (this.steps[slot] !== from + i) return null;
      points.set(this.points.subarray(slot * 3, slot * 3 + 3), i * 3);
    }
    return { start: from, count, points };
  }
}

/** Where the echo is at `step`; false outside its stretch. */
export function echoAt(track: EchoTrack, step: number, out: Vec3): boolean {
  const i = step - track.start;
  if (i < 0 || i >= track.count) return false;
  out.x = track.points[i * 3];
  out.y = track.points[i * 3 + 1];
  out.z = track.points[i * 3 + 2];
  return true;
}

/** True when the ball is at the echo's hand and the echo is in front of the hoop, in range. */
export function canCatch(ball: Vec3, echo: Vec3, court: CourtDef, time: number): boolean {
  if (Math.hypot(ball.x - echo.x, ball.y - echo.y, ball.z - echo.z) > CATCH_RADIUS) return false;
  const c = hoopCenterAt(court, time, scratch);
  const dx = echo.x - c.x;
  const dy = echo.y - c.y;
  const dz = echo.z - c.z;
  const n = court.normal;
  return Math.hypot(dx, dy, dz) <= OOP_RANGE && dx * n.x + dy * n.y + dz * n.z > 1;
}

const scratch: Vec3 = { x: 0, y: 0, z: 0 };
const met: Vec3 = { x: 0, y: 0, z: 0 };
const on: Vec3 = { x: 0, y: 0, z: 0 };

/** True when a throw along `path` (one sample a step from `start`) meets `echo` before step `last`. */
export function echoMeets(echo: EchoTrack, path: { points: ArrayLike<number>; count: number }, start: number,
  last: number, court: CourtDef): boolean {
  const { points, count } = path;
  for (let i = 1; i < count && start + i <= last; i++) {
    if (!echoAt(echo, start + i, met)) continue;
    on.x = points[i * 3];
    on.y = points[i * 3 + 1];
    on.z = points[i * 3 + 2];
    if (canCatch(on, met, court, (start + i) * DT)) return true;
  }
  return false;
}

const target: Vec3 = { x: 0, y: 0, z: 0 };

/**
 * The velocity that sends a ball released at `from` at the start of step `step` through the
 * hoop: aimed at the centre, then corrected by where the flight really passes the plane.
 * False when no such throw is found.
 */
export function dunkVelocity(from: Vec3, step: number, body: number, court: CourtDef, out: Vec3): boolean {
  hoopCenterAt(court, step * DT, target);
  const clear = 0.5 * (court.radius - ballRadiusOf(body));
  for (let pass = 0; pass < 5; pass++) {
    const dx = target.x - from.x;
    const dy = target.y - from.y;
    const dz = target.z - from.z;
    const l = Math.hypot(dx, dy, dz);
    if (l < 1e-6) return false;
    out.x = (dx / l) * OOP_SPEED;
    out.y = (dy / l) * OOP_SPEED;
    out.z = (dz / l) * OOP_SPEED;
    const flight = predictFlight(from, out, step, body, court, 480, 1);
    if (flight.cross?.scored && flight.cross.offset < clear) return true;
    const plane = flight.plane;
    if (plane === null) return false;
    const c = hoopCenterAt(court, plane.time, scratch);
    target.x += c.x - plane.pos.x;
    target.y += c.y - plane.pos.y;
    target.z += c.z - plane.pos.z;
  }
  return false;
}

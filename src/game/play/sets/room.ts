/**
 * The room the game is played in, and what a set has to keep clear of. Plain numbers, so tests
 * can hold a set to them without a picture.
 *
 * The room is a drum round the sun that holds every planet, always, and the ways a player
 * flies. It is convex: from anywhere inside it, nothing that stands outside can come before
 * anything inside. A set stands outside, so it never hides a planet, the hoop or the sun.
 */
import { SUN_HOOP } from "../../sim/system";
import type { Vec3 } from "../../sim/types";

export const ROOM = { radius: 268, low: -92, high: 205 } as const;

/** Where the player starts, seen from the sun: straight on is the middle of the first view. */
export const FIRST_HEADING = Math.atan2(-46, -41);

/** True when `p` is in the room of play. */
export function inRoom(p: Vec3): boolean {
  return Math.hypot(p.x, p.z) < ROOM.radius && p.y > ROOM.low && p.y < ROOM.high;
}

/**
 * How far an eye at `eye` is out of the room, written to `out`: the sets move along by as much,
 * so nobody ever flies into one or past it.
 */
export function driftOf(eye: Vec3, out: Vec3): Vec3 {
  const r = Math.hypot(eye.x, eye.z);
  const over = r > ROOM.radius ? 1 - ROOM.radius / r : 0;
  out.x = eye.x * over;
  out.z = eye.z * over;
  out.y = eye.y > ROOM.high ? eye.y - ROOM.high : Math.min(0, eye.y - ROOM.low);
  return out;
}

/** True when `p` lies behind the hoop, on the side no ball comes from. */
export function behindHoop(p: Vec3): boolean {
  const { center, normal } = SUN_HOOP;
  const d = (p.x - center.x) * normal.x + (p.y - center.y) * normal.y + (p.z - center.z) * normal.z;
  return d < 0;
}

/** Point at `turn` radians from the middle of the first view, `radius` from the sun's axis. */
export function around(turn: number, radius: number, y: number): Vec3 {
  const a = FIRST_HEADING + turn;
  return { x: Math.cos(a) * radius, y, z: Math.sin(a) * radius };
}

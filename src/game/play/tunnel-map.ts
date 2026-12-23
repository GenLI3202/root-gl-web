/**
 * Where the tunnel between the universes hangs, and the hoops cut in its walls. Plain numbers,
 * so tests and the browser checks can find them without a picture.
 */
import type { HoopDef, Vec3 } from "../sim/types";

/**
 * The tunnel between the universes: a square tube of comic panels hanging above the plane of
 * the orbits, open at both ends. Each wall is a panel showing one of the other universes;
 * flying out through a wall goes there.
 */
export const TUNNEL = { x: 100, y: 50, z: -30, half: 10, length: 36 } as const;

const AXIS_LENGTH = Math.hypot(TUNNEL.x, TUNNEL.z);
/** Unit axis of the tube: level, pointing away from the sun. */
export const TUNNEL_AXIS: Vec3 = Object.freeze({ x: TUNNEL.x / AXIS_LENGTH, y: 0, z: TUNNEL.z / AXIS_LENGTH });
/** Level unit vector across the tube. */
export const TUNNEL_SIDE: Vec3 = Object.freeze({ x: -TUNNEL_AXIS.z, y: 0, z: TUNNEL_AXIS.x });

/** True when `p` is inside the tube, its open ends included. */
export function insideTunnel(p: Vec3): boolean {
  const dx = p.x - TUNNEL.x;
  const dz = p.z - TUNNEL.z;
  const along = dx * TUNNEL_AXIS.x + dz * TUNNEL_AXIS.z;
  const across = dx * TUNNEL_SIDE.x + dz * TUNNEL_SIDE.z;
  return (
    Math.abs(along) <= TUNNEL.length / 2 && Math.abs(across) < TUNNEL.half && Math.abs(p.y - TUNNEL.y) < TUNNEL.half
  );
}

/** The universes beyond the walls that have a hoop cut in them, as seen from home. */
export type WallUniverse = "pixel" | "neon" | "scrap";
export const WALL_UNIVERSES: readonly WallUniverse[] = ["pixel", "neon", "scrap"];

/**
 * The wall each of them is on, seen from home: 1 the wall across from the sun's side, 2 the
 * ceiling, 3 the floor (the numbering of `tunnelWall`).
 */
export const HOME_WALL: Readonly<Record<WallUniverse, number>> = Object.freeze({ pixel: 1, neon: 2, scrap: 3 });

/** Radius of the hoop cut in a wall. */
export const WALL_HOOP_RADIUS = 2.4;

/** The way out of the tube through wall `wall`, as a unit vector. */
function outOf(wall: number): Vec3 {
  if (wall === 0) return TUNNEL_SIDE;
  if (wall === 1) return { x: -TUNNEL_SIDE.x, y: 0, z: -TUNNEL_SIDE.z };
  return { x: 0, y: wall === 2 ? 1 : -1, z: 0 };
}

function wallHoop(wall: number): HoopDef {
  const out = outOf(wall);
  return Object.freeze({
    center: Object.freeze({
      x: TUNNEL.x + out.x * TUNNEL.half,
      y: TUNNEL.y + out.y * TUNNEL.half,
      z: TUNNEL.z + out.z * TUNNEL.half,
    }),
    // Entered from inside the tube: a ball goes in on its way out into the universe beyond
    normal: Object.freeze({ x: -out.x + 0, y: -out.y + 0, z: -out.z + 0 }),
    radius: WALL_HOOP_RADIUS,
    tube: 0.2,
  });
}

/**
 * The hoops in the middle of the walls of the eight-bit, neon and scrapbook universes, as the
 * tunnel is seen from home. A ball thrown from home out through one is a basket over there.
 */
export const WALL_HOOPS: Readonly<Record<WallUniverse, HoopDef>> = Object.freeze({
  pixel: wallHoop(HOME_WALL.pixel),
  neon: wallHoop(HOME_WALL.neon),
  scrap: wallHoop(HOME_WALL.scrap),
});

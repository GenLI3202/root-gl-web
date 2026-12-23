import type { HoopDef } from "../sim/types";

// The way the torn-paper door faces, made a unit vector
const FACING = { x: 0.82, y: 0.05, z: 0.57 };
const SCALE = 1 / Math.sqrt(FACING.x * FACING.x + FACING.y * FACING.y + FACING.z * FACING.z);

/**
 * The hoop of the ink pool: the inner edge of the disc round its black hole. It lies in the
 * plane of the door, at its middle, and is entered from the side the door faces.
 */
export const INK_HOOP: HoopDef = Object.freeze({
  center: Object.freeze({ x: -45, y: 34, z: 70 }),
  normal: Object.freeze({ x: FACING.x * SCALE, y: FACING.y * SCALE, z: FACING.z * SCALE }),
  radius: 2.2,
  tube: 0.2,
});

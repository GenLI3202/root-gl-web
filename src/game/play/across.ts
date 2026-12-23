/**
 * Which universe each part of the figure is drawn in while it is half through a way between
 * universes, a wall of the tunnel or the torn-paper door: a part already through is drawn the
 * way of the universe beyond, one not yet through the way of the universe being left.
 */
import type { Vec3 } from "../sim/types";
import { PORTAL_RADIUS } from "./portal";
import { INK_HOOP } from "./portal-map";
import { insideTunnel } from "./tunnel-map";
import { tunnelWall, tunnelWalls, type Universe } from "./universes";

/** How near the door's plane the figure must be for a part of it to be half through. */
const DOOR_REACH = 4;
/** How far from the door's middle a move still counts as through it, as for the figure. */
const DOOR_OPENING = PORTAL_RADIUS * 0.85;

/** How far `p` is in front of the door's plane: negative behind it. */
function doorSide(p: Vec3): number {
  const c = INK_HOOP.center;
  const n = INK_HOOP.normal;
  return (p.x - c.x) * n.x + (p.y - c.y) * n.y + (p.z - c.z) * n.z;
}

/** How far `p` is from the line through the door's middle along its way through. */
function offDoor(p: Vec3): number {
  const c = INK_HOOP.center;
  const n = INK_HOOP.normal;
  const out = doorSide(p);
  return Math.hypot(p.x - c.x - n.x * out, p.y - c.y - n.y * out, p.z - c.z - n.z * out);
}

/**
 * The universe `part` of the figure is drawn in, the figure's middle being at `body` in
 * `current`. `cameFrom` is the universe the figure has just left through a wall of the tube,
 * if it has.
 */
export function partUniverse(
  part: Vec3,
  body: Vec3,
  current: Universe,
  cameFrom: Universe | null,
): Universe {
  // In the tube: a part past one of its walls is in the universe drawn on that wall
  if (insideTunnel(body)) {
    const wall = tunnelWall(body, part);
    return wall < 0 ? current : tunnelWalls(current)[wall];
  }
  // Just out through a wall: a part still in the tube is in the universe left behind
  if (cameFrom && insideTunnel(part)) return cameFrom;
  // At the door between home and the ink pool
  if (current === "home" || current === "ink") {
    const a = doorSide(body);
    const b = doorSide(part);
    if (Math.abs(a) < DOOR_REACH && a * b < 0 && offDoor(part) < DOOR_OPENING) {
      return current === "home" ? "ink" : "home";
    }
  }
  return current;
}

/**
 * The room a picture is taken in: a square tube open at both ends, like the tunnel between the
 * universes. The camera of the show stands back outside it, so the walls it stands outside of
 * come out, the way a film set's walls come out for the camera.
 */
import type { Object3D, Vector3 } from "three";

/** A wall of the room: what draws it, and the unit vector out of the tube through it. */
export interface RoomWall {
  object: Object3D;
  out: Vector3;
}

export interface ShowRoom {
  center: Vector3;
  /** Unit vector along the tube. */
  axis: Vector3;
  /** Unit vector across the tube, square to `axis`. */
  side: Vector3;
  /** Unit vector up the cross-section, square to both. */
  up: Vector3;
  /** Half the width of the square cross-section. */
  half: number;
  length: number;
  walls: readonly RoomWall[];
}

/** A way that crosses a wall by less than this a step runs along it. */
const EPSILON = 1e-6;

/** True when `eye` stands outside the wall whose way out of the tube is `out`: the wall faces it. */
export function outsideWall(room: ShowRoom, out: Vector3, eye: Vector3): boolean {
  return eye.clone().sub(room.center).dot(out) > room.half;
}

/**
 * How far along `forward`, the unit direction of the view, the first wall seen from inside the
 * tube stands on the line of sight through `from`: negative when it stands nearer the camera than
 * `from`, Infinity when the line of sight meets none.
 */
export function wallAhead(room: ShowRoom, from: Vector3, forward: Vector3): number {
  const rel = from.clone().sub(room.center);
  const along = rel.dot(room.axis);
  const alongStep = forward.dot(room.axis);
  let nearest = Infinity;
  for (const [across, other] of [
    [room.side, room.up],
    [room.up, room.side],
  ]) {
    for (const sign of [1, -1]) {
      // Seen from inside: the way out through it runs on along the view
      const step = sign * forward.dot(across);
      if (step < EPSILON) continue;
      const t = (room.half - sign * rel.dot(across)) / step;
      if (t >= nearest) continue;
      const onWall =
        Math.abs(along + alongStep * t) <= room.length / 2 &&
        Math.abs(rel.dot(other) + forward.dot(other) * t) <= room.half + EPSILON;
      if (onWall) nearest = t;
    }
  }
  return nearest;
}

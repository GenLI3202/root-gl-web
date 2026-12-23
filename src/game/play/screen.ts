import type { PerspectiveCamera, Vector2, Vector3 } from "three";

export interface ScreenPoint {
  /** CSS pixels from the left and the top. */
  x: number;
  y: number;
  /** True when the direction lies off screen or behind: the point is then on the edge it lies beyond. */
  away: boolean;
}

/**
 * Where on screen the direction `toward` (from the camera, any length) lies. Off screen or
 * behind, it is brought to the edge it lies beyond, so there is always something to turn
 * toward. `scratch` is overwritten.
 */
export function onScreen(
  camera: PerspectiveCamera,
  toward: Vector3,
  screen: Vector2,
  scratch: Vector3,
  out: ScreenPoint,
): ScreenPoint {
  const v = scratch.copy(toward).transformDirection(camera.matrixWorldInverse);
  const half = Math.tan((camera.fov * Math.PI) / 360);
  const ahead = Math.max(-v.z, 1e-4);
  let x = v.x / (ahead * half * camera.aspect);
  let y = v.y / (ahead * half);
  const behind = v.z > -1e-3;
  out.away = behind || Math.abs(x) > 0.9 || Math.abs(y) > 0.86;
  if (out.away) {
    // Along the same bearing from the centre, out to a margin inside the frame
    const bx = behind ? v.x : x;
    const by = behind ? v.y : y;
    const reach = Math.max(Math.abs(bx) / 0.86, Math.abs(by) / 0.8, 1e-6);
    x = bx / reach;
    y = by / reach;
  }
  out.x = (x * 0.5 + 0.5) * screen.x;
  out.y = (0.5 - y * 0.5) * screen.y;
  return out;
}

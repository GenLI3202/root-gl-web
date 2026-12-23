/**
 * Keeps a thrown ball in sight: the trail behind it, and a thin ring round it once it is too
 * small to see.
 */
import type { PerspectiveCamera, Scene, Vector2, Vector3 } from "three";
import { BallTrail, TRAIL_POINTS } from "../render/ball-trail";
import type { Shot } from "./shot";

/** Seen smaller than this many CSS pixels across, the ball gets its ring. */
export const SMALL_BALL = 14;

/**
 * The last stretch of the way flown at `step`, x y z a point, the ball at `ball` last; the count
 * of points written to `out`.
 */
export function flownBehind(shot: Pick<Shot, "points" | "count" | "stride" | "releaseStep">, step: number,
  ball: Vector3, out: Float32Array): number {
  const now = Math.min(shot.count - 1, Math.floor((step - shot.releaseStep) / shot.stride));
  if (now < 0) return 0;
  const first = Math.max(0, now - (TRAIL_POINTS - 2));
  let n = 0;
  for (let i = first; i <= now; i++, n++) {
    for (let k = 0; k < 3; k++) out[n * 3 + k] = shot.points[i * 3 + k];
  }
  out[n * 3] = ball.x;
  out[n * 3 + 1] = ball.y;
  out[n * 3 + 2] = ball.z;
  return n + 1;
}

export class BallFinder {
  private readonly trail = new BallTrail();
  private readonly points = new Float32Array(TRAIL_POINTS * 3);

  constructor(scene: Scene) {
    scene.add(this.trail.group);
  }

  /**
   * Draws the trail of `shot` with its ball at `ball`, `radius` big. Where the ball is on screen
   * when it needs its ring, else null.
   */
  update(shot: Shot, step: number, ball: Vector3, radius: number, camera: PerspectiveCamera, screen: Vector2,
    scratch: Vector3): { x: number; y: number } | null {
    const pixel = (2 * Math.tan((camera.fov * Math.PI) / 360)) / screen.y;
    this.trail.draw(this.points, flownBehind(shot, step, ball, this.points), camera.position, pixel);
    if ((2 * radius) / (ball.distanceTo(camera.position) * pixel) >= SMALL_BALL) return null;
    const ndc = scratch.copy(ball).project(camera);
    if (ndc.z > 1 || Math.abs(ndc.x) > 1 || Math.abs(ndc.y) > 1) return null;
    return { x: (ndc.x * 0.5 + 0.5) * screen.x, y: (0.5 - ndc.y * 0.5) * screen.y };
  }

  hide(): void {
    this.trail.hide();
  }

  dispose(): void {
    this.trail.dispose();
  }
}

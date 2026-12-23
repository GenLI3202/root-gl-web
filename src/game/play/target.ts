/**
 * Which planet a press plucks: the one nearest the crosshair among those the player can see.
 * With none in sight it is the nearest off screen, and an arrow says where to turn: pressing
 * must never do nothing.
 */
import { type PerspectiveCamera, type Vector2, Vector3 } from "three";
import { BODIES, BODY_COUNT, bodyPosition } from "../sim/system";
import type { Vec3 } from "../sim/types";
import { type EdgeFrame, edgeOf, type EdgeSpot } from "./edge";

/** Room the flames of the sun take round it, and how much of the view the player's own body does. */
const SUN_FLAMES = 1.18;
const FIGURE_RADIUS = 0.9;

/** What planets are looked for with. */
export interface TargetView {
  camera: PerspectiveCamera;
  screen: Vector2;
  frame: EdgeFrame;
  /** Where the player is: the figure stands before the camera. */
  player: Vec3;
}

export interface Target {
  /** The planet, 1 to 9; 0 when there is none at all. */
  body: number;
  /** The arrow toward it; null when it is in sight. */
  arrow: EdgeSpot | null;
}

const place: Vec3 = { x: 0, y: 0, z: 0 };
const toward = new Vector3();
const forward = new Vector3();
const between = new Vector3();
const scratch = new Vector3();

/** True when a ball of `radius` round `at` stands before the middle of what lies along `way`. */
export function hides(at: Vec3, radius: number, eye: Vector3, way: Vector3): boolean {
  const distance = way.length();
  between.set(at.x - eye.x, at.y - eye.y, at.z - eye.z);
  const along = between.dot(way) / distance;
  if (along <= 0 || along >= distance) return false;
  return between.lengthSq() - along * along < radius * radius;
}

/** True when the sun, another planet or the figure hides planet `body` along `way`. */
function hidden(body: number, time: number, view: TargetView, way: Vector3): boolean {
  const eye = view.camera.position;
  if (hides(view.player, FIGURE_RADIUS, eye, way)) return true;
  for (let i = 0; i < BODY_COUNT; i++) {
    if (i === body) continue;
    const radius = BODIES[i].radius * (i === 0 ? SUN_FLAMES : 1);
    if (hides(bodyPosition(i, time, place), radius, eye, way)) return true;
  }
  return false;
}

/** The planet to pluck at sky time `time`; `out` is the one that is the ball in the air, if any. */
export function targetOf(view: TargetView, time: number, out: number): Target {
  const { camera, screen, frame } = view;
  camera.getWorldDirection(forward);
  let best: Target = { body: 0, arrow: null };
  let bestOff = Infinity;
  for (let i = 1; i < BODY_COUNT; i++) {
    if (i === out) continue;
    bodyPosition(i, time, place);
    toward.set(place.x, place.y, place.z).sub(camera.position);
    const distance = toward.length();
    const cos = Math.min(1, Math.max(-1, toward.dot(forward) / distance));
    // A planet in sight comes before every one that is not, however near the edge that is
    let off = Math.acos(cos) - Math.asin(Math.min(1, BODIES[i].radius / distance));
    const arrow = edgeOf(camera, toward, screen, frame, scratch);
    if (arrow) off += Math.PI;
    else if (hidden(i, time, view, toward)) off += 3 * Math.PI;
    if (off >= bestOff) continue;
    bestOff = off;
    best = { body: i, arrow };
  }
  return best;
}

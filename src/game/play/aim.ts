/**
 * Aiming a throw: how a wind-up becomes a speed, and the line of the throw with what answers to
 * it. While the ball is held the throw from here is predicted and drawn, yellow when it goes in,
 * with the ring of the solver's throw, the wind-up bar and the flames of the hoop; while the ball
 * flies, the rest of its way stays drawn.
 */
import { type PerspectiveCamera, type Vector2, Vector3 } from "three";
import { ringHoopCrossing, seenFromRings } from "../sim/ringcourt";
import type { Vec3 } from "../sim/types";
import type { World } from "../sim/world";
import type { Arrows } from "./arrows";
import { type EdgeFrame, edgeOf } from "./edge";
import type { Hud } from "./hud";
import { onScreen, type ScreenPoint } from "./screen";
import type { Shot } from "./shot";
import type { Sky } from "./sky";

export const SPEED_MIN = 8;
export const SPEED_MAX = 52;
/** How far the crosshair may sit from the solver's aim and still be in the ring, in radians. */
export const ASSIST_ANGLE = 0.1;
/** Half the width of the yellow stretch of the wind-up, as a share of the whole bar. */
export const ASSIST_ZONE = 0.11;

export const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));

/** The speed of a throw let go at `charge` of the wind-up, 0..1. */
export function speedOf(charge: number): number {
  return SPEED_MIN + (SPEED_MAX - SPEED_MIN) * clamp01(charge);
}

/** Where on the wind-up the throw of `speed` lies, 0..1. */
export function chargeOf(speed: number): number {
  return clamp01((speed - SPEED_MIN) / (SPEED_MAX - SPEED_MIN));
}

/** What the aim is drawn with. */
export interface AimParts {
  world: World;
  sky: Pick<Sky, "showPrediction" | "hidePrediction">;
  hud: Pick<Hud, "setAimRing" | "setCharge">;
  arrows: Pick<Arrows, "set">;
  /** Where along the edge an arrow may stand. */
  frame: EdgeFrame;
  hoop: { setHot(heat: number): void };
  camera: PerspectiveCamera;
  screen: Vector2;
}

/** How the throw stands this frame. */
export interface AimState {
  /** The solver shows its work: it draws its own lines, and nothing is aimed meanwhile. */
  solving: boolean;
  /** The ball is in hand and aimed: not while time runs back, nor turned to a dribble. */
  aiming: boolean;
  /** The ball flies, with time running forward. */
  flying: boolean;
  /** The player is in front of the hoop: a press dunks, and there is nothing to aim. */
  dunk: boolean;
  charging: boolean;
  charge: number;
  /** The crosshair is in the ring of the solver's throw. */
  inRing: boolean;
  /** The wind-up is in the yellow stretch of the solver's speed. */
  inZone: boolean;
  /** The solver found a throw from here, along `assistAim` at `assistSpeed`. */
  assistFound: boolean;
  assistAim: Vector3;
  assistSpeed: number;
  /** Half the width of the yellow stretch round that speed, as a share of the bar. */
  zone: number;
  /** The way a throw by hand goes. */
  aim: Vec3;
  onCourt: boolean;
  ballRadius: number;
  /** Seconds of play, for the beat of the flames. */
  wall: number;
  /** The throw in the air, if any. */
  shot: Shot | null;
}

const side = new Vector3();
const ringPoint: ScreenPoint = { x: 0, y: 0, away: false };

/** Draws the aim for this frame; true when the line drawn is the yellow one, the throw that goes in. */
export function drawAim(parts: AimParts, s: AimState): boolean {
  if (s.solving) {
    clearAim(parts);
    parts.hoop.setHot(0.55);
    return false;
  }
  if (s.aiming && s.dunk) {
    clearAim(parts);
    parts.sky.hidePrediction();
    parts.hoop.setHot(0.55 + 0.25 * beatOf(s));
    return true;
  }
  if (s.aiming) return drawHeld(parts, s);
  drawFlight(parts, s);
  clearAim(parts);
  parts.hoop.setHot(0);
  return false;
}

/** Takes the wind-up bar, the circle and its arrow away. */
function clearAim(parts: AimParts): void {
  parts.hud.setCharge(-1, -1, 0);
  parts.hud.setAimRing(null, false, 0);
  parts.arrows.set("aim", null);
}

/** The beat of the flames while the throw is on, 0..1. */
function beatOf(s: AimState): number {
  return 0.5 + 0.5 * Math.sin(s.wall * 9);
}

function drawHeld(parts: AimParts, s: AimState): boolean {
  const { world, hud, camera, screen } = parts;
  // In the ring, and while winding up in the yellow, the line is the throw that goes in
  const assisted = s.inRing && (!s.charging || s.inZone);
  const speed = assisted ? s.assistSpeed : speedOf(s.charging ? s.charge : 0.5);
  const prediction = world.predictShot(assisted ? s.assistAim : s.aim, speed, 720, 4);
  let scoring = assisted || prediction.cross?.scored === true;
  // Up to the hoop when the throw reaches it, otherwise the whole way
  const step = world.state.step;
  let count = prediction.cross
    ? Math.min(prediction.count, Math.ceil((prediction.cross.step - step) / 4) + 1)
    : prediction.count;
  if (s.onCourt && !assisted) {
    // On the rings the line is drawn as it is seen from there, and it ends at the gate
    const gate = ringHoopCrossing(prediction.points, prediction.count, 4, step, s.ballRadius);
    if (gate && (!prediction.cross || gate.time < prediction.cross.time)) {
      scoring = gate.scored;
      count = Math.min(prediction.count, Math.ceil((gate.step - step) / 4) + 1);
    }
    seenFromRings(prediction.points, prediction.count, 4, step);
  }
  const lineIn = scoring && (s.charging || assisted);
  parts.sky.showPrediction(prediction.points, count, s.charging ? 1 : 0.6, lineIn, camera.position);
  // The circle where the crosshair has to go, or an arrow at the edge it lies beyond
  const away = s.assistFound ? edgeOf(camera, s.assistAim, screen, parts.frame, side) : null;
  parts.arrows.set("aim", away);
  const ring = s.assistFound && !away ? onScreen(camera, s.assistAim, screen, side, ringPoint) : null;
  // The ring is as wide as the aim is forgiving
  const ringSize = (Math.tan(ASSIST_ANGLE) / Math.tan((camera.fov * Math.PI) / 360)) * screen.y;
  hud.setAimRing(ring, s.inRing, ringSize);
  // The hoop answers to being aimed at: its flames reach out, and beat while the throw is on
  parts.hoop.setHot(s.inRing ? (s.charging && s.inZone ? 1 : 0.55 + 0.25 * beatOf(s)) : 0.15);
  hud.setCharge(s.charging ? s.charge : -1, s.inRing ? chargeOf(s.assistSpeed) : -1, s.zone);
  return lineIn;
}

/** While the ball flies, the rest of its way stays drawn: yellow when it is going in. */
function drawFlight(parts: AimParts, s: AimState): void {
  const shot = s.shot;
  const step = parts.world.state.step;
  const from = shot ? Math.floor((step - shot.releaseStep) / shot.stride) : 0;
  const to = shot
    ? shot.crossStep > 0
      ? Math.min(shot.count, Math.ceil((shot.crossStep - shot.releaseStep) / shot.stride) + 1)
      : shot.count
    : 0;
  if (shot && s.flying && from >= 0 && from < to) {
    parts.sky.showPrediction(shot.points.subarray(from * 3), to - from, 0.7, shot.scored, parts.camera.position);
  } else {
    parts.sky.hidePrediction();
  }
}

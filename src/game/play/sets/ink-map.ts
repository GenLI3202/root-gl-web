/** Where the ink mountains stand and how the great stroke runs: plain numbers. */
import type { Vec3 } from "../../sim/types";
import { around } from "./room";

/** A massif painted on one sheet, bent round the sun: angles in degrees from the first view. */
export interface Massif {
  turn: number;
  radius: number;
  /** Height of its tallest peak over the mist. */
  height: number;
  /** Half the breadth of the sheet. */
  width: number;
  /** How near it is: 1 full ink with every crease, 0 a pale wash. */
  near: number;
}

/** Height of the sea of mist all of them stand in. */
export const MIST = -255;

/** Nearest first: what a near sheet covers is never painted. */
export const MASSIFS: readonly Massif[] = Object.freeze([
  { turn: -50, radius: 400, height: 215, width: 320, near: 1 },
  { turn: 54, radius: 390, height: 185, width: 280, near: 1 },
  { turn: 118, radius: 420, height: 230, width: 320, near: 1 },
  { turn: 205, radius: 400, height: 210, width: 330, near: 1 },
  { turn: -76, radius: 600, height: 330, width: 440, near: 0.62 },
  { turn: 26, radius: 640, height: 270, width: 420, near: 0.55 },
  { turn: 84, radius: 600, height: 330, width: 460, near: 0.62 },
  { turn: 160, radius: 620, height: 360, width: 480, near: 0.55 },
  { turn: 248, radius: 600, height: 330, width: 420, near: 0.62 },
  { turn: -26, radius: 900, height: 330, width: 620, near: 0.28 },
  { turn: 52, radius: 940, height: 420, width: 700, near: 0.28 },
  { turn: 130, radius: 900, height: 470, width: 760, near: 0.28 },
  { turn: 215, radius: 940, height: 460, width: 800, near: 0.28 },
  { turn: 285, radius: 900, height: 430, width: 680, near: 0.28 },
  { turn: 6, radius: 1350, height: 560, width: 900, near: 0.06 },
  { turn: 76, radius: 1350, height: 700, width: 1100, near: 0.06 },
  { turn: 155, radius: 1350, height: 720, width: 1200, near: 0.06 },
  { turn: 240, radius: 1350, height: 700, width: 1200, near: 0.06 },
  { turn: 312, radius: 1350, height: 660, width: 1000, near: 0.06 },
]);

/** The hole at the heart of the ink pool, a little wider than the sun it replaces. */
export const HOLE_RADIUS = 13.5;
/** Where the stroke leaves the disc round the hole, inside every orbit. */
export const DISC_EDGE = 33;

/** A place on the stroke: its middle and half its breadth there. */
export interface StrokePoint extends Vec3 {
  half: number;
}

const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
const ease = (t: number): number => t * t * (3 - 2 * t);
const part = (t: number, from: number, to: number): number =>
  ease(Math.min(1, Math.max(0, (t - from) / (to - from))));

/** Share of the stroke that winds round the hole. */
const DISC_SHARE = 0.3;
/** Turns round the sun in the disc, and from there to the end of the tail. */
const DISC_TURNS = 2.4;
const TAIL_TURNS = 1.8;
const START_TURN = 0.6;
/** Share of the tail spent on the way out of the room, and how steeply it dives there. */
const DIVE = 0.55;
const STEEP = 0.75;

/**
 * The stroke at `t`, 0 at the hole and 1 at the end of its tail: it winds out of the hole in a
 * leaning disc, dives under the plane of the orbits, and rises round the whole scene outside it.
 */
export function strokeAt(t: number): StrokePoint {
  const edge = DISC_EDGE - 2.8;
  if (t <= DISC_SHARE) {
    const u = t / DISC_SHARE;
    const p = around(START_TURN + u * DISC_TURNS * Math.PI * 2, mix(HOLE_RADIUS + 2.6, edge, u), 0);
    return { ...p, y: lean(p), half: mix(1.5, 2.9, u) };
  }
  const u = (t - DISC_SHARE) / (1 - DISC_SHARE);
  const out = Math.min(1, u / DIVE);
  // Each turn is as many times wider than the last: the curve of a shell
  const r = edge * (310 / edge) ** out + 70 * part(u, DIVE * 0.8, 1);
  const p = around(START_TURN + (DISC_TURNS + u * TAIL_TURNS) * Math.PI * 2, r, 0);
  const dive = Math.min(1, (r - edge) / 250);
  const y = lean(p) * (1 - part(u, 0, 0.4)) - STEEP * 210 * dive ** 1.15;
  return { ...p, y: y + 330 * part(u, DIVE, 1), half: mix(2.9, 21, out ** 1.6) * (1 - 0.7 * part(u, 0.75, 1)) };
}

/** Height of the disc's plane, tipped away from the hoop. */
function lean(p: Vec3): number {
  return -0.24 * p.x + 0.1 * p.z;
}

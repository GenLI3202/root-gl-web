/**
 * What the valley's neighbour does when not walking or riding, each one rigid piece of the
 * same little figure:
 * - `buildReader()`: on the porch bench with a book, in the cabin's own frame.
 * - `buildClimber(frame)`: on the boulder's yellow route, in the boulder's own frame; drawing
 *   0 holds on with both hands, drawing 1 shakes one arm out.
 * - `buildShooter(frame)`: at the hoop, feet on y = 0 and facing +z; drawing 0 is set with
 *   the ball before the face, drawing 1 on the toes with the shooting arm up. `BALL_AT` is
 *   where the ball's middle is in each drawing; `buildBall()` is the ball about its middle.
 */
import { Vector3 } from "three";
import { BOULDER_ANCHORS, LONGMEN_ANCHORS, PORCH } from "../anchors";
import { Geo, MAT } from "../kit";
import type { Vec3 } from "../kit";
import { C, scale } from "../palette";
import { addFigure } from "./figure";
import type { Side } from "./figure";

/** Where on the bench the reader sits, clear of the things on the table */
const [SEAT_X, SEAT_Y, READER_Z] = PORCH.seat;

export function buildReader(): Geo {
  const geo = new Geo();
  const hip = new Vector3(SEAT_X, SEAT_Y + 0.065, READER_Z);
  // Facing the table (+x), bowed a little over the book; the figure's first side is toward +z
  const up = new Vector3(0.14, 1, 0).normalize();
  const front = new Vector3(1, -0.14, 0).normalize();
  const book = new Vector3(SEAT_X + 0.47, SEAT_Y + 0.5, READER_Z);
  const side = (z: number): Side => ({
    ankle: new Vector3(SEAT_X + 0.44, PORCH.deck + 0.05, READER_Z + z * 0.09),
    toes: new Vector3(1, 0, z * 0.12).normalize(),
    kneeHint: new Vector3(0.4, 1, 0),
    hand: new Vector3(book.x - 0.01, book.y - 0.04, book.z + z * 0.14),
    handDir: new Vector3(0.5, 0.7, -z * 0.5).normalize(),
    elbowHint: new Vector3(0, -1, z * 0.7),
  });
  addFigure(geo, { hip, up, front, ...side(1), other: side(-1) });
  // The open book, leaning back toward the face: its cover, and the pages inside it
  const lean: [number, number, number] = [0, 0, -0.5];
  geo.box(0.02, 0.21, 0.3, { at: [book.x + 0.012, book.y, book.z], rot: lean, color: C.book,
    mat: MAT.hard });
  geo.box(0.012, 0.19, 0.27, { at: [book.x - 0.004, book.y + 0.004, book.z], rot: lean,
    color: C.chalk, mat: MAT.hard });
  return geo;
}

/**
 * Sitting on the stone bench at the cliff's foot and looking up at the Buddha, hands on the
 * knees; in the cliff's own frame.
 */
export function buildSitter(): Geo {
  const [bx, by, bz] = LONGMEN_ANCHORS.bench;
  const [fx, , fz] = LONGMEN_ANCHORS.face;
  const ahead = new Vector3(fx - bx, 0, fz - bz).normalize();
  const right = new Vector3(-ahead.z, 0, ahead.x);
  const seat = new Vector3(bx, by, bz);
  const place = (forward: number, up: number, aside: number): Vector3 =>
    seat.clone().addScaledVector(ahead, forward).addScaledVector(right, aside)
      .add(new Vector3(0, up, 0));
  // Leaning back a little, as one does to see something high above
  const up = new Vector3(0, 1, 0).addScaledVector(ahead, -0.2).normalize();
  const front = ahead.clone().add(new Vector3(0, 0.2, 0)).normalize();
  const side = (sign: number): Side => ({
    ankle: place(0.42, -0.34, sign * 0.11),
    toes: ahead.clone().addScaledVector(right, sign * 0.18).normalize(),
    kneeHint: new Vector3(0, 1, 0).add(ahead),
    hand: place(0.3, 0.16, sign * 0.14),
    handDir: ahead.clone().add(new Vector3(0, -0.35, 0)).normalize(),
    elbowHint: right.clone().multiplyScalar(sign).add(new Vector3(0, -0.6, 0)),
  });
  const geo = new Geo();
  addFigure(geo, { hip: place(0, 0.06, 0), up, front, ...side(1), other: side(-1) });
  return geo;
}

/** Drawings of the climber */
export const CLIMB_FRAMES = 2;

export function buildClimber(frame: number): Geo {
  const hold = (index: number): Vector3 => new Vector3(...BOULDER_ANCHORS.holds[index]);
  // The yellow route on the front wall: its first jug underfoot, its pinch and top jug in hand
  const [start, pinch, jug] = [hold(0), hold(2), hold(1)];
  // The wall overhangs: how far it comes out for each metre of height
  const lean = (jug.z - start.z) / (jug.y - start.y);
  const out = new Vector3(0, -lean, 1).normalize();
  const up = new Vector3(0, 1, lean).normalize();
  const wall = (x: number, y: number, off: number): Vector3 =>
    new Vector3(x, y, start.z + (y - start.y) * lean).addScaledVector(out, off);
  const resting = frame % CLIMB_FRAMES === 1;
  // Hanging straight-armed from the jug, hips sunk a little while the other arm rests
  const hip = wall((pinch.x + jug.x) / 2 + 0.05, resting ? 1.33 : 1.4, 0.3);
  const shoulder = hip.clone().addScaledVector(up, 0.5).add(new Vector3(-0.15, 0, 0));
  const high: Side = {
    hand: jug.clone().addScaledVector(out, 0.05).add(new Vector3(0, 0.03, 0)),
    handDir: up.clone().multiplyScalar(0.6).addScaledVector(out, -0.8).normalize(),
    elbowHint: new Vector3(1, -0.3, 0.4),
    // The free leg flags out to the side to balance
    ankle: wall(hip.x + 0.36, hip.y - 0.74, 0.2),
    kneeHint: new Vector3(0.4, 0, 1),
    toes: new Vector3(0.35, -0.6, -0.7).normalize(),
  };
  const low: Side = {
    hand: resting
      ? shoulder.clone().add(new Vector3(-0.1, -0.56, 0.12))
      : pinch.clone().addScaledVector(out, 0.06),
    handDir: resting
      ? new Vector3(0, -1, 0)
      : out.clone().multiplyScalar(-0.9).addScaledVector(up, 0.3).normalize(),
    elbowHint: resting ? new Vector3(-0.3, 0, 1) : new Vector3(-1, -0.6, 0.4),
    ankle: start.clone().addScaledVector(out, 0.1).add(new Vector3(0, 0.07, 0)),
    kneeHint: new Vector3(-1, 0.2, 0.7),
    toes: out.clone().multiplyScalar(-0.9).add(new Vector3(0, -0.3, 0)).normalize(),
  };
  const geo = new Geo();
  // Facing the rock, the figure's first side lies toward +x
  addFigure(geo, { hip, up, front: out.clone().negate(), ...high, other: low });
  return geo;
}

/** Drawings of the shooter, and the ball's middle in each of them */
export const SHOT_FRAMES = 2;
export const BALL_RADIUS = 0.12;
export const BALL_AT: readonly [Vec3, Vec3] = [
  [0, 1.37, 0.3],
  [-0.08, 2.12, 0.3],
];

export function buildShooter(frame: number): Geo {
  const up = frame % SHOT_FRAMES === 1;
  const hipY = up ? 0.92 : 0.8;
  const [ballX, ballY, ballZ] = BALL_AT[up ? 1 : 0];
  const leg = (x: number): Pick<Side, "ankle" | "toes" | "kneeHint"> => ({
    // Up on the toes as the ball leaves
    ankle: new Vector3(x, up ? 0.11 : 0.05, 0),
    toes: new Vector3(Math.sign(x) * 0.12, up ? -0.55 : 0, 1).normalize(),
    kneeHint: new Vector3(0, 0, 1),
  });
  // Facing +z, the figure's first side lies toward -x: the shooting arm
  const shooting: Side = {
    ...leg(-0.1),
    hand: up
      ? new Vector3(ballX - 0.03, ballY - 0.14, ballZ - 0.08)
      : new Vector3(ballX - 0.11, ballY - 0.06, ballZ - 0.04),
    handDir: up ? new Vector3(0, 0.45, 1).normalize() : new Vector3(0.3, 0.7, 0.5).normalize(),
    elbowHint: up ? new Vector3(-0.2, -0.2, 1) : new Vector3(-0.6, -1, 0),
  };
  const guiding: Side = {
    ...leg(0.1),
    hand: up
      ? new Vector3(0.2, ballY - 0.4, ballZ - 0.08)
      : new Vector3(ballX + 0.11, ballY - 0.06, ballZ - 0.04),
    handDir: up ? new Vector3(-0.2, 0.9, 0.3).normalize() : new Vector3(-0.3, 0.7, 0.5).normalize(),
    elbowHint: up ? new Vector3(1, -0.5, 0.3) : new Vector3(0.6, -1, 0),
  };
  const geo = new Geo();
  addFigure(geo, {
    hip: new Vector3(0, hipY, 0),
    up: new Vector3(0, 1, up ? 0.03 : 0.08).normalize(),
    front: new Vector3(0, up ? -0.03 : -0.08, 1).normalize(),
    ...shooting,
    other: guiding,
  });
  return geo;
}

export function buildBall(): Geo {
  const geo = new Geo();
  geo.ball(BALL_RADIUS, { color: C.hoopOrange, mat: MAT.hard, detail: 1, smooth: true });
  // Two seams
  const seam = { color: scale(C.hoopOrange, 0.35), mat: MAT.hard, seg: 14, radial: 3 };
  geo.ring(BALL_RADIUS, 0.007, seam);
  geo.ring(BALL_RADIUS, 0.007, { ...seam, rot: [Math.PI / 2, 0, 0] });
  return geo;
}

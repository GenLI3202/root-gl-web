/**
 * The carve: for a few seconds the board runs along its own edge and never slips. It only tips,
 * and its shape draws the bend, so there is no fall line to wait for: the edges may be changed
 * wherever one is. Nothing brakes it but going on round, uphill.
 */
import { STEP } from "./tuning";
import type { Ride, Side } from "./ride";

export const CARVE = {
  /** Seconds it lasts, and how many perfect turns it takes to earn it */
  seconds: 4.6,
  needs: 5,
  /** Metres: the bend of a board on its full edge */
  radius: 10.5,
  /** Full edges per second that it tips, and how quickly what slips dies away */
  roll: 3.6,
  holds: 16,
  /** It pushes on up to this speed */
  push: 3,
  most: 17.5,
  glide: 0.03,
  /** Across the hill it goes no further, degrees */
  across: [54, 82],
  /** Coins this near come to the line */
  reach: 4.6,
} as const;

/** Riding with the other foot in front */
export const SWITCH = {
  /** A small hop turns one round, in so many seconds */
  hop: 2.3,
  seconds: 0.42,
  /** How much shorter the good moment is on the side one does not know so well */
  tight: 0.7,
} as const;

const DEG = Math.PI / 180;
const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x));
const smooth = (lo: number, hi: number, x: number): number => {
  const t = clamp((x - lo) / (hi - lo), 0, 1);
  return t * t * (3 - 2 * t);
};

const ground = { y: 0, gx: 0, gz: 0 };

/** One step on the edge alone; `pull` and `air` are the ride's own */
export function rail(ride: Ride, steer: number, pull: number, air: number): void {
  const want = Math.abs(steer) < 0.15 ? 0 : steer;
  const by = STEP * CARVE.roll;
  ride.edge += clamp(want - ride.edge, -by, by);
  if (Math.abs(ride.edge) > 0.06) ride.side = Math.sign(ride.edge) as Side;
  const speed = ride.speed;
  const [from, to] = CARVE.across;
  const stop = 1 - smooth(from, to, (ride.side * ride.heading) / DEG);
  const bend = (ride.edge * speed * stop) / CARVE.radius;
  // Tipped to neither side it looks for the fall line, slowly
  const fall = want === 0 ? -clamp(ride.heading / (24 * DEG), -1, 1) * 0.8 : 0;
  ride.yawRate += (bend + fall - ride.yawRate) * (1 - Math.exp(-STEP / 0.06));
  ride.yaw += ride.yawRate * STEP;

  const { gx, gz } = ride.mountain.ground(ride.x, ride.z, ground);
  const k = pull / (1 + gx * gx + gz * gz);
  ride.vx -= gx * k * STEP;
  ride.vz -= gz * k * STEP;
  const [nx, nz] = [Math.sin(ride.yaw), -Math.cos(ride.yaw)];
  let along = ride.vx * nx + ride.vz * nz;
  const aside = (ride.vx * -nz + ride.vz * nx) * Math.exp(-STEP * CARVE.holds);
  along -= Math.sign(along) * Math.min(Math.abs(along), 9.81 * CARVE.glide * STEP);
  along *= Math.max(0, 1 - air * speed * STEP);
  if (along < CARVE.most) along += CARVE.push * STEP;
  ride.vx = nx * along - nz * aside;
  ride.vz = nz * along + nx * aside;
}

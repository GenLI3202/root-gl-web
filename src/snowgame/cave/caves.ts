/**
 * The caves of ice. One stands beside the piste on every run but the first, each time somewhere
 * else, and who rides in falls out of the mountain. `CAVES` is the switch: with it off nothing of
 * this folder's pictures is loaded, and nothing on the mountain knows of another game.
 */
import type { Item } from "../sim/course";
import type { Mountain } from "../sim/mountain";
import type { Ride, Tree } from "../sim/ride";
import { STEP } from "../sim/tuning";

export const CAVES = true;

export interface Cave {
  x: number;
  y: number;
  z: number;
  /** The way one rides in: a yaw, as the ride's */
  yaw: number;
  /** It calls: coins lead into it and it draws one in. After a no it only stands there, open to
   *  whoever thinks again */
  calls: boolean;
}

/** Metres: half the mouth, the ice on both sides of it, how deep the hill behind it is */
export const MOUTH = { half: 3.1, high: 4.4, wall: 1.7, deep: 9 } as const;
/** From here the cave draws one in: metres before it, metres aside, per second */
const PULL = { from: 15, aside: 5.5, rate: 0.9 } as const;
/** Coins lead into it, one every so many metres */
const TRAIL = { coins: 7, apart: 3.4 } as const;

/** Run by run: on which piste, metres down it, metres right of its middle. All ways pass there */
const PLACES = [
  null,
  { piste: "mid", s: 27, d: 7 },
  { piste: "home", s: 16, d: -7.5 },
  { piste: "top", s: 27, d: -6.5 },
] as const;

export function caveOf(mountain: Mountain, run: number): Cave | null {
  const place = PLACES[run];
  if (!place) return null;
  const { x, z, yaw } = mountain.place(place.piste, place.s, place.d);
  return { x, y: mountain.height(x, z), z, yaw, calls: true };
}

/** A place in the cave's own measures: metres right of its middle, metres beyond its mouth */
export function inCave(cave: Cave, x: number, z: number): { aside: number; into: number } {
  const [sin, cos] = [Math.sin(cave.yaw), -Math.cos(cave.yaw)];
  const [dx, dz] = [x - cave.x, z - cave.z];
  return { aside: -dx * cos + dz * sin, into: dx * sin + dz * cos };
}

/** The other way round */
export function outOf(cave: Cave, aside: number, into: number): { x: number; z: number } {
  const [sin, cos] = [Math.sin(cave.yaw), -Math.cos(cave.yaw)];
  return { x: cave.x + sin * into - cos * aside, z: cave.z + cos * into + sin * aside };
}

/** Coins from the middle of the piste into the mouth: nobody has to be told */
export function trail(cave: Cave, mountain: Mountain): Item[] {
  return Array.from({ length: TRAIL.coins }, (_, i) => {
    const far = 1.5 + i * TRAIL.apart;
    const bend = ((i / (TRAIL.coins - 1)) ** 1.6 * 5.5) * -Math.sign(middle(cave, mountain));
    const { x, z } = outOf(cave, bend, -far);
    return { kind: "coin", x, y: mountain.height(x, z) + 0.75, z, yaw: 0, taken: false };
  });
}

/** On which side of the piste's middle it stands: metres to the right */
const middle = (cave: Cave, mountain: Mountain): number => mountain.piste(cave.x, cave.z).d || 1;

/** What one bounces off: the ice beside the mouth and the hill behind it. It costs no life */
export function walls(cave: Cave): Tree[] {
  const { half, wall, deep } = MOUTH;
  const post = (aside: number, into: number, r: number): Tree => ({ ...outOf(cave, aside, into), r, soft: true });
  const sides = [-1, 1].flatMap((side) => [
    post(side * (half + wall * 0.75), 0.6, wall * 0.62),
    post(side * (half + wall * 0.4), 3, wall),
  ]);
  return [...sides, post(0, deep * 0.62, half + 0.4)];
}

/** Whether the ride has just gone in through the mouth */
export function enters(cave: Cave | null, ride: Ride): boolean {
  if (!cave || ride.mode === "fall" || ride.mode === "rise") return false;
  const { aside, into } = inCave(cave, ride.x, ride.z);
  // Anywhere under the hill: whoever slips past the ice has come in as well
  return Math.abs(aside) < MOUTH.half + 0.3 && into > -0.4 && into < MOUTH.deep * 0.7;
}

/** A soft pull toward the mouth for one step; nobody who means to pass beside it is held */
export function draw(cave: Cave | null, ride: Ride): void {
  if (!cave?.calls || ride.mode !== "ride") return;
  const { aside, into } = inCave(cave, ride.x, ride.z);
  if (into > 0 || into < -PULL.from || Math.abs(aside) > PULL.aside) return;
  const near = 1 - -into / PULL.from;
  const by = -aside * PULL.rate * near * STEP * 4;
  const [sin, cos] = [Math.sin(cave.yaw), -Math.cos(cave.yaw)];
  ride.vx += -cos * by;
  ride.vz += sin * by;
}

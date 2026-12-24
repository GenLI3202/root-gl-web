/**
 * The people somebody on foot or on the bike may meet in the valley, as round places on the ground
 * that are theirs for the moment: whoever comes along goes round them. The neighbour on their own
 * round waits for whoever stands in their way. Pure arithmetic; no three.js here.
 */
import { BOULDER_ANCHORS, CABIN_ANCHORS, LONGMEN_ANCHORS, PORCH } from "./anchors";
import type { Vec3 } from "./camera";
import { PLACE, toWorld } from "./layout";
import { walkAt } from "./residents";
import type { Pastime } from "./residents";
import type { Round, Step } from "./walk";

/** How far before the rim the shooter stands */
export const SHOT_RANGE = 3.2;

/** Half the width of whoever comes along, pack and all */
const SHOULDERS = 0.35;
const round = ([x, , z]: Vec3, body: number): Round => ({ x, z, r: body + SHOULDERS });

const [rimX, , rimZ] = CABIN_ANCHORS.hoopRim;
const [benchX, benchY, benchZ] = LONGMEN_ANCHORS.bench;
const [faceX, , faceZ] = BOULDER_ANCHORS.face;

/** Hanging on the boulder's wall, over the crash pad */
export const CLIMBER = round(toWorld(PLACE.longmen, [faceX - 1.56, 0, faceZ + 0.06]), 0.55);
/** On the stone seat, looking up at the Buddha */
export const SITTER = round(toWorld(PLACE.longmen, [benchX + 0.12, benchY, benchZ - 0.1]), 0.5);
/** On the porch's bench */
export const READER = round(toWorld(PLACE.cabin, [PORCH.seat[0] + 0.2, 0, PORCH.seat[2]]), 0.42);
/** Before the hoop on the gable */
export const SHOOTER = round(toWorld(PLACE.cabin, [rimX, 0, rimZ + SHOT_RANGE]), 0.42);
const NEIGHBOUR = 0.3;

/** Who keeps to one place, by what the neighbour does and whether the cliff has its two */
export function settledAt(neighbour: Pastime, atCliff: boolean): Round[] {
  const out: Round[] = [];
  if (atCliff || neighbour === "climb") out.push(CLIMBER);
  if (atCliff) out.push(SITTER);
  if (neighbour === "read") out.push(READER);
  if (neighbour === "shoot") out.push(SHOOTER);
  return out;
}

/** The neighbour on their round, so many seconds into it */
export function neighbourAt(walked: number): Round {
  const { x, z } = walkAt(walked);
  return round([x, 0, z], NEIGHBOUR);
}

/**
 * Who of those that are meant to be there has come: nobody comes to a place where somebody stands,
 * but once there they stay
 */
export function haveCome(
  before: readonly Round[],
  meant: readonly Round[],
  visitor: Step | null
): Round[] {
  const free = ({ x, z, r }: Round): boolean =>
    !visitor || Math.hypot(visitor.x - x, visitor.z - z) > r - 0.05;
  return meant.filter((one) => before.includes(one) || free(one));
}

/** How near before them somebody has to be for the neighbour to wait */
const WAITS = 1.35;

/** Whether the neighbour, so many seconds into the round, waits for whoever is at a place */
export function waitsFor(walked: number, { x, z }: Step): boolean {
  const { x: ownX, z: ownZ, yaw, moving } = walkAt(walked);
  const [dx, dz] = [x - ownX, z - ownZ];
  return moving && Math.hypot(dx, dz) < WAITS && dx * Math.sin(yaw) + dz * Math.cos(yaw) > 0;
}

/**
 * The rounds as they are for somebody at a place: whoever is inside one already, because the other
 * has only just come, is not held in it: they can go any way but nearer
 */
export function roundsFor(rounds: readonly Round[], { x, z }: Step): Round[] {
  return rounds.map((one) => {
    const away = Math.hypot(x - one.x, z - one.z);
    // A hair less, so that no rounding puts them inside what is left of it
    return away <= one.r ? { ...one, r: away * (1 - 1e-9) } : one;
  });
}

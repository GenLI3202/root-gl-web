/**
 * The room inside the cabin as plain numbers: its walls, its door, what stands in it and what one
 * walks up to there. The measures are the model's own (`tools/models/lib/cabin-room.json`), in the
 * cabin's frame: the boarded gable toward +z, the porch and the door at +x, the ground at 0. No
 * three.js here.
 */
import plan from "../../../tools/models/lib/cabin-room.json" with { type: "json" };
import type { Vec3 } from "../camera";
import { PLACE, toWorld } from "../layout";
import type { StationId } from "../stations";
import { seenFrom } from "../terrain";
import type { Step } from "../walk";

/** A box that stands on the floor: lowest and highest x and z, and its top */
export type Solid = readonly [x0: number, z0: number, x1: number, z1: number, top: number];

const three = (list: number[]): Vec3 => [list[0], list[1], list[2]];

export const ROOM = {
  floor: plan.floor,
  halfX: plan.halfX,
  halfZ: plan.halfZ,
  /** Top of the long walls, where the roof begins */
  plate: plan.plate,
  /** Height of the boards under the ridge, and what the roof loses for each metre aside */
  ridge: plan.ridge,
  pitch: plan.pitch,
  /** Along z, where the tie beams cross the room from wall to wall */
  beams: plan.beams as readonly number[],
} as const;

/** The logs are so thick, and the east wall's outer face lies there */
export const WALL = 0.37;
export const EAST_FACE = ROOM.halfX + WALL;

export const DOOR = {
  from: plan.door.from,
  to: plan.door.to,
  top: plan.door.top,
  /** The foot of the hinge line, about which the leaf turns */
  hinge: three(plan.door.hinge),
  wide: plan.door.wide,
  /** Degrees the leaf stands into the room: left ajar, and wide open */
  rest: plan.door.rest,
  open: plan.door.open,
  /** The middle of the doorway on the wall's outer face, at the floor */
  mouth: [EAST_FACE, plan.floor, (plan.door.from + plan.door.to) / 2] as Vec3,
} as const;

export const SOLIDS: Readonly<Record<string, Solid>> = Object.fromEntries(
  Object.entries(plan.solids).map(([name, box]) => [name, box as unknown as Solid])
);

/** A thing in the room one walks up to: where it is, and from which side it is looked at */
export interface RoomSight {
  at: Vec3;
  from: Vec3;
}

export const SIGHTS = Object.fromEntries(
  Object.entries(plan.sights).map(([id, { at, from }]) => [id, { at: three(at), from: three(from) }])
) as Readonly<Partial<Record<StationId, RoomSight>>>;

/** The map on the wall, and where one stands before it; and before the books, on coming back */
export const MAP = { at: three(plan.map.at), stand: three(plan.map.stand) } as const;
export const BEFORE_BOOKS = three(plan.books.stand);
/** The lamp on the table and the fire in the hearth */
export const LAMP_AT = three(plan.lamp);
export const FIRE_AT = three(plan.fire);

/** A point of the cabin's frame in the valley, and a place of the valley in the cabin's frame */
export const inValley = (local: Vec3): Vec3 => toWorld(PLACE.cabin, local);
export const inCabin = (x: number, z: number): [number, number] => seenFrom(PLACE.cabin, x, z);

/** The heading of whoever looks from one point of the cabin's frame to another */
export function headingIn(from: Vec3, to: Vec3): number {
  const [a, b] = [inValley(from), inValley(to)];
  return Math.atan2(b[0] - a[0], a[2] - b[2]);
}

/** Whether a place of the valley lies within the room's walls, `more` metres beyond them too */
export function underRoof(x: number, z: number, more = 0): boolean {
  const [cx, cz] = inCabin(x, z);
  return Math.abs(cx) < ROOM.halfX + more && Math.abs(cz) < ROOM.halfZ + more;
}

/** Metres from the middle of the doorway, on the porch side of the wall; Infinity behind it */
export function fromDoor({ x, z }: Step): number {
  const [cx, cz] = inCabin(x, z);
  return cx < EAST_FACE - 0.05 ? Infinity : Math.hypot(cx - DOOR.mouth[0], cz - DOOR.mouth[2]);
}

/**
 * On the porch the room's own ground begins so far before the door, and ends a little farther out:
 * apart, so that nobody flutters between the two. No farther out than it takes: on the room's
 * ground the porch's own things have no sheets
 */
export const THRESHOLD = { in: 0.95, out: 1.35, reach: 1.95 } as const;

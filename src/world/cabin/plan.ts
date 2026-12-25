/**
 * The study inside the cabin as plain numbers: its walls, its entrance, what stands in it and what
 * one walks up to there. The measures are the model's own (`tools/models/lib/cabin-study.json`,
 * which house, room and site share), in the cabin's frame: the gable with the moon window toward
 * +z, the veranda and the entrance at +x, the ground at 0. No three.js here.
 */
import study from "../../../tools/models/lib/cabin-study.json" with { type: "json" };
import type { Vec3 } from "../camera";
import { PLACE, toWorld } from "../layout";
import type { StationId } from "../stations";
import { seenFrom } from "../terrain";
import type { Step } from "../walk";

/** A box that stands on the floor: lowest and highest x and z, and its top */
export type Solid = readonly [x0: number, z0: number, x1: number, z1: number, top: number];

const three = (list: number[]): Vec3 => [list[0], list[1], list[2]];
/** What the room keeps for itself in the plan */
const own = study.room;

export const ROOM = {
  floor: study.floor,
  halfX: study.inner.x,
  halfZ: study.inner.z,
  /** Top of the long walls, where the roof begins */
  plate: study.plate,
  /**
   * Height of the roof's underside at the ridge, and what a straight roof would lose for each metre
   * aside; the real one hangs below that line by `sag` (`roofUnder`)
   */
  ridge: study.ridge,
  pitch: study.roof.pitch,
  sag: study.roof.sag,
  /** Along z, where the tie beams cross the room from wall to wall */
  beams: own.frames as readonly number[],
} as const;

/** Height of the roof's underside over a place of the room, `x` metres beside the ridge */
export function roofUnder(x: number): number {
  const aside = Math.abs(x);
  return ROOM.ridge - ROOM.pitch * aside * (1 + ROOM.sag * (1 - aside / ROOM.halfX));
}

/** The two openings the sun could come in by: the moon window toward the lake, the window over the desk */
export const OPENINGS = {
  moon: { x: study.moonWindow.x, y: study.moonWindow.y, radius: study.moonWindow.radius },
  west: { z: study.westWindow.z as readonly number[], y: study.westWindow.y as readonly number[] },
} as const;

/** The moon window seen from the room: its middle, and how far its ring reaches */
export const MOON = { x: OPENINGS.moon.x, y: OPENINGS.moon.y, rim: study.moonWindow.radius + study.moonWindow.ring } as const;

/** The walls are so thick, and the east wall's outer face lies there */
export const WALL = study.outer.x - study.inner.x;
export const EAST_FACE = ROOM.halfX + WALL;

const { entrance } = study;
/** Half the width of the round entrance where it meets the floor */
const AT_FLOOR = Math.sqrt(entrance.radius ** 2 - (entrance.y - study.floor) ** 2);

/** The round entrance in the east wall, and the lattice panel that slides along the wall behind it */
export const DOOR = {
  /** Along the wall at the floor, and the opening's highest point */
  from: entrance.z - AT_FLOOR,
  to: entrance.z + AT_FLOOR,
  top: entrance.y + entrance.radius,
  /** The middle of the round opening on the wall's outer face, and its radius */
  centre: [EAST_FACE, entrance.y, entrance.z] as Vec3,
  radius: entrance.radius,
  /** Metres along z the panel has slid when it stands clear of the entrance */
  slide: (entrance.slides[0] + entrance.slides[1]) / 2 - entrance.z,
  /** The middle of the doorway on the wall's outer face, at the floor */
  mouth: [EAST_FACE, study.floor, entrance.z] as Vec3,
} as const;

/** A thing that stands with its back at a place and looks one way: the box about its foot */
function about([x, z]: number[], [fx, fz]: number[], wide: number, deep: number, top: number): Solid {
  const corners = [-wide / 2, wide / 2].flatMap((u) => [0, deep].map((w) => [x + fz * u + fx * w, z - fx * u + fz * w]));
  const [xs, zs] = [corners.map((c) => c[0]), corners.map((c) => c[1])];
  const within = (v: number, half: number): number => Math.max(-half, Math.min(half, v));
  return [
    within(Math.min(...xs), ROOM.halfX), within(Math.min(...zs), ROOM.halfZ),
    within(Math.max(...xs), ROOM.halfX), within(Math.max(...zs), ROOM.halfZ), ROOM.floor + top,
  ];
}
/** A thing that stands about a place, so far to each side */
const round = ([x, z]: number[], half: number, top: number): Solid => [x - half, z - half, x + half, z + half, ROOM.floor + top];

const { cases, teaTable, hearth, desk } = study;
const SHELVED = { ideas: cases.ideas, literature: cases.literature, polecon: cases.polecon, wuxia: cases.wuxia, scifi: cases.scifi } as const;
/** The five bookcases by the names of what stands in them */
export type CaseId = keyof typeof SHELVED;

/** What stands on the floor and is walked round */
export const SOLIDS: Readonly<Record<string, Solid>> = {
  ...Object.fromEntries(
    Object.entries(SHELVED).map(([name, one]) => [name, about(one.back, one.faces, one.wide, cases.deep, one.high)])
  ),
  teaTable: [
    teaTable.at[0] - teaTable.wide / 2, teaTable.at[1] - teaTable.deep / 2,
    teaTable.at[0] + teaTable.wide / 2, teaTable.at[1] + teaTable.deep / 2, ROOM.floor + teaTable.high,
  ],
  cushion: round(teaTable.cushion, 0.25, 0.14),
  hearth: [-ROOM.halfX, hearth.z[0], -ROOM.halfX + own.hearth.deep + own.hearth.slab, hearth.z[1], ROOM.floor + own.hearth.high],
  basket: round(own.basket, 0.19, 0.44),
  desk: [-ROOM.halfX, desk.z[0], -ROOM.halfX + desk.deep, desk.z[1], ROOM.floor + own.desk.high],
  stool: round(own.desk.stool, 0.2, 0.44),
  lamp: round(study.lamp.at, 0.17, own.lampHigh),
  daybed: [own.daybed.x[0], -ROOM.halfZ, own.daybed.x[1], -ROOM.halfZ + own.daybed.deep, ROOM.floor + own.daybed.high + 0.35],
  stand: round(own.stand, 0.19, 0.62),
  vase: round(own.vase, 0.18, 1.5),
  jar: round(own.jar, 0.19, 0.8),
};

/** A thing in the room one walks up to: where it is, and from which side it is looked at */
export interface RoomSight {
  at: Vec3;
  from: Vec3;
}

export const SIGHTS = Object.fromEntries(
  Object.entries(own.sights).map(([id, { at, from }]) => [id, { at: three(at), from: three(from) }])
) as Readonly<Partial<Record<StationId, RoomSight>>>;

/** The map on the wall, and where one stands before it; and before the books, on coming back */
export const MAP = { at: three(own.map.at), stand: three(own.map.stand) } as const;
export const BEFORE_BOOKS = three(own.books.stand);
/** What one looks at there oneself, while the camera looks straight at the wall of books */
export const LOOKS_TO = three(own.books.looks);
/** The standing paper lamp, where it shines, and the fire in the hearth */
export const LAMP_AT: Vec3 = [study.lamp.at[0], ROOM.floor + own.lampHigh - 0.22, study.lamp.at[1]];
export const FIRE_AT = three(own.fire);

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

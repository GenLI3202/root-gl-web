/**
 * The cabin's room as a stage of its own: one walks on to it on the porch, a step before the door,
 * and off it again a little farther out. Nothing moves when one does, only the ground is another:
 * the valley's ends at the wall, this one goes through the open door. What one walks up to in
 * the room are the valley's own stations, at places of the room's. Plain numbers, no three.js.
 */
import type { Vec3 } from "../camera";
import type { DoorId } from "../door-names";
import { PLACE } from "../layout";
import { smoothstep } from "../noise";
import type { Door, Gate, Nook, Rest, Shift, Sight, Stage } from "../stage";
import type { StationId } from "../stations";
import type { RoomGrid } from "./ground";
import {
  BEFORE_BOOKS, DOOR, LOOKS_TO, MAP, ROOM, SIGHTS, THRESHOLD, fromDoor, headingIn, inCabin, inValley, underRoof,
} from "./plan";

const NO_SHIFT: Shift = { turn: 0, move: [0, 0, 0] };

/** How near one stands to a thing in the room to read its sheet, and how far off a click walks up to it */
const INDOORS = { within: 2.5, stand: 1.45 } as const;

/** The things of the room that have a sheet, as the valley tells places */
export const ROOM_SIGHTS: Readonly<Partial<Record<StationId, Sight>>> = Object.fromEntries(
  Object.entries(SIGHTS).map(([id, sight]) => [
    id,
    { at: inValley(sight.at), from: inValley(sight.from), ...INDOORS },
  ])
);
export const ROOM_STATIONS = Object.keys(ROOM_SIGHTS) as StationId[];

/** How far from the middle of each thing a click still means it: a wall of books is wide, a notebook is not */
const REACHED: Readonly<Partial<Record<StationId, number>>> = { reading: 1.25, notes: 0.42, guitar: 0.5 };

/**
 * The thing of the room a ray passes closest to, within its reach; the nearest wins. In the room
 * the valley's own places for these things are behind walls and answer to nothing
 */
export function pickSight(origin: Vec3, direction: Vec3): StationId | null {
  let best: StationId | null = null;
  let nearest = Infinity;
  for (const id of ROOM_STATIONS) {
    const at = ROOM_SIGHTS[id]?.at;
    if (!at) continue;
    const [ox, oy, oz] = [at[0] - origin[0], at[1] - origin[1], at[2] - origin[2]];
    const along = ox * direction[0] + oy * direction[1] + oz * direction[2];
    if (along <= 0 || along >= nearest) continue;
    const off = Math.sqrt(Math.max(0, ox * ox + oy * oy + oz * oz - along * along));
    if (off > (REACHED[id] ?? 0.5)) continue;
    best = id;
    nearest = along;
  }
  return best;
}

/** The room's own doors: both are met inside it only */
export type RoomDoor = Extract<DoorId, "map" | "cabin">;

const before = inValley(MAP.stand);
/** The map on the wall: a hand on it, and the whole valley lies below */
export const MAP_DOOR: Door = {
  id: "map",
  at: before,
  within: 1.25,
  facing: 0.9,
  near: 2.4,
  heading: headingIn(MAP.stand, MAP.at),
  back: before,
  up: true,
};

/**
 * Where one stands again on coming back from the reading room's page: before the books. Nothing
 * in the room offers it; it is the way back alone
 */
export const BOOKS_DOOR: Door = {
  id: "cabin",
  at: inValley(BEFORE_BOOKS),
  within: 0,
  facing: 0,
  near: 0,
  heading: headingIn(BEFORE_BOOKS, LOOKS_TO),
  view: headingIn(BEFORE_BOOKS, [BEFORE_BOOKS[0], 0, ROOM.halfZ]),
  back: inValley(BEFORE_BOOKS),
};

/** The camera in the room: about as high as the eyes of whoever walks there, and beside them */
const RESTS = { high: 1.5, level: -0.02, near: 0.64, nearNarrow: 0.82, least: 2, aside: 1.05, asideNarrow: 1 } as const;
/** Metres from the middle of the doorway into the room over which it comes to that */
const COMES_TO_REST = 2.2;

/** So far beside the entrance's middle the camera no longer looks in through it at whoever is inside */
const PAST_ENTRANCE = 1.2;
const indoors = (x: number, z: number): boolean => underRoof(x, z);

/** How much of it holds at a place: nothing before the entrance, and all of it a few steps inside */
export function restIn(x: number, z: number): Rest | null {
  const [cx, cz] = inCabin(x, z);
  const inward = DOOR.mouth[0] - cx;
  if (inward <= 0) return null;
  const along = cz - DOOR.mouth[2];
  const share = smoothstep(0, COMES_TO_REST, Math.hypot(inward, along));
  // Who has gone on from the entrance is not seen from the veranda: to turn there would throw it in
  return { share, ...RESTS, keeps: share === 1 && Math.abs(along) > PAST_ENTRANCE ? indoors : undefined };
}

/** Whether a door is one of the room's */
export const isRoomDoor = (door: DoorId): door is RoomDoor => door === "map" || door === "cabin";

/** On to the room's ground: within reach of the door, once that ground is there and holds one */
export function gateIn(room: () => Stage | null): Gate {
  return {
    passed: (_from, to) => {
      const stage = room();
      return stage !== null && fromDoor(to) < THRESHOLD.in && stage.grid.canStand(to.x, to.z);
    },
    to: room,
    shift: NO_SHIFT,
  };
}

/**
 * The room and the porch before its door, for whoever walks; `valley` is where its door leads back.
 * With `nooks`, the bookcases one steps up to, the books have no sheet there
 */
export function roomStage(grid: RoomGrid, valley: Stage, nooks: readonly Nook[] = []): Stage {
  const out: Gate = {
    passed: (_from, to) => {
      const away = fromDoor(to);
      return away > THRESHOLD.out && away < Infinity && valley.grid.canStand(to.x, to.z);
    },
    to: () => valley,
    shift: NO_SHIFT,
  };
  return {
    name: "cabin",
    grid,
    heightOf: (x, z) => (underRoof(x, z) ? PLACE.cabin.y + ROOM.floor : valley.heightOf(x, z)),
    // Nobody rides in
    rideable: () => false,
    rest: restIn,
    nearestRoad: valley.nearestRoad,
    roadAt: valley.roadAt,
    roadLength: valley.roadLength,
    doors: [MAP_DOOR],
    stations: nooks.length > 0 ? ROOM_STATIONS.filter((id) => id !== "reading") : ROOM_STATIONS,
    sights: ROOM_SIGHTS,
    nooks,
    gates: [out],
  };
}

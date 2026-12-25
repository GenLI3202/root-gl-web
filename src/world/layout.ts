/**
 * Where every prop of the valley stands. One table, used by the scene builder (to place the
 * meshes) and by the station views (to aim the camera at them).
 */
import { CABIN_ANCHORS, JETTY_ANCHORS, LONGMEN_ANCHORS, NICHE_LIGHTS } from "./anchors";
import type { Vec3 } from "./camera";
import { CLIFF, JETTY, PADS, roadAt, terrainHeight } from "./terrain";

export interface Placement {
  x: number;
  y: number;
  z: number;
  /** Rotation about the vertical axis in radians; 0 leaves the prop's front facing +z */
  yaw: number;
  scale?: number;
}

function onGround(x: number, z: number, yaw = 0, sink = 0, scale?: number): Placement {
  return { x, y: terrainHeight(x, z) - sink, z, yaw, scale };
}

const CABIN: Placement = { x: PADS.cabin.x, y: PADS.cabin.height, z: PADS.cabin.z, yaw: -0.1 };
/** A thing fixed to the cabin: a point of the cabin's own frame, and how it is turned there */
function atCabin(local: Vec3, turn: number): Placement {
  const [x, y, z] = toWorld(CABIN, local);
  return { x, y, z, yaw: CABIN.yaw + turn };
}

const passPoint = roadAt(232);
const bendPoint = roadAt(118);

export const PLACE = {
  cabin: CABIN,
  signpost: onGround(-22.6, -3.1, 0.3),
  /**
   * The board that says that the bike is there to be ridden: by the path, a few steps from where it
   * waits, pointing up the road. Whoever rides down to the house turns round before it
   */
  bikeSign: onGround(-26.35, -1.05, 0.3),
  /** What hangs about the credits board, on the cabin's back wall: the ground below the board */
  creditsCorner: atCabin([CABIN_ANCHORS.creditsPlaque[0], 0, CABIN_ANCHORS.creditsPlaque[2] + 0.068], Math.PI),
  mailbox: onGround(PADS.mailbox.x + 0.7, PADS.mailbox.z + 1.7, 0.3),
  longmen: { x: CLIFF.x, y: 0, z: CLIFF.z, yaw: CLIFF.yaw },
  chapel: { x: PADS.chapel.x, y: PADS.chapel.height, z: PADS.chapel.z, yaw: 0.35, scale: 0.62 },
  pavilion: { x: PADS.pavilion.x, y: PADS.pavilion.height, z: PADS.pavilion.z, yaw: -0.35 },
  /** Shore end of the jetty at water level; it runs out along its own +z */
  jetty: { x: JETTY.x, y: 0, z: JETTY.z, yaw: JETTY.yaw },
  milestonePass: {
    x: passPoint.x + passPoint.dirZ * 2.6,
    y: passPoint.y,
    z: passPoint.z - passPoint.dirX * 2.6,
    yaw: 0.2,
  },
  milestoneBend: {
    x: bendPoint.x + bendPoint.dirZ * 2.6,
    y: bendPoint.y,
    z: bendPoint.z - bendPoint.dirX * 2.6,
    yaw: 0.4,
  },
} as const satisfies Record<string, Placement>;

export interface Shrine {
  /** The Buddha's face */
  face: Vec3;
  /** How far about it the light off the pool reaches */
  reach: number;
  /** The way to where that light comes from: the front, and the side the sun leaves in shade */
  waterFrom: Vec3;
  /** The way to where the lake throws light back into the recess */
  kindly: Vec3;
  /** Small lights in the niches: place and reach */
  niches: readonly (readonly [number, number, number, number])[];
}

export const SHRINE: Shrine = {
  face: toWorld(PLACE.longmen, LONGMEN_ANCHORS.face),
  reach: 24,
  waterFrom: toWorld({ x: 0, y: 0, z: 0, yaw: CLIFF.yaw }, [0.74, -0.06, 0.67]),
  kindly: toWorld({ x: 0, y: 0, z: 0, yaw: CLIFF.yaw }, [-0.25, 0.24, 1]),
  niches: NICHE_LIGHTS.map(([x, y, z, reach]) => [...toWorld(PLACE.longmen, [x, y, z]), reach]),
};

/** Where the bike stands before the cabin, in the cabin's frame; it is drawn larger than life */
export const BIKE_PARKED = { at: [1.25, 0, 6.05] as Vec3, scale: 1.42 } as const;

/** The arch bridge spans these two abutments on the ink bank */
export const BRIDGE = {
  west: [PADS.bridgeWest.x + 1.2, PADS.bridgeWest.height, PADS.bridgeWest.z] as Vec3,
  east: [PADS.bridgeEast.x - 1.2, PADS.bridgeEast.height, PADS.bridgeEast.z] as Vec3,
};

/**
 * Power poles from the cabin out of the valley, beside the road toward the pass. The second stands
 * behind the guard rail, as deep in the ground as keeps its top where the wide view has it
 */
export const POLES: readonly Placement[] = [
  { ...onGround(-19.6, -12.6, -0.1), scale: 0.72 },
  { ...onGround(-15.36, -64.72, 0.2, 0.2), scale: 0.74 },
];

/** A point given in a prop's own frame, as a point of the world */
export function toWorld(place: Placement, local: Vec3): Vec3 {
  const s = place.scale ?? 1;
  const cos = Math.cos(place.yaw);
  const sin = Math.sin(place.yaw);
  const x = local[0] * s;
  const z = local[2] * s;
  return [place.x + x * cos + z * sin, place.y + local[1] * s, place.z - x * sin + z * cos];
}

/** Where the boat floats when moored, in the jetty's frame, and the middle of the lake */
export const MOORING: Vec3 = [...JETTY_ANCHORS.mooring];
export const LAKE_MIDDLE: Vec3 = [-15, 0, 10];

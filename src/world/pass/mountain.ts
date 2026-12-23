/**
 * The mountain as a stage for whoever walks or rides: the ground read off what stands there, the
 * road, and the gates in the tunnel. It is told in the same words as the valley's stage.
 */
import { Sphere, Vector3 } from "three";
import type { Object3D } from "three";
import { clamp, lerp } from "../noise";
import type { Pace } from "../pace";
import type { Stage } from "../stage";
import { WalkGrid } from "../walk";
import type { WalkBounds } from "../walk";
import { groundHeight } from "./land";
import { gatherAbout } from "./solids";
import {
  LEGS_FEEL,
  MOUNTAIN_ROAD,
  SUMMIT_DOORS,
  TUNNEL_OUT,
  atHut,
  gateTo,
  glanceAtLake,
} from "./stage";
import { BORE, CLIMB_WAY, HUT, OPEN_ROAD, TUNNEL_LENGTH, UNDER_HILL } from "./way";

/** How far from the road one may go, and about the hut */
const ROADSIDE = 8;
const ABOUT_HUT = 13;

const byHut = (x: number, z: number): number => Math.hypot(x - HUT.at[0], z - HUT.at[2]);

/** Whether the ground at a place is of any use to a walker, with some room about it */
const wanted = (x: number, z: number, more: number): boolean =>
  OPEN_ROAD.nearest(x, z).distance < ROADSIDE + more ||
  UNDER_HILL.nearest(x, z).distance < BORE.half + more ||
  byHut(x, z) < ABOUT_HUT + more;

/** Whether a place stays shut: away from the road and the hut, and all of the land over the tunnel */
export function shutOnMountain(x: number, z: number, y: number): boolean {
  if (UNDER_HILL.nearest(x, z).distance < BORE.half + 1 && y > OPEN_ROAD.points[0].y + 3) return true;
  return !wanted(x, z, 0);
}

/** The bed under the road is no floor: the asphalt over it is */
const underRoad = (name: string, triangle: readonly Vector3[]): boolean =>
  name === "pass-land" && triangle.every(({ x, z }) => OPEN_ROAD.nearest(x, z).distance < 2.75);

function bounds(): WalkBounds {
  const xs = CLIMB_WAY.points.map(({ x }) => x);
  const zs = CLIMB_WAY.points.map(({ z }) => z);
  const more = ABOUT_HUT + 8;
  return {
    minX: Math.min(...xs) - more,
    maxX: Math.max(...xs, HUT.at[0]) + more,
    minZ: Math.min(...zs) - more,
    maxZ: Math.max(...zs, HUT.at[2]) + more,
  };
}

/** The ground of the mountain among `solids`, in slices that give way to the page */
export async function readMountain(solids: readonly Object3D[], pace: Pace): Promise<WalkGrid> {
  const grid = new WalkGrid();
  const near = (x: number, z: number): boolean => wanted(x, z, 6.8);
  const box = bounds();
  const middle = new Vector3((box.minX + box.maxX) / 2, HUT.at[1], (box.minZ + box.maxZ) / 2);
  const about = new Sphere(middle, Math.hypot(box.maxX - box.minX, box.maxZ - box.minZ));
  const chosen = { wanted, about, leaveOut: underRoad };
  const triangles = await gatherAbout(solids, chosen, pace);
  for (const _ of grid.take(triangles, box, near)) await pace();
  const { x, y, z } = CLIMB_WAY.at(TUNNEL_LENGTH / 2);
  const step = atHut([0, 0.05, 2.4]);
  for (const _ of grid.flooding([[x, y, z], step], shutOnMountain)) await pace();
  return grid;
}

/** The camera's ground: under the hill it is the tunnel's floor */
function heightOf(x: number, z: number): number {
  const under = UNDER_HILL.nearest(x, z);
  return under.distance < BORE.half ? under.y : groundHeight(x, z);
}

/** How far from the road's middle a bike may roll, on the climb and on the level place on top */
const BIKE_ROOM = { road: 1.85, top: 9 } as const;

/**
 * Bikes stay on the road, and out of the hut: whoever wants to leave it gets off. The level place
 * before the hut narrows down to the road like a funnel, so that one who has turned round there is
 * led on to it again
 */
function rideable(x: number, z: number): boolean {
  const near = CLIMB_WAY.nearest(x, z);
  const top = clamp((near.s - CLIMB_WAY.length + 11) / 10.5, 0, 1);
  if (near.distance > lerp(BIKE_ROOM.road, BIKE_ROOM.top, top * top)) return false;
  const turn = HUT.heading - Math.PI;
  const [s, c] = [Math.sin(turn), Math.cos(turn)];
  const [dx, dz] = [x - HUT.at[0], z - HUT.at[2]];
  const local = { x: dx * c + dz * s, z: -dx * s + dz * c };
  return !(Math.abs(local.x) < 5 && local.z < 1.4 && local.z > -10.5);
}

/** The mountain; `back` gives the stage behind the tunnel */
export function mountainStage(grid: WalkGrid, back: () => Stage | null): Stage {
  return {
    name: "mountain",
    grid,
    heightOf,
    rideable,
    uphill: LEGS_FEEL,
    glance: glanceAtLake,
    ...MOUNTAIN_ROAD,
    doors: SUMMIT_DOORS,
    stations: [],
    gates: [gateTo(TUNNEL_OUT, back)],
  };
}

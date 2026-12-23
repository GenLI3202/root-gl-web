/**
 * The pass itself as a stage, between the valley and the mountain: the last metres of the road, the
 * tunnel's mouth with the rock about it, and the bore as far as its middle. It lies where the valley
 * lies, so nobody notices when one goes over to it on the open meadow; but here the meadow gives
 * way to the bore, and rock and stone are in the way.
 */
import { Matrix4, Sphere, Vector3 } from "three";
import type { InstancedMesh, Mesh, Object3D } from "three";
import type { Pace } from "../pace";
import type { Stage } from "../stage";
import { terrainHeight } from "../terrain";
import { WalkGrid } from "../walk";
import { knollAt } from "./bore";
import { gatherAbout } from "./solids";
import { MEADOW_OUT, TUNNEL_IN, VALLEY_ROAD, gateTo } from "./stage";
import { BORE, MOUTH_AT, NEAR_MOUTH, TUNNEL_LENGTH, VALLEY_WAY, fromMouth } from "./way";

/** How far from the road one may go before the tunnel, and how much of the road belongs to it */
const ROADSIDE = 9;
const BEFORE = 17;

const wanted = (x: number, z: number, more: number): boolean => {
  const { distance, s } = VALLEY_WAY.nearest(x, z);
  const depth = s - MOUTH_AT;
  if (depth < -BEFORE - more) return false;
  return distance < (depth > 0.5 ? BORE.half : ROADSIDE) + more;
};

/** Whether a place stays shut: off the road's sides, and all the rock over and about the bore */
export function shutAtMouth(x: number, z: number, y: number): boolean {
  if (!wanted(x, z, 0)) return true;
  const { depth } = fromMouth(x, z);
  // What lies higher than a kerb behind the mouth's face is rock
  return depth > -0.2 && y > NEAR_MOUTH.at[1] + 0.9;
}

export interface MouthOptions {
  /** What stands in the valley and at the mouth */
  solids: readonly Object3D[];
  /** Heights and places as they are while the tunnel is seen */
  heightOf(thing: Mesh, corner: number): number | null;
  placeOf(thing: InstancedMesh, index: number): Matrix4 | null;
  pace: Pace;
}

/** The ground of the pass, in slices that give way to the page */
export async function readMouth({ solids, heightOf, placeOf, pace }: MouthOptions): Promise<WalkGrid> {
  const grid = new WalkGrid();
  const middle = VALLEY_WAY.at(MOUTH_AT + TUNNEL_LENGTH / 2 - BEFORE);
  const about = new Sphere(new Vector3(middle.x, middle.y, middle.z), TUNNEL_LENGTH / 2 + BEFORE + 14);
  const reach = about.radius;
  const bounds = {
    minX: middle.x - reach, maxX: middle.x + reach, minZ: middle.z - reach, maxZ: middle.z + reach,
  };
  const chosen = { wanted, about, heightOf, placeOf };
  const near = (x: number, z: number): boolean => wanted(x, z, 6.8);
  const triangles = await gatherAbout(solids, chosen, pace);
  for (const _ of grid.take(triangles, bounds, near)) await pace();
  const start = VALLEY_WAY.at(MOUTH_AT - 6);
  for (const _ of grid.flooding([[start.x, start.y, start.z]], shutAtMouth)) await pace();
  return grid;
}

/** The camera's ground: the tunnel's floor in the bore, the rock about it, the meadow before it */
function heightOf(x: number, z: number): number {
  const { distance, s, y } = VALLEY_WAY.nearest(x, z);
  if (s > MOUTH_AT - 2 && distance < BORE.half) return y;
  return knollAt(x, z) ?? terrainHeight(x, z);
}

export function mouthStage(
  grid: WalkGrid,
  valley: () => Stage | null,
  mountain: () => Stage | null
): Stage {
  return {
    name: "pass",
    grid,
    heightOf,
    rideable: () => true,
    ...VALLEY_ROAD,
    doors: [],
    stations: [],
    gates: [gateTo(MEADOW_OUT, valley), gateTo(TUNNEL_IN, mountain)],
  };
}

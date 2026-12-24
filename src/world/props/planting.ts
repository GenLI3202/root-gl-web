/** Setting many of the same thing on the ground with one draw call */
import { Color, InstancedMesh, Matrix4, Quaternion, Vector3 } from "three";
import type { BufferGeometry, Material } from "three";
import { rng } from "../noise";
import type { RGB } from "../palette";
import { PADS, ROAD_HALF_WIDTH, nearestRoad } from "../terrain";

/** Height of the ground at a place; for what stands on it, as it is drawn there */
export type Height = (x: number, z: number) => number;

export interface Spot {
  x: number;
  z: number;
  scale: number;
}

/** Whether a place is off the road and off every pad, by `margin` metres */
export function clearOfThings(x: number, z: number, margin: number): boolean {
  for (const pad of Object.values(PADS)) {
    if (Math.hypot(x - pad.x, z - pad.z) < pad.radius + margin) return false;
  }
  if (x < -4 && x > -62 && z < 6 && z > -180) {
    if (nearestRoad(x, z).distance < ROAD_HALF_WIDTH + margin * 0.6 + 0.5) return false;
  }
  return true;
}

/** Metres beside the road's edge that stay free of whatever stands or grows */
export const ROAD_MARGIN = 0.3;

/** Whether something rooted here would stand in the road, or its boughs, `reach` metres, over it */
export function byRoadEdge(x: number, z: number, reach = 0): boolean {
  return nearestRoad(x, z).distance < ROAD_HALF_WIDTH + Math.max(ROAD_MARGIN, reach);
}

const UP = new Vector3(0, 1, 0);

/** One draw call for many of the same thing */
export function crowd(
  name: string,
  geometry: BufferGeometry,
  material: Material,
  spots: readonly Spot[],
  height: Height,
  tint: (index: number) => RGB,
  sink = 0.02
): InstancedMesh {
  const mesh = new InstancedMesh(geometry, material, spots.length);
  mesh.name = name;
  mesh.matrixAutoUpdate = false;
  const matrix = new Matrix4();
  const turn = new Quaternion();
  const at = new Vector3();
  const size = new Vector3();
  const color = new Color();
  const random = rng(name.length * 97 + spots.length);
  spots.forEach((spot, index) => {
    turn.setFromAxisAngle(UP, random() * Math.PI * 2);
    at.set(spot.x, height(spot.x, spot.z) - sink * spot.scale, spot.z);
    size.set(spot.scale, spot.scale * (0.92 + random() * 0.18), spot.scale);
    mesh.setMatrixAt(index, matrix.compose(at, turn, size));
    const [r, g, b] = tint(index);
    mesh.setColorAt(index, color.setRGB(r, g, b));
  });
  mesh.computeBoundingSphere();
  return mesh;
}

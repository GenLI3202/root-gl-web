/** Setting things down in the scene: meshes with a matrix of their own, and who sees them */
import { Matrix4, Mesh } from "three";
import type { BufferGeometry, Material, Object3D } from "three";
import { composeMatrix } from "../kit";
import { LAYER_MAIN_ONLY } from "../render/pipeline";
import { LAYER_CAST } from "../render/shadows";
import type { Post } from "./way";

export function placed(geometry: BufferGeometry, name: string, matrix: Matrix4, material: Material): Mesh {
  const mesh = new Mesh(geometry, material);
  mesh.name = name;
  mesh.matrixAutoUpdate = false;
  mesh.matrix.copy(matrix);
  mesh.updateMatrixWorld(true);
  return mesh;
}

/** A post in the world as a matrix, its front along its heading */
export const standing = ({ at, heading }: Post): Matrix4 =>
  composeMatrix({ at, rot: [0, Math.PI - heading, 0] });

/** Seen in the picture, but not in the lake */
export function seen<T extends Object3D>(thing: T): T {
  thing.layers.set(LAYER_MAIN_ONLY);
  return thing;
}

/** Throws a shadow */
export function casting<T extends Object3D>(thing: T): T {
  thing.layers.enable(LAYER_CAST);
  return thing;
}

/** What stands on ground that is laid anew, finer and worn round, when somebody comes near */
import { Matrix4 } from "three";
import type { InstancedMesh } from "three";
import type { Height } from "./planting";

/** A stretch of ground */
interface Stretch {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

/**
 * Finds what of `meshes` stands on a stretch of ground, and tells how to set it on the ground
 * `laid` there (`true`) or back on the one it was set on, `before`. Whoever reads the ground to
 * walk on finds it as it stands on the new one: `userData.walkedAt` of each mesh, by number
 */
export function reseat(
  meshes: readonly InstancedMesh[],
  { minX, maxX, minZ, maxZ }: Stretch,
  before: Height,
  laid: Height
): (on: boolean) => void {
  const found: { mesh: InstancedMesh; index: number; low: Matrix4; high: Matrix4 }[] = [];
  for (const mesh of meshes) {
    const walkedAt = new Map<number, Matrix4>();
    for (let index = 0; index < mesh.count; index += 1) {
      const low = new Matrix4();
      mesh.getMatrixAt(index, low);
      const [x, z] = [low.elements[12], low.elements[14]];
      if (x < minX || x > maxX || z < minZ || z > maxZ) continue;
      const high = low.clone();
      high.elements[13] += laid(x, z) - before(x, z);
      found.push({ mesh, index, low, high });
      walkedAt.set(index, high);
    }
    if (walkedAt.size > 0) mesh.userData.walkedAt = walkedAt;
  }
  return (on) => {
    for (const { mesh, index, low, high } of found) {
      mesh.setMatrixAt(index, on ? high : low);
      mesh.instanceMatrix.needsUpdate = true;
    }
  };
}

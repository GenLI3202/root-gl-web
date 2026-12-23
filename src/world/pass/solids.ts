/** The triangles of what stands in the scene, for reading the ground of a stage off them */
import { InstancedMesh, Matrix4, Mesh, Sphere, Vector3 } from "three";
import type { BufferGeometry, Object3D } from "three";
import type { Pace } from "../pace";
import type { Triangle } from "../walk";

export interface Selection {
  /** Whether a place on the ground is of any use, with `more` metres of room about it */
  wanted(x: number, z: number, more: number): boolean;
  /** Middle and radius of the box they all lie in: what does not reach it is passed over */
  about: Sphere;
  /** Whether a triangle of this thing is left out all the same */
  leaveOut?(name: string, corners: readonly Vector3[]): boolean;
  /** Another height for a corner of this thing than the one it has now, or null */
  heightOf?(thing: Mesh, corner: number): number | null;
  /** Another place for one of many than the one it has now, or null */
  placeOf?(thing: InstancedMesh, index: number): Matrix4 | null;
}

const corners = [new Vector3(), new Vector3(), new Vector3()] as const;
const reach = new Sphere();
/** So many triangles are looked at between two looks at the clock */
const RUN = 160;

/**
 * The triangles, chosen once and in slices that give way to the page: a sheet of a hundred thousand
 * of them is a long look. They come back as something that can be gone through as often as needed
 */
export async function gatherAbout(
  things: readonly Object3D[],
  chosen: Selection,
  pace: Pace
): Promise<() => Iterable<Triangle>> {
  const kept: Triangle[] = [];
  let looked = 0;
  for (const triangle of trianglesAbout(things, chosen)) {
    if (triangle) kept.push(triangle);
    looked += 1;
    if (looked % RUN === 0) await pace();
  }
  return () => kept;
}

/** Each triangle that is wanted, and null for each that is not */
function* trianglesAbout(things: readonly Object3D[], chosen: Selection): Generator<Triangle | null> {
  const { wanted, about, leaveOut, heightOf, placeOf } = chosen;
  const one = new Matrix4();
  const far = (x: number, z: number): boolean =>
    Math.hypot(x - about.center.x, z - about.center.z) > about.radius + 2;
  for (const thing of things) {
    if (!(thing instanceof Mesh)) continue;
    const geometry = thing.geometry as BufferGeometry;
    if (!geometry.boundingSphere) geometry.computeBoundingSphere();
    const place = geometry.getAttribute("position");
    const { index } = geometry;
    const count = index ? index.count : place.count;
    const crowd = thing instanceof InstancedMesh ? thing : null;
    for (let k = 0; k < (crowd ? crowd.count : 1); k += 1) {
      if (crowd) {
        const other = placeOf?.(crowd, k);
        if (other) one.copy(other);
        else crowd.getMatrixAt(k, one);
        if (!wanted(one.elements[12], one.elements[14], 3)) {
          yield null;
          continue;
        }
      } else one.copy(thing.matrix);
      if (geometry.boundingSphere) {
        reach.copy(geometry.boundingSphere).applyMatrix4(one);
        if (!reach.intersectsSphere(about)) continue;
      }
      for (let n = 0; n + 2 < count; n += 3) {
        for (let c = 0; c < 3; c += 1) {
          const at = index ? index.getX(n + c) : n + c;
          corners[c].fromBufferAttribute(place, at);
          const other = heightOf?.(thing, at) ?? null;
          if (other !== null) corners[c].y = other;
          corners[c].applyMatrix4(one);
        }
        const [a, b, c] = corners;
        // Large sheets reach far beyond what is needed of them
        if (!crowd && [a, b, c].every(({ x, z }) => far(x, z) || !wanted(x, z, 2))) {
          yield null;
          continue;
        }
        if (leaveOut?.(thing.name, corners)) continue;
        yield [[a.x, a.y, a.z], [b.x, b.y, b.z], [c.x, c.y, c.z]];
      }
    }
  }
}

/** Turning a figure laid out in the space of a camera into a pose of its own. */
import { Matrix4, Quaternion, Vector3 } from "three";
import { FIGURE_HEIGHT } from "../render/figure";
import type { Triple } from "./compositions";

/** Centimetres of the rig in one scene unit. */
export const RIG_PER_UNIT = 176 / FIGURE_HEIGHT;

export const vec = (t: Triple): Vector3 => new Vector3(t[0], t[1], t[2]);

/** `v` made square to `axis` (unit) and one long; `spare` when nothing is left of it. */
export function square(v: Vector3, axis: Vector3, spare: Vector3): Vector3 {
  const out = v.clone().addScaledVector(axis, -v.dot(axis));
  return out.lengthSq() > 1e-6 ? out.normalize() : spare.clone();
}

/** How a figure is turned whose spine runs along `up` and whose chest faces `front`. */
export function stanceOf(up: Triple, front: Triple): Quaternion {
  const y = vec(up).normalize();
  const z = square(vec(front), y, new Vector3(0, 0, 1));
  const x = new Vector3().crossVectors(y, z);
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x, y, z));
}

/** Points and directions of a layout, in the space of a figure at `pelvis` turned by `stance`. */
export interface IntoFigure {
  point: (at: Triple | Vector3) => Vector3;
  way: (along: Triple | Vector3) => Vector3;
}

export function intoFigure(pelvis: Triple, stance: Quaternion): IntoFigure {
  const back = stance.clone().invert();
  const origin = vec(pelvis);
  const plain = (t: Triple | Vector3): Vector3 => (t instanceof Vector3 ? t.clone() : vec(t));
  return {
    point: (at) => plain(at).sub(origin).applyQuaternion(back).multiplyScalar(RIG_PER_UNIT),
    way: (along) => plain(along).normalize().applyQuaternion(back),
  };
}

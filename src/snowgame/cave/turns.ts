/** Turning bodies and eyes about, for the parts of the trip that have no ground under them. */
import { Matrix4, Vector3 } from "three";
import type { Quaternion } from "three";
import type { Stance } from "../body/afoot";
import type { Triple } from "../body/poses";
import { V } from "../body/vec";
import type { V3 } from "../body/vec";

export const clamp01 = (t: number): number => Math.min(1, Math.max(0, t));
export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
export const ease = (t: number): number => {
  const u = clamp01(t);
  return u * u * (3 - 2 * u);
};

const UP = new Vector3(0, 1, 0);
const [f, r, u] = [new Vector3(), new Vector3(), new Vector3()];
const basis = new Matrix4();

/** Turns `out` the way a camera at `from` looks at a point: its own -z toward it */
export function aim(out: Quaternion, from: Vector3, x: number, y: number, z: number): Quaternion {
  f.copy(from).sub(r.set(x, y, z)).normalize();
  r.crossVectors(UP, f).normalize();
  u.crossVectors(f, r);
  return out.setFromRotationMatrix(basis.makeBasis(r, u, f));
}

/** A direction turned about an axis */
export function spun(v: V3, axis: V3, angle: number): V3 {
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  const d = (v.x * axis.x + v.y * axis.y + v.z * axis.z) * (1 - c);
  return V(
    v.x * c + (axis.y * v.z - axis.z * v.y) * s + axis.x * d,
    v.y * c + (axis.z * v.x - axis.x * v.z) * s + axis.y * d,
    v.z * c + (axis.x * v.y - axis.y * v.x) * s + axis.z * d,
  );
}

/** Head over heels: about the upright, the way to the side, the way one looks */
export function tumble(over: number, round: number, roll: number): (v: V3) => V3 {
  return (v) => spun(spun(spun(v, V(0, 1, 0), round), V(1, 0, 0), over), V(0, 0, 1), roll);
}

/** A stance measured from the middle of the body, lifted over the ground by so many centimetres */
export function raised(stance: Stance, up: number): Stance {
  const lift = ([ahead, high, right]: Triple): Triple => [ahead, high + up, right];
  const { pel, sc, head, hL, hR, fL, fR } = stance;
  return {
    ...stance,
    ...{ pel: lift(pel), sc: lift(sc), head: lift(head) },
    ...{ hL: lift(hL), hR: lift(hR), fL: lift(fL), fR: lift(fR) },
  };
}

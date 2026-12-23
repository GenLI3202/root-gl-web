/**
 * Draws a long way shorter than it is. Seen from high above, the far half of a route shrinks to a
 * thread; folded, places along −z move closer together and lie less deep, while everything that
 * stands there keeps its size. Unfolded by degrees as the eye comes down, nobody notices.
 */
import { Vector4 } from "three";
import type { IUniform, Vector3 } from "three";

export interface FoldPlan {
  /** the z where the way begins and where it ends; what lies beyond the end moves with it */
  from: number;
  to: number;
  /** what is left of the way's length and of its fall when it is wholly folded */
  length: number;
  fall: number;
  /** the height of the way at z, 0 at its beginning */
  height: (z: number) => number;
}

const STEPS = 24;

export const foldUniforms = (): Record<string, IUniform> => ({
  uFold: { value: 0 },
  uFoldPlan: { value: new Vector4(0, -1, 1, 1) },
  uFall: { value: new Float32Array(STEPS + 1) },
});

/** GLSL: `folded(point)`, and `placed(matrix, position)`, which moves an instance as a whole */
export const FOLD = /* glsl */ `
uniform float uFold;
uniform vec4 uFoldPlan;
uniform float uFall[${STEPS + 1}];
vec3 folded(vec3 w) {
  if (uFold <= 0.0 || w.z >= uFoldPlan.x) return w;
  float t = clamp((w.z - uFoldPlan.x) / (uFoldPlan.y - uFoldPlan.x), 0.0, 1.0) * ${STEPS.toFixed(1)};
  int i = int(min(t, ${(STEPS - 1).toFixed(1)}));
  w.y -= uFold * (1.0 - uFoldPlan.w) * mix(uFall[i], uFall[i + 1], t - float(i));
  w.z = uFoldPlan.x + (w.z - uFoldPlan.x) * mix(1.0, uFoldPlan.z, uFold);
  return w;
}
`;

export function planFold(uniforms: Record<string, IUniform>, { from, to, length, fall, height }: FoldPlan): void {
  uniforms.uFoldPlan.value.set(from, to, length, fall);
  uniforms.uFall.value = Float32Array.from({ length: STEPS + 1 }, (_, i) => height(from + ((to - from) * i) / STEPS));
}

/** the same as the GLSL, for whoever has to know where a point is drawn */
export function foldPoint(uniforms: Record<string, IUniform>, p: Vector3): Vector3 {
  const share: number = uniforms.uFold.value;
  const { x: from, y: to, z: length, w: fall }: Vector4 = uniforms.uFoldPlan.value;
  if (share <= 0 || p.z >= from) return p;
  const t = Math.min(1, Math.max(0, (p.z - from) / (to - from))) * STEPS;
  const i = Math.min(STEPS - 1, Math.floor(t));
  const drops: Float32Array = uniforms.uFall.value;
  p.y -= share * (1 - fall) * (drops[i] + (drops[i + 1] - drops[i]) * (t - i));
  p.z = from + (p.z - from) * (1 + (length - 1) * share);
  return p;
}

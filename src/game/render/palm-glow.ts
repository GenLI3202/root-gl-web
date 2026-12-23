/** Rings of dots and short rays round a planet that has shrunk into a palm. */
import { Mesh, PlaneGeometry, type ShaderMaterial } from "three";
import { flatLayerMaterial } from "./materials";
import { INK, rgb } from "./palette";

const GLOW_BODY = /* glsl */ `
uniform vec3 uHot;
uniform vec3 uWarm;
uniform float uGrow;
uniform float uBeat;
vec4 layer(vec2 uv) {
  vec2 p = (uv - 0.5) * 2.0;
  float r = length(p) / max(uGrow, 0.001);
  float turn = atan(p.y, p.x) / 6.2831853 + 0.5;
  if (r > 1.0) return vec4(0.0);
  // A few needles of light, their lengths redrawn on the beat
  float k = turn * 14.0;
  float needle = 0.34 + 0.3 * fract(sin((floor(k) + uBeat) * 91.7) * 4375.5);
  float wide = 0.16 * (1.0 - r / needle);
  if (r < needle && abs(fract(k) - 0.5) < wide) return vec4(uHot, 1.0);
  if (r < 0.24) return vec4(uHot, 1.0);
  // Rings of dots, thinning outward, every other one set half a step round
  float ring = r * 13.0;
  float n = floor(ring);
  float count = floor(6.2831853 * n * 1.05);
  vec2 cell = vec2(fract(turn * count + n * 0.5) - 0.5, fract(ring) - 0.5);
  float size = 0.44 * (1.0 - smoothstep(0.25, 1.0, r)) + 0.05;
  if (r > 0.27 && length(cell) < size) return vec4(r < 0.5 ? uHot : uWarm, 1.0);
  return vec4(0.0);
}
`;

export class PalmGlow {
  readonly mesh: Mesh;

  constructor() {
    const material = flatLayerMaterial(GLOW_BODY, {
      uHot: { value: rgb(INK.yellow) },
      uWarm: { value: rgb(INK.orange) },
      uGrow: { value: 0 },
      uBeat: { value: 0 },
    });
    this.mesh = new Mesh(new PlaneGeometry(1, 1), material);
    this.mesh.visible = false;
  }

  setGrowth(growth: number, beat: number): void {
    const { uniforms } = this.mesh.material as ShaderMaterial;
    uniforms.uGrow.value = growth;
    uniforms.uBeat.value = beat % 8;
    this.mesh.visible = growth > 0.01;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as ShaderMaterial).dispose();
    this.mesh.removeFromParent();
  }
}

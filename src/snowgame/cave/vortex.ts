/**
 * What lies behind the ice: a whirl of blue pencil that goes from ice to indigo to the night. The
 * same picture fills the cave's mouth and, once one has fallen in, the whole screen, so nothing is
 * cut between them. It is never brighter than snow in the shade.
 */
import { BufferAttribute, BufferGeometry, DoubleSide, GLSL3, Mesh, RawShaderMaterial, Vector2 } from "three";
import type { Shared } from "../render/strokes";

export const WHIRL = /* glsl */ `
vec4 dots(vec2 id) {
  return fract(sin(vec4(dot(id, vec2(127.1, 311.7)), dot(id, vec2(269.5, 183.3)),
    dot(id, vec2(419.2, 371.9)), dot(id, vec2(97.3, 157.1)))) * 43758.5453);
}
// p from the middle, one unit about half the picture's height; deep 0 ice, 1 night
vec3 whirl(vec2 p, float t, float deep, float pix) {
  float r = max(length(p), 0.003);
  float a = atan(p.y, p.x) / 6.283185;
  float l = log2(r);
  float arm = a + l * 0.23 - t * 0.03;
  vec3 iceBlue = vec3(0.47, 0.74, 0.95);
  vec3 blue = vec3(0.27, 0.42, 0.87);
  vec3 indigo = vec3(0.24, 0.21, 0.66);
  vec3 night = vec3(0.115, 0.075, 0.32);
  vec3 far = mix(blue, indigo, smoothstep(0.0, 0.6, deep));
  vec3 near = mix(mix(iceBlue, indigo, smoothstep(0.0, 0.55, deep)), night, smoothstep(0.45, 1.0, deep));
  vec3 c = mix(far * 1.16, near, smoothstep(0.05, 1.1, r));
  // Strokes that follow the whirl round and in
  float lod = max(0.0, log2(pix / r * 300.0));
  vec2 q = vec2(arm * 5.0, l * 0.9 - t * 0.17);
  float s1 = textureLod(tHatch, vec2(q.x + q.y * 0.55, q.y * 0.34), lod).g;
  float s2 = textureLod(tHatch, vec2(q.x * 2.0 - q.y * 0.4 + 0.3, q.y * 0.8), lod).r;
  c = mix(c, c * 0.66, s1 * 0.6);
  c = mix(c, c * 1.22 + 0.035, s2 * 0.42);
  // Two ribbons of ice wind inward, with cracks that shine
  float wide = 0.05 + 0.03 * sin(l * 1.7 + 1.0);
  float ribbon = abs(fract(arm * 2.0 + 0.12) - 0.5);
  float on = (1.0 - smoothstep(wide - 0.012, wide + 0.012, ribbon)) * smoothstep(0.05, 0.3, r);
  float soft = max(0.0, lod - 1.0);
  float crack = textureLod(tNoise, vec2(arm * 6.0, l * 0.7 - t * 0.1), soft).g;
  float vein = 1.0 - smoothstep(0.0, 0.035, abs(crack - 0.5));
  vec3 ice = mix(mix(vec3(0.38, 0.68, 0.95), vec3(0.62, 0.86, 0.98), s2), vec3(0.93, 0.95, 0.88), vein * 0.75);
  ice = mix(ice, c, 0.62 * smoothstep(0.4, 1.0, deep));
  c = mix(c, ice, on * 0.92);
  // One long drift of snow blown along with it
  float drift = abs(fract(arm + 0.62) - 0.5);
  float blown = textureLod(tNoise, vec2(arm * 3.0, l * 0.5 - t * 0.22), soft).r;
  float snow = (1.0 - smoothstep(0.02, 0.16, drift + (blown - 0.5) * 0.22)) * smoothstep(0.1, 0.5, r);
  c = mix(c, vec3(0.8, 0.85, 0.99), snow * 0.6 * (1.0 - 0.75 * deep) * (0.6 + 0.4 * s2));
  // Stars come up out of the depth
  vec2 g = vec2(arm * 26.0, l * 4.2 - t * 0.75);
  vec4 h = dots(floor(vec2(mod(g.x, 26.0), g.y)));
  vec2 f = fract(g) - (0.25 + 0.5 * h.yz);
  float size = 0.035 + 0.075 * h.w * h.w;
  float star = step(0.55, h.x) * (1.0 - smoothstep(size * 0.5, size, length(f * vec2(0.8, 1.1))));
  c = mix(c, vec3(1.0, 0.95, 0.82), star * (0.3 + 0.7 * deep) * smoothstep(0.06, 0.2, r));
  // Far down, a small warm light
  float glow = exp(-r * r / 0.018) * 0.72 + exp(-r * r / 0.12) * 0.24;
  c = mix(c, vec3(0.98, 0.85, 0.66), glow * (1.0 - 0.35 * deep));
  float ring = 1.0 - smoothstep(0.004, 0.011, abs(r - 0.045 - 0.004 * sin(a * 75.0 + t * 5.0)));
  return mix(c, vec3(0.93, 0.6, 0.2), ring * smoothstep(0.25, 0.7, deep));
}
`;

const VERTEX = /* glsl */ `
precision highp float;
in vec3 position;
out vec2 vAt;
void main() {
  vAt = position.xy;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const FRAGMENT = /* glsl */ `
precision highp float;
uniform sampler2D tNoise, tHatch;
uniform float uWhirl, uDeep, uIris, uDark, uAspect, uFine, uVeil, uOut;
uniform vec2 uMiddle, uHole;
in vec2 vAt;
out vec4 colour;
${WHIRL}
void main() {
  vec2 p = (vAt - uMiddle) * vec2(uAspect, 1.0);
  vec3 c = whirl(p, uWhirl, uDeep, uFine);
  // It ends in the very dark that the fall among the stars begins with
  c = mix(c, vec3(0.0863, 0.051, 0.2431), uDark);
  // The rim of the hole is torn along the strokes
  vec2 q = (vAt - uHole) * vec2(uAspect, 1.0);
  float torn = (texture(tHatch, vAt * vec2(uAspect, 1.0) * 1.3).g - 0.4) * 0.035
    + (texture(tNoise, vAt * 0.21).r - 0.5) * 0.2;
  float hole = 1.0 - smoothstep(uIris - 0.02, uIris + 0.02, length(q) + torn * min(1.0, uIris * 2.0));
  // Coming out one sees the mountain in the hole, going in the whirl
  colour = vec4(c, mix(hole, 1.0 - hole, uOut) * uVeil);
}
`;

export class Vortex {
  readonly mesh: Mesh<BufferGeometry, RawShaderMaterial>;
  /** Everything about the picture that changes */
  readonly look = {
    time: { value: 0 },
    deep: { value: 0 },
    /** How far the hole has opened, in half heights of the screen, and where it is */
    iris: { value: 0 },
    hole: { value: new Vector2() },
    /** Where the whirl has its middle */
    middle: { value: new Vector2() },
    dark: { value: 0 },
    veil: { value: 1 },
    /** 1: the hole is in the whirl and the mountain shows through it */
    out: { value: 0 },
  };
  private readonly aspect = { value: 1 };
  private readonly fine = { value: 0.002 };

  constructor(shared: Shared) {
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    const { look } = this;
    const material = new RawShaderMaterial({
      glslVersion: GLSL3,
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      side: DoubleSide,
      uniforms: {
        tNoise: shared.tNoise,
        tHatch: shared.tHatch,
        uWhirl: look.time,
        uDeep: look.deep,
        uIris: look.iris,
        uHole: look.hole,
        uMiddle: look.middle,
        uDark: look.dark,
        uVeil: look.veil,
        uOut: look.out,
        uAspect: this.aspect,
        uFine: this.fine,
      },
    });
    this.mesh = new Mesh(geometry, material);
    this.mesh.frustumCulled = false;
    this.mesh.matrixAutoUpdate = false;
    this.mesh.visible = false;
    this.mesh.renderOrder = 50;
  }

  size(width: number, height: number): void {
    this.aspect.value = width / height;
    this.fine.value = 2 / height;
  }

  /** `behind`: it fills the screen and the rider falls before it; else it lies over the mountain */
  layer(behind: boolean): void {
    const { material } = this.mesh;
    if (material.transparent !== behind) return;
    material.transparent = !behind;
    material.needsUpdate = true;
    this.mesh.renderOrder = behind ? -50 : 50;
  }
}

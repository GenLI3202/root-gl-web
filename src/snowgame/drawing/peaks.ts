/**
 * The far mountains of the last picture, drawn as one draws them with a pencil: a jagged outline,
 * a rib from the top down to the foot, warm light on one side of it and blue shade on the other.
 * They are laid out on the sheet, so that they stand well whatever shape it has.
 */
import { BufferAttribute, BufferGeometry, DoubleSide, GLSL3, Mesh, RawShaderMaterial } from "three";
import { STROKES } from "../render/strokes";
import type { Shared } from "../render/strokes";
import { random } from "../sim/noise";
import type { Frame } from "./hill";

const VERTEX = /* glsl */ `
precision highp float;
in vec3 position;
in vec4 lie;
uniform mat4 viewMatrix, projectionMatrix;
out vec4 vLie;
void main() {
  vLie = lie;
  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
}
`;

const FRAGMENT = /* glsl */ `
${STROKES}
// Across the sheet and down it in heights of the sheet; how far from the top to the foot; light
in vec4 vLie;
out vec4 colour;
void main() {
  vec2 p = vLie.xy;
  float down = vLie.z, light = vLie.w;
  // Gullies run down from the rib: thin tongues of shade in the light and of light in the shade
  vec2 fall = vec2(p.x * 2.3 + (light - 0.5) * p.y * 3.4, p.y * 0.55);
  float gully = texture(tNoise, fall).a * 0.6 + texture(tNoise, fall * 2.1 + 0.3).b * 0.4;
  float lit = smoothstep(0.38, 0.62, light + (gully - mix(0.62, 0.42, light)) * mix(1.6, 3.4, down));
  vec3 warm = mix(vec3(1.0, 0.955, 0.9), vec3(1.0, 0.85, 0.72), smoothstep(0.75, 0.1, down) * 0.75);
  vec3 cold = mix(uPen, uShade, 0.42);
  vec3 c = mix(cold, warm, lit);
  float h = hatchAt(p * 90.0, 0.075, mix(0.62, 0.1, lit), 1.05 - light * 0.5);
  c = mix(c, uPen * 0.86, h * mix(0.55, 0.3, lit));
  // The feet stand in the blue of the evening
  c = mix(c, mix(uPen, uShade, 0.3), smoothstep(0.35, 1.0, down) * 0.72);
  colour = vec4(c, 1.0);
}
`;

/** Tops: share of the sheet's width, how high (0 low … 1 high), how wide in heights of the sheet */
const PEAKS = [
  [0.4, 0.42, 0.26],
  [0.03, 0.55, 0.3],
  [0.31, 0.66, 0.3],
  [0.1, 0.86, 0.34],
  [0.205, 1.06, 0.42],
  [0.61, 0.4, 0.26],
  [0.985, 0.62, 0.3],
  [0.69, 0.7, 0.3],
  [0.9, 0.36, 0.3],
  [0.775, 0.56, 0.32],
] as const;
const CUTS = 14;
/** Metres from the eye: behind the slope */
const FAR = 2300;

export class Peaks {
  readonly mesh: Mesh<BufferGeometry, RawShaderMaterial>;

  constructor(shared: Shared) {
    const material = new RawShaderMaterial({
      glslVersion: GLSL3,
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms: shared,
      side: DoubleSide,
    });
    this.mesh = new Mesh(new BufferGeometry(), material);
    this.mesh.frustumCulled = false;
    this.mesh.matrixAutoUpdate = false;
    this.mesh.visible = false;
  }

  /** Draws them for a sheet whose shoulders of snow lie at `level` of its height */
  lay(frame: Frame, level: number): void {
    const next = random(31);
    const position: number[] = [];
    const lie: number[] = [];
    const index: number[] = [];
    const { aspect } = frame;
    let far = FAR;
    const point = (x: number, y: number, down: number, light: number): void => {
      const p = frame.ray(x / aspect, y).multiplyScalar(far).add(frame.eye);
      position.push(p.x, p.y, p.z);
      lie.push(x, y, down, light);
    };
    const foot = level + 0.1;
    const rise = Math.max(0.05, level - 0.062);
    const small = Math.min(1, 0.45 + 0.4 * aspect);
    for (const [at, high, wide] of PEAKS) {
      const top = level - rise * high;
      // Each a little nearer than the one before
      far -= 25;
      const x = at * aspect;
      const [left, right] = [x - wide * small * (0.85 + 0.3 * next()), x + wide * small * (0.85 + 0.3 * next())];
      const rib = x + (next() - 0.35) * wide * 0.5 * small;
      /** From the top down to a foot, jagged */
      const edge = (to: number, rough: number): [number, number][] => {
        const line: [number, number][] = [[x, top]];
        for (let i = 1; i <= CUTS; i++) {
          const u = i / CUTS;
          const bent = u ** 1.12;
          line.push([
            x + (to - x) * bent + (next() - 0.5) * rough * wide,
            top + (foot - top) * (u + (next() - 0.5) * (i < CUTS ? 0.05 : 0)),
          ]);
        }
        return line;
      };
      const sides = [edge(left, 0.05), edge(rib, 0.11), edge(right, 0.05)];
      for (const [a, b, light] of [
        [sides[0], sides[1], 0],
        [sides[1], sides[2], 1],
      ] as const) {
        const from = position.length / 3;
        for (let i = 0; i <= CUTS; i++) {
          point(a[i][0], a[i][1], i / CUTS, light);
          point(b[i][0], b[i][1], i / CUTS, light);
          if (i === 0) continue;
          const k = from + (i - 1) * 2;
          index.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
        }
      }
    }
    this.mesh.geometry.dispose();
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
    geometry.setAttribute("lie", new BufferAttribute(new Float32Array(lie), 4));
    geometry.setIndex(index);
    this.mesh.geometry = geometry;
  }
}

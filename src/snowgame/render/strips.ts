/** Strips of fresh grooves: arrows of amber strokes in the snow, pointing the way they run. */
import { BufferAttribute, BufferGeometry, DoubleSide, GLSL3, Mesh, RawShaderMaterial } from "three";
import { STRIP } from "../sim/course";
import type { Item } from "../sim/course";
import type { Mountain } from "../sim/mountain";
import { STROKES } from "./strokes";
import type { Shared } from "./strokes";
import { WOOD, glsl } from "./tones";

const VERTEX = /* glsl */ `
precision highp float;
in vec3 position;
in vec2 uv;
uniform mat4 viewMatrix, projectionMatrix;
uniform vec3 uEye;
out vec3 vP;
out vec2 vAt;
void main() {
  vAt = uv;
  float off = distance(position, uEye);
  vec3 p = position + (uEye - position) / off * min(0.015 + 0.003 * off, 0.3 * off);
  vP = p;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}
`;

const FRAGMENT = /* glsl */ `
${STROKES}
in vec3 vP;
in vec2 vAt;
out vec4 colour;
void main() {
  float d = distance(uEye, vP);
  float foot = uPix * d / 0.4;
  // vAt: metres to the side and along; arrows every 2.2 metres, drawn with loose strokes
  float u = abs(vAt.x) / ${(STRIP.wide / 2).toFixed(2)};
  float v = fract((vAt.y + abs(vAt.x) * 0.62) / 2.2);
  float arrow = smoothstep(0.0, 0.06, v) * (1.0 - smoothstep(0.34, 0.42, v));
  float side = 1.0 - smoothstep(0.78, 1.0, u + (texture(tNoise, vAt * 0.3).a - 0.5) * 0.3);
  float ends = smoothstep(0.0, 1.2, vAt.y) * (1.0 - smoothstep(${(STRIP.long - 1.5).toFixed(1)}, ${STRIP.long.toFixed(1)}, vAt.y));
  float h = hatchAt(vAt.yx, foot, 0.55, 0.1);
  float rail = smoothstep(0.86, 0.9, u) * (1.0 - smoothstep(0.94, 0.99, u));
  float a = max(arrow * side * (0.25 + 0.65 * h), rail * 0.5) * ends;
  colour = vec4(airy(${glsl(WOOD.strip)} * mix(uShade, vec3(1.0), 0.75), d), a);
}
`;

const LINE_FRAGMENT = /* glsl */ `
${STROKES}
in vec3 vP;
in vec2 vAt;
out vec4 colour;
void main() {
  float d = distance(uEye, vP);
  float tooth = texture(tNoise, vAt * vec2(0.35, 1.7)).a;
  float a = (1.0 - smoothstep(0.7, 1.0, abs(vAt.y) + (tooth - 0.5) * 0.5));
  a *= 1.0 - smoothstep(8.0, 9.0, abs(vAt.x));
  a *= 0.6 + 0.4 * hatchAt(vAt, uPix * d, 0.6, 0.08);
  colour = vec4(airy(${glsl(WOOD.flag)}, d), a);
}
`;
/** Half the length of the line on a training ground, and half its width, metres */
const LINE = { half: 9, wide: 0.55 } as const;

export class Strips {
  readonly mesh: Mesh<BufferGeometry, RawShaderMaterial>;
  /** The line to stop before */
  readonly line: Mesh<BufferGeometry, RawShaderMaterial>;
  private lineAt = "";

  constructor(
    shared: Shared,
    private readonly mountain: Mountain,
  ) {
    const material = new RawShaderMaterial({
      glslVersion: GLSL3,
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms: shared,
      side: DoubleSide,
      transparent: true,
      depthWrite: false,
    });
    this.mesh = new Mesh(new BufferGeometry(), material);
    this.mesh.frustumCulled = false;
    this.mesh.matrixAutoUpdate = false;
    this.mesh.renderOrder = 1;
    const paint = material.clone();
    paint.fragmentShader = LINE_FRAGMENT;
    paint.uniforms = shared;
    material.uniforms = shared;
    this.line = new Mesh(new BufferGeometry(), paint);
    this.line.frustumCulled = false;
    this.line.matrixAutoUpdate = false;
    this.line.renderOrder = 1;
    this.line.visible = false;
  }

  /** Draws the line across the piste at a place, or takes it away */
  mark(at: { x: number; z: number; yaw: number } | null): void {
    const key = at ? `${at.x.toFixed(2)},${at.z.toFixed(2)}` : "";
    if (key === this.lineAt) return;
    this.lineAt = key;
    this.line.visible = at !== null;
    if (!at) return;
    const position: number[] = [];
    const uv: number[] = [];
    const index: number[] = [];
    const [rx, rz] = [Math.cos(at.yaw), Math.sin(at.yaw)];
    for (let u = -LINE.half; u <= LINE.half; u++) {
      for (const v of [-1, 1]) {
        const x = at.x + rx * u + rz * v * LINE.wide;
        const z = at.z + rz * u - rx * v * LINE.wide;
        const k = position.length / 3;
        position.push(x, this.mountain.height(x, z) + 0.02, z);
        uv.push(u, v);
        if (u < LINE.half && v < 0) index.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
      }
    }
    this.line.geometry.dispose();
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
    geometry.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
    geometry.setIndex(index);
    this.line.geometry = geometry;
  }

  lay(items: readonly Item[]): void {
    const position: number[] = [];
    const uv: number[] = [];
    const index: number[] = [];
    for (const item of items) {
      if (item.kind !== "strip") continue;
      const [sx, cz] = [Math.sin(item.yaw), -Math.cos(item.yaw)];
      for (let i = 0; i <= STRIP.long; i++) {
        for (const side of [-0.5, -0.25, 0, 0.25, 0.5]) {
          const u = side * STRIP.wide;
          const x = item.x + sx * i - cz * u;
          const z = item.z + cz * i + sx * u;
          const k = position.length / 3;
          position.push(x, this.mountain.height(x, z) + 0.015, z);
          uv.push(u, i);
          if (i < STRIP.long && side < 0.5) index.push(k, k + 1, k + 5, k + 1, k + 6, k + 5);
        }
      }
    }
    this.mesh.geometry.dispose();
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
    geometry.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
    geometry.setIndex(index);
    this.mesh.geometry = geometry;
    this.mesh.visible = index.length > 0;
  }
}

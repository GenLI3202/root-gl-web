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

export class Strips {
  readonly mesh: Mesh<BufferGeometry, RawShaderMaterial>;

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

/** Sheets of ice across a piste: grey blue and shiny, with long scratches in them. */
import { BufferAttribute, BufferGeometry, DoubleSide, GLSL3, Mesh, RawShaderMaterial } from "three";
import type { Sheet } from "../sim/ice";
import type { Mountain } from "../sim/mountain";
import { STROKES } from "./strokes";
import type { Shared } from "./strokes";

/** Metres between two points of one */
const STEP = 0.75;

const VERTEX = /* glsl */ `
precision highp float;
in vec3 position;
in vec2 uv, size;
uniform mat4 viewMatrix, projectionMatrix;
uniform vec3 uEye;
out vec3 vP;
out vec2 vAt, vSize;
void main() {
  vAt = uv;
  vSize = size;
  float off = distance(position, uEye);
  vP = position + (uEye - position) / off * min(0.02 + 0.004 * off, 0.3 * off);
  gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0);
}
`;

const FRAGMENT = /* glsl */ `
${STROKES}
in vec3 vP;
in vec2 vAt, vSize;
uniform float uStark;
out vec4 colour;
void main() {
  float d = distance(uEye, vP);
  float foot = uPix * d;
  // vAt: metres to the side, and down it from its beginning; vSize: half its width, its length
  float edge = min(vSize.x - abs(vAt.x), min(vAt.y, vSize.y - vAt.y));
  float shore = (texture(tNoise, vAt * 0.09).r - 0.5) * 2.4 + (texture(tNoise, vAt * 0.6).b - 0.5) * 0.5;
  float a = smoothstep(0.05, 0.4, edge + shore * 0.55);
  if (a < 0.01) discard;
  vec3 e = normalize(uEye - vP);
  float shine = smoothstep(0.42, 0.62, texture(tNoise, vec2(vAt.x * 0.05 + e.x * 0.6, vAt.y * 0.21 + e.z * 0.4)).r);
  vec3 c = mix(vec3(0.62, 0.77, 0.9), vec3(0.95, 0.985, 1.0), shine * 0.85) * mix(vec3(1.0), uLit, 0.5);
  c = mix(c, uPen, hatchAt(vec2(vAt.x * 0.4, vAt.y * 1.7), foot, 0.3, 0.06) * 0.5);
  // Told apart from far off: a deeper grey blue with bright streaks over it
  c = mix(c, mix(vec3(0.37, 0.55, 0.73), vec3(0.97, 1.0, 1.0), 0.75 * smoothstep(0.8, 1.0, shine)), uStark);
  // Its rim is a thin blue pencil line
  float rim = smoothstep(0.02, 0.1, edge + shore * 0.55) * (1.0 - smoothstep(0.12, 0.34, edge + shore * 0.55));
  c = mix(c, uPen, rim * 0.6);
  colour = vec4(airy(c, d), a * 0.94);
}
`;

export class IceSheet {
  readonly mesh: Mesh<BufferGeometry, RawShaderMaterial>;
  /** How much it stands out from the snow, 0 … 1, beyond the way it is drawn on the hard piste */
  readonly stark = { value: 0 };
  private lies = "";

  constructor(
    shared: Shared,
    private readonly mountain: Mountain,
  ) {
    const material = new RawShaderMaterial({
      glslVersion: GLSL3,
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms: { ...shared, uStark: this.stark },
      side: DoubleSide,
      transparent: true,
      depthWrite: false,
    });
    this.mesh = new Mesh(new BufferGeometry(), material);
    this.mesh.frustumCulled = false;
    this.mesh.matrixAutoUpdate = false;
    this.mesh.renderOrder = 0.5;
    this.mesh.visible = false;
  }

  /** Lays them across the pistes, or takes them away */
  lay(all: readonly Sheet[]): void {
    const key = all.map((at) => `${at.x.toFixed(2)},${at.z.toFixed(2)}`).join(" ");
    if (key === this.lies) return;
    this.lies = key;
    this.mesh.visible = all.length > 0;
    if (!all.length) return;
    const position: number[] = [];
    const uv: number[] = [];
    const size: number[] = [];
    const index: number[] = [];
    for (const at of all) {
      const [sin, cos] = [Math.sin(at.yaw), Math.cos(at.yaw)];
      const wide = Math.ceil((2 * at.wide) / STEP);
      const rows = Math.ceil(at.long / STEP);
      for (let j = 0; j <= rows; j++) {
        const v = (at.long * j) / rows;
        for (let i = 0; i <= wide; i++) {
          const u = -at.wide + (2 * at.wide * i) / wide;
          const x = at.x + cos * u + sin * v;
          const z = at.z + sin * u - cos * v;
          const k = position.length / 3;
          position.push(x, this.mountain.height(x, z) + 0.01, z);
          uv.push(u, v);
          size.push(at.wide, at.long);
          if (i < wide && j < rows) index.push(k, k + 1, k + wide + 1, k + 1, k + wide + 2, k + wide + 1);
        }
      }
    }
    this.mesh.geometry.dispose();
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
    geometry.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
    geometry.setAttribute("size", new BufferAttribute(new Float32Array(size), 2));
    geometry.setIndex(index);
    this.mesh.geometry = geometry;
  }
}

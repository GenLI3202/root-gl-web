/** A sheet of ice across a training ground: grey blue and shiny, with long scratches in it. */
import { BufferAttribute, BufferGeometry, DoubleSide, GLSL3, Mesh, RawShaderMaterial } from "three";
import type { Mountain } from "../sim/mountain";
import { STROKES } from "./strokes";
import type { Shared } from "./strokes";

/** Where it begins, which way the piste runs there, and how long it is */
export interface Sheet {
  x: number;
  z: number;
  yaw: number;
  long: number;
}

/** Half its width, and metres between two points of it */
const HALF = 8;
const STEP = 0.75;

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
  vP = position + (uEye - position) / off * min(0.02 + 0.004 * off, 0.3 * off);
  gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0);
}
`;

const FRAGMENT = /* glsl */ `
${STROKES}
in vec3 vP;
in vec2 vAt;
uniform float uLong;
out vec4 colour;
void main() {
  float d = distance(uEye, vP);
  float foot = uPix * d;
  // vAt: metres to the side, and down it from its beginning
  float edge = min(${HALF.toFixed(1)} - abs(vAt.x), min(vAt.y, uLong - vAt.y));
  float shore = (texture(tNoise, vAt * 0.09).r - 0.5) * 2.4 + (texture(tNoise, vAt * 0.6).b - 0.5) * 0.5;
  float a = smoothstep(0.05, 0.4, edge + shore * 0.55);
  if (a < 0.01) discard;
  vec3 e = normalize(uEye - vP);
  float shine = smoothstep(0.42, 0.62, texture(tNoise, vec2(vAt.x * 0.05 + e.x * 0.6, vAt.y * 0.21 + e.z * 0.4)).r);
  vec3 c = mix(vec3(0.62, 0.77, 0.9), vec3(0.95, 0.985, 1.0), shine * 0.85) * mix(vec3(1.0), uLit, 0.5);
  c = mix(c, uPen, hatchAt(vec2(vAt.x * 0.4, vAt.y * 1.7), foot, 0.3, 0.06) * 0.5);
  // Its rim is a thin blue pencil line
  float rim = smoothstep(0.02, 0.1, edge + shore * 0.55) * (1.0 - smoothstep(0.12, 0.34, edge + shore * 0.55));
  c = mix(c, uPen, rim * 0.6);
  colour = vec4(airy(c, d), a * 0.94);
}
`;

export class IceSheet {
  readonly mesh: Mesh<BufferGeometry, RawShaderMaterial>;
  private lies = "";

  constructor(
    shared: Shared,
    private readonly mountain: Mountain,
  ) {
    const material = new RawShaderMaterial({
      glslVersion: GLSL3,
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms: Object.assign(Object.create(null) as Shared, shared, { uLong: { value: 1 } }),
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

  /** Lays it across the piste, or takes it away */
  lay(at: Sheet | null): void {
    const key = at ? `${at.x.toFixed(2)},${at.z.toFixed(2)}` : "";
    if (key === this.lies) return;
    this.lies = key;
    this.mesh.visible = at !== null;
    if (!at) return;
    const position: number[] = [];
    const uv: number[] = [];
    const index: number[] = [];
    const [sin, cos] = [Math.sin(at.yaw), Math.cos(at.yaw)];
    const wide = Math.ceil((2 * HALF) / STEP);
    const rows = Math.ceil(at.long / STEP);
    for (let j = 0; j <= rows; j++) {
      const v = (at.long * j) / rows;
      for (let i = 0; i <= wide; i++) {
        const u = -HALF + (2 * HALF * i) / wide;
        const x = at.x + cos * u + sin * v;
        const z = at.z + sin * u - cos * v;
        const k = position.length / 3;
        position.push(x, this.mountain.height(x, z) + 0.01, z);
        uv.push(u, v);
        if (i < wide && j < rows) index.push(k, k + 1, k + wide + 1, k + 1, k + wide + 2, k + wide + 1);
      }
    }
    this.mesh.geometry.dispose();
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
    geometry.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
    geometry.setIndex(index);
    this.mesh.geometry = geometry;
    this.mesh.material.uniforms.uLong.value = at.long;
  }
}

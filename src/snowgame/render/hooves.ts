/** Hoofprints: small dents in the snow, two halves each, that stay until the next day. */
import {
  BufferAttribute,
  BufferGeometry,
  DynamicDrawUsage,
  GLSL3,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  RawShaderMaterial,
} from "three";
import type { Mountain } from "../sim/mountain";
import { STROKES } from "./strokes";
import type { Shared } from "./strokes";

/** Most prints in the snow; the oldest go first */
const MOST = 320;
/** Half the size of one print's square, metres */
const HALF = 0.21;

const VERTEX = /* glsl */ `
precision highp float;
in vec3 position;
in vec4 stand;
in vec2 lean;
uniform mat4 viewMatrix, projectionMatrix;
uniform vec3 uEye;
out vec2 vAt;
out vec3 vP;
void main() {
  float c = cos(stand.w), s = sin(stand.w);
  vec2 flat_ = vec2(position.x * c - position.y * s, position.x * s + position.y * c) * ${HALF.toFixed(2)};
  vAt = position.xy;
  vP = stand.xyz + vec3(flat_.x, dot(flat_, lean), flat_.y);
  vec3 to = uEye - vP;
  float off = length(to);
  vec3 p = vP + to / off * min(0.03 + 0.004 * off, 0.3 * off);
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}
`;

const FRAGMENT = /* glsl */ `
${STROKES}
in vec2 vAt;
in vec3 vP;
out vec4 colour;
void main() {
  // Two halves of a hoof side by side, pointed ahead
  vec2 p = vec2(abs(vAt.x) - 0.3, vAt.y);
  p.x += 0.12 * max(p.y, 0.0);
  float hoof = length(p * vec2(1.0 / 0.24, 1.0 / 0.62));
  float tooth = texture(tNoise, vP.xz * 2.7).a - 0.5;
  float ink = 1.0 - smoothstep(0.7, 1.1, hoof + tooth * 0.5);
  vec3 blue = mix(uPen, vec3(0.29, 0.4, 0.9), 0.45);
  float d = distance(uEye, vP);
  colour = vec4(airy(warmed(mix(uShade, blue, 0.55), vP), d), ink * 0.85);
}
`;

export class Hooves {
  readonly mesh: Mesh<BufferGeometry, RawShaderMaterial>;
  private readonly stand = new InstancedBufferAttribute(new Float32Array(MOST * 4), 4);
  private readonly lean = new InstancedBufferAttribute(new Float32Array(MOST * 2), 2);
  private readonly geometry = new InstancedBufferGeometry();
  private readonly ground = { y: 0, gx: 0, gz: 0 };
  count = 0;

  constructor(
    shared: Shared,
    private readonly mountain: Mountain,
  ) {
    const corners = new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]);
    this.geometry.setAttribute("position", new BufferAttribute(corners, 3));
    this.geometry.setIndex([0, 1, 2, 1, 3, 2]);
    this.stand.setUsage(DynamicDrawUsage);
    this.lean.setUsage(DynamicDrawUsage);
    this.geometry.setAttribute("stand", this.stand);
    this.geometry.setAttribute("lean", this.lean);
    this.geometry.instanceCount = 0;
    const material = new RawShaderMaterial({
      glslVersion: GLSL3,
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms: shared,
      transparent: true,
      depthWrite: false,
      side: 2,
    });
    this.mesh = new Mesh(this.geometry, material);
    this.mesh.frustumCulled = false;
    this.mesh.matrixAutoUpdate = false;
    this.mesh.renderOrder = 1;
  }

  /** One hoof, pointed the way it ran */
  press(x: number, z: number, yaw: number): void {
    const g = this.mountain.ground(x, z, this.ground);
    const at = this.count % MOST;
    // The pointed end of a print lies along its own +y, which has to become the way it ran
    this.stand.setXYZW(at, x, g.y, z, yaw + Math.PI);
    this.lean.setXY(at, g.gx, g.gz);
    this.count += 1;
    this.geometry.instanceCount = Math.min(this.count, MOST);
    this.stand.needsUpdate = true;
    this.lean.needsUpdate = true;
  }

  clear(): void {
    this.count = 0;
    this.geometry.instanceCount = 0;
  }
}

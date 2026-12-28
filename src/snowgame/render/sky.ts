/** The sky of the hour, quiet so that the snow is seen first, and the far mountains under it. */
import {
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  GLSL3,
  LessEqualDepth,
  Matrix4,
  Mesh,
  RawShaderMaterial,
  Vector3,
} from "three";
import type { Camera } from "three";
import { wander } from "../sim/noise";
import { STROKES } from "./strokes";
import type { Shared } from "./strokes";
import { channels } from "./tones";
import type { Tones } from "./tones";

const VERTEX = /* glsl */ `
precision highp float;
in vec3 position;
uniform mat4 uInverse;
out vec3 vD;
void main() {
  gl_Position = vec4(position.xy, 1.0, 1.0);
  vec4 far = uInverse * vec4(position.xy, 1.0, 1.0);
  vec4 near = uInverse * vec4(position.xy, -1.0, 1.0);
  vD = far.xyz / far.w - near.xyz / near.w;
}
`;

const FRAGMENT = /* glsl */ `
precision highp float;
uniform sampler2D tNoise, tHatch;
uniform float uNight, uMorph, uTime;
uniform vec4 uDisc;
uniform vec3 uSkyTop, uSkyMid, uSkyLow, uCloud, uCloudShade;
in vec3 vD;
out vec4 colour;
vec4 hash(vec2 id) {
  return fract(sin(vec4(dot(id, vec2(127.1, 311.7)), dot(id, vec2(269.5, 183.3)),
    dot(id, vec2(419.2, 371.9)), dot(id, vec2(97.3, 157.1)))) * 43758.5453);
}
float cloudAt(vec2 w) {
  return textureLod(tNoise, w, 0.0).r * 0.75 + textureLod(tNoise, w * 2.0 + 0.4, 0.0).g * 0.25;
}
void main() {
  vec3 d = normalize(vD);
  float under = smoothstep(0.02, -0.06, d.y);
  float up = clamp(d.y, 0.0, 1.0);
  float round_ = atan(d.x, -d.z);
  // Straight behind, the angle jumps by a whole turn: the patterns fit the circle a whole number of
  // times, and how fast they change is taken from the angle that does not jump there
  float other = round_ < 0.0 ? round_ + 6.28319 : round_;
  vec4 slope = vec4(dFdx(round_), dFdy(round_), dFdx(other), dFdy(other));
  vec2 turn = dot(slope.xy, slope.xy) < dot(slope.zw, slope.zw) ? slope.xy : slope.zw;
  vec2 rise = vec2(dFdx(up), dFdy(up));
  vec3 c = mix(uSkyLow, uSkyMid, smoothstep(0.02, 0.2, up));
  c = mix(c, uSkyTop, smoothstep(0.16, 0.62, up));
  // The strokes of the pencil that laid the sky: long, slanting, hardly darker than the wash
  const float ONCE = 0.159155;
  vec2 q = vec2(round_ * 9.0 * ONCE + up * 0.75, up * 1.5 - round_ * 2.0 * ONCE);
  float stroke = textureGrad(tHatch, q,
    vec2(turn.x * 9.0 * ONCE + rise.x * 0.75, rise.x * 1.5 - turn.x * 2.0 * ONCE),
    vec2(turn.y * 9.0 * ONCE + rise.y * 0.75, rise.y * 1.5 - turn.y * 2.0 * ONCE)).g;
  c = mix(c, c * 1.05 + 0.025, (1.0 - stroke) * smoothstep(0.03, 0.25, up));
  c = mix(c, c * mix(0.74, 1.06, stroke), uMorph * 0.8);
  // Two or three broad banks of cloud with one soft upper edge, no small ones
  vec2 w = vec2(round_ * ONCE + uTime * 0.0004, up * 0.62);
  float bank = cloudAt(w);
  float cloud = smoothstep(0.55, 0.7, bank + (stroke - 0.5) * 0.02) * smoothstep(0.05, 0.16, up)
    * (1.0 - smoothstep(0.42, 0.75, up));
  float lit = smoothstep(-0.02, 0.05, bank - cloudAt(w + vec2(0.0, 0.035)));
  c = mix(c, mix(uCloudShade, uCloud, 0.35 + 0.65 * lit), cloud * 0.6);
  // The sun, or the moon, with its glow
  float off = distance(d, uDisc.xyz) * 0.0265 / uDisc.w;
  float day = 1.0 - uNight;
  c = mix(c, mix(vec3(0.8, 0.86, 1.0), vec3(1.0, 0.93, 0.76), day),
    exp(-off * 9.0) * mix(0.35, 0.5, day) + exp(-off * 2.6) * 0.16);
  // Grey seas on the moon, seen well only in the last picture
  vec3 across = normalize(cross(uDisc.xyz, vec3(0.0, 1.0, 0.0)));
  vec2 face = vec2(dot(d - uDisc.xyz, across), d.y - uDisc.y) / uDisc.w;
  float sea = smoothstep(0.5, 0.66, textureLod(tNoise, face * 0.09 + 0.37, 1.0).r) * uNight;
  c = mix(c, mix(vec3(1.0, 0.985, 0.92), vec3(0.97, 0.86, 0.62), sea * 0.75), 1.0 - smoothstep(0.024, 0.0265, off));
  if (uNight > 0.01) {
    vec2 at = vec2(round_, up) * mix(58.0, 150.0, uMorph);
    vec4 s = hash(floor(at));
    float size = s.w > 0.95 ? 0.16 : (s.w > 0.7 ? 0.1 : 0.06);
    float star = step(0.72, s.x) * (1.0 - smoothstep(size * 0.6, size, distance(fract(at), 0.25 + 0.5 * s.yz)));
    c = mix(c, vec3(1.0, 0.97, 0.88), star * uNight * (1.0 - cloud) * smoothstep(0.06 - 0.05 * uMorph, 0.3 - 0.27 * uMorph, up));
  }
  c = mix(c, uSkyLow, under);
  colour = vec4(c, 1.0);
}
`;

export class SkyMesh {
  readonly mesh: Mesh<BufferGeometry, RawShaderMaterial>;

  constructor(shared: Shared, tones: Tones) {
    const geometry = new BufferGeometry();
    const corners = new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]);
    geometry.setAttribute("position", new BufferAttribute(corners, 3));
    const material = new RawShaderMaterial({
      glslVersion: GLSL3,
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      depthWrite: false,
      depthFunc: LessEqualDepth,
      uniforms: {
        tNoise: shared.tNoise,
        tHatch: shared.tHatch,
        uTime: shared.uTime,
        uMorph: shared.uMorph,
        uDisc: shared.uDisc,
        uInverse: { value: new Matrix4() },
        uSkyTop: { value: new Vector3() },
        uSkyMid: { value: new Vector3() },
        uSkyLow: { value: new Vector3() },
        uCloud: { value: new Vector3() },
        uCloudShade: { value: new Vector3() },
        uNight: { value: 0 },
      },
    });
    this.mesh = new Mesh(geometry, material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 1;
    this.setTones(tones);
  }

  setTones(tones: Tones): void {
    const u = this.mesh.material.uniforms;
    u.uSkyTop.value.set(...channels(tones.skyTop));
    u.uSkyMid.value.set(...channels(tones.skyMid));
    u.uSkyLow.value.set(...channels(tones.skyLow));
    u.uCloud.value.set(...channels(tones.cloud));
    u.uCloudShade.value.set(...channels(tones.cloudShade));
    u.uNight.value = tones.night;
  }

  look(camera: Camera): void {
    this.mesh.material.uniforms.uInverse.value
      .copy(camera.matrixWorld)
      .multiply(camera.projectionMatrixInverse);
  }
}

const RANGE_VERTEX = /* glsl */ `
precision highp float;
in vec3 position;
in vec3 normal;
uniform mat4 viewMatrix, projectionMatrix;
uniform float uMorph;
out vec3 vP;
out vec3 vN;
void main() {
  // They sink away under the last picture, which has peaks of its own
  vP = vec3(position.x, mix(position.y, min(position.y, -42.0), uMorph), position.z);
  vN = normal;
  gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0);
}
`;

const RANGE_FRAGMENT = /* glsl */ `
${STROKES}
in vec3 vP;
in vec3 vN;
out vec4 colour;
void main() {
  vec3 n = normalize(vN);
  float d = distance(uEye, vP);
  float foot = uPix * d;
  float grain = texture(tNoise, vP.xz * 0.004).a - 0.5;
  float lit = smoothstep(0.05, 0.4, dot(n, uSun) + grain * 0.35);
  vec3 c = mix(uShade, uLit, lit);
  // Rock where it is too steep for snow, wood on the feet
  float steep = 1.0 - smoothstep(0.5, 0.68, n.y + grain * 0.3);
  c = mix(c, mix(uPen, uShade, 0.35 + 0.4 * lit), steep * 0.75);
  float wood = 1.0 - smoothstep(-10.0, 95.0, vP.y + grain * 90.0);
  wood *= smoothstep(-39.0, -20.0, vP.y);
  c = mix(c, mix(vec3(0.22, 0.42, 0.45), uPen, 0.35), wood * 0.72);
  vec2 p = abs(n.x) > abs(n.z) ? vP.zy : vP.xy;
  float h = hatchAt(p, foot, clamp(1.0 - lit, 0.0, 1.0) * 0.55 + wood * 0.25, 0.85);
  c = mix(c, uPen, h * 0.42);
  c = mix(c, uHaze, uAir * (0.24 + 0.34 * smoothstep(400.0, 2400.0, d)));
  colour = vec4(c, 1.0);
}
`;

/** A valley floor and two rings of mountains round the pistes, so that the view goes on */
export function farMountains(shared: Shared): Mesh {
  const across = 72;
  const out = 26;
  const position = new Float32Array((across + 1) * (out + 1) * 3);
  const index: number[] = [];
  const height = (x: number, z: number, far: number): number => {
    const ridge = Math.max(0, wander(x * 0.0021 + 3, z * 0.0021) * 0.5 + 0.55);
    const crags = 1 - Math.abs(wander(x * 0.0062, z * 0.0062 + 7));
    const small = 1 - Math.abs(wander(x * 0.017 + 5, z * 0.017));
    const rise = Math.min(1, Math.max(0, (far - 520) / 900));
    const ease = rise * rise * (3 - 2 * rise);
    return -42 + ease * 1.4 * (150 * ridge + 260 * ridge * crags ** 2 + 70 * small * ridge);
  };
  for (let j = 0; j <= out; j++) {
    const far = 170 + 2300 * (j / out) ** 1.5;
    for (let i = 0; i <= across; i++) {
      // Begins behind the summit, where nobody looks
      const a = Math.PI + (i / across) * Math.PI * 2;
      const x = Math.sin(a) * far;
      const z = -750 - Math.cos(a) * far * 1.28;
      const at = (j * (across + 1) + i) * 3;
      position.set([x, height(x, z, far) - (j < 3 ? 12 : 0), z], at);
      if (i < across && j < out) {
        const k = j * (across + 1) + i;
        index.push(k, k + 1, k + across + 1, k + 1, k + across + 2, k + across + 1);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(position, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const normal = geometry.getAttribute("normal");
  for (let i = 0; i < normal.count; i++) {
    if (normal.getY(i) < 0) {
      normal.setXYZ(i, -normal.getX(i), -normal.getY(i), -normal.getZ(i));
    }
  }
  const material = new RawShaderMaterial({
    glslVersion: GLSL3,
    vertexShader: RANGE_VERTEX,
    fragmentShader: RANGE_FRAGMENT,
    uniforms: shared,
    side: DoubleSide,
  });
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  return mesh;
}

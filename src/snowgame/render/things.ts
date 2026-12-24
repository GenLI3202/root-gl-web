/**
 * Models from the pack, each drawn as often as it is needed in one go: huts, towers, chairs,
 * flags, coins. Colour comes with the model, light, shade and strokes from here.
 */
import {
  DoubleSide,
  DynamicDrawUsage,
  GLSL3,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  RawShaderMaterial,
  Vector3,
} from "three";
import type { BufferGeometry } from "three";
import { STROKES } from "./strokes";
import type { Shared } from "./strokes";
import { channels } from "./tones";

const VERTEX = /* glsl */ `
precision highp float;
in vec3 position;
in vec3 normal;
in vec4 color;
in vec4 _fx;
in vec4 stand;
in vec4 dress;
#ifdef BENDS
in vec3 lean;
flat out float vSeen;
#endif
uniform mat4 viewMatrix, projectionMatrix;
uniform float uTime;
out vec3 vP;
out vec3 vN;
out vec3 vL;
out vec4 vC;
flat out float vKind;
flat out float vGlow;
flat out float vPrize;
#ifdef BENDS
vec3 tipped(vec3 v, vec2 way, float by) {
  float along = dot(v.xz, way), c = cos(by), s = sin(by);
  return vec3(v.xz + way * (along * (c - 1.0) + v.y * s), v.y * c - along * s).xzy;
}
#endif
void main() {
  // dress: tint, and size; a negative size turns round its own axis
  float turn = stand.w + (dress.w < 0.0 ? uTime * 2.2 : 0.0);
  float c = cos(turn), s = sin(turn);
  mat3 spin = mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c);
  vPrize = step(dress.w, 0.0);
  vL = position;
  vP = spin * position * abs(dress.w);
  vN = spin * normal;
#ifdef BENDS
  // Tipped over round its foot: nothing at all as long as it stands upright
  float far = length(lean.xy);
  vSeen = lean.z;
  if (far > 0.0) {
    vec2 way = lean.xy / far;
    vP = tipped(vP, way, far);
    vN = tipped(vN, way, far);
  }
#endif
  vP += stand.xyz;
  vKind = _fx.x;
  vGlow = _fx.w / 255.0;
  // Only accents take the tint: flags, boards, the cushions of a chair
  vC = vec4(abs(_fx.x - 6.0) < 0.5 ? color.rgb * dress.rgb : color.rgb, color.a);
  gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0);
}
`;

const FRAGMENT = /* glsl */ `
${STROKES}
uniform float uClose;
in vec3 vP;
in vec3 vN;
in vec3 vL;
in vec4 vC;
flat in float vKind;
flat in float vGlow;
flat in float vPrize;
#ifdef BENDS
flat in float vSeen;
#endif
out vec4 colour;
void main() {
#ifdef DEPTH
  colour = vec4(1.0);
#else
  // What one picks up fades before it could fill a corner of the picture
#ifdef YIELDS
  // Nobody looks through a lattice from close by, or past a flag right before the eye
#ifdef BENDS
  // One that has just been met is worth a look
  if (rubbed(vP, gl_FragCoord.xy, uClose * (1.0 - 0.25 * vSeen), 1.0 - vSeen)) discard;
#else
  if (rubbed(vP, gl_FragCoord.xy, uClose, 1.0)) discard;
#endif
#else
  if (rubbed(vP, gl_FragCoord.xy, mix(1.5, 5.6, vPrize), 0.0)) discard;
#endif
  vec3 n = normalize(vN);
  float d = distance(uEye, vP);
  if (dot(n, uEye - vP) < 0.0) n = -n;
  float foot = uPix * d;
  float open = mix(0.7, 1.0, vC.a);
  float l = smoothstep(-0.3, 0.7, dot(n, uSun)) * (0.5 + 0.5 * sunAt(vP, n)) * open;
  bool snow = abs(vKind - 10.0) < 0.5;
  bool glass = abs(vKind - 15.0) < 0.5 || vGlow > 0.5;
  vec2 p = abs(n.y) > 0.7 ? vP.xz : vec2(vP.x + vP.z, vP.y);
  vec3 c;
  if (snow) {
    float g = 1.0 - smoothstep(0.3, 0.62, l);
    // On the white sheet of the last picture a roof needs a breath of blue to stand out
    g = max(g, uMorph * (0.2 + 0.3 * smoothstep(0.35, 0.75, texture(tNoise, vP.xz * 0.013).r)));
    c = mix(uLit, uShade, g * 0.75);
    c = mix(c, uPen, hatchAt(p, foot, g * 0.6, 0.9) * 0.45);
  } else {
    // Gold keeps its warmth on the dark side: blue shade on it would turn green
    vec3 dim = mix(mix(vec3(1.0), uShade, 0.55) * 0.82, vec3(0.93, 0.76, 0.56), vPrize);
    c = mix(vC.rgb * dim, vC.rgb * mix(vec3(1.0), uLit, 0.5) * 1.06, l);
    c = mix(c, vC.rgb * mix(vec3(0.6), vec3(0.74, 0.5, 0.3), vPrize), hatchAt(p, foot, clamp(0.9 - l, 0.0, 1.0) * 0.7, 1.2) * 0.36);
  }
  if (glass) c = mix(c, vec3(1.0, 0.86, 0.55), 0.35 + 0.6 * uNight);
  // The snow on a roof stays white: the windows' light falls on the ground before them
  c = mix(warmed(c, vP), c, snow ? uMorph : 0.0);
  colour = vec4(airy(c, d), 1.0);
#endif
}
`;

/** `as`: only for the shadows, or for what makes way for the eye when it is so near, metres;
 *  `bends`: each copy can lean over */
export function thingsMaterial(shared: Shared, as?: "depth" | number, bends = false): RawShaderMaterial {
  const yields = typeof as === "number";
  return new RawShaderMaterial({
    glslVersion: GLSL3,
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms: yields ? { ...shared, uClose: { value: as } } : shared,
    defines: { ...(as === "depth" && { DEPTH: 1 }), ...(yields && { YIELDS: 1 }), ...(bends && { BENDS: 1 }) },
    side: DoubleSide,
  });
}

const moved = new Vector3();

/** Many copies of one model */
export class Stock {
  readonly mesh: Mesh<InstancedBufferGeometry, RawShaderMaterial>;
  private readonly stand: InstancedBufferAttribute;
  private readonly dress: InstancedBufferAttribute;
  /** How far each copy leans over, for a model that can */
  private readonly lean: InstancedBufferAttribute | null = null;
  private kept: { stand: Float32Array; dress: Float32Array; count: number } | null = null;
  count = 0;

  constructor(model: BufferGeometry, material: RawShaderMaterial, readonly most: number) {
    const geometry = new InstancedBufferGeometry();
    geometry.setIndex(model.getIndex());
    for (const name of ["position", "normal", "color", "_fx"]) {
      geometry.setAttribute(name, model.getAttribute(name));
    }
    this.stand = new InstancedBufferAttribute(new Float32Array(most * 4), 4);
    this.dress = new InstancedBufferAttribute(new Float32Array(most * 4), 4);
    this.stand.setUsage(DynamicDrawUsage);
    this.dress.setUsage(DynamicDrawUsage);
    geometry.setAttribute("stand", this.stand);
    geometry.setAttribute("dress", this.dress);
    if ("BENDS" in material.defines) {
      this.lean = new InstancedBufferAttribute(new Float32Array(most * 3), 3);
      this.lean.setUsage(DynamicDrawUsage);
      geometry.setAttribute("lean", this.lean);
    }
    geometry.instanceCount = 0;
    this.mesh = new Mesh(geometry, material);
    this.mesh.frustumCulled = false;
    this.mesh.matrixAutoUpdate = false;
  }

  clear(): void {
    this.count = 0;
  }

  /** `spin` lets it turn round its own axis for ever */
  put(x: number, y: number, z: number, yaw = 0, size = 1, tint = "#ffffff", spin = false): void {
    if (this.count >= this.most) return;
    this.stand.setXYZW(this.count, x, y, z, yaw);
    this.dress.setXYZW(this.count, ...channels(tint), spin ? -size : size);
    this.count += 1;
  }

  /** Leans one of them over, radians along x and z; `seen`: it is not rubbed out before the rider.
   *  True if it leans otherwise than before */
  bend(index: number, x: number, z: number, seen: number): boolean {
    if (!this.lean) return false;
    // As the graphics card keeps them
    const [fx, fz] = [Math.fround(x), Math.fround(z)];
    const moved = this.lean.getX(index) !== fx || this.lean.getY(index) !== fz;
    this.lean.setXYZ(index, x, z, seen);
    this.lean.needsUpdate = true;
    return moved;
  }

  done(): void {
    this.mesh.geometry.instanceCount = this.count;
    this.mesh.visible = this.count > 0;
    this.stand.needsUpdate = true;
    this.dress.needsUpdate = true;
  }

  /** Remembers what stands where now */
  keep(): void {
    const { count } = this;
    const copy = (from: InstancedBufferAttribute): Float32Array => Float32Array.from(from.array);
    this.kept = { stand: copy(this.stand), dress: copy(this.dress), count };
  }

  /** Begins anew with what was kept: each thing carried along to a new place, `size` as large */
  carry(to: (out: Vector3, x: number, y: number, z: number) => Vector3, size: number): void {
    this.count = 0;
    if (!this.kept || size <= 0) return;
    const { stand, dress, count } = this.kept;
    for (let i = 0; i < count; i++) {
      const [x, y, z, yaw] = stand.subarray(i * 4, i * 4 + 4);
      const [r, g, b, own] = dress.subarray(i * 4, i * 4 + 4);
      to(moved, x, y, z);
      this.stand.setXYZW(i, moved.x, moved.y, moved.z, yaw);
      this.dress.setXYZW(i, r, g, b, own * size);
    }
    this.count = count;
  }

  /** As it was when it was kept */
  putBack(): void {
    if (!this.kept) return;
    this.stand.array.set(this.kept.stand);
    this.dress.array.set(this.kept.dress);
    this.count = this.kept.count;
    this.kept = null;
    this.done();
  }

  /** The same copies with another material, for the shadows */
  twin(material: RawShaderMaterial): Mesh {
    const mesh = new Mesh(this.mesh.geometry, material);
    mesh.frustumCulled = false;
    mesh.matrixAutoUpdate = false;
    return mesh;
  }
}

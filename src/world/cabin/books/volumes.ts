/**
 * The books themselves: all of them in one draw call, each a small real volume of boards, spine and
 * leaves whose covers can be laid apart. Written into the valley's G-buffer as everything else, by
 * a material of its own, so that nothing of it is fetched before the room is.
 */
import {
  BufferGeometry,
  DoubleSide,
  DynamicDrawUsage,
  Float32BufferAttribute,
  GLSL3,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Matrix4,
  Mesh,
  NoBlending,
  Quaternion,
  RawShaderMaterial,
} from "three";
import type { Vec3 } from "../../camera";
import { MAT } from "../../kit";
import { CLOTHS } from "./shelve";
import type { Bound } from "./shelve";
import type { Spines } from "./spines";

/** What a corner belongs to, for its colour */
const PART = { board: 0, edge: 1, page: 2, spine: 3 } as const;
/** Metres: how thick a board is, how far the leaves stand back from it, how round a spine is */
const BOARD = 0.0026;
const BACK = 0.0035;
const ROUND = 0.0045;
const ROUNDS = 6;

/**
 * The one volume all are drawn from. A corner is `position` times the volume's own thickness,
 * height and depth, and `_off` metres more; `_part` says on which side of the middle it lies (+1
 * the front cover's, 0 the spine) and what it is. The spine looks to +z, the front cover to +x
 */
function template(): BufferGeometry {
  const place: number[] = [];
  const off: number[] = [];
  const normal: number[] = [];
  const parts: number[] = [];
  type Corner = readonly [n: Vec3, o: Vec3];
  const quad = (corners: readonly [Corner, Corner, Corner, Corner], normals: readonly Vec3[], side: number, part: number): void => {
    for (const k of [0, 1, 2, 0, 2, 3]) {
      place.push(...corners[k][0]);
      off.push(...corners[k][1]);
      normal.push(...normals[normals.length === 1 ? 0 : k]);
      parts.push(side, part);
    }
  };
  /** A box between two corners, each told as a share of the volume and metres beside it */
  const box = (low: Corner, high: Corner, side: number, partOf: (axis: number, far: boolean) => number): void => {
    for (let axis = 0; axis < 3; axis += 1) {
      const [b, c] = [(axis + 1) % 3, (axis + 2) % 3];
      for (const far of [false, true]) {
        const corner = (atB: boolean, atC: boolean): Corner => {
          const picks = [false, false, false];
          picks[axis] = far;
          picks[b] = atB;
          picks[c] = atC;
          const pick = (k: 0 | 1): Vec3 => picks.map((up, n) => (up ? high : low)[k][n]) as unknown as Vec3;
          return [pick(0), pick(1)];
        };
        const out: number[] = [0, 0, 0];
        out[axis] = far ? 1 : -1;
        quad([corner(false, false), corner(true, false), corner(true, true), corner(false, true)],
          [out as unknown as Vec3], side, partOf(axis, far));
      }
    }
  };
  for (const side of [1, -1]) {
    // From the middle outward: half the leaves, then the board
    const span = (a: Corner, b: Corner): [Corner, Corner] => (side === 1 ? [a, b] : [b, a]);
    const leaves = span([[0, 0, -1], [0, BACK, BACK]], [[side * 0.5, 0, -1], [-side * BOARD, BACK, BACK]]);
    const upper = (corner: Corner): Corner => [[corner[0][0], 1, 0], [corner[1][0], -BACK, -0.0003]];
    box(leaves[0], upper(leaves[1]), side, (axis, far) =>
      axis === 0 && far === (side === -1) ? PART.page : PART.edge);
    const board = span([[side * 0.5, 0, -1], [-side * BOARD, 0, 0]], [[side * 0.5, 0, -1], [0, 0, 0]]);
    box(board[0], [[board[1][0][0], 1, 0], [board[1][1][0], 0, 0]], side, () => PART.board);
  }
  // The spine: a strip, a little round
  const bulge = (t: number): number => ROUND * (1 - t * t);
  for (let n = 0; n < ROUNDS; n += 1) {
    const [a, b] = [(n / ROUNDS) * 2 - 1, ((n + 1) / ROUNDS) * 2 - 1];
    const lean = (t: number): Vec3 => {
      const x = t * 0.62;
      return [x, 0, Math.sqrt(1 - x * x)];
    };
    quad([
      [[a / 2, 0, 0], [0, 0, bulge(a)]], [[b / 2, 0, 0], [0, 0, bulge(b)]],
      [[b / 2, 1, 0], [0, 0, bulge(b)]], [[a / 2, 1, 0], [0, 0, bulge(a)]],
    ], [lean(a), lean(b), lean(b), lean(a)], 0, PART.spine);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(place, 3));
  geometry.setAttribute("_off", new Float32BufferAttribute(off, 3));
  geometry.setAttribute("normal", new Float32BufferAttribute(normal, 3));
  geometry.setAttribute("_part", new Float32BufferAttribute(parts, 2));
  return geometry;
}

const VERTEX = /* glsl */ `
precision highp float;
in vec3 position;
in vec3 _off;
in vec3 normal;
in vec2 _part;
in vec4 aAt;
in vec4 aTurn;
in vec4 aSize;
in vec4 aCloth;
in vec4 aColumn;
uniform mat4 viewMatrix;
uniform mat4 projectionMatrix;
out vec3 vNormal;
out vec3 vOn;
out vec2 vColumn;
flat out vec2 vPart;
flat out vec4 vCloth;
flat out vec4 vSize;
flat out vec4 vCell;

vec3 turned(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }

void main() {
  vec3 size = aSize.xyz;
  vec3 p = position * size + _off;
  vec3 n = normal;
  vOn = p;
  float open = aAt.w;
  // Its halves turn away from each other about the middle of the back, until both lie flat
  float a = -_part.x * open * 1.5707963;
  float c = cos(a);
  float s = sin(a);
  p.xz = vec2(c * p.x + s * p.z, c * p.z - s * p.x);
  n.xz = vec2(c * n.x + s * n.z, c * n.z - s * n.x);
  if (_part.x == 0.0) p.z += open * size.x * 0.5;
  vNormal = turned(aTurn, n);
  vPart = _part;
  vCloth = aCloth;
  vSize = aSize;
  vCell = aColumn;
  vColumn = aColumn.xy + aColumn.zw * vec2(position.x + 0.5, position.y);
  gl_Position = projectionMatrix * viewMatrix * vec4(turned(aTurn, p) + aAt.xyz, 1.0);
}
`;

const FRAGMENT = /* glsl */ `
precision highp float;
in vec3 vNormal;
in vec3 vOn;
in vec2 vColumn;
flat in vec2 vPart;
flat in vec4 vCloth;
flat in vec4 vSize;
flat in vec4 vCell;
uniform sampler2D tSpines;
uniform float uGlow;
layout(location = 0) out vec4 gColor;
layout(location = 1) out vec4 gNormal;
layout(location = 2) out vec4 gExtra;

const vec3 PAPER = vec3(0.965, 0.93, 0.85);

// A title as it is printed: on a slip of paper, or on the cloth itself
vec3 printed(vec3 cloth, float dark, vec2 ink) {
  vec3 letters = mix(mix(vec3(0.16, 0.11, 0.08), vec3(0.985, 0.92, 0.76), dark), vec3(0.15, 0.1, 0.08), step(0.5, ink.g));
  return mix(mix(cloth, PAPER, ink.g), letters, smoothstep(0.28, 0.66, ink.r));
}

void main() {
  vec3 n = normalize(gl_FrontFacing ? vNormal : -vNormal);
  int part = int(vPart.y + 0.5);
  vec3 cloth = vCloth.rgb;
  float dark = 1.0 - step(0.5, dot(cloth, vec3(0.3, 0.59, 0.11)));
  vec3 col = cloth;
  float open = 1.0;
  if (part == ${PART.edge}) {
    // Leaf upon leaf
    col = PAPER * (0.9 + 0.08 * sin(vOn.x * 5200.0));
    open = 0.8;
  } else if (part == ${PART.page}) {
    col = PAPER * mix(0.86, 1.03, smoothstep(0.0, 0.035, -vOn.z));
  } else if (part == ${PART.spine}) {
    vec2 ink = texture(tSpines, vColumn).rg;
    vec3 thread = mix(cloth * 0.62, mix(cloth, vec3(0.93, 0.82, 0.58), 0.62), dark);
    float ends = min(vOn.y, vSize.y - vOn.y);
    // Two fine lines at head and foot, as a binder draws them
    float line = 1.0 - smoothstep(0.0004, 0.0011, abs(ends - 0.0115));
    line = max(line, 1.0 - smoothstep(0.0002, 0.0008, abs(ends - 0.0142)));
    col = mix(col, thread, line * 0.8);
    col = printed(col, dark, ink);
    // Round: it goes into the shade toward its neighbours
    float x = abs(vOn.x) / (vSize.x * 0.5);
    open = 1.0 - 0.42 * smoothstep(0.62, 1.0, x);
  } else if (vPart.x > 0.5) {
    // The same title down the front cover, by its upper corner at the back, as on a thread-bound one
    vec2 at = vec2((-vOn.z - 0.014) / (vSize.x * 0.86), (vOn.y - vSize.y * 0.12) / (vSize.y * 0.86));
    if (at.x > 0.0 && at.x < 1.0 && at.y > 0.0 && at.y < 1.0) {
      col = printed(col, dark, textureLod(tSpines, vCell.xy + vCell.zw * at, 0.0).rg);
    }
  }
  // Paper keeps its light, or the page's own that is laid over it would be another
  gColor = vec4(col, part == ${PART.page} ? 0.7 : uGlow * open);
  gNormal = vec4(n * 0.5 + 0.5, ${MAT.hard}.5 / 16.0);
  gExtra = vec4(open, 0.5, 0.5 / 32.0, vSize.w);
}
`;

/** Where one volume is: the middle of its foot at the spine, how it is turned, how far open */
export interface Placed {
  at: Vec3;
  turn: Quaternion;
  open: number;
  /** Thickness, height and depth, when they are not its own */
  size?: Vec3;
}

export class Volumes {
  readonly mesh: Mesh;
  private readonly geometry = new InstancedBufferGeometry();
  private readonly material: RawShaderMaterial;
  private readonly at: InstancedBufferAttribute;
  private readonly turn: InstancedBufferAttribute;
  private readonly size: InstancedBufferAttribute;

  /** The first `named` of them have a title of their own */
  constructor(private readonly volumes: readonly Bound[], named: number, spines: Spines) {
    const count = volumes.length;
    const shape = template();
    for (const name of Object.keys(shape.attributes)) this.geometry.setAttribute(name, shape.getAttribute(name));
    this.geometry.instanceCount = count;
    const each = (wide: number): InstancedBufferAttribute => new InstancedBufferAttribute(new Float32Array(count * wide), wide);
    [this.at, this.turn, this.size] = [each(4), each(4), each(4)];
    const [cloth, column] = [each(4), each(4)];
    volumes.forEach((volume, n) => {
      const [r, g, b] = CLOTHS[volume.cloth];
      cloth.setXYZW(n, r / 255, g / 255, b / 255, 1);
      column.setXYZW(n, ...spines.column(Math.min(n, named)));
    });
    for (const moving of [this.at, this.turn, this.size]) moving.setUsage(DynamicDrawUsage);
    this.geometry.setAttribute("aAt", this.at);
    this.geometry.setAttribute("aTurn", this.turn);
    this.geometry.setAttribute("aSize", this.size);
    this.geometry.setAttribute("aCloth", cloth);
    this.geometry.setAttribute("aColumn", column);
    this.material = new RawShaderMaterial({
      glslVersion: GLSL3,
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms: { tSpines: { value: spines.picture }, uGlow: { value: 0.42 } },
      side: DoubleSide,
      blending: NoBlending,
    });
    this.mesh = new Mesh(this.geometry, this.material);
    this.mesh.name = "study-books";
    this.mesh.matrixAutoUpdate = false;
    this.mesh.matrix.copy(new Matrix4());
    // They are drawn with their room and only then
    this.mesh.frustumCulled = false;
  }

  put(n: number, { at, turn, open, size }: Placed): void {
    const { thick, high, deep } = this.volumes[n];
    this.at.setXYZW(n, at[0], at[1], at[2], open);
    this.turn.setXYZW(n, turn.x, turn.y, turn.z, turn.w);
    const [t, h, d] = size ?? [thick, high, deep];
    // A number of its own, so that the pen parts it from the next
    this.size.setXYZW(n, t, h, d, ((n * 37) % 101) / 101);
  }

  /** What was put is to be drawn */
  settle(): void {
    for (const moving of [this.at, this.turn, this.size]) moving.needsUpdate = true;
  }

  dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
    this.material.uniforms.tSpines.value.dispose();
  }
}

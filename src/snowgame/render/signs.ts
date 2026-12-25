/**
 * The signs on the snow: one language for what is good now, what makes one fall and what is about
 * to go wrong, drawn where one looks anyway. Coloured pencil under and round the board, a ring round somebody ahead, a
 * strip before the ice. They lie on the snow, and nothing is drawn while nothing is at stake.
 */
import { BufferAttribute, BufferGeometry, DoubleSide, DynamicDrawUsage, GLSL3, Mesh, RawShaderMaterial } from "three";
import type { Mark } from "../play/moments";
import type { Mountain } from "../sim/mountain";
import { STROKES } from "./strokes";
import type { Shared } from "./strokes";
import { SIGN, glsl } from "./tones";

/** Most signs at a time, and points across and along each */
const MOST = 8;
const [WIDE, LONG] = [12, 10];
const EACH = (WIDE + 1) * (LONG + 1);

/** Metres: how far the board's edge lies from its middle, how long the glow along it is, half as
 *  wide; the arc round the board; the arrow before it */
const SIZE = {
  aside: 0.34,
  edge: [0.36, 1.05],
  bar: [0.2, 1.2],
  arc: 1.5,
  arrow: { from: 1.2, half: [0.62, 1.2] },
} as const;

const SHAPE = { glow: 0, arc: 1, arrow: 2, ring: 3, band: 4 } as const;

const TONE = { bad: 0, good: 1, warn: 2 } as const;

const VERTEX = /* glsl */ `
precision highp float;
in vec3 position;
in vec2 at, size;
in vec3 what;
uniform mat4 viewMatrix, projectionMatrix;
uniform vec3 uEye;
out vec3 vP, vWhat;
out vec2 vAt, vSize;
void main() {
  vAt = at;
  vSize = size;
  vWhat = what;
  float off = distance(position, uEye);
  vP = position + (uEye - position) / off * min(0.03 + 0.005 * off, 0.3 * off);
  gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0);
}
`;

const FRAGMENT = /* glsl */ `
${STROKES}
in vec3 vP, vWhat;
in vec2 vAt, vSize;
out vec4 colour;
// vAt: metres right of the middle and along it; vWhat: which shape, red 0, green 1 or amber 2, how far grown
void main() {
  float d = distance(uEye, vP), foot = uPix * d;
  float shape = vWhat.x, level = vWhat.z;
  float loose = (texture(tNoise, vP.xz * 0.7).r - 0.5) * 0.1;
  float h = hatchAt(vP.xz * 1.6, foot, 0.72, 0.5);
  float a = 0.0;
  if (shape < 0.5) {
    // Along an edge: densest in the middle, dying away outward
    vec2 q = abs(vAt) - vec2(0.0, vSize.y - vSize.x);
    float r = length(max(q, 0.0)) / vSize.x;
    a = (1.0 - smoothstep(0.35, 1.0, r + loose)) * (0.72 + 0.28 * h);
  } else if (shape < 1.5) {
    // An arc that fills to both sides, beginning before the board
    float r = length(vAt), wide = 0.085;
    float line = 1.0 - smoothstep(wide * 0.6, wide, abs(r - vSize.x + 0.2 + loose * 0.4));
    float round = abs(atan(vAt.x, vAt.y)) / 3.14159;
    a = line * (0.16 + 0.8 * (1.0 - smoothstep(level - 0.015, level + 0.015, round)));
  } else if (shape < 2.5) {
    // Two angles one behind the other
    float v = vAt.y + abs(vAt.x) * 0.75, u = abs(vAt.x) / vSize.x;
    float one = smoothstep(0.1, 0.16, v) * (1.0 - smoothstep(0.38, 0.44, v));
    float two = smoothstep(0.62, 0.68, v) * (1.0 - smoothstep(0.9, 0.96, v));
    a = max(one, two) * (1.0 - smoothstep(0.8, 0.94, u + loose)) * (0.75 + 0.25 * h);
  } else if (shape < 3.5) {
    float r = length(vAt), wide = 0.11 + 0.004 * d;
    // It fills to both sides like the arc, from where one comes
    float line = 1.0 - smoothstep(wide * 0.6, wide, abs(r - vSize.x + 0.35 + loose));
    float round = abs(atan(vAt.x, -vAt.y)) / 3.14159;
    line *= vWhat.y > 1.5 ? 0.3 + 0.7 * (1.0 - smoothstep(level - 0.015, level + 0.015, round)) : 1.0;
    a = max(line, 0.24 * h * (1.0 - smoothstep(vSize.x - 0.45, vSize.x - 0.35, r)));
  } else {
    // A strip across the piste: its outline and loose hatching
    vec2 q = vSize - abs(vAt);
    float in_ = min(q.x, q.y) + loose * 3.0;
    float rim = smoothstep(0.0, 0.05, in_) * (1.0 - smoothstep(0.16, 0.26, in_));
    a = max(rim * 0.8, smoothstep(0.1, 0.3, in_) * 0.5 * hatchAt(vP.xz, foot, 0.5, 0.5));
  }
  a *= (shape > 0.5 && shape < 1.5) || vWhat.y > 1.5 ? smoothstep(0.0, 0.3, level) : level;
  if (a < 0.01) discard;
  vec3 tone = vWhat.y > 1.5 ? ${glsl(SIGN.warn)} : vWhat.y > 0.5 ? ${glsl(SIGN.good)} : ${glsl(SIGN.bad)};
  colour = vec4(airy(tone, d), a * 0.92);
}
`;

/** Where a sign lies: its middle, which way it points, half its size, its shape and how far grown */
interface Laid {
  x: number;
  z: number;
  yaw: number;
  half: readonly [number, number];
  shape: number;
  mark: Mark;
}

export class Signs {
  readonly mesh: Mesh<BufferGeometry, RawShaderMaterial>;
  private readonly position = new BufferAttribute(new Float32Array(MOST * EACH * 3), 3);
  private readonly at = new BufferAttribute(new Float32Array(MOST * EACH * 2), 2);
  private readonly size = new BufferAttribute(new Float32Array(MOST * EACH * 2), 2);
  private readonly what = new BufferAttribute(new Float32Array(MOST * EACH * 3), 3);

  constructor(
    shared: Shared,
    private readonly mountain: Mountain,
  ) {
    const geometry = new BufferGeometry();
    for (const [name, attribute] of Object.entries({
      position: this.position,
      at: this.at,
      size: this.size,
      what: this.what,
    })) geometry.setAttribute(name, attribute.setUsage(DynamicDrawUsage));
    const index: number[] = [];
    for (let n = 0; n < MOST; n++) {
      for (let j = 0; j < LONG; j++) {
        for (let i = 0; i < WIDE; i++) {
          const k = n * EACH + j * (WIDE + 1) + i;
          index.push(k, k + 1, k + WIDE + 1, k + 1, k + WIDE + 2, k + WIDE + 1);
        }
      }
    }
    geometry.setIndex(index);
    geometry.setDrawRange(0, 0);
    const material = new RawShaderMaterial({
      glslVersion: GLSL3,
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms: shared,
      side: DoubleSide,
      transparent: true,
      depthWrite: false,
    });
    this.mesh = new Mesh(geometry, material);
    this.mesh.frustumCulled = false;
    this.mesh.matrixAutoUpdate = false;
    this.mesh.renderOrder = 1.5;
    this.mesh.visible = false;
  }

  /** `who`: where the board is drawn, and where its nose points */
  private static lay(mark: Mark, who: { x: number; z: number; yaw: number }): Laid {
    const { x, z, yaw } = who;
    const from = (way: number, far: number): { x: number; z: number } => ({
      x: x + Math.sin(way) * far,
      z: z - Math.cos(way) * far,
    });
    switch (mark.kind) {
      case "edge":
        return { ...from(yaw + (mark.side * Math.PI) / 2, SIZE.aside), yaw, half: SIZE.edge, shape: SHAPE.glow, mark };
      case "bar":
        return { x, z, yaw: mark.yaw, half: SIZE.bar, shape: SHAPE.glow, mark };
      case "arc":
        return { x, z, yaw, half: [SIZE.arc, SIZE.arc], shape: SHAPE.arc, mark };
      case "arrow": {
        const { half, from: gap } = SIZE.arrow;
        return { ...from(mark.yaw, gap + half[1] * 0.4), yaw: mark.yaw, half, shape: SHAPE.arrow, mark };
      }
      case "ring":
        return { x: mark.x, z: mark.z, yaw: 0, half: [mark.r + 0.35, mark.r + 0.35], shape: SHAPE.ring, mark };
      case "band": {
        const mid = mark.long / 2;
        const at = { x: mark.x + Math.sin(mark.yaw) * mid, z: mark.z - Math.cos(mark.yaw) * mid };
        return { ...at, yaw: mark.yaw, half: [mark.wide, mid], shape: SHAPE.band, mark };
      }
    }
  }

  show(marks: readonly Mark[], who: { x: number; z: number; yaw: number }): void {
    const seen = marks.filter((mark) => mark.level > 0.02).slice(0, MOST);
    this.mesh.visible = seen.length > 0;
    if (!seen.length) return;
    const { position, at, size, what } = this;
    let k = 0;
    for (const mark of seen) {
      const { x, z, yaw, half, shape } = Signs.lay(mark, who);
      const [sin, cos] = [Math.sin(yaw), Math.cos(yaw)];
      const tone = TONE[mark.tone];
      for (let j = 0; j <= LONG; j++) {
        const v = half[1] * ((2 * j) / LONG - 1);
        for (let i = 0; i <= WIDE; i++, k++) {
          const u = half[0] * ((2 * i) / WIDE - 1);
          const px = x + cos * u + sin * v;
          const pz = z + sin * u - cos * v;
          position.setXYZ(k, px, this.mountain.height(px, pz) + 0.012, pz);
          at.setXY(k, u, v);
          size.setXY(k, half[0], half[1]);
          what.setXYZ(k, shape, tone, mark.level);
        }
      }
    }
    for (const attribute of [position, at, size, what]) attribute.needsUpdate = true;
    this.mesh.geometry.setDrawRange(0, seen.length * WIDE * LONG * 6);
  }
}

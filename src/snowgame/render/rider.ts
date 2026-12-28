/**
 * The riders: the modelled parts of the snow suit, moved onto the bones of the school's body, the
 * boards under them, and one flat shadow of each on the snow. Everybody on the mountain is drawn
 * at once, part by part.
 */
import {
  AlwaysStencilFunc,
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  DynamicDrawUsage,
  EqualStencilFunc,
  GLSL3,
  Group,
  IncrementStencilOp,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  RawShaderMaterial,
  ReplaceStencilOp,
} from "three";
import type { Model } from "@/models/load";
import { BOARD, halfWidth, rocker } from "../body/board";
import type { Figure } from "../body/present";
import type { Limb } from "../body/rider";
import { along, cross, flat, mix, norm, sub } from "../body/vec";
import type { V3 } from "../body/vec";
import type { Ground } from "../sim/mountain";
import { STROKES } from "./strokes";
import type { Shared } from "./strokes";
import { bubbleShape, packShape } from "./suit";
import { LOOKS, RIDER, channels } from "./tones";

/** Most people in one picture, the player among them */
const PEOPLE = 6;
/** The clothes as they are made, no stockier */
const WIDER = 1;

const VERTEX = /* glsl */ `
precision highp float;
in vec3 position;
in vec3 normal;
in vec4 color;
in vec4 _fx;
in vec4 rowX, rowY, rowZ;
in vec3 tint;
in vec3 feet;
in vec3 slope;
uniform mat4 viewMatrix, projectionMatrix;
uniform vec3 uSun;
out vec3 vP;
out vec3 vN;
out vec3 vL;
out vec4 vC;
flat out float vKind;
void main() {
  vec4 at = vec4(position, 1.0);
  vec3 p = vec3(dot(rowX, at), dot(rowY, at), dot(rowZ, at));
  vN = vec3(dot(rowX.xyz, normal), dot(rowY.xyz, normal), dot(rowZ.xyz, normal));
  vL = position;
  vC = vec4(color.rgb * tint, color.a);
  vKind = _fx.x;
#ifdef SHADOW
  // Laid flat on the snow along the sun's rays
  float over = dot(p - feet, slope);
  p += slope * 0.03 - uSun * max(over, 0.0) / max(dot(uSun, slope), 0.12);
#endif
  vP = p;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}
`;

const FRAGMENT = /* glsl */ `
${STROKES}
in vec3 vP;
in vec3 vN;
in vec3 vL;
in vec4 vC;
flat in float vKind;
out vec4 colour;
void main() {
  float d = distance(uEye, vP);
  float foot = uPix * d;
#ifdef SHADOW
  float open = sunAt(vP, vec3(0.0, 1.0, 0.0));
  float h = hatchAt(vP.xz, foot, 0.62, 0.9);
  colour = vec4(mix(uShade, uPen, 0.12 + 0.42 * h), 0.86 * open);
#elif defined(GHOST)
  // Oneself, the day before: a few loose strokes of the pencil, open between them
  vec3 n = normalize(vN);
  vec3 e = normalize(uEye - vP);
  float turn = abs(dot(n, e));
  float shade = 1.0 - smoothstep(-0.3, 0.7, dot(n, uSun));
  float h = hatchAt(vec2(vL.x + vL.z, vL.y) * 1.25, foot * 1.1, 0.34 + 0.4 * shade, 0.8);
  float rim = 1.0 - smoothstep(0.16, 0.5, turn);
  float ink = max(h * 0.9, rim);
  // Where the two ride in one place it gives way
  float apart = smoothstep(0.7, 3.6, distance(vP, uWho)) * smoothstep(1.4, 4.0, d);
  float a = (0.1 + 0.62 * ink) * (0.22 + 0.78 * apart);
  colour = vec4(airy(mix(mix(uPen, uShade, 0.35), uPen * 0.72, rim), d), a);
#elif defined(GLASS)
  // Glass is seen at its rim, and where the light sits on it
  vec3 n = normalize(vN);
  vec3 e = normalize(uEye - vP);
  float rim = pow(1.0 - abs(dot(n, e)), 2.2);
  float spot = smoothstep(0.93, 0.97, dot(n, normalize(e + vec3(-0.45, 0.75, 0.1))));
  colour = vec4(mix(vec3(0.74, 0.86, 1.0), vec3(1.0), spot), 0.08 + 0.72 * rim + 0.7 * spot);
#else
  vec3 n = normalize(vN);
  if (dot(n, uEye - vP) < 0.0) n = -n;
  // Never quite in the dark: the snow all round throws its light back
  float l = smoothstep(-0.4, 0.7, dot(n, uSun)) * (0.55 + 0.45 * sunAt(vP, n));
  l *= mix(0.62, 1.0, vC.a);
  float grain = texture(tNoise, vL.xy * 1.7).b - 0.5;
  bool shiny = abs(vKind - 15.0) < 0.5;
  vec3 own = mix(vC.rgb, vec3(1.0), 0.07);
  vec3 dark = own * mix(vec3(1.0), uShade, 0.55) * 0.9;
  vec3 light = own * mix(vec3(1.0), uLit, 0.5) * 1.14;
  vec3 c = mix(dark, light, clamp(l + grain * 0.12, 0.0, 1.0));
  float h = hatchAt(vec2(vL.x + vL.z, vL.y) * 1.5, foot * 1.1, clamp(0.85 - l, 0.0, 1.0) * 0.7, 0.8);
  c = mix(c, vC.rgb * 0.68 + uPen * 0.08, h * 0.34);
  if (shiny) c = mix(c, uLit, smoothstep(0.5, 0.9, n.y) * 0.6);
  colour = vec4(airy(warmed(c, vP), d), 1.0);
#endif
}
`;

/** The board: deck, base and the side between them, in metres along nose, toes, up */
function boardShape(): BufferGeometry {
  const cuts = 30;
  const position: number[] = [];
  const normal: number[] = [];
  const color: number[] = [];
  const [deck, dark, line] = [channels(RIDER.board), channels(RIDER.ink), channels(RIDER.line)];
  // Dark ends, a bright line before each, and the colour between the feet
  const paint = (i: number): readonly number[] => {
    const far = Math.abs((i + 0.5) / cuts - 0.5) * 2;
    return far > 0.62 ? dark : far > 0.54 ? line : deck;
  };
  const base = channels(RIDER.base);
  const at = (i: number, side: number, h: number): [number, number, number] => {
    // More cuts toward the round ends
    const u = (i / cuts) * 2 - 1;
    const s = BOARD.half * Math.sin((u * Math.PI) / 2);
    return [s / 100, (side * halfWidth(s)) / 100, (rocker(s) + h) / 100];
  };
  const quad = (corners: number[][], n: number[], paint: readonly number[]): void => {
    const [a, b, c, d] = corners;
    for (const v of [a, b, c, b, d, c]) {
      position.push(v[0], v[1], v[2]);
      normal.push(n[0], n[1], n[2]);
      color.push(paint[0], paint[1], paint[2], 1);
    }
  };
  for (let i = 0; i < cuts; i++) {
    const [h, l] = [BOARD.thick, 0];
    quad([at(i, -1, h), at(i + 1, -1, h), at(i, 1, h), at(i + 1, 1, h)], [0, 0, 1], paint(i));
    quad([at(i, -1, l), at(i + 1, -1, l), at(i, 1, l), at(i + 1, 1, l)], [0, 0, -1], base);
    for (const side of [-1, 1]) {
      const wall = [at(i, side, l), at(i + 1, side, l), at(i, side, h), at(i + 1, side, h)];
      quad(wall, [0, side, 0], base);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute("normal", new BufferAttribute(new Float32Array(normal), 3));
  geometry.setAttribute("color", new BufferAttribute(new Float32Array(color), 4));
  geometry.setAttribute("_fx", new BufferAttribute(new Float32Array(position.length / 3 * 4), 4));
  return geometry;
}

const PARTS = [
  "boot",
  "binding",
  "shank",
  "thigh",
  "hips",
  "torso",
  "upperArm",
  "forearm",
  "mitten",
  "head",
  "board",
  "pack",
  "bubble",
] as const;
type Part = (typeof PARTS)[number];

/** Which of the clothes a part belongs to */
const CLOTHES: Partial<Record<Part, "coat" | "trousers" | "board">> = {
  shank: "trousers",
  thigh: "trousers",
  hips: "trousers",
  torso: "coat",
  upperArm: "coat",
  forearm: "coat",
  board: "board",
};

/** The same parts as a suit for space, in the order they change, one side of the body first */
const SPACE: Partial<Record<Part, { from: number; paint: string }>> = {
  boot: { from: 0.03, paint: "#8a3347" },
  shank: { from: 0.09, paint: "#f4f1ea" },
  thigh: { from: 0.15, paint: "#f4f1ea" },
  mitten: { from: 0.21, paint: "#8a3347" },
  forearm: { from: 0.27, paint: "#f4f1ea" },
  upperArm: { from: 0.33, paint: "#8a3347" },
  hips: { from: 0.52, paint: "#8a3347" },
  torso: { from: 0.6, paint: "#f4f1ea" },
};
/** The pack and the bubble come last */
const LAST = { pack: 0.72, bubble: 0.86 } as const;

export interface Special {
  /** Turns, stretches and swings the whole figure about its middle: world directions in and out */
  turn?: (v: V3) => V3;
  /** Without the board, which lies or flies elsewhere */
  bare?: boolean;
  /** 0 … 1: how much of the suit for space is on */
  suit?: number;
}

const ROWS = ["rowX", "rowY", "rowZ"] as const;

class PartStock {
  readonly geometry = new InstancedBufferGeometry();
  private readonly rows = ROWS.map(() => new InstancedBufferAttribute(new Float32Array(PEOPLE * 8), 4));
  private readonly flat = ["tint", "feet", "slope"].map(
    () => new InstancedBufferAttribute(new Float32Array(PEOPLE * 6), 3),
  );
  count = 0;

  /** The colour of the part as it is made, taken all together */
  readonly own: readonly number[];

  constructor(shape: BufferGeometry) {
    const paint = shape.getAttribute("color");
    const sum = [0, 0, 0];
    for (let i = 0; i < paint.count; i++) {
      sum[0] += paint.getX(i);
      sum[1] += paint.getY(i);
      sum[2] += paint.getZ(i);
    }
    this.own = sum.map((v) => Math.max(0.05, v / paint.count));
    this.geometry.setIndex(shape.getIndex());
    for (const name of ["position", "normal", "color", "_fx"]) {
      this.geometry.setAttribute(name, shape.getAttribute(name));
    }
    ROWS.forEach((name, i) => this.geometry.setAttribute(name, this.rows[i]));
    ["tint", "feet", "slope"].forEach((n, i) => this.geometry.setAttribute(n, this.flat[i]));
    for (const a of [...this.rows, ...this.flat]) a.setUsage(DynamicDrawUsage);
  }

  /** `x`, `y`, `z`: the part's axes in the world; `at` its pivot, all in metres */
  put(x: V3, y: V3, z: V3, at: V3, tint: readonly number[], feet: V3, slope: V3): void {
    const i = this.count++;
    this.rows[0].setXYZW(i, x.x, y.x, z.x, at.x);
    this.rows[1].setXYZW(i, x.y, y.y, z.y, at.y);
    this.rows[2].setXYZW(i, x.z, y.z, z.z, at.z);
    this.flat[0].setXYZ(i, tint[0], tint[1], tint[2]);
    this.flat[1].setXYZ(i, feet.x, feet.y, feet.z);
    this.flat[2].setXYZ(i, slope.x, slope.y, slope.z);
  }

  done(): void {
    this.geometry.instanceCount = this.count;
    for (const a of [...this.rows, ...this.flat]) a.needsUpdate = true;
  }
}

const over = (to: string, from: string): number[] => {
  const [a, b] = [channels(to), channels(from)];
  return a.map((v, i) => v / Math.max(0.05, b[i]));
};
const NONE = [1, 1, 1];

export class Riders {
  readonly group = new Group();
  private readonly parts = new Map<Part, PartStock>();
  private readonly tints = LOOKS.map((look) => ({
    coat: over(look.coat, RIDER.coat),
    trousers: over(look.trousers, RIDER.trousers),
    board: over(look.board, RIDER.board),
  }));

  /** `ghost`: drawn as a faint sketch, without a shadow on the snow */
  constructor(shared: Shared, model: Model, ghost = false) {
    const make = (shadow: boolean, glass = false): RawShaderMaterial =>
      new RawShaderMaterial({
        glslVersion: GLSL3,
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        uniforms: shared,
        defines: ghost ? { GHOST: 1 } : shadow ? { SHADOW: 1 } : glass ? { GLASS: 1 } : {},
        side: DoubleSide,
        transparent: shadow || glass || ghost,
        depthWrite: !shadow && !glass,
        // The shadow lies on the snow only, never on a rider, and darkens each place once
        stencilWrite: true,
        stencilRef: shadow ? 0 : 1,
        stencilFunc: shadow ? EqualStencilFunc : AlwaysStencilFunc,
        stencilZPass: shadow ? IncrementStencilOp : ReplaceStencilOp,
      });
    const [body, shade, glass] = [make(false), make(true), make(false, true)];
    const own: Partial<Record<Part, () => BufferGeometry>> = {
      board: boardShape,
      pack: packShape,
      bubble: bubbleShape,
    };
    for (const name of PARTS) {
      const shape = own[name]?.() ?? model.parts.get(name)?.geometry;
      if (!shape) throw new Error(`the rider's model has no part "${name}"`);
      const stock = new PartStock(shape);
      this.parts.set(name, stock);
      const worn = ghost ? [body] : name === "bubble" ? [glass] : [body, shade];
      for (const material of worn) {
        const mesh = new Mesh(stock.geometry, material);
        mesh.frustumCulled = false;
        mesh.matrixAutoUpdate = false;
        mesh.renderOrder = ghost ? 4 : material === shade ? 3 : material === glass ? 60 : 0;
        this.group.add(mesh);
      }
    }
  }

  /** Nobody in the picture yet */
  clear(): void {
    for (const part of this.parts.values()) part.count = 0;
  }

  done(): void {
    for (const part of this.parts.values()) part.done();
  }

  /** One rider, standing where the ride is; the snow there slopes along `gx`, `gz` */
  add(
    f: Figure,
    x: number,
    y: number,
    z: number,
    snow: Ground,
    look = 0,
    { turn, bare = false, suit = 0 }: Special = {},
  ): void {
    if ((this.parts.get("torso")?.count ?? PEOPLE) >= PEOPLE) return;
    const { P, b, mirror } = f;
    const level = (v: V3): V3 => {
      const right = v.z * mirror;
      return {
        x: v.x * f.downX - right * f.downZ,
        y: v.y,
        z: v.x * f.downZ + right * f.downX,
      };
    };
    const way = turn ? (v: V3): V3 => turn(level(v)) : level;
    // Whatever turns turns about the middle of the body
    const middle = turn ? sub(level(P.pel), way(P.pel)) : { x: 0, y: 0, z: 0 };
    const place = (v: V3): V3 => {
      const w = way(v);
      return {
        x: x + (w.x + middle.x) * 0.01,
        y: y + (w.y + middle.y) * 0.01,
        z: z + (w.z + middle.z) * 0.01,
      };
    };
    const feet = { x, y: snow.y, z };
    const slope = norm({ x: -snow.gx, y: 1, z: -snow.gz });
    const tints = this.tints[look % this.tints.length];
    const put = (name: Part, at: V3, up: V3, front: V3, right = false, wide = WIDER): void => {
      const zAxis = flat(front, up);
      const xAxis = cross(up, zAxis);
      const s = right ? -wide : wide;
      const clothes = CLOTHES[name];
      const space = SPACE[name];
      // The left half of the body is a spaceman's while the right still goes snowboarding
      const worn = space && suit > space.from + (right ? 0.45 : 0);
      const plain = clothes && look > 0 ? tints[clothes] : NONE;
      const stock = this.parts.get(name);
      const tint = worn && stock ? channels(space.paint).map((v, i) => v / stock.own[i]) : plain;
      const [px, py, pz] = [way(xAxis), way(up), way(zAxis)];
      this.parts.get(name)?.put(
        { x: px.x * s, y: px.y * s, z: px.z * s },
        py,
        { x: pz.x * wide, y: pz.y * wide, z: pz.z * wide },
        place(at),
        tint,
        feet,
        slope,
      );
    };
    const limb = (s: Limb, right: boolean): void => {
      const { boot } = s;
      put("boot", s.ankle, boot.n, boot.d, right, 1);
      if (boot.on) put("binding", s.ankle, boot.n, boot.d, right, 1);
      const shin = norm(sub(s.knee, s.ankle));
      const thigh = norm(sub(s.hip, s.knee));
      const bend = norm(along(sub(s.knee, mix(s.hip, s.ankle, 0.5)), boot.d, 6));
      put("shank", s.knee, shin, bend, right);
      put("thigh", s.hip, thigh, bend, right);
      const upper = norm(sub(s.sh, s.elbow));
      const lower = norm(sub(s.elbow, s.hand));
      const back = norm(along(sub(s.elbow, mix(s.sh, s.hand, 0.5)), P.chest, -4));
      const ahead = { x: -back.x, y: -back.y, z: -back.z };
      put("upperArm", s.sh, upper, ahead, right);
      put("forearm", s.elbow, lower, ahead, right);
      put("mitten", along(s.elbow, lower, -22), lower, ahead, right);
    };
    limb(P.L, false);
    limb(P.R, true);
    const left = norm(sub(P.L.hip, P.R.hip));
    const spine = norm(sub(P.sc, P.pel));
    const seat = norm(along(spine, norm(sub(P.pel, mix(P.L.knee, P.R.knee, 0.5))), 0.7));
    put("hips", P.pel, seat, cross(left, seat));
    const shoulders = norm(sub(P.L.sh, P.R.sh));
    put("torso", P.pel, spine, cross(shoulders, spine));
    put("head", P.head, flat(P.headUp, P.gaze), P.gaze);
    if (suit > LAST.pack) put("pack", P.pel, spine, cross(shoulders, spine));
    if (suit > LAST.bubble) put("bubble", P.head, flat(P.headUp, P.gaze), P.gaze);
    if (bare) return;
    // The board has its own axes: along the nose, toward the toes, out of the deck
    this.parts.get("board")?.put(
      way(b.f),
      way(b.t),
      way(b.n),
      place(b.c),
      look > 0 ? tints.board : NONE,
      feet,
      slope,
    );
  }

  /** The pack or the bubble before it is put on, floating about: its foot, to its side, up, ahead */
  loose(name: "pack" | "bubble", at: V3, side: V3, up: V3, ahead: V3): void {
    const none = { x: 0, y: -9000, z: 0 };
    this.parts.get(name)?.put(side, up, ahead, at, NONE, none, { x: 0, y: 1, z: 0 });
  }

  /** The board on its own: its middle, along its nose, toward the toes, out of the deck */
  board(at: V3, nose: V3, toes: V3, deck: V3, snow: Ground): void {
    const slope = norm({ x: -snow.gx, y: 1, z: -snow.gz });
    this.parts.get("board")?.put(nose, toes, deck, at, NONE, { x: at.x, y: snow.y, z: at.z }, slope);
  }
}

/**
 * The riders: the modelled parts of the snow suit, moved onto the bones of the school's body, the
 * boards under them, a thin line of ink round each, and one flat shadow of each on the snow.
 * Everybody on the mountain is drawn at once, part by part.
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
import type { Model, Point } from "@/models/load";
import { BOARD, halfWidth, rocker } from "../body/board";
import type { Figure } from "../body/present";
import type { Limb } from "../body/rider";
import { hemOf } from "../body/solid";
import { along, cross, flat, mix, norm, sub } from "../body/vec";
import type { V3 } from "../body/vec";
import type { Ground } from "../sim/mountain";
import { emblems } from "./emblem";
import { LAIN, thighsOf } from "./lap";
import type { Thigh } from "./lap";
import { OUTFITS, WORN } from "./outfit";
import { STROKES } from "./strokes";
import type { Shared } from "./strokes";
import { bubbleShape, packShape } from "./suit";
import { channels, glsl } from "./tones";

/** Most people in one picture, the player among them */
const PEOPLE = 6;
/** How thick the line round everybody is: pixels of the page, and never more than so many metres;
 *  and how far before its own place it is drawn */
const LINE = { pixels: 1.75, metres: 0.014, before: 0.006 } as const;
/** Kinds of stuff, as `tools/models/materials.json` numbers them: cloth is dyed for each rider */
const KIND = { cloth: 12, glass: 15, fixed: 6 } as const;

const VERTEX = /* glsl */ `
precision highp float;
in vec3 position;
in vec3 normal;
in vec3 outward;
in vec4 color;
in vec4 _fx;
in vec2 uv;
in vec4 rowX, rowY, rowZ;
in vec4 dye;
in vec4 mark;
in vec4 feet;
in vec3 slope;
// The jacket's own: the way each thigh goes, and how far ahead its hip is
in vec4 lapL, lapR;
uniform mat4 viewMatrix, projectionMatrix;
uniform vec3 uSun, uEye;
uniform float uPix;
out vec3 vP;
out vec3 vN;
out vec3 vL;
out vec4 vC;
out vec2 vUv;
flat out float vKind;
flat out vec4 vDye;
flat out vec4 vMark;
flat out float vTurned;
out float vThin;
${LAIN}
void main() {
  // The hem of the jacket rides up when the thighs do
  vec4 at = vec4(position.x, position.y < 0.0 ? position.y * feet.w : position.y, position.z, 1.0);
  vec3 facing = normal, away = outward;
  if (dot(lapL.xyz, lapL.xyz) > 0.5) lain(at.xyz, facing, away, lapL, lapR);
  vec3 p = vec3(dot(rowX, at), dot(rowY, at), dot(rowZ, at));
  vN = vec3(dot(rowX.xyz, facing), dot(rowY.xyz, facing), dot(rowZ.xyz, facing));
  vL = position;
  vC = color;
  vUv = uv;
  vKind = _fx.x;
  vDye = dye;
  vMark = mark;
  vThin = 0.0;
  // A right arm is a left one in a mirror: what faced out faces in
  vTurned = dot(cross(rowX.xyz, rowY.xyz), rowZ.xyz) < 0.0 ? 1.0 : 0.0;
#ifdef LINE
  vec3 o = vec3(dot(rowX.xyz, away), dot(rowY.xyz, away), dot(rowZ.xyz, away));
  float pixel = uPix * distance(uEye, p);
  float wide = min(pixel * ${LINE.pixels.toFixed(2)}, ${LINE.metres.toFixed(4)});
  vThin = wide / pixel;
  p += normalize(o) * wide;
#endif
#ifdef SHADOW
  // Laid flat on the snow along the sun's rays
  float over = dot(p - feet.xyz, slope);
  p += slope * 0.03 - uSun * max(over, 0.0) / max(dot(uSun, slope), 0.12);
#endif
  vP = p;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
#ifdef LINE
  // A little before its own place, so that it also shows where an arm lies on the body
  vec4 near = projectionMatrix * viewMatrix * vec4(mix(p, uEye, ${LINE.before.toFixed(3)} / distance(uEye, p)), 1.0);
  gl_Position.z = near.z / near.w * gl_Position.w;
#endif
}
`;

const FRAGMENT = /* glsl */ `
${STROKES}
uniform sampler2D tSheet;
in vec3 vP;
in vec3 vN;
in vec3 vL;
in vec4 vC;
in vec2 vUv;
flat in float vKind;
flat in vec4 vDye;
flat in vec4 vMark;
flat in float vTurned;
in float vThin;
out vec4 colour;

// The colour a place has of its own. Everything but ink is dyed for a suit for space (vDye.a)
vec3 worn() {
  bool cloth = abs(vKind - ${KIND.cloth.toFixed(1)}) < 0.5;
  float ink = cloth ? 0.0 : 1.0 - step(0.2, max(vC.r, max(vC.g, vC.b)));
  return mix(cloth ? vDye.rgb : vC.rgb, vDye.rgb, vDye.a * (1.0 - ink));
}
// Shade is a deeper step of the same colour, never a greyer one; on white it is the snow's blue
vec3 shaded(vec3 own) {
  float white = min(own.r, min(own.g, own.b));
  float gold = smoothstep(0.25, 0.5, own.g - own.b) * smoothstep(0.8, 0.95, own.r);
  vec3 deep = mix(vec3(0.68, 0.56, 0.66), vec3(0.93, 0.76, 0.5), gold);
  return own * mix(deep, mix(uShade, vec3(1.0), 0.22), smoothstep(0.3, 0.85, white));
}
void main() {
  float d = distance(uEye, vP);
  float foot = uPix * d;
#ifdef SHADOW
  float open = sunAt(vP, vec3(0.0, 1.0, 0.0));
  float h = hatchAt(vP.xz, foot, 0.62, 0.9);
  colour = vec4(mix(uShade, uPen, 0.12 + 0.42 * h), 0.86 * open);
#elif defined(LINE)
  // Only the far side of the wider body, which stands out all round the body itself
  if (gl_FrontFacing == (vTurned < 0.5)) discard;
  // Far off the line gets thinner than a pixel, and paler with it
  vec3 ink = mix(shaded(worn()) * 0.6, ${glsl(WORN.ink)}, smoothstep(0.25, 0.9, vThin));
  colour = vec4(airy(ink, d), 1.0);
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
  vec3 drawn = texture(tSheet, vUv).rgb;
  vec3 own = mix(worn(), vMark.rgb, drawn.r * vMark.a);
  // The silk of the bird goes with the bird; the light on the goggles is everybody's
  bool glass = abs(vKind - ${KIND.glass.toFixed(1)}) < 0.5;
  own = mix(own, ${glsl(WORN.silk)}, drawn.g * (glass ? 0.85 : vMark.a) * (1.0 - vDye.a));
  // Flat colour, and one step of shade on the side away from the sun and deep in a fold
  float low = mix(0.6, 0.72, uNight);
  float l = low + (1.0 - low) * smoothstep(-0.3, 0.3, dot(n, uSun)) * (0.35 + 0.65 * sunAt(vP, n));
  l *= smoothstep(0.2, 0.7, vC.a) * (1.0 - drawn.b);
  vec3 light = own * mix(vec3(1.0), uLit, 0.35 - 0.2 * uNight) * 1.03;
  vec3 c = mix(shaded(own), light, l);
  if (glass) c = mix(own, c, 0.3);
  colour = vec4(airy(warmed(c, vP), d), 1.0);
#endif
}
`;

/** The board: deck, base and the side between them, in metres along nose, toes, up */
function boardShape(places: Readonly<Record<string, Point>>): BufferGeometry {
  const cuts = 30;
  const position: number[] = [];
  const normal: number[] = [];
  const color: number[] = [];
  const uv: number[] = [];
  const [plate, side] = [channels(WORN.board), channels(WORN.side)];
  const at = (i: number, side: number, h: number): Point => {
    // More cuts toward the round ends
    const u = (i / cuts) * 2 - 1;
    const s = BOARD.half * Math.sin((u * Math.PI) / 2);
    return [s / 100, (side * halfWidth(s)) / 100, (rocker(s) + h) / 100];
  };
  /** Corners round the outside, counted against the clock; `sheet`: where on it the face is drawn */
  const quad = (corners: readonly Point[], n: Point, paint: readonly number[], sheet?: string): void => {
    const [a, b, c, d] = corners;
    const [px, py, scale] = sheet ? places[sheet] : [0, 0, 0];
    const size = places.sheet[0];
    for (const v of [a, b, c, a, c, d]) {
      position.push(...v);
      normal.push(...n);
      color.push(paint[0], paint[1], paint[2], 1);
      uv.push(...(sheet ? [(px + v[0] * 100 * scale) / size, (py - v[1] * 100 * scale) / size] : [0, 0]));
    }
  };
  const h = BOARD.thick;
  for (let i = 0; i < cuts; i++) {
    quad([at(i, -1, h), at(i + 1, -1, h), at(i + 1, 1, h), at(i, 1, h)], [0, 0, 1], plate, "deck");
    quad([at(i, 1, 0), at(i + 1, 1, 0), at(i + 1, -1, 0), at(i, -1, 0)], [0, 0, -1], plate, "base");
    quad([at(i, -1, 0), at(i + 1, -1, 0), at(i + 1, -1, h), at(i, -1, h)], [0, -1, 0], side);
    quad([at(i + 1, 1, 0), at(i, 1, 0), at(i, 1, h), at(i + 1, 1, h)], [0, 1, 0], side);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute("normal", new BufferAttribute(new Float32Array(normal), 3));
  geometry.setAttribute("color", new BufferAttribute(new Float32Array(color), 4));
  geometry.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
  const kinds = Array.from({ length: position.length / 3 }, () => [KIND.fixed, 0, 128, 0]).flat();
  geometry.setAttribute("_fx", new BufferAttribute(new Float32Array(kinds), 4));
  return geometry;
}

/** The way out of the body at each corner, the same for all corners in one place: a body that is
 *  made wider along it stays closed */
function outward(shape: BufferGeometry): BufferAttribute {
  const [at, normal] = [shape.getAttribute("position"), shape.getAttribute("normal")];
  const sums = new Map<string, [number, number, number]>();
  const keys = Array.from({ length: at.count }, (_, i) => [at.getX(i), at.getY(i), at.getZ(i)].map((v) => Math.round(v * 5000)).join());
  keys.forEach((key, i) => {
    const sum = sums.get(key) ?? [0, 0, 0];
    sum[0] += normal.getX(i);
    sum[1] += normal.getY(i);
    sum[2] += normal.getZ(i);
    sums.set(key, sum);
  });
  const out = new Float32Array(at.count * 3);
  keys.forEach((key, i) => {
    const [x, y, z] = sums.get(key) ?? [0, 1, 0];
    const long = Math.hypot(x, y, z) || 1;
    out.set([x / long, y / long, z / long], i * 3);
  });
  return new BufferAttribute(out, 3);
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

/** Which of the clothes a part belongs to: whose colour its cloth has */
const CLOTHES: Partial<Record<Part, "coat" | "trousers" | "mitts" | "helmet">> = {
  shank: "trousers",
  thigh: "trousers",
  hips: "trousers",
  torso: "coat",
  upperArm: "coat",
  forearm: "coat",
  mitten: "mitts",
  head: "helmet",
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
/** Colour and how much is dyed; colour and strength of the mark; the feet, and how long the hem is; the
 *  thighs the jacket lies on */
const FLAT = { dye: 4, mark: 4, feet: 4, slope: 3, lapL: 4, lapR: 4 } as const;
type Four = readonly [number, number, number, number];
/** No lap to lie on */
const NOTHING: readonly [Four, Four] = [[0, 0, 0, 0], [0, 0, 0, 0]];

class PartStock {
  readonly geometry = new InstancedBufferGeometry();
  private readonly rows = ROWS.map(() => new InstancedBufferAttribute(new Float32Array(PEOPLE * 8), 4));
  private readonly flat = Object.values(FLAT).map((size) => new InstancedBufferAttribute(new Float32Array(PEOPLE * 2 * size), size));
  count = 0;

  constructor(shape: BufferGeometry) {
    this.geometry.setIndex(shape.getIndex());
    for (const name of ["position", "normal", "color", "_fx", "uv"]) {
      if (shape.hasAttribute(name)) this.geometry.setAttribute(name, shape.getAttribute(name));
    }
    this.geometry.setAttribute("outward", outward(shape));
    ROWS.forEach((name, i) => this.geometry.setAttribute(name, this.rows[i]));
    Object.keys(FLAT).forEach((name, i) => this.geometry.setAttribute(name, this.flat[i]));
    for (const a of [...this.rows, ...this.flat]) a.setUsage(DynamicDrawUsage);
  }

  /** `x`, `y`, `z`: the part's axes in the world; `at` its pivot, all in metres */
  put(x: V3, y: V3, z: V3, at: V3, dye: Four, mark: Four, feet: V3, slope: V3, hem = 1, laps: readonly [Four, Four] = NOTHING): void {
    const i = this.count++;
    this.rows[0].setXYZW(i, x.x, y.x, z.x, at.x);
    this.rows[1].setXYZW(i, x.y, y.y, z.y, at.y);
    this.rows[2].setXYZW(i, x.z, y.z, z.z, at.z);
    this.flat[0].setXYZW(i, ...dye);
    this.flat[1].setXYZW(i, ...mark);
    this.flat[2].setXYZW(i, feet.x, feet.y, feet.z, hem);
    this.flat[3].setXYZ(i, slope.x, slope.y, slope.z);
    laps.forEach((lap, k) => this.flat[4 + k].setXYZW(i, ...lap));
  }

  done(): void {
    this.geometry.instanceCount = this.count;
    for (const a of [...this.rows, ...this.flat]) a.needsUpdate = true;
  }
}

const PLAIN: Four = [1, 1, 1, 0];
const four = (hex: string, w: number): Four => [...channels(hex), w];

/** The colours of an outfit as the shader takes them: what each part is dyed, and its mark */
const DYES = OUTFITS.map((outfit) => {
  const dye = {} as Record<Part, Four>;
  const mark = {} as Record<Part, Four>;
  for (const part of PARTS) {
    const clothes = CLOTHES[part];
    dye[part] = clothes ? four(outfit[clothes], 0) : PLAIN;
    const printed = part === "head" || part === "board" ? outfit.cloud : outfit.bird;
    mark[part] = printed ? four(printed, 1) : PLAIN;
  }
  return { dye, mark };
});

export class Riders {
  readonly group = new Group();
  private readonly parts = new Map<Part, PartStock>();

  /** `ghost`: drawn as a faint sketch, without a shadow on the snow */
  constructor(shared: Shared, model: Model, ghost = false) {
    const sheet = ghost ? null : emblems(model.anchors);
    const uniforms = { ...shared, tSheet: { value: sheet } };
    type Way = "GHOST" | "SHADOW" | "GLASS" | "LINE";
    const make = (way?: Way): RawShaderMaterial => {
      const [shadow, glass] = [way === "SHADOW", way === "GLASS"];
      return new RawShaderMaterial({
        glslVersion: GLSL3,
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        uniforms,
        defines: way ? { [way]: 1 } : {},
        side: DoubleSide,
        transparent: shadow || glass || ghost,
        depthWrite: !shadow && !glass,
        // The shadow lies on the snow only, never on a rider, and darkens each place once
        stencilWrite: true,
        stencilRef: shadow ? 0 : 1,
        stencilFunc: shadow ? EqualStencilFunc : AlwaysStencilFunc,
        stencilZPass: shadow ? IncrementStencilOp : ReplaceStencilOp,
      });
    };
    const [body, shade, glass, line] = [make(ghost ? "GHOST" : undefined), make("SHADOW"), make("GLASS"), make("LINE")];
    body.addEventListener("dispose", () => sheet?.dispose());
    const own: Partial<Record<Part, () => BufferGeometry>> = {
      board: () => boardShape(model.anchors),
      pack: packShape,
      bubble: bubbleShape,
    };
    for (const name of PARTS) {
      const shape = own[name]?.() ?? model.parts.get(name)?.geometry;
      if (!shape) throw new Error(`the rider's model has no part "${name}"`);
      const stock = new PartStock(shape);
      this.parts.set(name, stock);
      const worn = ghost ? [body] : name === "bubble" ? [glass] : [body, line, shade];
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
    const { dye, mark } = DYES[look % DYES.length];
    const trunk = norm(sub(P.sc, P.pel));
    const hem = hemOf(P);
    const lap = ({ way, ahead }: Thigh): Four => [way.x, way.y, way.z, ahead];
    const { L, R } = thighsOf(P);
    const laps = [lap(L), lap(R)] as const;
    const put = (name: Part, at: V3, up: V3, front: V3, right = false): void => {
      const zAxis = flat(front, up);
      const xAxis = cross(up, zAxis);
      const s = right ? -1 : 1;
      const space = SPACE[name];
      // The left half of the body is a spaceman's while the right still goes snowboarding
      const worn = space && suit > space.from + (right ? 0.45 : 0);
      const [px, py, pz] = [way(xAxis), way(up), way(zAxis)];
      this.parts.get(name)?.put(
        { x: px.x * s, y: px.y * s, z: px.z * s },
        py,
        pz,
        place(at),
        worn ? four(space.paint, 1) : dye[name],
        worn ? PLAIN : mark[name],
        feet,
        slope,
        name === "torso" ? hem : 1,
        name === "torso" ? laps : NOTHING,
      );
    };
    const shoulders = norm(sub(P.L.sh, P.R.sh));
    const chest = cross(shoulders, trunk);
    const limb = (s: Limb, right: boolean): void => {
      const { boot } = s;
      put("boot", s.ankle, boot.n, boot.d, right);
      if (boot.on) put("binding", s.ankle, boot.n, boot.d, right);
      const shin = norm(sub(s.knee, s.ankle));
      const thigh = norm(sub(s.hip, s.knee));
      const bend = norm(along(sub(s.knee, mix(s.hip, s.ankle, 0.5)), boot.d, 6));
      put("shank", s.knee, shin, bend, right);
      put("thigh", s.hip, thigh, bend, right);
      const upper = norm(sub(s.sh, s.elbow));
      const lower = norm(sub(s.elbow, s.hand));
      const back = norm(along(sub(s.elbow, mix(s.sh, s.hand, 0.5)), chest, -4));
      const ahead = { x: -back.x, y: -back.y, z: -back.z };
      put("upperArm", s.sh, upper, ahead, right);
      put("forearm", s.elbow, lower, ahead, right);
      put("mitten", along(s.elbow, lower, -22), lower, ahead, right);
    };
    limb(P.L, false);
    limb(P.R, true);
    const left = norm(sub(P.L.hip, P.R.hip));
    const seat = norm(along(trunk, norm(sub(P.pel, mix(P.L.knee, P.R.knee, 0.5))), 0.7));
    put("hips", P.pel, seat, cross(left, seat));
    put("torso", P.pel, trunk, chest);
    put("head", P.head, flat(P.headUp, P.gaze), P.gaze);
    if (suit > LAST.pack) put("pack", P.pel, trunk, chest);
    if (suit > LAST.bubble) put("bubble", P.head, flat(P.headUp, P.gaze), P.gaze);
    if (bare) return;
    // The board has its own axes: along the nose, toward the toes, out of the deck
    this.parts.get("board")?.put(
      way(b.f),
      way(b.t),
      way(b.n),
      place(b.c),
      dye.board,
      mark.board,
      feet,
      slope,
    );
  }

  /** The pack or the bubble before it is put on, floating about: its foot, to its side, up, ahead */
  loose(name: "pack" | "bubble", at: V3, side: V3, up: V3, ahead: V3): void {
    const none = { x: 0, y: -9000, z: 0 };
    this.parts.get(name)?.put(side, up, ahead, at, PLAIN, PLAIN, none, { x: 0, y: 1, z: 0 });
  }

  /** The board on its own: its middle, along its nose, toward the toes, out of the deck */
  board(at: V3, nose: V3, toes: V3, deck: V3, snow: Ground): void {
    const slope = norm({ x: -snow.gx, y: 1, z: -snow.gz });
    this.parts.get("board")?.put(nose, toes, deck, at, DYES[0].dye.board, DYES[0].mark.board, { x: at.x, y: snow.y, z: at.z }, slope);
  }
}

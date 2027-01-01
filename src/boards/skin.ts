/**
 * What a hold is made of, seen from near by: rough plastic with its grains and the chalk of four
 * fingers where a hand pulls, smooth plastic that throws back a window, and wood with its rings. Flat
 * inks only, parted by the grains themselves. It works a good deal for every pixel: for a still
 * picture of one hold (portrait.ts), never for the standing wall.
 */
import { Color, ShaderMaterial, Vector2, Vector3 } from "three";
import type { Grip } from "@/data/boards/models";
import { WOODS } from "@/data/boards/models/types";
import type { Stuff } from "@/data/boards/models/types";
import { GLOSS, LIGHT_STUFF, TONES } from "./tones";

/** high and to the left, as the hall's light falls on a board */
const LIGHT = new Vector3(-0.42, 0.78, 0.46).normalize();

const VERTEX = /* glsl */ `
varying vec3 vAt;
varying vec3 vWay;
void main() {
  vAt = position;
  vWay = normal;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const NOISE = /* glsl */ `
varying vec3 vAt;
varying vec3 vWay;
uniform vec3 uSun;
float chance(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.x + p.y) * p.z);
}
float waves(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(chance(i), chance(i + vec3(1, 0, 0)), f.x), mix(chance(i + vec3(0, 1, 0)), chance(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(chance(i + vec3(0, 0, 1)), chance(i + vec3(1, 0, 1)), f.x), mix(chance(i + vec3(0, 1, 1)), chance(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}`;

const CHALK = /* glsl */ `
uniform vec2 uGrip, uOut;
uniform float uWide, uChalk, uThick;
/* 0 to 1: how much chalk hands leave here. Four fingers over the edge, as many as it has room for; the thumb across from them on a pinch */
float worn(vec3 p) {
  vec2 r = p.xy - uGrip;
  float side = dot(r, vec2(-uOut.y, uOut.x)), back = dot(r, uOut);
  float patchy = 0.86 + 0.5 * (waves(p * 0.9) - 0.5);
  float thumb = uThick > 0.0 ? smoothstep(2.0, 1.0, abs(side)) * smoothstep(uThick * 0.5, uThick * 0.5 + 1.2, -back) : 0.0;
  float many = min(4.0, floor(uWide / 1.75)), place = side / 1.85 + 0.5 * many, one = floor(place);
  float reach = one < 0.0 || one >= many ? 0.0 : mod(one, 2.0) < 0.5 && many > 2.0 ? 0.82 : 1.0;
  float finger = reach * smoothstep(0.56, 0.26, abs(fract(place) - 0.5)) * smoothstep(-3.5 * reach - 0.2, -1.6, back);
  float palm = 0.42 * smoothstep(1.3, 0.2, abs(side) / (uWide * 0.62)) * smoothstep(-4.6, -0.2, back);
  /* nothing beyond the edge, as on the far side of a hole */
  return max(max(finger * 1.05, palm) * smoothstep(1.4, 0.6, back) * (uThick > 0.0 ? smoothstep(uThick * 0.5, uThick * 0.5 - 0.8, -back) : 1.0), thumb) * patchy;
}`;

const ink = (css: string): { value: Vector3 } => {
  const { r, g, b } = new Color().setStyle(css, "");
  return { value: new Vector3(r, g, b) };
};
const inks = (tones: Readonly<Record<string, string>>): Record<string, { value: Vector3 }> =>
  Object.fromEntries(Object.entries(tones).map(([name, css]) => [`u${name[0].toUpperCase()}${name.slice(1)}`, ink(css)]));

/** `chalk` 0 where no hand pulls; the grip as it hangs */
function held({ kind, at, to, wide, thick = 0 }: Grip, chalk: number): Record<string, { value: unknown }> {
  const a = (to * Math.PI) / 180;
  const out = new Vector2(Math.cos(a), Math.sin(a));
  const edge = new Vector2(...at);
  /* in a hole the fingers hang on its lip */
  if (kind === "pocket") edge.addScaledVector(out, 0.6 - wide / 2);
  return { uGrip: { value: edge }, uOut: { value: out }, uWide: { value: wide }, uChalk: { value: chalk }, uThick: { value: thick } };
}

/** `grain`: how large a grain is, centimetres */
function roughSkin(stuff: Stuff, grip: Grip, chalk: number, grain: number): ShaderMaterial {
  const light = LIGHT_STUFF.includes(stuff);
  return new ShaderMaterial({
    name: "rough",
    uniforms: { uSun: { value: LIGHT }, uGrain: { value: light ? grain * 1.4 : grain }, uFilled: { value: light ? 1 : 0 }, ...inks(TONES[stuff]), ...held(grip, chalk) },
    vertexShader: VERTEX,
    fragmentShader: `${NOISE}${CHALK}
uniform vec3 uLit, uBase, uLow, uPit, uDust;
uniform float uGrain, uFilled;
/* round grains of uneven size packed close, each a small bump */
float grit(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  float near = 9.0, size = 1.0;
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) {
    vec3 g = vec3(x, y, z), cell = i + g;
    float r = 0.55 + 0.5 * chance(cell + 71.0);
    float d = length(g + vec3(chance(cell), chance(cell + 17.0), chance(cell + 43.0)) - f) / r;
    if (d < near) { near = d; size = r; }
  }
  return max(0.0, 1.0 - near * near) * size;
}
float bumps(vec3 p) { return grit(p / uGrain) + 0.55 * grit(p / (uGrain * 0.47) + 9.0) + 0.5 * waves(p / (uGrain * 3.0)); }
void main() {
  vec3 n = normalize(vWay);
  float e = uGrain * 0.16, high = bumps(vAt);
  vec3 g = (vec3(bumps(vAt + vec3(e, 0, 0)), bumps(vAt + vec3(0, e, 0)), bumps(vAt + vec3(0, 0, e))) - high) / e * uGrain;
  g -= dot(g, n) * n;
  float whole = dot(n, uSun), here = dot(normalize(n - g * 0.55), uSun) * 0.75 + whole * 0.45;
  vec3 k = here > 0.86 ? uLit : here > 0.34 ? uBase : here > 0.02 ? uLow : uPit;
  /* the hollows between the grains stay dark */
  if (high < 0.42) k = whole > 0.2 ? uLow : uPit;
  float peak = high + 0.25 * waves(vAt * 2.3);
  /* on light stuff the fingers' chalk has filled the grains: clean and even, with a ragged edge */
  if (uFilled > 0.5) {
    if (worn(vAt) * uChalk > 0.5 + 0.22 * (waves(vAt * 3.1) - 0.5)) k = whole > -0.1 ? uDust : mix(uDust, uLow, 0.35);
  }
  /* on any other it sits on top of them */
  else if (uChalk > 0.0 && peak > mix(1.9, 0.62, worn(vAt) * uChalk) && here > -0.05) k = mix(k, uDust, here > 0.3 ? 1.0 : 0.55);
  gl_FragColor = vec4(k, 1.0);
}`,
  });
}

/** like a mirror: one clean window with its bar over the whole patch, and a thin light along its lower edge */
function glossSkin(points: readonly (readonly [number, number, number])[]): ShaderMaterial {
  const [xs, ys] = [points.map(([x]) => x), points.map(([, y]) => y)];
  const [left, right, low, high] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  return new ShaderMaterial({
    name: "gloss",
    uniforms: { uMiddle: { value: new Vector2((left + right) / 2, (low + high) / 2) }, uHalf: { value: new Vector2(Math.max(0.1, (right - left) / 2), Math.max(0.1, (high - low) / 2)) }, ...inks(GLOSS) },
    vertexShader: VERTEX,
    fragmentShader: /* glsl */ `
varying vec3 vAt;
varying vec3 vWay;
uniform vec3 uBase, uLow, uSky, uDim;
uniform vec2 uMiddle, uHalf;
void main() {
  vec2 q = (vAt.xy - uMiddle) / uHalf;
  q.y += 0.30 * q.x * q.x;
  float lean = q.x - 0.34 * q.y;
  vec3 k = normalize(vWay).y < -0.74 || q.y < -0.42 ? uLow : uBase;
  if (q.y < 0.66 && q.y > 0.06 && ((lean > -0.74 && lean < -0.10 && abs(lean + 0.36) > 0.022) || (lean > 0.02 && lean < 0.13))) k = uSky;
  if (q.y < -0.60 && q.y > -0.70 && lean > -0.30 && lean < 0.62) k = uDim;
  gl_FragColor = vec4(k, 1.0);
}`,
  });
}

function woodSkin(stuff: Stuff, grip: Grip, chalk: number): ShaderMaterial {
  return new ShaderMaterial({
    name: "wood",
    uniforms: { uSun: { value: LIGHT }, ...inks(TONES[stuff]), ...held(grip, chalk) },
    vertexShader: VERTEX,
    fragmentShader: `${NOISE}${CHALK}
uniform vec3 uLit, uBase, uLow, uPit, uDust;
void main() {
  float s = dot(normalize(vWay), uSun);
  vec3 q = vAt;
  q.y += 0.28 * sin(vAt.x * 0.5 + 1.0) + waves(vec3(vAt.x * 0.25, vAt.yz * 0.6)) - 0.5;
  float ring = fract(length(vec2(q.y * 0.62 + 2.2, q.z * 0.62 + 4.0)) * 1.55);
  float fibre = waves(vec3(vAt.x * 0.9, vAt.yz * 14.0));
  vec3 k = s > 0.55 ? uLit : s > 0.05 ? uBase : uLow;
  if (smoothstep(0.0, 0.05, ring) * (1.0 - smoothstep(0.10 + 0.10 * waves(vAt * 0.8), 0.20, ring)) > 0.5) k = s > 0.05 ? uLow : uPit;
  else if (fibre > 0.74) k = s > 0.55 ? uBase : s > 0.05 ? uLow : uPit;
  /* only a little chalk stays on wood, along its fibres */
  if (uChalk > 0.0 && waves(vec3(vAt.x * 1.6, vAt.yz * 7.0)) < worn(vAt) * 0.62 * uChalk) k = mix(k, uDust, 0.7);
  gl_FragColor = vec4(k, 1.0);
}`,
  });
}

export interface Skins {
  body: ShaderMaterial;
  gloss: ShaderMaterial | null;
}

/** the paints for one hold: its grip and the points of its smooth patch as it hangs */
export const skinsOf = (stuff: Stuff, grip: Grip, chalk: number, grain: number, slick: readonly (readonly [number, number, number])[]): Skins => ({
  body: WOODS.includes(stuff) ? woodSkin(stuff, grip, chalk) : roughSkin(stuff, grip, chalk, grain),
  gloss: slick.length ? glossSkin(slick) : null,
});

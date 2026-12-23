/** The paper door and the panels of the tunnel: what frames the view into another universe. */
import { COMMON_GLSL } from "./common";
import { GBUFFER_OUTPUTS, LIGHT_GLSL, WRITE_GLSL } from "./gbuffer";
import { BEYOND_GLSL } from "./window";

/** `uFall` lays the flaps flat on the page, moved aside: their shadow. */
export const PAPER_VERTEX = /* glsl */ `
attribute vec3 rim;
uniform vec3 uFall;
varying vec3 vRim;
varying vec3 vPlace;
varying vec3 vNormal;
varying vec3 vWorld;
varying float vAway;
void main() {
  vRim = rim;
  vec3 p = position;
  if (uFall.z != 0.0) p = vec3(position.xy + uFall.xy * abs(position.z), uFall.z);
  vPlace = p;
  vNormal = normalize(normalMatrix * normal);
  vec4 world = modelMatrix * vec4(p, 1.0);
  vWorld = world.xyz;
  vec4 seen = viewMatrix * world;
  vAway = -seen.z;
  gl_Position = projectionMatrix * seen;
}
`;

/**
 * Torn paper. The page is printed on both faces, a flap on the face it had before it rolled over;
 * the other face is bare. Along a tear the print stops first, then a layer of rough white paper
 * runs on, and hairs of it stand out. `uPart` is 0 for the page, 1 for a flap to the front, -1
 * for one to the back, 2 for the shadow of the flaps.
 */
export const PAPER_FRAGMENT = /* glsl */ `
${WRITE_GLSL}
${COMMON_GLSL}
${LIGHT_GLSL}
uniform vec3 uBare;
uniform vec3 uFibre;
uniform vec3 uShade;
uniform vec3 uPrint;
uniform vec3 uPrintDot;
uniform float uPart;
varying vec3 vRim;
varying vec3 vPlace;
varying vec3 vNormal;
varying vec3 vWorld;

vec3 print(vec2 p) {
  // A cloud of the night in two inks: the dots grow toward one side of the page
  vec2 q = mat2(0.966, -0.259, 0.259, 0.966) * p / 0.78;
  float grow = clamp(0.5 + dot(p, vec2(0.035, 0.05)) + 0.3 * (noise2(p * 0.3 + 4.0) - 0.5), 0.0, 1.0);
  return mix(uPrint, uPrintDot, step(length(fract(q) - 0.5), 0.58 * sqrt(grow)));
}

void main() {
  vec3 n = normalize(vNormal);
  bool front = gl_FrontFacing;
  if (!front) n = -n;
  vec2 p = vPlace.xy;
  float hair = noise2(p * 7.0) * 0.55 + noise2(p * 21.0) * 0.45;
  float edge = vRim.x;
  if (edge < 0.13 * hair) discard;
  if (uPart > 1.5) {
    writePoint(uShade, n, 1.0, 1.0, 1.0);
    outColor.a = 0.0;
    return;
  }
  float grain = noise2(p * 3.1) * 0.6 + noise2(p * 11.0) * 0.4;
  bool bare = abs(uPart) > 0.5 && front == (uPart > 0.0);
  vec3 c = bare ? uBare * (0.93 + 0.09 * grain) : print(p);
  float torn = 0.2 + 0.34 * noise2(p * 1.7 + 3.0) + 0.16 * hair;
  if (edge < torn) {
    // Two plies: the upper one gives way first and lies a shade darker
    float ply = torn * (0.45 + 0.3 * noise2(p * 2.9 + 8.0));
    c = edge < ply ? uFibre * (0.94 + 0.08 * hair) : uBare * (edge < ply + 0.05 ? 0.66 : 0.88);
  }
  float light = lightValue(n, vWorld);
  if (abs(uPart) > 0.5) {
    // A roll is dark at its root, where it turns under, and catches the light on its crest
    float crest = smoothstep(0.1, 0.24, vRim.y) * (1.0 - smoothstep(0.3, 0.52, vRim.y));
    light = mix(light, 0.96, 0.55 * crest);
    light -= 0.3 * (1.0 - smoothstep(0.0, 0.13, vRim.y)) + 0.3 * smoothstep(0.42, 0.95, vRim.y + 0.12 * (hair - 0.5));
  } else {
    light = max(light, 0.62);
  }
  writePoint(c, n, clamp(light, 0.32, 1.0), 1.0, 1.0);
}
`;

/** A shadow thrown on what is seen through a way: how dark, 0..1. */
const SHADOW_GLSL = /* glsl */ `
vec3 inShadow(vec3 c, float dark) {
  return c * (1.0 - dark * vec3(0.62, 0.66, 0.5));
}
`;

/**
 * A hoop drawn on a way lifts off it, dry spot by dry spot, just before one flies through: its
 * rings would else sweep over the whole picture one after the other.
 */
const LIFT_GLSL = /* glsl */ `
uniform vec3 uMiddle;
bool lifted(vec2 p) {
  float stays = smoothstep(5.5, 9.0, length(cameraPosition - uMiddle));
  return stays < 0.999 && noise2(p * 3.1) * 0.6 + noise2(p * 11.0) * 0.4 > stays * 1.1;
}
`;

/**
 * The hole in the paper: the universe beyond, in the shadow of the torn edge, and at home the
 * hoop of the ink pool, one turn of a loaded brush round a black hole. Lengths are in units.
 */
export const DOOR_BODY = /* glsl */ `
${COMMON_GLSL}
${BEYOND_GLSL}
${SHADOW_GLSL}
uniform float uTime;
uniform float uSize;
uniform float uHoop;
uniform float uHome;
${LIFT_GLSL}
uniform vec3 uInk;
uniform vec3 uFire;

/* The ring: x how much ink lies there, y 1 where the ink is on fire. */
vec2 brushRing(vec2 p) {
  float r = length(p);
  float turn = fract(atan(p.y, p.x) / 6.2831853 + 0.18 + uTime * 0.02);
  // It lands as a point, swells, and ends dry outside its own beginning
  float loose = 1.0 + 0.24 * turn;
  float mid = uHoop * (1.24 + 0.34 * turn);
  float width = uHoop * mix(0.3, 0.2, turn) * smoothstep(-0.02, 0.09, turn);
  float v = (r - mid) / width;
  float hair = noise2(vec2(turn * 34.0, v * 5.0 + 20.0)) * 0.6 + noise2(vec2(turn * 80.0, v * 14.0)) * 0.4;
  float ragged = abs(v) + 0.24 * (noise2(vec2(turn * 60.0, 4.0 + sign(v))) - 0.5);
  float ink = step(ragged, 0.95 * loose) * step(0.12 + 0.8 * smoothstep(0.35, 1.0, turn), hair);
  // Closest to the hole the fire runs all the way round
  float lip = step(uHoop, r) * step(r, uHoop * (1.13 + 0.06 * noise2(vec2(turn * 40.0, 9.0))));
  return vec2(max(ink, lip), max(lip, ink * step(abs(v + 0.25), 0.3)));
}

vec4 layer(vec2 uv) {
  vec2 p = (uv - 0.5) * 2.0 * uSize;
  float r = length(p);
  if (r > uSize) return vec4(0.0);
  vec3 c = beyond();
  float wob = 0.5 * noise2(p / max(r, 0.01) * 5.0);
  float fell = length(p + vec2(-0.9, 1.1)) + wob;
  c = inShadow(c, smoothstep(uSize - 2.6, uSize - 0.9, fell) * 0.85);
  if (uHome < 0.5 && !lifted(p)) {
    vec2 ring = brushRing(p);
    c = mix(c, mix(uInk, uFire, ring.y), ring.x);
    c = mix(c, uInk, step(r, uHoop));
  }
  return vec4(c, 1.0);
}
`;

/** The hoops of eight bits, neon city and the scrapbook, on whatever lies behind them. */
const RING_GLSL = /* glsl */ `
uniform float uKind;
uniform float uRadius;
uniform vec3 uGutter;
uniform vec3 uDark;
uniform vec3 uGold;
uniform vec3 uGlow;

/* The ring drawn the way of the universe beyond: blocks, a tube of light, white card. */
vec3 hoopRing(vec2 p, vec3 c) {
  float r = uRadius;
  if (uKind < 2.5) {
    vec2 q = (floor(p * 3.2) + 0.5) / 3.2;
    float d = length(q);
    c = mix(c, uDark, step(r - 0.34, d) * step(d, r + 1.06));
    c = mix(c, uGold, step(r, d) * step(d, r + 0.72));
    return mix(c, uGutter, step(r, d) * step(d, r + 0.72) * step(2.2, q.y - q.x));
  }
  float d = length(p);
  if (uKind < 3.5) {
    float off = abs(d - r - 0.35);
    float dots = halftone(gl_FragCoord.xy, 7.0, 0.7854, 0.8 * smoothstep(1.7, 0.2, off));
    c = mix(c, uGlow, dots * 0.8);
    c = mix(c, uGold, smoothstep(0.42, 0.34, off));
    return mix(c, uGutter, smoothstep(0.2, 0.14, off));
  }
  float rag = 0.16 * (noise2(p * 2.4) - 0.5) + 0.08 * (noise2(p * 9.0) - 0.5);
  float fell = length(p - vec2(0.3, -0.36));
  c = inShadow(c, 0.7 * step(r, fell + rag) * step(fell + rag, r + 0.95));
  c = mix(c, uGutter, step(r, d + rag) * step(d + rag, r + 0.95));
  return mix(c, uGold, step(r + 0.17, d + rag) * step(d + rag, r + 0.74));
}
`;

/**
 * A wall of the tunnel: a panel of the comic with its white gutter and frame line, and inside it
 * the universe beyond. Where a hoop is cut in it, `uKind` says how the ring is drawn.
 */
export const WALL_BODY = /* glsl */ `
${COMMON_GLSL}
${BEYOND_GLSL}
${SHADOW_GLSL}
uniform float uHoop;
uniform vec2 uHalf;
uniform vec3 uFrame;

${LIFT_GLSL}
${RING_GLSL}
vec4 layer(vec2 uv) {
  vec2 p = (uv - 0.5) * 2.0 * uHalf;
  vec2 edge = uHalf - abs(p);
  float margin = min(edge.x, edge.y);
  if (margin < 0.55) return vec4(uGutter, 1.0);
  if (margin < 0.75) return vec4(uFrame, 1.0);
  vec3 c = beyond();
  // The panel has thickness: its frame throws a shadow inward from above and from the left
  vec2 deep = vec2(p.x + uHalf.x, uHalf.y - p.y);
  c = inShadow(c, 0.75 * step(min(deep.x, deep.y), 1.25));
  if (uHoop > 0.5 && !lifted(p)) c = hoopRing(p, c);
  return vec4(c, 1.0);
}
`;

/** Fills the picture behind everything that has a place in it. */
export const BEHIND_VERTEX = /* glsl */ `
void main() {
  gl_Position = vec4(position.xy, 1.0, 1.0);
}
`;

/**
 * What is past the tear in the print of a throw through a door: the universe beyond from a place
 * chosen for the picture, and the ring of the hoop, `uRing` its middle and radius in pixels.
 */
export const PAST_TEAR_FRAGMENT = /* glsl */ `
precision highp float;
${GBUFFER_OUTPUTS}
${COMMON_GLSL}
${BEYOND_GLSL}
${SHADOW_GLSL}
${RING_GLSL}
uniform vec3 uRing;
uniform vec3 uInk;

/* A swirl of dry ink, wide open on one side, thick where the brush came down. */
float swirl(vec2 p) {
  vec2 q = mat2(0.94, -0.34, 0.34, 0.94) * p;
  q.y /= 0.62;
  float r = length(q);
  float turn = fract(atan(q.y, q.x) / 6.2831853 + 0.36);
  float mid = 1.62 + 0.5 * turn;
  // The brush lands on its tip, is pressed down, and lifts off dry
  float width = mix(0.5, 0.2, turn) * (0.75 + 0.5 * noise2(vec2(turn * 9.0, 2.0)));
  width *= 0.12 + 0.88 * smoothstep(0.0, 0.16, turn + 0.03 * noise2(vec2(r * 9.0, 3.0)));
  float v = (r - mid) / width;
  float hair = noise2(vec2(turn * 30.0, v * 6.0 + 20.0)) * 0.6 + noise2(vec2(turn * 90.0, v * 17.0)) * 0.4;
  float rag = abs(v) + 0.3 * (noise2(vec2(turn * 50.0, 4.0 + sign(v))) - 0.5);
  float ink = step(rag, 0.95) * step(0.16 + 0.5 * smoothstep(0.3, 1.0, turn) + 0.25 * smoothstep(0.4, 0.95, rag), hair);
  // Drops thrown off it
  vec2 cell = vec2(turn * 40.0, r * 5.0);
  float h = hash21(floor(cell) + 2.0);
  float drop = step(0.9, h) * step(length(fract(cell) - 0.5), 0.33 * fract(h * 17.0)) * step(1.0, abs(v)) * step(abs(v), 3.4);
  return max(ink * step(turn, 0.94), drop);
}

void main() {
  vec3 c = beyond();
  vec2 p = (gl_FragCoord.xy - uRing.xy) / uRing.z;
  if (uKind < 1.5) {
    c = mix(c, uInk, swirl(p) * 0.93);
  } else {
    c = hoopRing(p * uRadius, c);
  }
  outColor = vec4(c, 0.25);
  outAux = vec4(0.0, 0.0, 255.0, 900.0);
  outInfo = vec4(1.0, 1.0, 1.0, 0.0);
}
`;

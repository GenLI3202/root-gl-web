/** Neon city: towers with lit windows, streets of light far below, and signs in glyphs of no language. */
import { SET_FRAGMENT_GLSL, SET_VERTEX_GLSL } from "./set-common";

/** How the lights come on: a wave that runs from the middle of the city outward. */
const WAVE_GLSL = /* glsl */ `
float cameOn(float r, float late) {
  return clamp((uGrow * 1.5 - late) * 1700.0 - r, 0.0, 420.0) / 420.0;
}
`;

const HAZE_GLSL = /* glsl */ `
uniform vec3 uGlow;
uniform float uStreet;
/* Far off all sinks into the night; near the streets it stands in their light, in dots. */
vec3 inHaze(vec3 c, vec3 world, float on) {
  float low = exp(-(world.y - uStreet) / 95.0) * on;
  float dots = halftone(gl_FragCoord.xy, uDot * 1.4, 0.7854, low * 0.95);
  c = mix(c, mix(c, uGlow, 0.75), dots);
  float far = length(world - cameraPosition);
  return mix(c, mix(ground(), uGlow, 0.16 * on), smoothstep(620.0, 1750.0, far) * 0.94);
}
`;

export const TOWER_VERTEX = /* glsl */ `
${SET_VERTEX_GLSL}
${WAVE_GLSL}
uniform vec2 uTurn;
uniform float uStreet;
attribute vec4 place;
attribute vec4 build;
varying vec3 vWorld;
varying vec2 vWall;
varying vec2 vSize;
varying vec4 vKind;
varying float vOn;
varying float vAwake;
void main() {
  float r = length(place.xy);
  // They stand up out of the dark as the wave passes
  float up = cameOn(r, 0.0);
  up = 1.0 - (1.0 - up) * (1.0 - up);
  float foot = mix(uStreet, place.z, up);
  float top = mix(uStreet, place.w, up);
  vec3 p = vec3(place.x + position.x * build.x, mix(foot, top, position.y), place.y + position.z * build.y);
  bool roof = normal.y > 0.5;
  bool alongX = abs(normal.x) > 0.5;
  vSize = roof ? build.xy : vec2(alongX ? build.y : build.x, place.w - place.z);
  vWall = roof ? (position.xz + 0.5) * build.xy : vec2((alongX ? position.z : position.x) + 0.5, position.y) * vSize;
  vKind = vec4(build.z, roof ? 2.0 : alongX ? 1.0 : 0.0, build.w, r);
  vOn = cameOn(r, 0.22);
  vAwake = build.w;
  vec3 world = vec3(p.x * uTurn.x - p.z * uTurn.y, p.y, p.x * uTurn.y + p.z * uTurn.x);
  world = drifted(world);
  vWorld = world;
  project(world);
}
`;

export const TOWER_FRAGMENT = /* glsl */ `
${SET_FRAGMENT_GLSL}
${HAZE_GLSL}
uniform vec3 uWall;
uniform vec3 uWallLit;
uniform vec3 uWallWarm;
uniform vec3 uWarm;
uniform vec3 uCool;
uniform vec3 uTubeA;
uniform vec3 uTubeB;
varying vec3 vWorld;
varying vec2 vWall;
varying vec2 vSize;
varying vec4 vKind;
varying float vOn;
varying float vAwake;

/* A tube of light along an edge "d" away: never thinner than a hair, never broader than a bar. */
float tube(float d, float w) {
  float f = fwidth(d);
  float b = clamp(w, f * 0.8, f * 2.2);
  return 1.0 - smoothstep(b - f * 0.5, b + f * 0.5, d);
}

void main() {
  float seed = vKind.x;
  float beside = besideHoop(vWorld);
  float bright = beside * mix(0.3, 1.0, vAwake);
  float fine = 1.0 - smoothstep(0.9, 2.6, max(fwidth(vWall.x), fwidth(vWall.y)));
  vec3 lamp = fract(seed * 13.0) < 0.62 ? uTubeA : uTubeB;
  vec3 c;
  if (vKind.y > 1.5) {
    // A roof: a rim of light, a square of machines, and on some a ring to land on
    c = mix(uWall, uWallLit, 0.55);
    vec2 q = vWall - vSize * 0.5;
    vec2 in1 = vSize * 0.5 - abs(q);
    float rim = min(in1.x, in1.y);
    c = mix(c, uWall * 0.7, step(rim, 5.0));
    vec2 m = abs(q - vSize * vec2(0.2, -0.18)) - vSize * vec2(0.16, 0.12);
    c = mix(c, uWallWarm, step(max(m.x, m.y), 0.0));
    if (fract(seed * 29.0) < 0.16) {
      float ring = abs(length(q) - min(vSize.x, vSize.y) * 0.27);
      c = mix(c, lamp, tube(ring, 1.1) * vOn * mix(0.1, 0.9, bright));
    }
    c = mix(c, lamp, tube(rim, 0.9) * vOn * mix(0.12, 1.0, bright));
  } else {
    // Two flanks: one takes the cold of the sky, the other the warmth of the streets
    c = vKind.y > 0.5 ? mix(uWall, uWallLit, 0.8) : mix(uWall, uWallWarm, 0.35);
    float kind = fract(seed * 7.0);
    vec2 pitch = kind < 0.45 ? vec2(9.0, 12.0) : kind < 0.75 ? vec2(16.0, 8.0) : vec2(6.0, 34.0);
    vec2 q = vWall / pitch;
    vec2 cell = floor(q);
    vec2 f = fract(q);
    float h = hash21(cell + seed * 91.0);
    // Whole floors are awake or asleep, and so are whole towers
    float floorOn = hash11(cell.y * 1.3 + seed * 57.0);
    float awake = 0.05 + (0.12 + 0.42 * fract(seed * 17.0)) * vAwake + 0.4 * step(0.93, floorOn) * vAwake;
    float pane = step(0.2, f.x) * step(f.x, 0.8) * step(0.25, f.y) * step(f.y, 0.78);
    float margin = step(4.0, min(vWall.x, vSize.x - vWall.x)) * step(6.0, vSize.y - vWall.y);
    float lit = step(h, awake * mix(0.12, 1.0, beside)) * pane * margin * step(hash21(cell * 1.7 + seed), vOn);
    vec3 glass = fract(h * 77.0) < 0.72 ? (fract(seed * 3.0) < 0.55 ? uWarm : uCool) : uTubeA;
    float shine = 0.45 + 0.55 * fract(h * 311.0);
    c = mix(c, uWall * 0.55, pane * margin * (1.0 - lit) * 0.5 * fine);
    c = mix(c, mix(c, glass, shine), lit * mix(0.35, 1.0, fine));
    float edge = min(vWall.x, vSize.x - vWall.x);
    float roofline = vSize.y - vWall.y;
    float proud = step(0.72, fract(seed * 5.0));
    c = mix(c, lamp, max(tube(edge, 0.7) * proud, tube(roofline, 0.8)) * vOn * mix(0.12, 0.95, bright));
  }
  writeSet(inHaze(c, vWorld, vOn));
}
`;

export const STREET_VERTEX = /* glsl */ `
${SET_VERTEX_GLSL}
uniform vec2 uTurn;
uniform float uStreet;
varying vec3 vWorld;
varying vec2 vPlan;
void main() {
  vPlan = position.xy;
  vWorld = drifted(vec3(vPlan.x * uTurn.x - vPlan.y * uTurn.y, uStreet, vPlan.x * uTurn.y + vPlan.y * uTurn.x));
  project(vWorld);
}
`;

export const STREET_FRAGMENT = /* glsl */ `
${SET_FRAGMENT_GLSL}
${WAVE_GLSL}
${HAZE_GLSL}
uniform vec3 uWall;
uniform vec3 uRoad;
uniform vec3 uLane;
uniform vec3 uCool;
uniform float uBlock;
uniform float uAvenue;
varying vec3 vWorld;
varying vec2 vPlan;

/* Cars as beads of light on a lane: they keep their distance and their lane its way. */
float beads(float along, float across, float way, float seed) {
  float k = along / 46.0 - uTime * way * (0.5 + 0.4 * seed) + seed * 19.0;
  float gap = hash11(floor(k) + seed * 71.0);
  return step(0.45, gap) * step(abs(fract(k) - 0.5), 0.12 + 0.2 * gap) * step(abs(across), 1.7);
}

void main() {
  float r = length(vPlan);
  if (r > 1700.0) discard;
  float on = cameOn(r, 0.0);
  float beside = besideHoop(vWorld);
  vec3 c = mix(uWall, uGlow, 0.42 * on);
  // The avenue under the first view
  float a = vPlan.y;
  float road = step(abs(a), uAvenue * 0.5);
  c = mix(c, uGlow, road * on * 0.9);
  c = mix(c, uRoad, step(abs(abs(a) - uAvenue * 0.5), 2.2) * on);
  c = mix(c, uRoad, step(abs(a), 1.2) * on * step(0.4, fract(vPlan.x / 30.0)));
  float lane = floor(abs(a) / 9.0);
  float in1 = abs(a) - (lane + 0.5) * 9.0;
  float cars = beads(vPlan.x, in1, sign(a), fract(lane * 0.37 + step(0.0, a) * 0.5)) * step(lane, 2.5) * step(0.5, lane);
  c = mix(c, a > 0.0 ? uLane : uRoad, cars * on);
  // The streets of the blocks
  vec2 grid = abs(fract(vPlan / uBlock + 0.5) - 0.5) * uBlock;
  float side = min(grid.x, abs(a) > uAvenue * 0.5 ? grid.y : 1e3);
  c = mix(c, uGlow, step(side, 13.0) * on * (1.0 - road));
  c = mix(c, uRoad, step(abs(side - 13.0), 1.3) * on * (1.0 - road) * 0.8);
  bool cross1 = grid.x < grid.y;
  float way = cross1 ? vPlan.y : vPlan.x;
  float row = floor((cross1 ? vPlan.x : vPlan.y) / uBlock + 0.5);
  float few = beads(way, side - 5.0, mod(row, 2.0) * 2.0 - 1.0, hash11(row * 3.1 + 7.0));
  c = mix(c, uLane, few * on * (1.0 - road));
  c = mix(mix(uWall, uGlow, 0.5 * on), c, mix(0.45, 1.0, beside));
  float far = length(vWorld - cameraPosition);
  writeSet(mix(c, mix(ground(), uGlow, 0.16 * on), smoothstep(700.0, 1700.0, far)));
}
`;

export const SIGN_VERTEX = /* glsl */ `
${SET_VERTEX_GLSL}
${WAVE_GLSL}
uniform vec2 uTurn;
attribute vec4 place;
attribute vec4 build;
attribute vec2 kind;
varying vec2 vAt;
varying vec2 vKind;
varying vec3 vWorld;
varying float vOn;
void main() {
  // build: normal of the wall, breadth and height; it hangs a little off the wall
  vec2 along = vec2(-build.y, build.x);
  vec3 p = vec3(place.x + along.x * position.x * build.z, place.y + position.y * build.w, place.z + along.y * position.x * build.z);
  vAt = position.xy + 0.5;
  vKind = kind;
  vOn = cameOn(length(place.xz), 0.5 + 0.2 * kind.y);
  vWorld = drifted(vec3(p.x * uTurn.x - p.z * uTurn.y, p.y, p.x * uTurn.y + p.z * uTurn.x));
  project(vWorld);
}
`;

export const SIGN_FRAGMENT = /* glsl */ `
${SET_FRAGMENT_GLSL}
uniform vec3 uWall;
uniform vec3 uTubeA;
uniform vec3 uTubeB;
uniform vec3 uTubeC;
varying vec2 vAt;
varying vec2 vKind;
varying vec3 vWorld;
varying float vOn;

float bar(vec2 p, vec2 a, vec2 b) {
  vec2 d = b - a;
  return length(p - a - d * clamp(dot(p - a, d) / dot(d, d), 0.0, 1.0));
}

/* A sign of no language: strokes drawn by lot between the knots of a small lattice. */
float glyph(vec2 p, float seed) {
  float d = 1e3;
  for (int i = 0; i < 5; i++) {
    float h = hash11(seed + float(i) * 7.7);
    float g = hash11(seed * 1.9 + float(i) * 3.1);
    vec2 a = vec2(floor(h * 3.0), floor(fract(h * 17.0) * 4.0));
    vec2 way = g < 0.42 ? vec2(1.0, 0.0) : g < 0.8 ? vec2(0.0, 1.0) : vec2(1.0, g < 0.9 ? 1.0 : -1.0);
    vec2 b = a + way * (1.0 + floor(fract(g * 23.0) * 1.99));
    d = min(d, bar(p, a, clamp(b, vec2(0.0), vec2(2.0, 3.0)) + 1e-3));
  }
  return d;
}

void main() {
  if (vOn <= 0.0) discard;
  float glyphs = vKind.x;
  float seed = vKind.y;
  vec3 lamp = seed < 0.42 ? uTubeA : seed < 0.78 ? uTubeB : uTubeC;
  float beside = besideHoop(vWorld);
  vec2 edge = min(vAt, 1.0 - vAt) * vec2(1.0, glyphs);
  float rim = min(edge.x, edge.y);
  vec2 q = vec2(vAt.x, fract(vAt.y * glyphs));
  float line = glyph((q - vec2(0.24, 0.17)) / vec2(0.26, 0.22), floor(vAt.y * glyphs) * 13.0 + seed * 97.0);
  float w = max(fwidth(vAt.x) * 5.0, 0.05);
  float full = step(0.62, fract(seed * 11.0));
  float on = max(1.0 - smoothstep(0.17, 0.17 + w, line), step(abs(rim - 0.07), 0.025));
  // Tube on a dark board, or a board of light with the glyphs left dark
  float light = mix(on, 1.0 - on * step(0.1, rim), full);
  vec3 c = mix(uWall * 0.7, lamp, light * vOn * mix(0.35, 1.0, beside));
  c = mix(c, vec3(1.0), (1.0 - full) * (1.0 - smoothstep(0.0, 0.08, line)) * 0.7 * vOn * beside);
  float far = length(vWorld - cameraPosition);
  writeSet(mix(c, ground(), smoothstep(700.0, 1700.0, far) * 0.8));
}
`;

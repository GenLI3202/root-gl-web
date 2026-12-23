/** The eight-bit world: land, clouds and islands of blocks, a sea of squares, a moon and stars. */
import { SET_FRAGMENT_GLSL, SET_VERTEX_GLSL } from "./set-common";

/** Colours are mixed by laying squares of two of them in turn, never by a blend. */
const SQUARES_GLSL = /* glsl */ `
bool laid(float amount) {
  vec2 cell = mod(floor(gl_FragCoord.xy / uCell), 4.0);
  vec2 a = mod(cell, 2.0);
  vec2 b = floor(cell / 2.0);
  // The order in which the sixteen squares of a patch are laid, spread as evenly as can be
  float order = 4.0 * (2.0 * abs(a.x - a.y) + a.y) + 2.0 * abs(b.x - b.y) + b.y;
  return amount > (order + 0.5) / 16.0;
}

/* Far things take on the colour of the sky a quarter at a time. */
vec3 farOff(vec3 c, vec3 sky, float from, float to) {
  float k = floor(clamp((vAway - from) / (to - from), 0.0, 1.0) * 4.0) / 4.0;
  return laid(k) ? sky : c;
}
`;

export const BLOCKS_VERTEX = /* glsl */ `
${SET_VERTEX_GLSL}
uniform vec2 uTurn;
uniform float uBlock;
attribute vec4 place;
attribute vec4 build;
attribute vec3 topInk;
attribute vec3 sideInk;
varying vec3 vWall;
varying vec3 vTop;
varying vec3 vSide;
varying float vFace;
varying float vCloud;
varying vec3 vWorld;
void main() {
  // build: breadth, when its row is laid, whether it is cloud, a number of its own
  float laid1 = clamp((uGrow * 1.25 - build.y) / 0.22, 0.0, 1.0);
  float tall = place.w - place.z;
  float blocks = max(1.0, floor(tall / uBlock + 0.5));
  // Land is stacked a block at a time; what floats drops into its place in a few steps
  float rise = floor(laid1 * blocks + 0.001) / blocks;
  float drop = build.z > 0.5 ? (1.0 - floor(laid1 * 5.0) / 5.0) * 260.0 : 0.0;
  float share = build.z > 0.5 ? step(0.01, laid1) : rise;
  float size = build.x * step(0.001, share);
  vec3 p = vec3(place.x + position.x * size, place.z + tall * position.y * share + drop, place.y + position.z * size);
  vec2 face = abs(normal.x) > 0.5 ? position.zy : position.xy;
  vWall = vec3((face.x + 0.5) * build.x, tall * position.y * share, tall * share);
  if (normal.y > 0.5) vWall.xy = (position.xz + 0.5) * build.x;
  vFace = normal.y > 0.5 ? 2.0 : abs(normal.x) > 0.5 ? 1.0 : 0.0;
  vTop = topInk;
  vCloud = build.w;
  vSide = sideInk;
  vWorld = drifted(vec3(p.x * uTurn.x - p.z * uTurn.y, p.y, p.x * uTurn.y + p.z * uTurn.x));
  project(vWorld);
}
`;

export const BLOCKS_FRAGMENT = /* glsl */ `
${SET_FRAGMENT_GLSL}
${SQUARES_GLSL}
uniform float uBlock;
uniform vec3 uDeep;
varying vec3 vWall;
varying vec3 vTop;
varying vec3 vSide;
varying float vFace;
varying float vCloud;
varying vec3 vWorld;
void main() {
  vec3 c;
  // Drawn on a lattice of eight squares to a block
  vec2 q = floor(vWall.xy / uBlock * 8.0);
  float near = step(fwidth(vWall.x) / uBlock * 8.0, 1.3);
  if (vFace > 1.5) {
    c = vTop;
    vec2 e = mod(q, 8.0);
    float rim = max(step(e.x, 0.5), step(e.y, 0.5));
    if (near * rim * (1.0 - vCloud) > 0.5) c = max(vTop - 0.2, 0.0);
    if (near * step(0.985, hash21(q + floor(vWorld.xz / uBlock))) > 0.5) c = max(vTop - 0.2, 0.0);
  } else {
    float down = floor((vWall.z - vWall.y) / uBlock * 8.0);
    c = vFace > 0.5 ? vSide : max(vSide - 0.2, 0.0);
    if (vCloud > 0.5) {
      // A cloud is white with one shade along its foot
      if (vWall.y < 0.3 * vWall.z) c = max(c - 0.2, 0.0);
    } else {
      // The ground hangs over the edge in drips; here and there a block shows under it
      float drip = 2.0 + floor(3.0 * hash11(q.x + 3.0));
      vec2 brick = floor(vec2(q.x, down) / 8.0);
      vec2 in1 = mod(vec2(q.x, down), 8.0);
      bool shown = hash21(brick + floor(vWorld.x / 90.0)) > 0.84;
      if (near > 0.5 && shown && in1.x > 0.5 && in1.x < 6.5 && in1.y > 0.5 && in1.y < 6.5) c = max(c - 0.2, 0.0);
      if (down < drip) c = vFace > 0.5 ? vTop : max(vTop - 0.2, 0.0);
    }
  }
  writeSet(farOff(c, uDeep, 640.0, 1500.0));
}
`;

export const SEA_VERTEX = /* glsl */ `
${SET_VERTEX_GLSL}
uniform vec2 uTurn;
uniform float uSea;
varying vec2 vPlan;
varying vec3 vWorld;
void main() {
  vPlan = position.xy;
  vWorld = drifted(vec3(vPlan.x * uTurn.x - vPlan.y * uTurn.y, uSea, vPlan.x * uTurn.y + vPlan.y * uTurn.x));
  project(vWorld);
}
`;

export const SEA_FRAGMENT = /* glsl */ `
${SET_FRAGMENT_GLSL}
${SQUARES_GLSL}
uniform vec3 uDeep;
uniform vec3 uFar;
uniform vec3 uFoam;
uniform vec3 uMoon;
uniform vec2 uMoonWay;
uniform float uBlock;
varying vec2 vPlan;
varying vec3 vWorld;
void main() {
  // The sea is laid in tiles, row after row
  vec2 tile = floor(vPlan / (uBlock * 2.0));
  float row = min(abs(tile.x * uBlock * 2.0 + 90.0) / 1350.0, 1.0) * 0.8;
  if (uGrow * 1.25 < row + 0.12 * hash21(tile)) discard;
  float beside = besideHoop(vWorld);
  vec3 c = uDeep;
  float out1 = length(vPlan);
  if (laid(floor(smoothstep(500.0, 1500.0, out1) * 4.0) / 4.0)) c = uFar;
  // Short waves, a few at a time, that change places twice a second
  float beat = floor(uTime * 2.0);
  vec2 wave = vec2(vPlan.x / 26.0, vPlan.y / 13.0);
  vec2 at = floor(wave);
  float h = hash21(vec2(at.x, floor(at.y / 5.0)) + floor(beat * 0.25 + hash11(at.x) * 4.0) * 7.0);
  float long1 = fract(h * 91.0) * 4.0 + 1.0;
  if (h > mix(0.985, 0.93, beside) && mod(at.y, 5.0) < long1 && fract(wave.x) < 0.3) c = uFoam;
  // The light of the moon on the water: bars that grow broader toward it
  float along = dot(vPlan, uMoonWay);
  float across = abs(dot(vPlan, vec2(-uMoonWay.y, uMoonWay.x)));
  float bar = floor(along / 34.0);
  float h2 = hash11(bar + floor(beat * 0.5 + hash11(bar) * 2.0) * 13.0);
  float half1 = (12.0 + 170.0 * smoothstep(300.0, 1200.0, along)) * (0.2 + 0.8 * h2);
  float shine = step(420.0, along) * step(fract(along / 34.0), 0.42);
  if (shine > 0.5 && across < half1) c = uMoon;
  writeSet(c);
}
`;

export const MOON_VERTEX = /* glsl */ `
${SET_VERTEX_GLSL}
varying vec2 vAt;
void main() {
  vAt = uv * 2.0 - 1.0;
  project(drifted(position));
}
`;

export const MOON_FRAGMENT = /* glsl */ `
${SET_FRAGMENT_GLSL}
${SQUARES_GLSL}
uniform vec3 uMoon;
uniform vec3 uMoonDark;
varying vec2 vAt;
void main() {
  // Twenty-six squares across, laid from the top down
  vec2 q = (floor(vAt * 13.0) + 0.5) / 13.0;
  if (length(q) > 1.0 || (1.0 - q.y) * 0.5 > uGrow * 1.6 - 0.4) discard;
  float sea = min(length(q - vec2(-0.3, 0.32)) - 0.3, length((q - vec2(0.28, -0.12)) * vec2(1.0, 1.3)) - 0.34);
  sea = min(sea, min(length(q - vec2(-0.42, -0.36)) - 0.17, length(q - vec2(0.42, 0.5)) - 0.12));
  writeSet(sea < 0.0 || length(q - vec2(-0.16, 0.12)) > 1.0 ? uMoonDark : uMoon);
}
`;

export const STAR_VERTEX = /* glsl */ `
${SET_VERTEX_GLSL}
attribute vec4 place;
attribute float seed;
varying vec2 vAt;
varying float vSeed;
void main() {
  vAt = position.xy;
  vSeed = seed;
  vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  project(cameraPosition + place.xyz * 1900.0 + (right * position.x + up * position.y) * place.w * 46.0);
}
`;

export const STAR_FRAGMENT = /* glsl */ `
${SET_FRAGMENT_GLSL}
uniform vec3 uStar;
uniform vec3 uSnow;
varying vec2 vAt;
varying float vSeed;
void main() {
  if (vSeed > uGrow * 1.4 - 0.4) discard;
  // A sprite of seven squares by seven: a spark that opens and shuts
  vec2 q = floor(abs(vAt) * 7.0);
  float reach = fract(uTime * 0.35 + vSeed * 9.0) < 0.25 ? 1.0 : 3.0;
  bool on = (q.x < 0.5 && q.y <= reach) || (q.y < 0.5 && q.x <= reach) || (q.x + q.y < 2.5 && vSeed > 0.8);
  if (!on) discard;
  writeSet(fract(vSeed * 17.0) < 0.6 ? uStar : uSnow);
}
`;

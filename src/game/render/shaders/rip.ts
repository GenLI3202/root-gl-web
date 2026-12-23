/** Tearing through a page: the page that opens from the figure outward, and the scraps of it. */
import { COMMON_GLSL } from "./common";
import { GBUFFER_OUTPUTS } from "./gbuffer";
import { BEYOND_GLSL } from "./window";

const WRITE_FLAT = /* glsl */ `
${GBUFFER_OUTPUTS}
void writeFlat(vec3 paint, float away) {
  outColor = vec4(paint, 0.25);
  outAux = vec4(0.0, 0.0, 255.0, away);
  outInfo = vec4(1.0, 1.0, 1.0, 0.0);
}
`;

export const PAGE_RIP_VERTEX = /* glsl */ `
varying vec2 vAt;
void main() {
  vAt = position.xy;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

/**
 * The page still in the picture round a hole that opens at `uAt`: outside, the universe as it was
 * printed on it; then the paper rolled back off the tear, its bare underside to the light, and
 * the shadow it throws on the page. `uOpen` is how far the hole reaches, in heights of the picture.
 */
export const PAGE_RIP_FRAGMENT = /* glsl */ `
precision highp float;
${WRITE_FLAT}
${COMMON_GLSL}
${BEYOND_GLSL}
uniform vec2 uAt;
uniform vec2 uSpan;
uniform float uOpen;
uniform float uSeed;
uniform float uDot;
uniform vec3 uBare;
uniform vec3 uShade;
uniform vec3 uFibre;
uniform vec3 uBack;
varying vec2 vAt;

/* How far the hole reaches in a direction: long tears run ahead of it, few and pointed. */
float reach(float turn) {
  float k = turn * 11.0;
  float best = 0.0;
  for (int j = -1; j <= 1; j++) {
    float c = floor(k) + float(j);
    float id = mod(c, 11.0);
    float h = hash11(id * 3.1 + uSeed);
    float off = abs(k - c - 0.2 - 0.6 * hash11(id * 7.7 + uSeed));
    best = max(best, (0.35 + 0.65 * h) * max(1.0 - off * 1.35, 0.0));
  }
  float rag = noise2(vec2(turn * 46.0, uSeed)) - 0.5;
  float fine = noise2(vec2(turn * 190.0, uSeed + 3.0)) - 0.5;
  return uOpen * (0.62 + 0.75 * best) + 0.05 * rag * min(uOpen * 6.0, 1.0) + 0.012 * fine;
}

void main() {
  vec2 p = (vAt - uAt) * uSpan;
  float r = length(p);
  float turn = atan(p.y, p.x) / 6.2831853 + 0.5;
  float hole = reach(turn);
  float past = r - hole;
  if (past < 0.0) discard;
  float flap = 0.035 + 0.16 * smoothstep(0.0, 0.5, uOpen) * (0.5 + 0.8 * noise2(vec2(turn * 23.0, uSeed + 7.0)));
  if (past < flap) {
    // The roll: bright where it turns to the light, in dots of shade where it goes under
    float v = past / flap;
    float lit = sin(v * 2.6 + 0.35) * (0.85 + 0.15 * sin(turn * 6.2831853 - 0.8));
    float dots = halftone(gl_FragCoord.xy, uDot, 0.7854, clamp(0.86 - lit * 1.0, 0.0, 0.6));
    vec3 c = mix(uBare, uShade, dots);
    float strand = noise2(vec2(turn * 330.0, v * 2.0));
    c = mix(c, uFibre, step(v, 0.1 + 0.12 * strand));
    c = mix(c, uBack, step(0.9 + 0.05 * strand, v));
    writeFlat(c, 1.0);
    return;
  }
  vec3 c = beyond();
  float fell = smoothstep(flap + 0.07, flap, past);
  writeFlat(c * (1.0 - 0.34 * fell), 1.0);
}
`;

/**
 * Scraps in the space of the camera: each starts round the tear and flies out past the lens,
 * tumbling. `from` is where round the way ahead, how far off and when; `make` its size, spin,
 * colour and shape.
 */
export const SCRAP_VERTEX = /* glsl */ `
attribute vec4 from;
attribute vec4 make;
uniform float uFly;
uniform vec3 uAhead;
varying vec2 vAt;
varying vec4 vMake;
varying float vLight;
varying float vAway;

mat3 about(vec3 axis, float a) {
  float c = cos(a);
  float s = sin(a);
  vec3 n = normalize(axis);
  mat3 skew = mat3(0.0, n.z, -n.y, -n.z, 0.0, n.x, n.y, -n.x, 0.0);
  return mat3(c) + (1.0 - c) * outerProduct(n, n) + s * skew;
}

void main() {
  float t = clamp((uFly - from.w) / (1.0 - from.w), 0.0, 1.0);
  float gone = t * t * 0.35 + t * 0.65;
  vec3 out1 = vec3(cos(from.x), sin(from.x), 0.0);
  vec3 at = uAhead + out1 * from.y * (0.35 + 1.5 * gone);
  at.z = mix(uAhead.z - 1.5, 1.2, gone * from.z);
  at.y -= 0.6 * t * t;
  mat3 turn = about(vec3(sin(from.x * 5.0), cos(from.x * 3.0), 0.6), make.y * (0.4 + t * 1.6));
  // A scrap is not flat: it keeps the curl it was torn with
  vec3 p = vec3(position.xy, 0.35 * position.x * position.x - 0.1) * make.x;
  vec3 n = turn * normalize(vec3(-0.7 * position.x, 0.0, 1.0));
  vAt = position.xy;
  vMake = make;
  vLight = n.z * 0.5 + n.y * 0.5;
  vec3 seen = at + turn * p * step(0.001, t) * step(t, 0.999);
  vAway = max(-seen.z, 0.1);
  gl_Position = projectionMatrix * vec4(seen, 1.0);
}
`;

export const SCRAP_FRAGMENT = /* glsl */ `
precision highp float;
${WRITE_FLAT}
${COMMON_GLSL}
uniform float uDot;
uniform vec3 uFibre;
uniform vec3 uShade;
uniform vec3 uInks[4];
varying vec2 vAt;
varying vec4 vMake;
varying float vLight;
varying float vAway;
void main() {
  float seed = vMake.w * 37.0;
  // A shard: four straight tears at odd angles, all of them ragged
  float in1 = 1.0;
  for (int i = 0; i < 4; i++) {
    float a = (float(i) + 0.7 * hash11(seed + float(i) * 5.3)) * 1.5707963 + seed;
    in1 = min(in1, 0.28 + 0.42 * hash11(seed * 1.7 + float(i) * 3.1) - dot(vAt, vec2(cos(a), sin(a))));
  }
  in1 = min(in1, 0.97 - length(vAt));
  in1 += 0.1 * (noise2(vAt * 6.0 + seed) - 0.5) + 0.05 * (noise2(vAt * 21.0 + seed) - 0.5);
  if (in1 < 0.0) discard;
  bool front = gl_FrontFacing;
  int which = int(vMake.z);
  vec3 c = front ? uInks[which] : uFibre;
  if (front && fract(vMake.w * 7.0) < 0.5) {
    vec2 q = mat2(0.9, 0.43, -0.43, 0.9) * vAt * 6.0;
    c = mix(c, uInks[(which + 1) % 4], step(length(fract(q) - 0.5), 0.28));
  }
  float dark = clamp(0.55 - (front ? vLight : -vLight), 0.0, 0.85);
  c = mix(c, c * uShade, halftone(gl_FragCoord.xy, uDot, 0.7854, dark));
  c = mix(c, uFibre, step(in1, 0.05 + 0.07 * noise2(vAt * 9.0 + seed)));
  writeFlat(c, vAway);
}
`;

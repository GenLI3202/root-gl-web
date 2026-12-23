/**
 * The great planet beyond the system: bands of cloud under a thin haze, a crescent of day, and
 * broad rings with a dark gap. A ball of radius 1; `part` 1 marks the corners of the rings.
 */
import { COMMON_GLSL, NOISE3_GLSL } from "./common";
import { GBUFFER_OUTPUTS } from "./gbuffer";

export const GIANT_VERTEX = /* glsl */ `
attribute float part;
varying vec3 vObject;
varying float vPart;
varying float vAway;
void main() {
  vObject = position;
  vPart = part;
  vec4 seen = modelViewMatrix * vec4(position, 1.0);
  vAway = -seen.z;
  gl_Position = projectionMatrix * seen;
}
`;

export const GIANT_FRAGMENT = /* glsl */ `
${GBUFFER_OUTPUTS}
${COMMON_GLSL}
${NOISE3_GLSL}
uniform vec3 uPale;
uniform vec3 uOrange;
uniform vec3 uMagenta;
uniform vec3 uViolet;
uniform vec3 uRingPale;
uniform vec3 uRingDim;
uniform vec3 uNight;
uniform vec3 uDay;
uniform vec3 uEye;
uniform vec4 uRing;
uniform float uHatchGap;
uniform float uShare;
uniform float uDark;
// How much night lies over it, and how much finer its clouds are drawn close by
uniform float uHaze;
uniform float uFine;
varying vec3 vObject;
varying float vPart;
varying float vAway;

/* Lit, so the comic pass prints dots where day turns to night, but never outlined. */
void writeFar(vec3 paint, float light) {
  outColor = vec4(paint, 1.0);
  outAux = vec4(0.0, 0.0, 255.0, vAway);
  outInfo = vec4(light, 1.0, 1.0, 0.0);
}

/* Bands that swirl where they rub against each other, in four inks. */
vec3 bands(vec3 p) {
  float shear = noise3(vec3(p.x * 2.6, p.y * 11.0, p.z * 2.6)) - 0.5;
  float curl = noise3(p * vec3(6.0, 26.0, 6.0) + shear * 4.0) - 0.5;
  float y = p.y + 0.1 * shear + 0.055 * curl;
  // One long storm
  vec2 storm = vec2(atan(p.x, p.z) - 0.5, p.y + 0.3) / vec2(0.34, 0.1);
  float eye = length(storm);
  y += 0.09 * exp(-eye * eye) * sin(eye * 7.0);
  // Close by, the borders of the bands break into curls and long threads
  float thread = noise3(vec3(p.x * 7.0, p.y * 70.0, p.z * 7.0) + curl * 6.0) - 0.5;
  y += uFine * (0.03 * thread + 0.02 * (noise3(p * vec3(16.0, 34.0, 16.0)) - 0.5));
  float k = y * 10.0 + 0.8 * sin(y * 9.0) + 20.0;
  float which = hash11(floor(k) * 1.37 + 0.6);
  vec3 c = which < 0.3 ? uPale : which < 0.55 ? uOrange : which < 0.8 ? uMagenta : uViolet;
  vec3 next = which < 0.3 ? uOrange : which < 0.55 ? uMagenta : uViolet;
  float f = fract(k);
  // Each band is edged by a coarse screen of the next ink
  float dots = halftone(gl_FragCoord.xy, uHatchGap * 1.9, 0.2618, smoothstep(0.45, 1.05, f) * 0.62);
  c = mix(c, next, dots);
  float seam = min(f, 1.0 - f);
  float w = fwidth(k);
  float hair = step(0.3, thread) * step(0.25, fract(k * 1.7)) * uFine;
  c = mix(c, mix(c, next, 0.65), hair);
  return mix(c, uViolet * 0.62, (1.0 - smoothstep(0.03, 0.03 + w * 1.5, seam)) * step(curl, 0.12));
}

/* How much of the light of the sun reaches a point of the rings past the planet. */
float ringLight(vec3 p) {
  float along = dot(p, uDay);
  float past = length(p - uDay * along);
  return along < 0.0 ? smoothstep(0.97, 1.0, past) : 1.0;
}

void rings() {
  float r = length(vObject.xz);
  float t = (r - uRing.x) / (uRing.y - uRing.x);
  float w = fwidth(t);
  // The gap, and grooves of many breadths
  if (t < 0.0 || t > 1.0 || (t > uRing.z && t < uRing.w)) discard;
  float groove = hash11(floor(t * 17.0) + 2.0);
  vec3 c = mix(uRingPale, uRingDim, step(0.52, groove));
  if (t < 0.16) c = uRingDim;
  float line = abs(fract(t * 17.0) - 0.5);
  c = mix(c, uViolet * 0.6, smoothstep(0.5 - w * 17.0 - 0.07, 0.5, line));
  float lit = ringLight(vObject);
  c = mix(uNight, c, 0.2 + 0.42 * lit);
  writeFar(c, mix(max(uDark, 0.34), 0.8, lit));
}

void main() {
  // It dissolves the way a comic fades a thing: in dots that shrink to nothing
  if (uShare < 0.999) {
    if (halftone(gl_FragCoord.xy, uHatchGap * 1.9, 0.7854, uShare) < 0.5) discard;
  }
  if (vPart > 0.5) {
    rings();
    return;
  }
  vec3 n = normalize(vObject);
  float day = dot(n, uDay);
  float limb = max(dot(n, normalize(uEye - n)), 0.0);
  vec3 c = bands(n);
  // The shadow the rings throw across the clouds
  float reach = -n.y / (abs(uDay.y) > 0.02 ? uDay.y : 0.02);
  float r = length((n + uDay * reach).xz);
  float t = (r - uRing.x) / (uRing.y - uRing.x);
  bool shaded = reach > 0.0 && t > 0.0 && t < 1.0 && (t < uRing.z || t > uRing.w);
  float light = 0.5 + 0.5 * day;
  if (shaded) light = min(light, 0.42);
  // It lies far off: the haze of the night is over all of it, and its dark side is night
  float dusk = smoothstep(0.62, 0.3, light);
  c = mix(c, uNight, uHaze + (0.9 - uHaze) * dusk);
  // A thin bright edge of air on the day side
  c = mix(c, uPale, 0.6 * step(limb, 0.2) * smoothstep(0.0, 0.25, day));
  writeFar(c, clamp(light, uDark, 0.86));
}
`;

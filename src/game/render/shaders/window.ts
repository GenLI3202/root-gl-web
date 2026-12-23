/** What is seen through the ways between universes, and how a way reads it. */
import { COMMON_GLSL } from "./common";

/** Fills the screen at the far end of the picture. */
export const BACKDROP_VERTEX = /* glsl */ `
varying vec2 vAt;
void main() {
  vAt = position.xy;
  gl_Position = vec4(position.xy, 1.0, 1.0);
}
`;

/** The way the eye looks through a pixel, and the stars it meets there. */
const SKYWARD_GLSL = /* glsl */ `
uniform vec2 uTanHalf;
uniform mat3 uTurn;
varying vec2 vAt;
vec3 wayOf() {
  return normalize(uTurn * vec3(vAt * uTanHalf, -1.0));
}

/* A star to a cell of the sky, a few of them sparks. */
vec3 starry(vec3 c, vec3 d, float amount) {
  vec2 q = vec2(atan(d.z, d.x) * 26.0 * max(sqrt(1.0 - d.y * d.y), 0.15), d.y * 30.0);
  float h = hash21(floor(q));
  vec2 off = abs(fract(q) - 0.5 - 0.62 * (vec2(fract(h * 5.0), fract(h * 9.0)) - 0.5));
  float spark = step(off.x * off.y, 0.0007) * step(length(off), 0.2) * step(0.93, fract(h * 31.0));
  return mix(c, vec3(1.0, 0.97, 0.9), amount * step(0.76, h) * max(step(length(off), 0.02 + 0.045 * fract(h * 71.0)), spark));
}
`;

/** The ground of a universe behind its set: for all but home. */
export const GROUND_FRAGMENT = /* glsl */ `
layout(location = 0) out highp vec4 outColor;
${COMMON_GLSL}
${SKYWARD_GLSL}
uniform vec3 uTop;
uniform vec3 uLow;
uniform float uStars;
void main() {
  vec3 c = mix(uLow, uTop, smoothstep(0.0, 1.0, vAt.y * 0.5 + 0.5));
  outColor = vec4(uStars > 0.0 ? starry(c, wayOf(), uStars) : c, 0.25);
}
`;

/**
 * Home as it is seen from elsewhere: the printed night with its clouds of dots, the orbits lying
 * in their plane and the burning sun, each where it is, so that all of it moves as one passes.
 */
export const HOME_FRAGMENT = /* glsl */ `
layout(location = 0) out highp vec4 outColor;
${COMMON_GLSL}
${SKYWARD_GLSL}
uniform vec3 uTop;
uniform vec3 uLow;
uniform vec3 uGas;
uniform vec3 uHot;
uniform vec3 uString;
uniform vec3 uFire[4];
uniform float uOrbits[9];
uniform float uSun;
uniform float uTime;
uniform float uDot;
uniform vec3 uEye;

float broad(vec3 d) {
  return noise2(d.xz * 2.3 + d.y * 1.7 + 5.0) * 0.6 + noise2(d.zy * 4.7 + d.x * 2.0) * 0.4;
}

/* The sun: how hot the fire is at a point "away" radii from its middle, "a" round it. */
vec3 sunAt(vec3 c, float away, float a) {
  float beat = floor(uTime * 8.0) / 8.0;
  float flame = noise2(vec2(a * 7.0, away * 3.0 - beat * 1.6)) * 0.6
    + noise2(vec2(a * 17.0, away * 6.0 - beat * 2.4)) * 0.4;
  float heat = 1.36 - away + 0.42 * (flame - 0.5);
  if (heat > 0.0) c = uFire[0];
  if (heat > 0.07) c = uFire[1];
  if (heat > 0.17) c = uFire[2];
  if (heat > 0.3 && flame > 0.42) c = uFire[3];
  return c;
}

void main() {
  vec3 d = wayOf();
  vec2 px = gl_FragCoord.xy;
  vec3 c = mix(uLow, uTop, smoothstep(0.0, 1.0, vAt.y * 0.5 + 0.5));
  float gas = broad(d);
  c = mix(c, mix(c, uGas, 0.7), halftone(px, uDot, 0.2618, smoothstep(0.5, 0.68, gas)));
  c = mix(c, uHot, halftone(px, uDot, 0.2618, smoothstep(0.66, 0.84, gas)));
  c = starry(c, d, 1.0);
  // Where the ray meets the plane of the planets
  float t = -uEye.y / d.y;
  float r = length(uEye.xz + d.xz * t);
  float w = max(fwidth(r) * 0.8, 0.05);
  if (t > 0.0) {
    for (int i = 0; i < 9; i++) c = mix(c, uString, 1.0 - smoothstep(w * 0.6, w * 1.2, abs(r - uOrbits[i])));
  }
  float near = -dot(uEye, d);
  if (near > 0.0) {
    vec3 miss = uEye + d * near;
    vec3 side = normalize(cross(d, vec3(0.0, 1.0, 0.0)));
    c = sunAt(c, length(miss) / uSun, atan(dot(miss, cross(side, d)), dot(miss, side)));
  }
  outColor = vec4(c, 0.25);
}
`;

/**
 * Reading the picture of the other universe: it is drawn from the very camera this one is, so
 * the point behind a pixel is the pixel itself. `uSquare` is the side of its square pixels.
 */
export const BEYOND_GLSL = /* glsl */ `
uniform sampler2D uWindow;
uniform float uSquare;
uniform vec3 uPaper;
vec3 beyond() {
  vec2 p = gl_FragCoord.xy;
  if (uSquare > 1.5) {
    vec4 there = texelFetch(uWindow, ivec2((floor(p / uSquare) + 0.5) * uSquare), 0);
    if (there.a > 0.0) return there.rgb;
  }
  return texelFetch(uWindow, ivec2(p), 0).rgb * uPaper;
}
`;

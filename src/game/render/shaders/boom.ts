/** The flat layers behind a dunk print: clouds of round puffs, and white splinters of light. */

/** Most puffs one cloud is made of. */
export const MAX_LOBES = 18;

/**
 * A cloud: puffs drawn one over the other, from the rim to the heart. Its outline is heavy; inside
 * it each puff only shows the arc that bulges over the ones behind, and its shade is dots.
 */
export const CLOUD_BODY = /* glsl */ `
uniform vec3 uLobes[${MAX_LOBES}];
uniform vec3 uFill;
uniform vec3 uInk;
uniform float uLine;
uniform float uPitch;
uniform float uSeed;
float puffNoise(float a, float seed) {
  return sin(a * 3.0 + seed * 4.7) * 0.5 + sin(a * 7.0 + seed * 2.3) * 0.3 + sin(a * 13.0 + seed) * 0.2;
}
vec4 layer(vec2 uv) {
  vec2 p = (uv - 0.5) * 2.0;
  float inside = -1e3;
  float own = 0.0;
  vec2 at = vec2(0.0);
  vec2 way = vec2(1.0, 0.0);
  float size = 1.0;
  float found = 0.0;
  for (int i = 0; i < ${MAX_LOBES}; i++) {
    vec3 lobe = uLobes[i];
    if (lobe.z <= 0.001) continue;
    vec2 q = p - lobe.xy;
    float wave = puffNoise(atan(q.y, q.x), float(i) + uSeed);
    float d = lobe.z * (1.0 + 0.035 * wave) - length(q);
    inside = max(inside, d);
    if (d > 0.0) {
      own = d;
      at = q / lobe.z;
      way = normalize(lobe.xy + vec2(0.02, -0.03));
      size = lobe.z;
      found = 1.0;
    }
  }
  if (inside < 0.0) return vec4(0.0);
  float line = uLine * (0.85 + 0.3 * puffNoise(p.x * 5.0 + p.y * 3.0, uSeed));
  if (inside < line * 1.25) return vec4(uInk, 1.0);
  vec2 q = normalize(at + 1e-5);
  float bulge = smoothstep(0.25, 0.95, dot(q, way));
  if (found > 0.5 && own < line * 1.1 * bulge) return vec4(uInk, 1.0);
  // Shade gathers low on each puff and along the low side of the whole cloud
  float low = dot(at, vec2(0.45, -0.89));
  float shade = clamp(low * 1.2 - 0.34, 0.0, 1.0) * smoothstep(0.02, 0.2, size);
  shade = max(shade, 0.55 * smoothstep(0.16, 0.02, inside) * smoothstep(0.1, 0.5, low));
  vec2 cell = mat2(0.7071, -0.7071, 0.7071, 0.7071) * p / uPitch;
  float dotted = step(length(fract(cell) - 0.5), 0.6 * sqrt(clamp(shade, 0.0, 1.0)) * 0.78);
  return vec4(mix(uFill, uInk, dotted * step(0.03, shade)), 1.0);
}
`;

/**
 * Splinters of white light round the hoop: each starts as a point, widens, breaks sideways once
 * as lightning does, and either runs on past the frame or ends in a point again.
 */
export const FLASH_BODY = /* glsl */ `
uniform vec3 uFill;
uniform vec3 uInk;
uniform float uSize;
uniform float uInner;
uniform float uReach;
uniform float uWidth;
uniform float uCount;
uniform float uGrow;
uniform float uSeed;
uniform float uLine;
float fhash(float a, float b) {
  return fract(sin(a * 127.1 + b * 311.7) * 43758.5453);
}
vec4 layer(vec2 uv) {
  vec2 p = (uv - 0.5) * uSize;
  float k = (atan(p.y, p.x) / 6.2831853 + 0.5) * uCount;
  float i = floor(k);
  float seed = uSeed;
  if (fhash(i, seed) > 0.86) return vec4(0.0);
  float turn = (i + 0.5 + (fhash(i, seed + 1.0) - 0.5) * 0.4) / uCount;
  float a = (turn - 0.5) * 6.2831853;
  vec2 dir = vec2(cos(a), sin(a));
  float u = dot(p, dir);
  float v = dot(p, vec2(-dir.y, dir.x));
  float from = uInner * (0.8 + 0.7 * fhash(i, seed + 2.0));
  float len = uReach * (0.35 + 0.65 * fhash(i, seed + 3.0)) * uGrow;
  float s = (u - from) / max(len, 1e-3);
  if (s < 0.0 || s > 1.0) return vec4(0.0);
  float w = uWidth * (0.4 + 0.6 * fhash(i, seed + 4.0)) * (0.4 + 0.6 * uGrow);
  float side = fhash(i, seed + 5.0) > 0.5 ? 1.0 : -1.0;
  float crack = 0.42 + 0.16 * fhash(i, seed + 6.0);
  float closing = fhash(i, seed + 7.0) > 0.45 ? 1.0 : 0.0;
  float half_ = w * s / crack;
  if (s > crack) {
    v -= side * w * 0.75;
    float rest = (s - crack) / (1.0 - crack);
    half_ = mix(w * (0.55 + 1.1 * rest), w * 0.8 * (1.0 - rest), closing);
  }
  float d = half_ - abs(v);
  if (closing < 0.5) d = min(d, (1.0 - s) * len);
  if (d < 0.0) return vec4(0.0);
  return vec4(d < uLine ? uInk : uFill, 1.0);
}
`;

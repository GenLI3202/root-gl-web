/** Noise, dots and anti-aliased steps every pass of the comic draws with. */
export const COMMON_GLSL = /* glsl */ `
float hash11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec3 hash33(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yxx) * p.zyx);
}

float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1, 0)), f.x),
             mix(hash21(i + vec2(0, 1)), hash21(i + vec2(1, 1)), f.x), f.y);
}

/* Coverage of a dot screen: amount 0 leaves the paper bare, 1 prints solid. */
float halftone(vec2 px, float pitch, float angle, float amount) {
  float c = cos(angle);
  float s = sin(angle);
  vec2 q = mat2(c, -s, s, c) * px / pitch;
  float d = length(fract(q) - 0.5);
  float r = sqrt(clamp(amount, 0.0, 1.0)) * 0.72;
  float aa = 0.75 / pitch;
  return smoothstep(r + aa, r - aa, d) * step(0.004, amount);
}

float aastep(float edge, float x) {
  float w = fwidth(x) * 0.7 + 1e-5;
  return smoothstep(edge - w, edge + w, x);
}
`;

/** Value noise in three dimensions, for what is drawn on or round a body. */
export const NOISE3_GLSL = /* glsl */ `
float hash31(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

float noise3(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = mix(mix(hash31(i), hash31(i + vec3(1, 0, 0)), f.x),
                mix(hash31(i + vec3(0, 1, 0)), hash31(i + vec3(1, 1, 0)), f.x), f.y);
  float b = mix(mix(hash31(i + vec3(0, 0, 1)), hash31(i + vec3(1, 0, 1)), f.x),
                mix(hash31(i + vec3(0, 1, 1)), hash31(i + vec3(1, 1, 1)), f.x), f.y);
  return mix(a, b, f.z);
}

float fbm3(vec3 p) {
  float v = 0.0;
  float w = 0.5;
  for (int i = 0; i < 5; i++) {
    v += w * noise3(p);
    p = p * 2.03 + 11.7;
    w *= 0.5;
  }
  return v;
}
`;

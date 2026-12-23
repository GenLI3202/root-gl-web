/**
 * Painters of the planets with a ground. Channels as in `planet-gas.ts`, but b is the distance
 * to the nearest line the pen draws (the rim of a crater, a crack), in radians.
 */
export const MERCURY_PAINTER = /* glsl */ `
vec4 paint(vec3 d) {
  float height = 0.022 * fbm(d * 5.0 + 1.0, 4);
  vec3 s = stir(stir(d, vec3(2.0), 0.12, 1.0), vec3(4.0), 0.05, 2.0);
  float tone = 0.56 + 0.42 * fbm(s * 1.9 + 4.0, 4);
  float rim = 1.0;
  float dust = -1.0;
  for (int i = 0; i < 84; i++) {
    float n = float(i);
    float radius = 0.36 * pow(n * 0.7 + 1.0, -0.66);
    crater(d, scatter(n, 4.0), radius, height, rim, tone);
  }
  for (int i = 0; i < 6; i++) {
    vec3 at = scatter(float(i), 21.0);
    float radius = 0.045 + 0.016 * float(i % 3);
    dust = max(dust, splash(d, at, radius, float(i)));
    crater(d, at, radius, height, rim, tone);
  }
  return vec4(tone, coverOf(dust, -1.0), rim, height);
}
`;

export const MARS_PAINTER = /* glsl */ `
float patchAt(vec3 d, float lon, float lat, vec2 size) {
  vec2 q = from(d, lon, lat) / size;
  return exp(-dot(q, q));
}

float segment(vec2 p, vec2 a, vec2 b) {
  vec2 ab = b - a;
  return length(p - a - ab * clamp(dot(p - a, ab) / dot(ab, ab), 0.0, 1.0));
}

void volcano(vec3 d, vec3 at, float radius, inout float height, inout float rim, inout float tone) {
  float x = length(d - at) / radius;
  if (x > 1.5) return;
  x *= 1.0 + 0.05 * noised(d * 14.0).x;
  height += radius * (0.75 * smoothstep(1.0, 0.1, x) + 0.16 * smoothstep(1.06, 0.98, x));
  tone = mix(tone, 0.86 - 0.12 * step(0.5, fract(x * 3.4)), smoothstep(1.03, 0.99, x));
  height -= radius * 0.3 * smoothstep(0.2, 0.13, x);
  tone -= 0.4 * smoothstep(0.19, 0.17, x);
  rim = min(rim, min(abs(x - 1.02), abs(x - 0.18)) * radius);
}

/* The dark plains of the south, the dark horn at the equator, the northern sea of sand. */
float plains(vec3 s) {
  float dark = 0.75 * patchAt(s, 68.0, 8.0, vec2(0.17, 0.34));
  dark += 0.62 * patchAt(s, 20.0, -14.0, vec2(0.55, 0.12));
  dark += 0.6 * patchAt(s, 130.0, -24.0, vec2(0.6, 0.15));
  dark += 0.62 * patchAt(s, -30.0, 46.0, vec2(0.3, 0.2));
  dark += 0.55 * patchAt(s, -140.0, -32.0, vec2(0.55, 0.15));
  return dark + 0.5 * patchAt(s, -60.0, -30.0, vec2(0.4, 0.13));
}

/* The long canyon, a main trench with side valleys: the distance to its edge. */
float canyon(vec3 d) {
  vec2 p = from(stir(stir(d, vec3(9.0), 0.016, 5.0), vec3(26.0), 0.005, 8.0), -68.0, -9.0);
  float width = 0.04 * smoothstep(0.62, 0.05, abs(p.x)) + 0.004;
  float cut = segment(p, vec2(-0.5, 0.05), vec2(0.5, -0.03)) - width;
  cut = min(cut, segment(p, vec2(-0.16, 0.085), vec2(0.17, 0.075)) - width * 0.5);
  cut = min(cut, segment(p, vec2(0.5, -0.03), vec2(0.72, 0.2)) - 0.016);
  return min(cut, segment(p, vec2(-0.5, 0.05), vec2(-0.62, 0.0)) - 0.02);
}

vec4 paint(vec3 d) {
  vec3 s = stir(stir(d, vec3(2.4), 0.09, 1.0), vec3(6.0), 0.03, 7.0);
  s = stir(s, vec3(15.0), 0.009, 3.0);
  float lat = latOf(d) * 180.0 / PI;
  float tone = 0.66 + 0.32 * fbm(s * 1.7 + 9.0, 4);
  tone -= plains(s) * (1.15 + 0.5 * fbm(s * 7.0, 3));
  tone += 0.3 * patchAt(s, 70.0, -42.0, vec2(0.24, 0.17));
  tone += 0.2 * patchAt(s, -110.0, 5.0, vec2(0.5, 0.4));
  float height = 0.016 * fbm(d * 7.0, 4);
  float rim = 1.0;
  for (int i = 0; i < 24; i++) {
    vec3 at = scatter(float(i), 11.0);
    if (at.y > 0.2 && i > 3) continue;
    crater(d, at, 0.13 * pow(float(i) * 0.6 + 1.0, -0.5), height, rim, tone);
  }
  volcano(d, place(-134.0, 18.0), 0.2, height, rim, tone);
  volcano(d, place(-112.0, 10.0), 0.09, height, rim, tone);
  volcano(d, place(-113.0, -1.0), 0.085, height, rim, tone);
  volcano(d, place(-121.0, -10.0), 0.09, height, rim, tone);
  float cut = canyon(d);
  height -= 0.07 * smoothstep(0.012, -0.03, cut);
  rim = cut < 0.0 ? 1.0 : min(rim, cut + 0.01);
  // Ice at the poles, wound into a spiral by the wind
  float wind = 1.1 * sin(3.0 * (lonOf(d) + (90.0 - abs(lat)) * 0.16)) + 2.2 * fbm(d * 7.0, 3);
  float ice = max(lat - 77.0 + wind, -lat - 82.0 + wind) / 14.0;
  height += 0.02 * smoothstep(-0.05, 0.1, ice);
  return vec4(tone, coverOf(-cut * 9.0, ice), rim, height);
}
`;

export const PLUTO_PAINTER = /* glsl */ `
/* The pale plain: two lobes that run together to a point. */
float heart(vec2 p) {
  p.x = abs(p.x);
  float lobe = 0.29 - length(p - vec2(0.235, 0.14));
  vec2 tip = vec2(0.0, -0.46);
  float wedge = -dot(p - tip, normalize(vec2(1.0, -0.86)));
  wedge = min(wedge, 0.19 - p.y);
  return max(lobe, min(wedge, 0.46 - p.x));
}

/* Cells of slowly turning ice: the distance to the crack between two of them. */
float cracks(vec2 p) {
  vec2 cell = floor(p);
  float first = 9.0;
  float second = 9.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 c = cell + vec2(i, j);
      float r = length(c + 0.2 + 0.6 * hash3(vec3(c, 5.0)).xy - p);
      second = min(second, max(first, r));
      first = min(first, r);
    }
  }
  return second - first;
}

vec4 paint(vec3 d) {
  vec3 s = stir(stir(d, vec3(2.6), 0.08, 1.0), vec3(7.0), 0.022, 7.0);
  float lat = latOf(s) * 180.0 / PI;
  float tone = 0.62 + 0.24 * fbm(s * 2.4 + 3.0, 5) + 0.14 * smoothstep(35.0, 70.0, lat);
  float band = exp(-pow((lat + 4.0) / 17.0, 2.0));
  tone -= band * (0.32 + 0.8 * smoothstep(-0.25, 0.35, fbm(s * 2.0 + 14.0, 3)));
  float height = 0.014 * fbm(d * 7.0, 4);
  float rim = 1.0;
  for (int i = 0; i < 46; i++) {
    float radius = 0.17 * pow(float(i) * 0.6 + 1.0, -0.55);
    crater(d, scatter(float(i), 31.0), radius, height, rim, tone);
  }
  vec2 p = from(stir(d, vec3(8.0), 0.014, 2.0), 0.0, 14.0);
  p = mat2(0.97, 0.24, -0.24, 0.97) * p * 0.92;
  float pale = heart(p);
  if (pale > -0.03) {
    height = mix(height, -0.03, smoothstep(-0.02, 0.01, pale));
    float line = p.x < 0.06 ? cracks(p * 15.0 + 3.0) / 30.0 + 0.004 : 1.0;
    rim = pale > 0.0 ? line : min(rim, 0.012 - pale);
  }
  return vec4(tone, coverOf(pale * 5.0, -1.0), rim, height);
}
`;

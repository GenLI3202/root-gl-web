/** What every painter of a planet draws with: noise with its slope, stirring, craters, covers. */
export const PAINTER_GLSL = /* glsl */ `
const float PI = 3.14159265;

vec3 hash3(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yxx) * p.zyx);
}

float hash1(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

/* Smooth noise, -1..1, and its slope. */
vec4 noised(vec3 x) {
  vec3 i = floor(x);
  vec3 f = x - i;
  vec3 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  vec3 du = 30.0 * f * f * (f * (f - 2.0) + 1.0);
  float a = hash1(i);
  float b = hash1(i + vec3(1, 0, 0));
  float c = hash1(i + vec3(0, 1, 0));
  float d = hash1(i + vec3(1, 1, 0));
  float e = hash1(i + vec3(0, 0, 1));
  float g = hash1(i + vec3(1, 0, 1));
  float h = hash1(i + vec3(0, 1, 1));
  float k = hash1(i + vec3(1, 1, 1));
  float k1 = b - a;
  float k2 = c - a;
  float k3 = e - a;
  float k4 = a - b - c + d;
  float k5 = a - c - e + h;
  float k6 = a - b - e + g;
  float k7 = b - a + c - d + e - g - h + k;
  float v = a + k1 * u.x + k2 * u.y + k3 * u.z + k4 * u.x * u.y + k5 * u.y * u.z
    + k6 * u.z * u.x + k7 * u.x * u.y * u.z;
  vec3 s = du * vec3(k1 + k4 * u.y + k6 * u.z + k7 * u.y * u.z,
                     k2 + k5 * u.z + k4 * u.x + k7 * u.z * u.x,
                     k3 + k6 * u.x + k5 * u.y + k7 * u.x * u.y);
  return vec4(v * 2.0 - 1.0, s * 2.0);
}

const mat3 TURN = mat3(0.0, 0.8, 0.6, -0.8, 0.36, -0.48, -0.6, -0.48, 0.64);

/* Layered noise, about -1..1; every layer is turned, so no grid shows. */
float fbm(vec3 p, int layers) {
  float v = 0.0;
  float w = 0.55;
  for (int i = 0; i < layers; i++) {
    v += w * noised(p).x;
    p = TURN * p * 2.03 + 7.1;
    w *= 0.5;
  }
  return v;
}

/* Carries a place along the eddies of a noise: things stirred so are folded, never blurred. */
vec3 stir(vec3 d, vec3 freq, float amount, float seed) {
  vec3 slope = noised(TURN * (d * freq) + seed).yzw * TURN;
  return normalize(d + cross(d, slope * freq / max(freq.x, freq.y)) * amount);
}

vec3 around(vec3 d, float angle) {
  float c = cos(angle);
  float s = sin(angle);
  return vec3(c * d.x + s * d.z, d.y, c * d.z - s * d.x);
}

/* The direction at a longitude and a latitude in degrees. */
vec3 place(float lon, float lat) {
  vec2 a = vec2(lon, lat) * PI / 180.0;
  return vec3(cos(a.y) * cos(a.x), sin(a.y), -cos(a.y) * sin(a.x));
}

float lonOf(vec3 d) {
  return atan(-d.z, d.x);
}

float latOf(vec3 d) {
  return asin(clamp(d.y, -1.0, 1.0));
}

/* East and north of a place, in radians, for a mark drawn round it. */
vec2 from(vec3 d, float lon, float lat) {
  float east = lonOf(d) - lon * PI / 180.0;
  east -= 2.0 * PI * floor(east / (2.0 * PI) + 0.5);
  return vec2(east * cos(lat * PI / 180.0), latOf(d) - lat * PI / 180.0);
}

/* A place scattered at random on the ball. */
vec3 scatter(float i, float seed) {
  vec3 r = hash3(vec3(i * 1.37 + 0.5, seed, i * 0.73 + 9.0));
  float y = r.x * 2.0 - 1.0;
  float a = r.y * 2.0 * PI;
  return vec3(sqrt(1.0 - y * y) * cos(a), y, sqrt(1.0 - y * y) * sin(a));
}

/* The two layers over the ground: "mark" and "cap" are how far inside each a place is. */
float coverOf(float mark, float cap) {
  return 0.5 + max(0.0, 0.2 + mark) - max(0.0, 0.2 + cap);
}

/*
 * A crater over whatever is there: a bowl, a raised rim, and an apron of what it threw out.
 * "rim" keeps the distance to the nearest rim that has not been covered by a later one.
 */
void crater(vec3 d, vec3 at, float radius, inout float height, inout float rim, inout float tone) {
  float x = length(d - at) / radius;
  if (x > 2.6) return;
  x *= 1.0 + 0.07 * noised(d * (2.2 / radius) + at * 9.0).x;
  float inside = smoothstep(1.12, 0.86, x);
  float floorAt = smoothstep(0.45, 1.0, x) - 1.0;
  float peak = 0.45 * smoothstep(0.24, 0.0, x) * step(0.12, radius);
  height = mix(height, (floorAt * 0.75 + peak) * radius, inside);
  height += radius * 0.34 * exp(-pow((x - 1.0) / 0.2, 2.0));
  tone = mix(tone, tone * 0.55 + 0.12, inside * 0.7);
  tone += 0.16 * exp(-pow((x - 1.12) / 0.2, 2.0));
  float away = abs(x - 1.0) * radius;
  rim = x < 1.0 ? away : min(rim, away);
}

/* How far inside the splash of pale dust round a fresh crater a place is. */
float splash(vec3 d, vec3 at, float radius, float seed) {
  float away = length(d - at);
  vec3 side = normalize(cross(at, vec3(0.31, 0.9, 0.2)));
  vec3 q = d - at * dot(d, at);
  vec2 way = normalize(vec2(dot(q, side), dot(q, cross(at, side))) + 1e-5);
  float spoke = noised(vec3(way * 3.1, seed)).x + 0.6 * noised(vec3(way * 8.0, seed + 5.0)).x;
  float reach = radius * (1.35 + 3.4 * pow(clamp(spoke * 0.6 + 0.4, 0.0, 1.0), 2.5));
  return (reach - away) * 4.0;
}
`;

/**
 * Painters of the planets that are all weather. Each writes, for a direction on the ball,
 * r = tone of the ground (0 dark .. 1 light), g = covers (see coverOf), b = the coordinate that
 * runs across the wind, along which pen strokes lie, a = height.
 */
export const JUPITER_PAINTER = /* glsl */ `
float belt(float lat, float middle, float reach, float soft) {
  return 1.0 - smoothstep(reach - soft, reach + soft, abs(lat - middle));
}

/* Belts are dark and zones light; the edges are where the winds shear. */
float belts(float lat) {
  float a = lat * 180.0 / PI;
  float t = 0.86;
  t -= 0.62 * belt(a, 12.5, 5.2, 1.6);
  t -= 0.2 * belt(a, 15.5, 1.2, 0.8);
  t -= 0.3 * belt(a, 26.5, 2.3, 1.4);
  t -= 0.42 * belt(a, 36.0, 3.0, 1.6);
  t -= 0.2 * belt(a, 45.0, 2.0, 1.5);
  t -= 0.12 * belt(a, 0.5, 1.3, 1.0);
  t -= 0.52 * belt(a, -11.5, 4.4, 1.4);
  t -= 0.26 * belt(a, -16.0, 1.6, 0.9);
  t -= 0.36 * belt(a, -31.5, 2.2, 1.3);
  t -= 0.28 * belt(a, -40.0, 2.8, 1.8);
  t -= 0.34 * smoothstep(50.0, 62.0, abs(a)) + 0.2 * smoothstep(66.0, 78.0, abs(a));
  return t;
}

vec4 paint(vec3 d) {
  // The great storm: the winds part round it, and turn inside it
  vec2 q = from(d, 40.0, -22.0) / vec2(0.32, 0.165);
  float r = length(q);
  float calm = smoothstep(0.9, 2.2, r);
  vec3 s = d;
  if (r > 1.0) {
    float lat = -22.0 * PI / 180.0 + q.y * 0.165 * (1.0 - 1.0 / (r * r));
    float k = smoothstep(3.2, 1.6, r);
    s = place(lonOf(d) * 180.0 / PI, mix(latOf(d), lat, k) * 180.0 / PI);
  }
  // Its wake along the belt is the most torn part of the sky
  float wake = smoothstep(0.9, 1.6, q.x) * smoothstep(6.5, 3.0, q.x);
  wake *= smoothstep(1.8, 0.4, abs(q.y - 0.5));
  float rough = calm * (1.0 + 1.3 * wake);
  for (int i = 0; i < 4; i++) {
    s = stir(s, vec3(5.0, 10.0, 5.0), 0.0075 * rough, float(i) * 0.21 + 3.0);
  }
  for (int i = 0; i < 5; i++) {
    s = stir(s, vec3(13.0, 22.0, 13.0), 0.0036 * rough, float(i) * 0.17 + 11.0);
  }
  for (int i = 0; i < 4; i++) {
    s = stir(s, vec3(34.0, 48.0, 34.0), 0.0013 * rough, float(i) * 0.13 + 29.0);
  }
  float lat = latOf(s);
  float tone = belts(lat);
  tone += 0.1 * noised(vec3(s.x * 1.6, lat * 34.0, s.z * 1.6)).x;
  tone += 0.09 * fbm(s * vec3(4.0, 30.0, 4.0) + 2.0, 3);
  // Festoons: dark plumes trailing from the north belt into the bright equator
  float lon = lonOf(s);
  float hang = (7.5 - lat * 180.0 / PI) / 7.0;
  float plume = noised(vec3(cos(lon + hang * 0.24), sin(lon + hang * 0.24), 0.3) * 5.5).x;
  plume = smoothstep(0.24, 0.5, plume) * smoothstep(1.0, 0.3, hang) * smoothstep(-0.1, 0.2, hang);
  tone -= 0.42 * plume;

  tone = mix(0.93, tone, smoothstep(1.02, 1.32, r));
  float turn = r + 0.05 * noised(vec3(q * 2.6, 1.0)).x;
  float flow = r < 1.06 ? turn * 0.16 : lat;
  float ovals = -1.0;
  for (int i = 0; i < 9; i++) {
    float at = -170.0 + float(i) * 41.0 + 14.0 * hash1(vec3(float(i), 3.0, 8.0));
    float size = 0.5 + 0.6 * hash1(vec3(float(i), 7.0, 1.0));
    vec2 o = from(s, at, i < 6 ? -35.5 : 41.0) / (vec2(0.062, 0.036) * size);
    ovals = max(ovals, (1.0 - length(o)) * 0.5);
  }
  return vec4(tone, coverOf((1.0 - turn) * 0.62, ovals), flow, 0.0);
}
`;

export const SATURN_PAINTER = /* glsl */ `
vec4 paint(vec3 d) {
  vec3 s = d;
  for (int i = 0; i < 4; i++) s = stir(s, vec3(4.0, 13.0, 4.0), 0.0042, float(i) * 0.3 + 5.0);
  for (int i = 0; i < 3; i++) s = stir(s, vec3(17.0, 34.0, 17.0), 0.0016, float(i) * 0.2 + 15.0);
  float lat = latOf(s);
  float a = lat * 180.0 / PI;
  float tone = 0.8 - 0.3 * smoothstep(18.0, 62.0, abs(a));
  tone += 0.17 * noised(vec3(0.5, lat * 7.0 + 3.0, 0.5)).x;
  tone += 0.16 * noised(vec3(3.5, lat * 19.0, 1.5)).x;
  tone += 0.07 * noised(vec3(s.x * 1.2, lat * 48.0, s.z * 1.2)).x;
  tone -= 0.2 * (1.0 - smoothstep(1.0, 3.0, abs(abs(a - 1.0) - 14.0)));
  // Six straight winds round the north pole
  float away = PI / 2.0 - latOf(d);
  float sector = mod(lonOf(d), PI / 3.0) - PI / 6.0;
  float six = d.y > 0.0 ? 1.0 - away * cos(sector) / 0.27 : -1.0;
  return vec4(tone, coverOf(six * 0.4, -1.0), lat, 0.0);
}
`;

export const URANUS_PAINTER = /* glsl */ `
vec4 paint(vec3 d) {
  vec3 s = d;
  for (int i = 0; i < 4; i++) s = stir(s, vec3(3.0, 7.0, 3.0), 0.009, float(i) * 0.3 + 45.0);
  float lat = latOf(s);
  float a = lat * 180.0 / PI;
  float tone = 0.42 + 0.3 * smoothstep(-70.0, 50.0, a);
  tone += 0.16 * noised(vec3(1.5, lat * 4.2 + 1.0, 0.5)).x;
  tone += 0.05 * noised(vec3(s.x * 1.5, lat * 26.0, s.z * 1.5)).x;
  // A bright hood over one pole, and a few small bright clouds
  float hood = (a - 47.0) / 60.0 + 0.012 * noised(s * 9.0).x;
  float wisps = noised(vec3(s.x * 5.0, lat * 34.0, s.z * 5.0)).x - 0.86;
  wisps += 0.2 * exp(-pow((a - 27.0) / 7.0, 2.0));
  return vec4(tone, coverOf(hood, wisps), lat, 0.0);
}
`;

export const NEPTUNE_PAINTER = /* glsl */ `
vec4 paint(vec3 d) {
  vec2 q = from(d, 40.0, -21.0) / vec2(0.3, 0.15);
  float r = length(q);
  vec3 s = d;
  if (r > 1.0) {
    float bent = -21.0 * PI / 180.0 + q.y * 0.15 * (1.0 - 1.0 / (r * r));
    float k = smoothstep(3.4, 1.5, r);
    s = place(lonOf(d) * 180.0 / PI, mix(latOf(d), bent, k) * 180.0 / PI);
  }
  float rough = smoothstep(0.8, 2.0, r);
  for (int i = 0; i < 5; i++) {
    s = stir(s, vec3(4.0, 9.0, 4.0), 0.012 * rough, float(i) * 0.25 + 61.0);
  }
  for (int i = 0; i < 4; i++) {
    s = stir(s, vec3(14.0, 26.0, 14.0), 0.0035 * rough, float(i) * 0.2 + 77.0);
  }
  float lat = latOf(s);
  float a = lat * 180.0 / PI;
  float tone = 0.52 + 0.3 * noised(vec3(0.7, lat * 5.0 + 0.4, 0.2)).x;
  tone += 0.13 * fbm(s * vec3(2.2, 16.0, 2.2), 3) - 0.24 * smoothstep(48.0, 78.0, abs(a));
  tone = mix(0.86, tone, smoothstep(1.0, 1.4, r));
  // White streaks of high cloud: under the storm, and in two belts
  float streak = fbm(vec3(s.x * 3.4, lat * 30.0, s.z * 3.4) + 5.0, 3);
  float where = 0.42 * exp(-pow((a + 33.0) / 6.0, 2.0)) + 0.3 * exp(-pow((a - 26.0) / 6.0, 2.0));
  where += 0.4 * exp(-pow((q.y + 1.35) / 0.32, 2.0)) * exp(-q.x * q.x * 0.9);
  float white = (streak + where - 0.72) * 0.8;
  float flow = r < 1.05 ? r * 0.15 : lat;
  return vec4(tone, coverOf((1.0 - r) * 0.6, r < 1.05 ? -1.0 : white), flow, 0.0);
}
`;

export const VENUS_PAINTER = /* glsl */ `
vec4 paint(vec3 d) {
  // The winds are fastest at the equator, so every stream is drawn out into a sideways V
  float lat = latOf(d);
  vec3 s = around(d, 2.3 * pow(abs(lat), 1.25) + 0.5 * noised(d * 1.4 + 3.0).x);
  for (int i = 0; i < 5; i++) s = stir(s, vec3(2.4, 3.8, 2.4), 0.036, float(i) * 0.22 + 91.0);
  for (int i = 0; i < 5; i++) s = stir(s, vec3(7.0, 11.0, 7.0), 0.006, float(i) * 0.19 + 97.0);
  float wide = fbm(s * vec3(1.3, 4.2, 1.3) + 1.7, 3);
  float fine = fbm(s * vec3(2.6, 13.0, 2.6) + 8.0, 3);
  float tone = 0.58 + 0.52 * wide + 0.2 * fine - 0.12 * smoothstep(0.9, 1.4, abs(lat));
  return vec4(tone, 0.5, wide * 0.32 + s.y * 0.7, 0.0);
}
`;

export const CLOUD_PAINTER = /* glsl */ `
vec4 paint(vec3 d) {
  vec3 s = d;
  // Storms wind the cloud round them, one way north of the equator and the other way south
  for (int i = 0; i < 9; i++) {
    float lat = (i & 1) == 0 ? 44.0 - float(i) : -46.0 + float(i) * 2.0;
    vec3 at = place(-160.0 + float(i) * 39.0, lat);
    float away = length(s - at) / 0.36;
    if (away > 1.0) continue;
    float turn = 5.2 * pow(1.0 - away, 2.0) * sign(at.y);
    s = s * cos(turn) + cross(at, s) * sin(turn) + at * dot(at, s) * (1.0 - cos(turn));
  }
  for (int i = 0; i < 4; i++) s = stir(s, vec3(4.0, 6.0, 4.0), 0.02, float(i) * 0.2 + 33.0);
  float a = abs(latOf(d) * 180.0 / PI);
  float wet = 0.2 * exp(-pow(a / 8.0, 2.0)) + 0.26 * exp(-pow((a - 54.0) / 15.0, 2.0))
    - 0.24 * exp(-pow((a - 24.0) / 11.0, 2.0));
  float v = 0.95 * fbm(s * vec3(2.6, 6.4, 2.6) + 4.0, 3) + 0.16 * fbm(s * vec3(9.0, 19.0, 9.0), 3);
  return vec4(0.5 + (v + wet - 0.36) * 0.8, 0.5, 0.0, 0.0);
}
`;

/**
 * Painter of the Earth, from the outlines in `earth-shapes.ts`. Channels as in `planet-rock.ts`,
 * but b is how far out at sea a place is, in radians: the pen draws the water in lines along
 * the coasts, as old charts have it.
 */
export const EARTH_PAINTER = /* glsl */ `
uniform highp sampler2D tCoast;
uniform int uCoast;

/* How far inland a place is, in degrees; negative at sea. The coasts are closed outlines. */
float inland(vec2 p) {
  if (p.x < -169.0) p.x += 360.0;
  vec2 scale = vec2(max(cos(p.y * PI / 180.0), 0.05), 1.0);
  float best = 1e6;
  bool land = false;
  for (int i = 0; i < uCoast; i++) {
    vec4 e = texelFetch(tCoast, ivec2(i, 0), 0);
    vec2 ab = e.zw - e.xy;
    vec2 ap = p - e.xy;
    if ((e.y > p.y) != (e.w > p.y) && ap.x < ab.x * ap.y / ab.y) land = !land;
    ab *= scale;
    ap *= scale;
    vec2 off = ap - ab * clamp(dot(ap, ab) / max(dot(ab, ab), 1e-6), 0.0, 1.0);
    best = min(best, dot(off, off));
  }
  return sqrt(best) * (land ? 1.0 : -1.0);
}

float patchAt(vec2 p, float lon, float lat, float wide, float high) {
  vec2 q = (p - vec2(lon, lat)) / vec2(wide, high);
  return exp(-dot(q, q));
}

float range(vec2 p, vec2 a, vec2 b, float width) {
  vec2 k = vec2(cos(p.y * PI / 180.0), 1.0);
  vec2 ab = (b - a) * k;
  vec2 ap = (p - a) * k;
  float r = length(ap - ab * clamp(dot(ap, ab) / dot(ab, ab), 0.0, 1.0)) / width;
  return exp(-r * r);
}

float mountains(vec2 p) {
  float m = range(p, vec2(-125.0, 56.0), vec2(-107.0, 38.0), 5.0);
  m = max(m, range(p, vec2(-107.0, 38.0), vec2(-100.0, 20.0), 3.4));
  m = max(m, range(p, vec2(-77.0, 4.0), vec2(-77.0, -11.0), 2.8));
  m = max(m, range(p, vec2(-77.0, -11.0), vec2(-68.0, -20.0), 3.2));
  m = max(m, range(p, vec2(-68.5, -20.0), vec2(-71.5, -48.0), 2.4));
  m = max(m, range(p, vec2(73.0, 36.0), vec2(96.0, 30.0), 5.4));
  m = max(m, 0.9 * range(p, vec2(72.0, 41.0), vec2(96.0, 48.0), 3.0));
  m = max(m, 0.85 * range(p, vec2(32.0, 39.0), vec2(56.0, 32.0), 3.4));
  m = max(m, 0.8 * range(p, vec2(7.0, 45.5), vec2(15.0, 47.0), 1.8));
  m = max(m, 0.8 * range(p, vec2(36.0, 10.0), vec2(36.0, -8.0), 3.4));
  m = max(m, 0.7 * range(p, vec2(60.0, 66.0), vec2(58.0, 52.0), 1.8));
  m = max(m, 0.7 * range(p, vec2(8.0, 62.0), vec2(17.0, 68.0), 2.0));
  m = max(m, 0.7 * range(p, vec2(130.0, 64.0), vec2(158.0, 62.0), 4.0));
  return max(m, 0.65 * range(p, vec2(147.0, -20.0), vec2(148.0, -36.0), 1.8));
}

float drylands(vec2 p) {
  float s = patchAt(p, 2.0, 23.5, 17.0, 7.5) + patchAt(p, 24.0, 23.0, 14.0, 7.5);
  s += patchAt(p, 46.0, 24.0, 11.0, 8.0) + 0.9 * patchAt(p, 60.0, 38.0, 10.0, 6.5);
  s += 0.9 * patchAt(p, 100.0, 42.0, 13.0, 4.5) + 0.7 * patchAt(p, 84.0, 39.5, 7.0, 3.5);
  s += 1.1 * patchAt(p, 128.0, -25.0, 13.0, 7.0) + 0.8 * patchAt(p, 20.0, -24.0, 5.5, 6.0);
  s += 0.8 * patchAt(p, -111.0, 32.5, 6.5, 6.0) + 0.7 * patchAt(p, -69.0, -42.0, 4.0, 8.0);
  return s + 0.8 * patchAt(p, -70.0, -23.0, 2.4, 6.0);
}

float woods(vec2 p) {
  float wet = patchAt(p, -62.0, -4.0, 17.0, 11.0) + patchAt(p, 21.0, 0.0, 13.0, 7.5);
  wet += patchAt(p, 108.0, 5.0, 28.0, 15.0) + 0.75 * exp(-pow((p.y - 59.0) / 7.5, 2.0));
  return wet + 0.6 * patchAt(p, -80.0, 40.0, 8.0, 9.0);
}

/* How far inside the ice a place is: both polar seas, and the two great sheets on land. */
float ices(vec2 p, float shore, float rough) {
  float lat = p.y + 7.0 * rough;
  float ice = max((lat - 78.0) / 12.0, (-lat - 72.0) / 12.0);
  if (shore < 0.0) return ice;
  ice = max(ice, 0.25 * (1.0 - length((p - vec2(-41.0, 73.0)) / vec2(19.0, 11.5))));
  if (p.y < -62.0) ice = max(ice, 0.2 * (-p.y - 62.0) * min(shore, 1.0));
  return max(ice, (p.y - 74.0) / 14.0);
}

vec4 paint(vec3 d) {
  // The hand that draws a coast shakes a little: the outline is fetched from a stirred place
  vec3 s = stir(stir(d, vec3(9.0), 0.011, 2.0), vec3(24.0), 0.0042, 6.0);
  vec2 p = vec2(lonOf(s), latOf(s)) * 180.0 / PI;
  float shore = inland(p) + 0.35 * fbm(d * 30.0, 3);
  float rough = fbm(d * 6.0 + 2.0, 4);
  float peaks = mountains(p);
  float tone = 0.5 + shore * 0.045 - 0.1 * smoothstep(-2.0, -12.0, shore) * (0.5 + rough);
  float dry = -1.0;
  // The land rises out of the sea over a few steps of the map, so a coast is one clean edge
  float height = 0.012 * smoothstep(-0.9, 0.9, shore);
  if (shore > 0.0) {
    tone = 0.56 + 0.17 * smoothstep(0.35, 0.75, woods(p) + 0.6 * rough);
    tone += 0.42 * smoothstep(0.42, 0.95, peaks + 0.35 * rough);
    tone = min(tone, 0.5 + shore * 0.4);
    dry = min((drylands(p) + 0.45 * rough - 0.52) * 0.7, shore * 0.3);
    dry -= step(0.45, peaks) * 0.4;
    float hills = peaks * 0.05 * (0.7 + fbm(d * 16.0, 4)) + 0.012 * rough;
    height += hills * smoothstep(0.0, 1.6, shore);
  }
  return vec4(tone, coverOf(dry, ices(p, shore, rough)), -shore * PI / 180.0, height);
}
`;

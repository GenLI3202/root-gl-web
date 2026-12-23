/**
 * Ink outlines. A thing against the sky or well in front of another gets a heavy contour; where
 * two parts only touch, or a form turns hard, the line is thin. Near things are drawn with a
 * broad pen and far ones with a fine one, and no line keeps its weight for long.
 */
export const LINES_GLSL = /* glsl */ `
const float SKY_AWAY = 60000.0;

bool solidId(float id) {
  return id > 0.5 && id < 254.5;
}

/* What an outline needs of a point: its normal, id and distance; the sky is far away. */
vec4 formAt(vec2 uv) {
  vec4 a = texture2D(tAux, uv);
  if (a.b < 0.5) a.a = SKY_AWAY;
  return a;
}

/* Breadth of the pen for a thing "away" from the camera. */
float penAt(float away) {
  return uOrtho > 0.5 ? 1.0 : clamp(uPenReach / max(away, 0.01), 0.42, 2.1);
}

/* 0 no line between two points, 1 a thin one, 2 a contour. */
float lineBetween(vec4 a, vec4 b) {
  bool solidA = solidId(a.b);
  bool solidB = solidId(b.b);
  if (!solidA && !solidB) return 0.0;
  float gap = abs(a.a - b.a);
  float near = min(a.a, b.a);
  bool far = gap > 0.17 + near * 0.012;
  // Cord is too thin to carry a contour
  if (max(a.b, b.b) > 253.5 && (abs(a.b - 254.0) < 0.5 || abs(b.b - 254.0) < 0.5)) {
    return abs(a.b - b.b) > 0.5 ? 1.0 : 0.0;
  }
  if (abs(a.b - b.b) > 0.5) return far || !solidA || !solidB ? 2.0 : 1.0;
  if (gap > 0.3 + near * 0.05) return 1.0;
  vec3 na = vec3(a.rg, sqrt(max(0.0, 1.0 - dot(a.rg, a.rg))));
  vec3 nb = vec3(b.rg, sqrt(max(0.0, 1.0 - dot(b.rg, b.rg))));
  return step(0.42, 1.0 - dot(na, nb));
}

/* Share of a disk of radius r round a point that lies across a line, as the distance to it. */
float inside(float hits, float taps, float r) {
  return clamp(r * (1.0 - cos(3.14159265 * min(hits / taps, 0.5))) * 1.1 - 0.05, 0.0, 1.0);
}

/* How far the point is covered by ink, and how broad the contour is there, in pixels. */
vec2 inkEdge(vec2 uv) {
  vec4 a0 = formAt(uv);
  float base = uLineW * uPx;
  float reach = base * 1.6 * (uOrtho > 0.5 ? 1.2 : 2.3);
  float found = 0.0;
  float nearest = a0.a;
  for (int k = 0; k < 8; k++) {
    float ang = float(k) * 0.7853982 + 0.2;
    vec4 a = formAt(uv + vec2(cos(ang), sin(ang)) * reach / uRes);
    found = max(found, lineBetween(a0, a));
    if (solidId(a.b)) nearest = min(nearest, a.a);
  }
  if (found < 0.5) return vec2(0.0);
  float wobble = 0.72 + 0.62 * noise2(uv * uRes / (uPx * 23.0) + uSeed * 7.3);
  float dark = solidId(a0.b) ? 1.0 - texture2D(tInfo, uv).r : 0.4;
  float width = base * wobble * penAt(nearest) * mix(0.8, 1.25, dark);
  float bold = max(width * 1.5, 0.8 * uPx);
  float fine = max(width * 0.62, 0.6 * uPx);
  float boldHits = 0.0;
  float fineHits = 0.0;
  for (int k = 0; k < 16; k++) {
    float ang = float(k) * 0.3926991;
    vec2 way = vec2(cos(ang), sin(ang));
    boldHits += step(1.5, lineBetween(a0, formAt(uv + way * bold / uRes)));
    if ((k & 1) == 0) fineHits += step(0.5, lineBetween(a0, formAt(uv + way * fine / uRes)));
  }
  float ink = max(inside(boldHits, 16.0, bold), inside(fineHits, 8.0, fine) * 0.94);
  return vec2(ink, bold);
}
`;

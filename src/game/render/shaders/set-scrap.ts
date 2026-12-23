/** The scrapbook: papers that stand up out of an open book, and what holds them there. */
import { SET_FRAGMENT_GLSL, SET_VERTEX_GLSL } from "./set-common";

/** A sheet hinged at its foot: `hinge` is the middle of it, x z height and when it stands up. */
const HINGE_GLSL = /* glsl */ `
attribute vec4 hinge;
attribute vec4 at;
attribute vec4 sheet;
attribute vec3 paper;
attribute vec3 over;
varying vec4 vAt;
varying vec4 vSheet;
varying vec3 vPaper;
varying vec3 vOver;
varying float vUp;

/* It swings up past the upright and back, as a stiff page does. */
float swing(float late) {
  float t = clamp((uGrow - late) / 0.3, 0.0, 1.0);
  float back = t - 1.0;
  return 1.0 + 2.2 * back * back * back + 1.2 * back * back;
}

vec3 hinged(vec2 q, float lift) {
  vec2 out2 = normalize(hinge.xy);
  vec3 side = vec3(-out2.y, 0.0, out2.x);
  vec3 away = vec3(out2.x, 0.0, out2.y);
  // A lying thing never stands up; a hanging one comes down on its strings
  float lies = step(1.5, hinge.w);
  float hangs = step(2.5, sheet.x) * (1.0 - lies);
  float up = swing(lies > 0.5 ? 0.0 : hinge.w);
  vUp = lies > 0.5 ? step(0.55, uGrow) : hangs > 0.5 ? 1.0 : smoothstep(0.02, 0.1, up);
  float turn = (1.0 - (hangs > 0.5 ? 1.0 : up)) * 1.5707963;
  vec3 tall = lies > 0.5 ? away : vec3(0.0, cos(turn), 0.0) + away * sin(turn);
  vec3 face = lies > 0.5 ? vec3(0.0, 1.0, 0.0) : -away * cos(turn) + vec3(0.0, sin(turn), 0.0);
  float drop = hangs * (1.0 - up) * 700.0;
  return vec3(hinge.x, hinge.z + drop, hinge.y) + side * q.x + tall * q.y + face * lift;
}
`;

export const SHEET_VERTEX = /* glsl */ `
${SET_VERTEX_GLSL}
${HINGE_GLSL}
uniform vec3 uShadow;
void main() {
  vAt = at;
  vSheet = sheet;
  vPaper = paper;
  vOver = over;
  // The shadow is the same sheet a little lower, to the side, and behind
  project(drifted(hinged(at.xy + uShadow.xy, at.w + uShadow.z)));
}
`;

/** Something small on a sheet or on the page: `at` holds its place there, then its own corner. */
export const BIT_VERTEX = /* glsl */ `
${SET_VERTEX_GLSL}
${HINGE_GLSL}
void main() {
  vAt = at;
  vSheet = sheet;
  vPaper = paper;
  vOver = over;
  project(drifted(hinged(at.xy, 4.0)));
}
`;

/** Outline of a sheet: how far a point is inside it, in units. */
const OUTLINE_GLSL = /* glsl */ `
varying vec4 vAt;
varying vec4 vSheet;
varying vec3 vPaper;
varying vec3 vOver;
varying float vUp;

float peaks(float x, float half1, float tall, float seed) {
  float gap = half1 * 0.62;
  float k = x / gap;
  float best = 0.0;
  for (int j = -1; j <= 1; j++) {
    float c = floor(k) + float(j);
    float a = hash11(c * 3.7 + seed * 11.0);
    float b = hash11(c * 1.9 + seed * 23.0 + 5.0);
    float mid = (c + 0.3 + 0.4 * a) * gap;
    float top = tall * (0.45 + 0.55 * b) * max(1.0 - 0.7 * mid * mid / (half1 * half1), 0.0);
    best = max(best, top - abs(x - mid) * tall / half1 * mix(0.75, 1.15, a));
  }
  return best;
}

float torn(float x, float seed) {
  return (noise2(vec2(x * 0.03, seed)) - 0.5) * 26.0 + (noise2(vec2(x * 0.13, seed + 3.0)) - 0.5) * 9.0
    + (noise2(vec2(x * 0.5, seed + 5.0)) - 0.5) * 3.0;
}

/* Bubbles of a cloud: what of it lies under their edge. */
float bubbles(vec2 q, float half1, float tall, float seed) {
  float d = -1e3;
  for (int i = 0; i < 6; i++) {
    float u = (float(i) + 0.5) / 6.0 * 2.0 - 1.0;
    float r = tall * (0.62 - 0.3 * u * u) * (0.8 + 0.35 * hash11(seed + float(i) * 3.3));
    d = max(d, r - length(q - vec2(u * (half1 - r), tall * 0.4 + r * 0.2)));
  }
  return min(d, q.y);
}

/* How far inside its sheet a point is; negative outside. */
float insideSheet(vec2 q, vec4 s, float half1) {
  float side = half1 - abs(q.x);
  if (s.x < 0.5) return peaks(q.x, half1, s.y, s.z) * smoothstep(-0.05, 0.4, side / half1)
    + torn(q.x, s.z) * smoothstep(0.0, 60.0, side) - q.y;
  if (s.x < 1.5) {
    float u = q.x / half1;
    float h = s.y * (0.52 + 0.3 * sin(u * 4.4 + s.z * 9.0) + 0.16 * sin(u * 9.0 + s.z)) * (1.0 - u * u * u * u);
    return min((h - q.y) * 0.85, side);
  }
  if (s.x < 2.5) return min((peaks(q.x, half1, s.y, s.z) - q.y) * 0.8, side);
  return bubbles(q, half1, s.y, s.z);
}
`;

export const SHEET_FRAGMENT = /* glsl */ `
${SET_FRAGMENT_GLSL}
${OUTLINE_GLSL}
uniform vec3 uFibre;
uniform vec3 uLine;

/* What is printed on a paper, faintly: 0 where there is nothing. */
float printed(vec2 q, float print, float seed) {
  float f = max(fwidth(q.x), fwidth(q.y));
  float show = 1.0 - smoothstep(1.2, 3.5, f);
  if (print < 0.5) return 0.0;
  if (print < 1.5) return show * step(length(fract(q / 17.0 + vec2(0.5 * mod(floor(q.y / 17.0), 2.0), 0.0)) - 0.5), 0.2);
  if (print < 2.5) return show * step(fract(q.y / 15.0), 0.09);
  if (print < 3.5) return show * max(step(fract(q.x / 19.0), 0.07), step(fract(q.y / 19.0), 0.07));
  if (print < 4.5) return step(fract((q.x + q.y) / 46.0), 0.42) * 0.7;
  float h = noise2(q / 75.0 + seed * 7.0) * 6.0 + noise2(q / 28.0) * 0.8;
  return show * step(abs(fract(h) - 0.5), 0.05);
}

void main() {
  if (vUp < 0.5) discard;
  vec2 q = vAt.xy;
  float half1 = vAt.z;
  float seed = vSheet.z;
  float in1 = insideSheet(q, vSheet, half1);
  bool hangs = vSheet.x > 2.5;
  if (hangs && q.y > vSheet.y * 0.45 && in1 < 0.0) {
    // The strings a cloud hangs on
    float f = fwidth(q.x);
    float thread = min(abs(q.x + half1 * 0.45), abs(q.x - half1 * 0.38));
    if (thread > max(0.45, f * 0.6)) discard;
    writeSet(uLine);
    return;
  }
  if (in1 < 0.0) discard;
  float grain = noise2(q * 0.6);
  vec3 c = vPaper * (0.95 + 0.07 * noise2(q * vec2(0.02, 0.05) + seed));
  c = mix(c, c * 0.8, printed(q, vSheet.w, seed) * 0.75);
  float white = vSheet.x < 0.5 ? 5.0 + 7.0 * noise2(vec2(q.x * 0.09, q.y * 0.09 + seed)) + 2.0 * grain : 2.4;
  if (vSheet.x < 0.5 || (vSheet.x > 0.5 && vSheet.x < 1.5)) {
    // A second paper glued over the lower part, torn or cut like the first
    float x2 = q.x + half1 * 0.12;
    vec4 low = vec4(vSheet.x, vSheet.y * 0.62, seed + 3.1, 0.0);
    float in2 = insideSheet(vec2(x2, q.y), low, half1 * 1.12);
    c *= 1.0 - 0.3 * smoothstep(-15.0, 0.0, in2) * step(in2, 0.0);
    if (in2 > 0.0) {
      c = mix(uFibre, vOver * (0.95 + 0.07 * grain), step(white * 0.8, in2));
    }
  } else if (vSheet.x < 2.5) {
    // Card shows its flutes along a cut, and ribs down its face
    float rib = 0.5 + 0.5 * sin(q.x * 0.55);
    c *= 0.9 + 0.1 * rib * (1.0 - smoothstep(1.5, 4.0, fwidth(q.x)));
    float wave = abs(in1 - 5.0 - 3.0 * sin(q.x * 0.55));
    c = mix(c, vPaper * 0.62, step(in1, 10.0) * step(wave, 1.4));
    white = 1.4;
  }
  if (hangs) c = mix(vOver, c, step(0.0, in1 - 9.0 - 5.0 * sin(q.x * 0.09)));
  c = mix(uFibre * (0.94 + 0.06 * grain), c, step(white, in1));
  // Folded up out of the page: a crease, and less light, at its foot
  if (!hangs) c *= 1.0 - 0.16 * smoothstep(36.0, 0.0, q.y);
  writeSet(mix(c, ground(), smoothstep(500.0, 1500.0, vAway) * (hangs ? 0.0 : 0.45)));
}
`;

/**
 * The shadow of a sheet on whatever is behind it: it multiplies the paint and leaves the other
 * targets as they are.
 */
export const SHADE_FRAGMENT = /* glsl */ `
${SET_FRAGMENT_GLSL}
${OUTLINE_GLSL}
void main() {
  if (vUp < 0.5) discard;
  float in1 = insideSheet(vAt.xy, vSheet, vAt.z);
  float dark = smoothstep(-11.0, 9.0, in1) * 0.34;
  if (dark < 0.004) discard;
  outColor = vec4(vec3(1.0) - dark * vec3(0.8, 0.9, 1.0), 1.0);
  outAux = vec4(1.0);
  outInfo = vec4(1.0);
}
`;

export const PAGE_VERTEX = /* glsl */ `
${SET_VERTEX_GLSL}
uniform vec2 uTurn;
uniform float uPage;
varying vec2 vPlan;
void main() {
  vPlan = position.xy;
  project(drifted(vec3(vPlan.x * uTurn.x - vPlan.y * uTurn.y, uPage, vPlan.x * uTurn.y + vPlan.y * uTurn.x)));
}
`;

/** The open book on a desk of card; `vPlan` is x along the first view and y across it. */
export const PAGE_FRAGMENT = /* glsl */ `
${SET_FRAGMENT_GLSL}
uniform vec2 uBook;
uniform vec3 uDesk;
uniform vec3 uDeskDark;
uniform vec3 uFibre;
uniform vec3 uLine;
varying vec2 vPlan;

float boxAt(vec2 p, vec2 half1, float round1) {
  vec2 d = abs(p) - half1 + round1;
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - round1;
}

void main() {
  vec2 p = vPlan;
  float fine = 1.0 - smoothstep(1.0, 4.0, fwidth(p.y));
  // The desk is a sheet of corrugated card
  float rib = sin(p.y * 0.42);
  vec3 desk = mix(uDesk, uDeskDark, (0.18 + 0.2 * rib) * fine + 0.1 * noise2(p / 160.0));
  float out1 = boxAt(p, uBook, 26.0);
  desk *= 1.0 - 0.38 * smoothstep(70.0, 0.0, boxAt(p - vec2(-14.0, 18.0), uBook, 26.0));
  vec3 c = desk;
  if (out1 < 0.0) {
    // The page keeps the ground of the look, so that turning the sheet over turns it too
    c = ground() * (0.965 + 0.035 * noise2(p / 90.0));
    float gutter = abs(p.x);
    c *= 1.0 - 0.3 * exp(-gutter / 26.0) - 0.05 * exp(-gutter / 120.0);
    c = mix(c, c * 0.72, step(gutter, max(0.8, fwidth(p.x) * 0.6)));
    // Edges of the pages under it
    float leaf = -out1;
    c = mix(c, uFibre * 0.9, step(leaf, 13.0));
    c = mix(c, uLine, 0.45 * step(leaf, 13.0) * step(fract(leaf / 4.4), 0.24));
    // A frame ruled in pencil
    float ruled = abs(leaf - 46.0);
    c = mix(c, c * 0.8, step(ruled, max(0.7, fwidth(leaf) * 0.5)) * step(0.22, noise2(p / 14.0)));
  }
  float far = length(p);
  writeSet(mix(c, ground(), smoothstep(900.0, 1650.0, far)));
}
`;

export const BIT_FRAGMENT = /* glsl */ `
${SET_FRAGMENT_GLSL}
${OUTLINE_GLSL}
uniform vec3 uFibre;
uniform vec3 uLine;

/* A stamp: teeth round the edge, a frame, and a planet with a ring in it. */
vec3 stamp(vec2 q, vec2 size) {
  vec2 tooth = (fract(q / 7.0 + 0.5) - 0.5) * 7.0;
  vec2 rim = size - abs(q);
  if (rim.x < 3.0 && length(vec2(rim.x, tooth.y)) < 2.3) discard;
  if (rim.y < 3.0 && length(vec2(tooth.x, rim.y)) < 2.3) discard;
  vec3 c = uFibre;
  if (min(rim.x, rim.y) < 6.0) return c;
  c = vPaper;
  vec2 p = q + vec2(0.0, 5.0);
  float ball = length(p) - 14.0;
  vec2 e = mat2(0.94, 0.34, -0.34, 0.94) * p;
  float ring = abs(length(e * vec2(1.0, 3.2)) - 23.0);
  c = mix(c, vOver, step(abs(q.y - size.y + 15.0), 3.0) * step(abs(q.x), size.x * 0.5));
  c = mix(c, uFibre, step(ring, 2.4) * step(0.0, ball));
  c = mix(c, vOver, step(ball, 0.0));
  c = mix(c, uFibre, step(ring, 2.4) * step(ball, 0.0) * step(e.y, 0.0));
  // The mark of the post: three waves across a corner
  float wave = abs(fract((q.y + 2.0 * sin(q.x * 0.35)) / 9.0) - 0.5);
  return mix(c, uLine, step(wave, 0.09) * step(0.0, q.x) * step(4.0, q.y) * 0.8);
}

void main() {
  if (vUp < 0.5) discard;
  vec2 q = vAt.zw;
  vec2 size = vSheet.yz;
  float kind = vSheet.w;
  if (kind < 0.5) {
    // Tape: a zigzag where it was torn off the roll, and a crease of light along it
    float end = size.x - abs(q.x) - 1.6 * abs(fract(q.y / 3.2) - 0.5) * 2.0;
    if (end < 0.0) discard;
    float gloss = step(abs(q.y - size.y * 0.35), size.y * 0.16);
    writeSet(mix(vPaper, uFibre, 0.5 * gloss + 0.12 * noise2(q * 0.4)));
  } else if (kind < 1.5) {
    float bar = step(abs(q.y), size.y * 0.5);
    float leg = step(size.x - 2.4, abs(q.x));
    if (bar + leg < 0.5) discard;
    writeSet(mix(uLine, uFibre, step(0.0, q.y) * 0.6));
  } else {
    writeSet(stamp(q, size));
  }
}
`;

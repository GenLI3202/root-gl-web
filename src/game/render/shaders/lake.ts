/**
 * The lake that hangs over the system, seen from under its surface: a round window of bright
 * water with the valley refracted in it, a broad rim of ripples, what drips from it, and the
 * light that falls through. `vAt` is 1 on the edge of the lake; time runs in steps.
 */
import { COMMON_GLSL } from "./common";
import { GBUFFER_OUTPUTS } from "./gbuffer";

/** A flat layer; `kind` 0.25 keeps its own colours whatever the look, 0 follows the look. */
const WRITE_FLAT = /* glsl */ `
void writeFlat(vec3 paint, float kind, float away) {
  outColor = vec4(paint, kind);
  outAux = vec4(0.0, 0.0, 255.0, away);
  outInfo = vec4(1.0, 1.0, 1.0, 0.0);
}
`;

export const LAKE_VERTEX = /* glsl */ `
attribute float drop;
uniform float uRadius;
varying vec2 vAt;
varying float vDrop;
varying float vAway;
varying float vUnder;
void main() {
  vAt = position.xz / uRadius;
  vDrop = drop;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vUnder = modelMatrix[3].y - cameraPosition.y;
  vec4 seen = viewMatrix * world;
  vAway = -seen.z;
  gl_Position = projectionMatrix * seen;
}
`;

/** Pen lines, the net of light on moving water, and ranges of peaks standing round a rim. */
const DRAWING_GLSL = /* glsl */ `
/* A line of breadth w where d is 0, never thinner than a hair on screen. */
float penLine(float d, float w) {
  float f = fwidth(d);
  float b = max(w, f * 0.6);
  return 1.0 - smoothstep(b - f * 0.5, b + f * 0.7, abs(d));
}

float over(float edge, float x) {
  float f = fwidth(x) * 0.7 + 1e-5;
  return smoothstep(edge - f, edge + f, x);
}

/* Light on moving water: x how far a point is from the middle of its patch of still colour, run
   together with the patches beside it so that the light between them pools at the corners; y the
   patch's own number. q.x runs round and closes after "around" patches. */
vec2 waterNet(vec2 q, float around, float t) {
  vec2 cell = floor(q);
  float sum = 0.0;
  float own = 0.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 c = cell + vec2(float(i), float(j));
      vec2 id = vec2(mod(c.x, around), c.y);
      vec2 h = vec2(hash21(id + 3.1), hash21(id * 1.7 + 11.9));
      vec2 at = c + 0.5 + 0.3 * sin(t * (0.6 + h.yx) + h * 6.2831853);
      float w = exp(-11.0 * length(q - at));
      sum += w;
      own += w * h.x;
    }
  }
  return vec2(-log(sum) / 11.0, own / sum);
}

/* A range of peaks: x its height at "turn", y how far off the crest of its peak that is,
   z the peak's own number. */
vec3 range(float turn, float count, float seed, float low, float high) {
  float k = turn * count;
  vec3 best = vec3(0.0);
  for (int j = -1; j <= 1; j++) {
    float c = floor(k) + float(j);
    float id = mod(c, count);
    float a = hash11(id * 3.7 + seed);
    float b = hash11(id * 1.9 + seed * 2.3 + 5.0);
    float off = k - (c + 0.5 + (a - 0.5) * 0.6);
    float h = mix(low, high, b) * (1.0 - abs(off) * mix(0.8, 1.25, a));
    if (h > best.x) best = vec3(h, off, a);
  }
  float jag = noise2(vec2(k * 7.0, seed)) * 0.6 + noise2(vec2(k * 19.0, seed + 4.0)) * 0.4 - 0.5;
  best.x *= 1.0 + 0.24 * jag;
  return best;
}
`;

const VALLEY_GLSL = /* glsl */ `
uniform vec3 uSkyPale;
uniform vec3 uSkyBlue;
uniform vec3 uPeakLit;
uniform vec3 uPeakShade;
uniform vec3 uMeadow;
uniform vec3 uMeadowShade;
uniform vec3 uFir;
uniform vec3 uInk;
uniform vec3 uSheet;
uniform vec3 uHull;
uniform vec3 uHullDark;
uniform vec3 uCliff;
uniform vec3 uCliffShade;
uniform vec3 uJade;
uniform vec3 uJadeDeep;
uniform vec3 uAzure;

/* The coloured-pencil bank: rose peaks with snow, green slopes, a line of firs. */
vec3 pencilBank(vec2 p, float up, float turn) {
  float cloud = noise2(p * 5.0 + 3.0) * 0.6 + noise2(p * 13.0) * 0.4;
  vec3 c = mix(uSkyBlue, uSkyPale, over(0.5, cloud + 0.35 * (1.0 - length(p))));
  float stroke = fract((p.x * 0.8 + p.y) * 46.0);
  float fine = 1.0 - smoothstep(0.2, 0.6, fwidth((p.x * 0.8 + p.y) * 46.0));
  c = mix(c, uSkyPale, 0.45 * fine * step(0.62, stroke));
  float rough = noise2(vec2(turn * 160.0, up * 60.0)) - 0.5;
  vec3 far = range(turn, 11.0, 2.0, 0.2, 0.44);
  if (up < far.x) {
    float side = far.y + 0.24 * rough + 0.1 * sin(up * 60.0 + far.z * 9.0);
    c = mix(uPeakLit, uPeakShade, over(0.0, side));
    c = mix(c, uSkyPale, step(far.x * (0.74 + 0.5 * rough), up) * (side > 0.0 ? 0.55 : 1.0));
    c = mix(c, uPeakShade, 0.5 * fine * step(0.7, fract(turn * 210.0 + up * 26.0)));
  }
  c = mix(c, uInk, penLine(up - far.x, 0.0035));
  vec3 hill = range(turn, 17.0, 8.0, 0.09, 0.2);
  if (up < hill.x) {
    c = mix(uMeadow, uMeadowShade, over(0.02, hill.y + 0.3 * rough));
    c = mix(c, uMeadowShade, 0.7 * fine * step(0.72, fract(turn * 260.0 - up * 40.0)));
  }
  c = mix(c, uInk, 0.8 * penLine(up - hill.x, 0.0025));
  vec3 firs = range(turn, 120.0, 5.0, 0.015, 0.085);
  float bough = 0.012 * fract(up * 70.0);
  return mix(c, uFir, step(up, firs.x - bough));
}

/* The painted bank: hills in mineral blue and green, each darkest at its crest and sinking into
   mist at its foot, and before them the honey-coloured cliff with its beds and niches. */
vec3 paintedBank(vec2 p, float up, float turn) {
  vec3 c = mix(uSheet, uSkyPale, 0.35);
  float grain = noise2(vec2(turn * 190.0, up * 34.0));
  for (int i = 0; i < 2; i++) {
    float near = float(i);
    vec3 peak = range(turn, 9.0 + near * 5.0, 21.0 + near * 7.0, 0.24 - near * 0.075, 0.47 - near * 0.13);
    float deep = (peak.x - up) / max(peak.x, 0.01);
    if (deep > 0.0) {
      float tone = 1.0 - smoothstep(0.0, 0.85, deep);
      tone += 0.3 * step(0.0, peak.y + 0.5 * (grain - 0.5)) * (1.0 - smoothstep(0.1, 0.65, deep));
      tone = floor(tone * 4.0 + grain * 0.9) / 4.0;
      vec3 hill = mix(uJade, mix(uAzure, uJadeDeep, near), clamp(tone, 0.0, 1.0));
      c = mix(mix(uSheet, uJade, 0.35 + 0.3 * near), hill, clamp(0.35 + 0.65 * tone, 0.0, 1.0));
    }
    c = mix(c, uJadeDeep * 0.7, (0.5 + 0.3 * near) * penLine(up - peak.x, 0.0025 + 0.004 * grain));
  }
  // The cliff: a broad wall with a level top, in beds that step in and out
  float k = turn * 11.0;
  float wall = 0.2 + 0.05 * noise2(vec2(k * 1.3, 4.0)) + 0.012 * floor(4.0 * noise2(vec2(k * 6.0, 9.0)));
  wall *= smoothstep(0.02, 0.1, noise2(vec2(k * 0.7 + 3.0, 2.0)) - 0.24);
  if (up < wall) {
    float bed = up * 46.0 + 0.8 * noise2(vec2(k * 3.0, 1.0));
    float ledge = fract(bed);
    c = mix(uCliff, uCliffShade, 0.55 * step(0.72, ledge) + 0.35 * step(0.6, noise2(vec2(k * 9.0, floor(bed)))));
    // Rows of small niches
    vec2 niche = vec2(fract(k * 5.0) - 0.5, fract(up * 17.0) - 0.45);
    float own = hash11(floor(k * 5.0) + 17.0 * floor(up * 17.0));
    float arch = length(vec2(niche.x * 1.5, max(niche.y, 0.0))) + 8.0 * step(niche.y, -0.3);
    c = mix(c, uCliffShade * 0.72, step(arch, 0.27) * step(0.62, own) * step(0.045, up) * step(up, wall - 0.045));
  }
  return mix(c, uCliffShade * 0.6, 0.85 * step(0.01, wall) * penLine(up - wall, 0.003));
}

/* The hull of a small boat from below, its oars, and the rings it leaves on the water. */
vec4 boat(vec2 p) {
  vec2 b = mat2(0.93, -0.37, 0.37, 0.93) * (p - vec2(0.06, 0.05));
  float at = b.x / 0.25;
  float beam = 0.082 * pow(max(1.0 - at * at, 0.0), 0.62) * (1.0 - 0.14 * at);
  float in1 = abs(b.y) - beam;
  if (in1 < 0.0 && abs(at) < 1.0) {
    float plank = abs(fract(b.y / max(beam, 0.004) * 2.5 + 0.5) - 0.5) * beam;
    vec3 c = mix(uHull, uHullDark, over(0.18, b.y / 0.082 + 0.16 * sin(at * 3.0)));
    c = mix(c, uHullDark, max(penLine(plank, 0.0016), penLine(b.y, 0.0055)));
    return vec4(mix(c, uInk, 1.0 - over(0.007, -in1)), 1.0);
  }
  for (int s = -1; s <= 1; s += 2) {
    float side = float(s);
    vec2 o = b - vec2(0.02, side * 0.06);
    vec2 way = normalize(vec2(-0.42, side));
    float along = dot(o, way);
    float off = abs(o.x * way.y - o.y * way.x);
    float wide = along > 0.15 ? 0.017 : 0.0048;
    if (along > 0.0 && along < 0.235 && off < wide) {
      return vec4(along > 0.15 && off < wide - 0.005 ? uHull : uInk, 1.0);
    }
  }
  float ring = length(b / vec2(1.0, 0.62));
  float broken = noise2(vec2(atan(b.y, b.x) * 3.0 + 9.0, ring * 9.0));
  float wave = abs(fract(ring * 15.0 - uTime * 0.35) - 0.5);
  float shown = step(0.24, ring) * step(ring, 0.44) * step(0.5, broken);
  return vec4(uSkyBlue * 0.9, shown * penLine(wave, 0.09 * (broken - 0.4)));
}
`;

const RIM_GLSL = /* glsl */ `
uniform vec3 uDeep;
uniform vec3 uMid;
uniform vec3 uLight;
uniform vec3 uFoam;
uniform vec3 uStroke;

/* The surface: long patches of three blues, and white light in the net between them. */
vec3 ripples(vec2 q, float around, float shade) {
  float whole = q.x * 6.2831853 / around;
  q.y += 0.5 * sin(whole * 5.0 + uTime * 0.6) + 0.22 * sin(whole * 11.0 - uTime * 0.9);
  vec2 net = waterNet(q, around, uTime);
  float round1 = abs(q.x - around * 0.5);
  float broad = noise2(vec2(round1 * 0.45, q.y * 0.8 + uTime * 0.25));
  float tone = shade + 0.7 * (net.y - 0.5) + 0.6 * (broad - 0.5);
  vec3 c = mix(uDeep, uMid, over(0.42, tone + 0.9 * (net.x - 0.3)));
  c = mix(c, uLight, over(0.62 - 0.2 * shade, net.x));
  return mix(c, uFoam, over(0.66 - 0.16 * shade - 0.12 * (broad - 0.5), net.x));
}

/* The ring that was drawn on the lake to open it: one brush stroke in the orange of the hoop
   below, heavy where the brush lands, dry and thin where it lifts just short of closing. */
float brushRing(vec2 p, float r) {
  float a = atan(p.y, p.x);
  float turn = fract(a / 6.2831853 + 0.13);
  float width = mix(0.05, 0.013, turn) * (0.82 + 0.36 * noise2(vec2(turn * 30.0, 3.0)));
  float mid = 0.842 + 0.01 * sin(a * 5.0 + 1.3) + 0.005 * sin(a * 13.0);
  float across = (r - mid) / width;
  float hair = noise2(vec2(turn * 26.0, across * 6.0 + 20.0));
  float wet = step(0.95 * smoothstep(0.25, 1.0, turn) * 0.72, hair);
  float torn = 0.16 * (noise2(vec2(turn * 150.0, 5.0)) - 0.5);
  float ends = step(0.03 + 0.012 * hair, turn) * step(turn, 0.985 - 0.05 * hair);
  return step(abs(across) + torn, 0.86) * wet * ends;
}
`;

export const LAKE_FRAGMENT = /* glsl */ `
${GBUFFER_OUTPUTS}
${WRITE_FLAT}
${COMMON_GLSL}
uniform float uTime;
uniform vec4 uFrame;
varying vec2 vAt;
varying float vDrop;
varying float vAway;
varying float vUnder;
${DRAWING_GLSL}
${VALLEY_GLSL}
${RIM_GLSL}

/* What hangs from the rim: a fringe of drips, so the lake has a body when seen from the side. */
void fringe(float turn) {
  float k = turn * 150.0;
  float i = floor(k);
  float h = hash11(i * 1.3 + 2.0);
  float long1 = mix(0.12, 1.0, h * h * h) * (0.9 + 0.1 * sin(uTime * 2.0 + h * 40.0));
  float f = fract(k) * 2.0 - 1.0;
  float base = 0.16 + 0.05 * sin(turn * 6.2831853 * 23.0 + uTime);
  float tip = max(base, long1 * pow(max(1.0 - f * f, 0.0), 0.7));
  if (vDrop > tip) discard;
  float left = tip - vDrop;
  vec3 c = mix(uMid, uDeep, step(0.15, f));
  c = mix(c, uFoam, step(abs(f + 0.35), 0.16) * step(0.08, left));
  c = mix(c, uFoam, step(vDrop, 0.07));
  writeFlat(mix(c, uDeep, step(left, 0.035)), 0.25, vAway);
}

/* Drops thrown off the edge: beads outside the rim, fewer and smaller further out. */
void beads(float turn, float r) {
  vec2 q = vec2(turn * 150.0, (r - 1.0) * 24.0);
  vec2 cell = floor(q);
  float h = hash21(vec2(mod(cell.x, 150.0), cell.y) + 0.7);
  vec2 off = fract(q) - 0.5 - 0.2 * (vec2(h, fract(h * 7.0)) - 0.5);
  float size = 0.42 * fract(h * 13.0) * (1.0 - cell.y / 4.0);
  if (h < 0.62 || length(off) > size) discard;
  writeFlat(length(off + 0.1) < size * 0.5 ? uFoam : uLight, 0.25, vAway);
}

void main() {
  float r = length(vAt);
  // The picture is turned so that who falls out of it sees one bank to either side
  vec2 p = vec2(dot(vAt, uFrame.xy), dot(vAt, uFrame.zw));
  float turn = fract(atan(p.x, p.y) / 6.2831853 + 0.5);
  if (vDrop >= 0.0) {
    fringe(turn);
    return;
  }
  float round1 = turn * 6.2831853;
  float swell = sin(round1 * 9.0 + uTime * 1.3) + 0.7 * sin(round1 * 17.0 - uTime);
  float edge = 1.0 + 0.008 * swell;
  if (r > edge) {
    beads(turn, r - edge + 1.0);
    return;
  }
  // The window's own border runs in waves
  float lip = 0.8 + 0.007 * sin(turn * 6.2831853 * 13.0 - uTime * 1.1) + 0.004 * swell;
  vec3 c;
  if (vUnder < 0.0) {
    // From above it is water like any other: no window, only the light on it
    c = ripples(vAt * vec2(9.0, 21.0) + 60.0, 4096.0, 0.4 + 0.3 * r);
  } else if (r < lip) {
    float bend = 0.4 + 0.6 * smoothstep(0.3, 0.8, r);
    vec2 wave = vec2(sin(p.y * 38.0 + uTime * 1.4), sin(p.x * 34.0 - uTime * 1.2));
    vec2 bent = p + 0.009 * bend * wave;
    float br = length(bent);
    float bt = fract(atan(bent.x, bent.y) / 6.2831853 + 0.5);
    float up = lip - br;
    float split = bent.x + 0.05 * sin(bent.y * 9.0) + 0.02 * sin(bent.y * 31.0);
    c = split < 0.0 ? pencilBank(bent, up, bt) : paintedBank(bent, up, bt);
    vec4 hull = boat(bent);
    c = mix(c, hull.rgb, hull.a);
    // Light on the water between the eye and the valley: a few broken arcs toward the rim
    float way = r * 22.0 - uTime * 0.25 + 0.12 * swell;
    float lit = noise2(vec2(turn * 40.0, floor(way) * 3.7)) - 0.62;
    c = mix(c, uFoam, step(0.05, lit) * step(0.62, r) * penLine(fract(way) - 0.5, 0.3 * lit));
    // Two sheets of paper meet down the middle
    c = mix(c, uFoam, penLine(split, 0.004) * (1.0 - hull.a));
  } else {
    float shade = 1.0 - 0.75 * smoothstep(lip, 0.99, r);
    c = ripples(vec2(turn * 34.0, r * 27.0), 34.0, shade);
    c = mix(c, uFoam, step(edge - r, 0.012 + 0.014 * noise2(vec2(turn * 90.0, uTime))));
  }
  if (vUnder >= 0.0) c = mix(c, uFoam, penLine(r - lip, 0.0045));
  c = mix(c, uStroke, brushRing(p, r));
  writeFlat(c, 0.25, vAway);
}
`;

/**
 * Light falling out of the lake: strips that turn their breadth to the eye. `kind` 0 is a broad
 * shaft, 1 a thin white stroke, 2 a drop on its way down. Drawn before all solid things and
 * without depth, so nothing solid ever stands behind a screen of dots.
 */
export const SHAFT_VERTEX = /* glsl */ `
attribute vec3 foot;
attribute vec4 way;
attribute vec3 sort;
uniform float uTime;
uniform float uFall;
varying vec2 vStrip;
varying float vKind;
varying float vSeed;
varying float vNear;
varying float vAway;
void main() {
  vStrip = position.xy;
  vKind = sort.x;
  vSeed = sort.y;
  vec3 top = (modelMatrix * vec4(foot, 1.0)).xyz;
  vec3 dir = normalize(way.xyz);
  float len = sort.z;
  float start = 0.0;
  if (vKind > 1.5) start = fract(vSeed + uTime * uFall * (0.6 + 0.8 * fract(vSeed * 7.0))) * way.w;
  vec3 at = top + dir * (start + position.y * len);
  vec3 toEye = cameraPosition - at;
  vec3 side = cross(dir, toEye);
  side /= max(length(side), 1e-3);
  float wide = vKind > 0.5 ? 0.11 : way.w;
  float across = length(cross(dir, toEye));
  vNear = smoothstep(3.0, 16.0, across);
  // A stroke keeps a hair's breadth however far it is
  if (vKind > 0.5) {
    wide = clamp(length(toEye) * 0.0016, 0.05, wide * 2.0) * smoothstep(0.02, 0.1, vNear);
  }
  vec4 seen = viewMatrix * vec4(at + side * position.x * wide, 1.0);
  vAway = -seen.z;
  gl_Position = projectionMatrix * seen;
}
`;

export const SHAFT_FRAGMENT = /* glsl */ `
${GBUFFER_OUTPUTS}
${WRITE_FLAT}
${COMMON_GLSL}
uniform vec3 uShaft;
uniform vec3 uShaftDeep;
uniform vec3 uFoam;
uniform float uTime;
uniform float uHatchGap;
uniform vec2 uScreen;
uniform float uStrength;
varying vec2 vStrip;
varying float vKind;
varying float vSeed;
varying float vNear;
varying float vAway;

void main() {
  float v = vStrip.y;
  if (vKind > 0.5) {
    // Tapered at both ends, heavier toward the top
    float body = smoothstep(0.0, 0.16, v) * (1.0 - smoothstep(0.3, 1.0, v));
    if (abs(vStrip.x) > body) discard;
    writeFlat(uFoam, 0.0, vAway);
    return;
  }
  // Every shaft is a few strips of light with hard edges, each of its own strength and length
  float k = (vStrip.x * 0.5 + 0.5) * 7.0 + vSeed * 31.0;
  float strip = hash11(floor(k) * 1.7 + vSeed * 53.0);
  float slow = 0.12 * sin(uTime * 0.5 + strip * 40.0);
  float reach = 0.35 + 0.65 * hash11(floor(k) * 2.9 + vSeed * 17.0) + slow * 0.3;
  float amount = (0.2 + 0.6 * strip) * pow(max(1.0 - v / reach, 0.0), 1.25);
  amount *= uStrength * vNear * smoothstep(1.0, 0.75, abs(vStrip.x));
  float dots = halftone(gl_FragCoord.xy, uHatchGap * uScreen.x, uScreen.y, amount);
  if (amount < 0.03 || dots < 0.5) discard;
  writeFlat(mix(uShaft, uShaftDeep, step(strip, 0.45)), 0.0, vAway);
}
`;

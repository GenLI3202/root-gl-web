/** The ink pool: massifs on sheets of paper, the black hole, and the stroke that winds out of it. */
import { SET_FRAGMENT_GLSL, SET_VERTEX_GLSL } from "./set-common";

export const MASSIF_VERTEX = /* glsl */ `
${SET_VERTEX_GLSL}
attribute vec2 at;
attribute vec4 sheet;
varying vec2 vAt;
varying vec4 vSheet;
void main() {
  vAt = at;
  vSheet = sheet;
  project(drifted(position));
}
`;

/**
 * One sheet: `vAt` is the place on it in units, x from its middle and y from its foot; `vSheet`
 * its seed, height, half breadth and nearness.
 */
export const MASSIF_FRAGMENT = /* glsl */ `
${SET_FRAGMENT_GLSL}
uniform vec3 uInk;
varying vec2 vAt;
varying vec4 vSheet;

/* The peak that stands before point x: its height, how far off its summit x is, its number.
   Shoulders stand before some of them: steep pillars with rounded heads. */
vec3 peakAt(float x, float seed, float tall, float wide) {
  float gap = wide * 0.44;
  float k = x / gap;
  vec3 best = vec3(-1.0, 0.0, 0.0);
  for (int j = -2; j <= 2; j++) {
    float c = floor(k) + float(j);
    float a = hash11(c * 3.7 + seed * 11.0);
    float b = hash11(c * 1.9 + seed * 23.0 + 5.0);
    float off = x - (c + 0.5 + (a - 0.5) * 0.8) * gap;
    float mid = (c + 0.5) * gap / wide;
    float top = tall * (0.36 + 0.64 * b) * max(1.0 - 0.8 * mid * mid, 0.05);
    float foot = top * mix(0.55, 1.05, a) * (off > 0.0 ? 1.25 : 0.8) * (0.4 + 0.6 * wide / tall);
    float u = abs(off) / max(foot, 1.0);
    // A rounded head, a steep wall under it, a long skirt
    float h = top * (1.0 - smoothstep(0.0, 1.0, pow(u, 0.72)) * 0.62 - 0.38 * u - 0.1 * u * u);
    if (h > best.x) best = vec3(h, off / max(foot, 1.0), a * 7.0 + c);
  }
  return best;
}

void main() {
  float seed = vSheet.x;
  float tall = vSheet.y;
  float wide = vSheet.z;
  float near = vSheet.w;
  float unit = tall * 0.01;
  vec2 q = vAt / unit;
  vec3 peak = peakAt(vAt.x, seed, tall, wide);
  float jag = (noise2(vec2(q.x * 0.13, seed)) - 0.5) * 9.0
    + (noise2(vec2(q.x * 0.5, seed + 4.0)) - 0.5) * 4.0 + (noise2(vec2(q.x * 1.7, seed + 7.0)) - 0.5) * 1.6;
  float edge = 1.0 - smoothstep(0.72, 1.0, abs(vAt.x) / wide);
  float crest = (peak.x + jag * unit) * edge;
  // Wet ink climbs the paper: ragged while it rises, the far sheets first
  float wet = noise2(q * vec2(0.3, 0.1) + seed);
  float risen = smoothstep(0.0, 1.0, clamp(uGrow * 1.8 - 0.55 * near - 0.25 * wet, 0.0, 1.0));
  float deep = (crest * mix(0.2, 1.0, risen) - vAt.y) / tall;
  if (deep < 0.0) discard;
  // The sea of mist all of them stand in; what lies under it belongs to the sheet of paper
  float up = vAt.y / tall;
  float bank = 0.16 * (noise2(vec2(q.x * 0.035, seed + 2.0)) + 0.4 * noise2(q * vec2(0.1, 0.22) + 5.0));
  float clear = smoothstep(bank, bank + mix(0.62, 0.42, near), up);
  if (clear <= 0.0) discard;

  float grain = noise2(q * 0.9);
  float slant = sign(peak.y) * 0.42;
  float bristle = noise2(vec2((q.x + q.y * slant) * 0.6, q.y * 0.06 + seed));
  float fine = noise2(vec2((q.x + q.y * slant) * 2.1, q.y * 0.16));
  // Ridges fan out from the summit, few and of many breadths; one flank of each lies in shade
  float fall = max(peak.x - vAt.y, 0.0) / tall + 0.07;
  float fan = peak.y / fall * 0.9 + 0.5 * (noise2(vec2(q.y * 0.07, peak.z)) - 0.5);
  float fold = noise2(vec2(fan * 2.1 + peak.z * 3.0, seed)) + 0.16 * (bristle - 0.5);
  float flank = smoothstep(0.0, 0.05, fold - 0.5 + 0.2 * step(peak.y, 0.0));

  float tone = mix(0.17, 0.22, near) + 0.5 * near * flank;
  tone += mix(0.12, 0.34, near) * (1.0 - smoothstep(0.0, 0.2, deep));
  tone *= clear;
  // As many strengths of ink as loads of the brush, each with a dry edge
  tone = floor(tone * 6.0 + 0.4 + 0.45 * (grain - 0.5) + 0.5 * (bristle - 0.5)) / 6.0;
  // Creases where a flank begins, and the crest itself, in a dry brush
  float crease = 1.0 - smoothstep(0.0, 0.035 + 0.05 * fine, abs(fold - 0.5 + 0.2 * step(peak.y, 0.0)));
  float dry = step(0.62 - 0.3 * clear, fine * 0.6 + bristle * 0.4);
  tone = max(tone, crease * dry * smoothstep(0.2, 0.7, near) * clear * 0.88);
  float line = (0.2 + 2.2 * near * noise2(vec2(q.x * 0.08, seed + 9.0))) * 0.011;
  float pen = step(deep, line) * step(0.36, fine + near * 0.3) * smoothstep(0.0, 0.5, clear);
  tone = max(tone, pen * mix(0.24, 0.92, near));
  tone *= smoothstep(0.0, 0.3, risen);
  writeSet(mix(ground(), uInk, clamp(tone, 0.0, 0.94)));
}
`;

export const HOLE_VERTEX = /* glsl */ `
${SET_VERTEX_GLSL}
uniform float uSize;
varying vec2 vAt;
void main() {
  vAt = position.xy;
  vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  project((right * position.x + up * position.y) * uSize);
}
`;

/** `vAt` is 1 at the edge of the sheet; the hole itself ends at `uEdge`. */
export const HOLE_FRAGMENT = /* glsl */ `
${SET_FRAGMENT_GLSL}
uniform vec3 uInk;
uniform float uEdge;
varying vec2 vAt;
void main() {
  float r = length(vAt) / uEdge;
  vec2 way = vAt / max(length(vAt), 1e-4);
  float turn = atan(vAt.y, vAt.x);
  float slow = floor(uTime * 6.0) / 6.0;
  float wob = noise2(way * 2.4 + slow * 0.25) * 0.09 + noise2(way * 11.0 + slow * 0.4) * 0.05;
  float open = smoothstep(0.0, 0.35, uGrow);
  if (r < (0.95 + wob * 0.4) * open) {
    writeSet(uInk);
    return;
  }
  // Ink thrown off the edge: short dry hairs that lean the way the pool turns
  float lean = turn + (r - 1.0) * 2.2 - slow * 0.12;
  vec2 bent = vec2(cos(lean), sin(lean));
  float hair = noise2(bent * 34.0 + 9.0) * 0.6 + noise2(bent * 13.0) * 0.4;
  float reach = 1.07 + wob + 0.34 * pow(hair, 2.6);
  if (r < 1.03 + wob * 0.5 || r > reach * open) discard;
  writeSet(uInk);
}
`;

export const STROKE_VERTEX = /* glsl */ `
${SET_VERTEX_GLSL}
attribute vec4 run;
varying vec4 vRun;
void main() {
  vRun = run;
  project(drifted(position));
}
`;

/**
 * The stroke: `vRun` is how far along it a point is (in breadths of the brush, and as a share
 * of the whole), how far across (1 at the edge of the brush), and half the breadth in units.
 */
export const STROKE_FRAGMENT = /* glsl */ `
${SET_FRAGMENT_GLSL}
uniform vec3 uInk;
uniform vec3 uFire;
varying vec4 vRun;

/* Drops beside the brush: few, and smaller the further they flew. */
bool drop(vec2 q, float off) {
  vec2 cell = floor(q);
  float h = hash21(cell + 3.7);
  vec2 d = fract(q) - 0.5 - 0.3 * (vec2(h, fract(h * 7.3)) - 0.5);
  return h > 0.86 && length(d * vec2(0.7, 1.0)) < 0.34 * fract(h * 31.0) * (1.4 - off);
}

void main() {
  float along = vRun.x;
  float share = vRun.y;
  float v = vRun.z;
  float hair = noise2(vec2(along * 0.32, v * 11.0 + 40.0));
  float fine = noise2(vec2(along * 0.7, v * 31.0 + 9.0));
  float head = uGrow * 1.12 - 0.06 * hair;
  if (share > head) discard;

  float rough = (noise2(vec2(along * 0.5, 3.0 + sign(v))) - 0.5) * 0.3
    + (noise2(vec2(along * 4.0, 8.0 + sign(v))) - 0.5) * 0.1;
  float body = abs(v) + rough;
  if (body > 0.92) {
    if (!drop(vec2(along * 1.5, v * 5.0), abs(v) - 0.9)) discard;
    writeSet(uInk);
    return;
  }
  // The brush is loaded at the hole and runs dry; once on the way it presses down again
  float load = noise2(vec2(along * 0.11, 17.0));
  float dry = 0.16 + 0.3 * smoothstep(0.3, 0.9, load) + 0.42 * smoothstep(0.62, 1.0, share);
  dry += 0.2 * smoothstep(0.5, 0.95, body);
  float wet = hair * 0.62 + fine * 0.38;
  if (wet < dry) discard;
  // One bristle has fire on it, all the way from the hole
  float at = 0.32 + 0.16 * sin(along * 0.21);
  float lit = 1.0 - smoothstep(0.065, 0.09, abs(v - at) + 0.1 * (fine - 0.5) + 0.1 * smoothstep(0.5, 0.95, share));
  float tone = wet < dry + 0.1 ? 0.55 : 0.93;
  writeSet(mix(mix(ground(), uInk, tone), uFire, step(0.5, lit)));
}
`;

/**
 * The comic pass: turns the G-buffer into a printed picture. It paints what is behind
 * everything, prints lit things in tones, dots and pen lines, shifts the colour plates against
 * each other, draws the ink outlines, and can replace the whole picture by a two-tone impact
 * frame.
 */
import { BLOOM_GLSL } from "./bloom";
import { COMMON_GLSL } from "./common";
import { LINES_GLSL } from "./lines";
import { SKY_GLSL } from "./sky";
import { TONE_GLSL } from "./tone";

export const FULLSCREEN_VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const UNIFORMS_GLSL = /* glsl */ `
uniform sampler2D tColor;
uniform highp sampler2D tAux;
uniform sampler2D tInfo;
uniform sampler2D tGhost;
uniform sampler2D tSky;
uniform vec2 uRes;
uniform float uPx;
uniform float uSeed;
uniform float uClock;
uniform float uStreaks;
uniform vec3 uWater;
uniform float uFlatten;
uniform float uHatching;
uniform float uLineW;
uniform float uPenReach;
uniform float uOrtho;
uniform vec3 uLineColor;
uniform vec3 uTint;
uniform vec3 uShadow;
uniform vec3 uPaper;
uniform float uGrain;
uniform float uDuo;
uniform vec3 uDuoDark;
uniform vec3 uDuoLight;
uniform vec3 uAccent;
uniform float uAccentOwn;
uniform float uFlatInk;
uniform float uWash;
uniform float uSplit;
// 0 prints every pixel; 1 only those not drawn across a door, 2 only those that are
uniform float uMaskPass;
uniform float uPixel;
uniform float uGrid;
uniform float uScrap;
uniform float uSplitAt;
uniform float uSplitLean;
uniform vec3 uSplitDark;
uniform vec3 uSplitLight;
uniform float uDotPitch;
uniform vec2 uOffC;
uniform vec2 uOffM;
uniform vec2 uOffY;
uniform vec2 uOffRim;
uniform float uRim;
uniform vec3 uRimA;
uniform vec3 uRimB;
uniform float uFringe;
uniform float uHalo;
uniform float uNebula;
uniform vec3 uNebA;
uniform vec3 uNebB;
uniform vec4 uCut;
uniform float uBloom;
uniform vec3 uBloomA;
uniform vec3 uBloomB;
uniform vec3 uBgTop;
uniform vec3 uBgBottom;
uniform vec3 uBgDot;
uniform float uBgDotAmt;
uniform float uStars;
uniform float uLines;
uniform vec3 uLinesColor;
uniform float uShards;
uniform vec3 uShardColor;
uniform vec2 uFocus;
uniform vec4 uBand;
uniform int uImpact;
uniform float uGhost;
uniform float uBorder;
uniform mat3 uCamBasis;
uniform vec2 uTanHalf;
uniform float uPixAngle;
varying vec2 vUv;
`;

const PAINT_GLSL = /* glsl */ `
vec3 grade(vec3 c) {
  c *= uTint;
  if (uDuo > 0.003) {
    float l = dot(c, vec3(0.299, 0.587, 0.114));
    float accent = smoothstep(0.18, 0.4, c.r - max(c.g, c.b));
    vec3 duo = mix(uDuoDark, uDuoLight, smoothstep(0.08, 0.85, l));
    duo = mix(duo, mix(uAccent, c, uAccentOwn), accent);
    c = mix(c, duo, uDuo);
  }
  return c;
}

// Signed distance from the tear that splits a print between two universes, in screen heights:
// negative on the side still printed as the home comic
float tearSide(vec2 uv) {
  vec2 p = vec2((uv.x - uSplitAt) * uRes.x / uRes.y, uv.y - 0.5);
  float d = p.x * cos(uSplitLean) + p.y * sin(uSplitLean);
  float along = p.y * cos(uSplitLean) - p.x * sin(uSplitLean);
  return d + (noise2(vec2(along * 6.0, 3.0)) - 0.5) * 0.1 + (noise2(vec2(along * 37.0, 9.0)) - 0.5) * 0.022;
}

/* A band of the curved wall behind the thrower: 1 between two radii, its edges a hair soft. */
float arcBand(float r, float from, float to) {
  float w = 1.2 * uPx / uRes.y;
  return smoothstep(from - w, from + w, r) * smoothstep(to + w, to - w, r);
}

/* The home side of a torn print: a violet hall with a curved wall over the figure and a floor
   that runs away under it, in the two loud inks of the comic. */
vec3 homeBackground(vec2 uv) {
  vec2 px = uv * uRes;
  float aspect = uRes.x / uRes.y;
  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);
  float pitch = min(uDotPitch, 7.0) * uPx;
  float w = 1.2 * uPx / uRes.y;
  vec3 deep = uSplitDark * 0.75;
  // The room: darkest toward the tear, so that the torn edge stands out
  float d = tearSide(uv);
  vec3 c = mix(uNebA, deep, halftone(px, pitch * 1.1, 0.2618, 0.85 * smoothstep(-0.95, 0.0, d + 0.35 * p.y)));
  // The wall: rings round a middle beyond the upper left corner, with seams across them
  vec2 q = p - vec2(-0.62 * aspect, 0.78);
  float r = length(q);
  float seam = abs(fract(atan(q.y, q.x) * 3.3) - 0.5) * r;
  float panel = arcBand(r, 0.5, 0.74) * step(0.02, seam);
  c = mix(c, uSplitLight, panel * halftone(px, pitch * 1.3, 0.2618, 0.62 + 0.38 * smoothstep(0.74, 0.5, r)));
  c = mix(c, deep, max(arcBand(r, 0.742, 0.757), arcBand(r, 0.465, 0.498)));
  c = mix(c, uSplitLight, arcBand(r, 0.80, 0.86) * halftone(px, pitch * 0.9, 0.2618, 0.45));
  c = mix(c, uRimA, max(arcBand(r, 0.875, 0.88), arcBand(r, 0.90, 0.903)));
  // The floor: solid ink that breaks up into dots away from its edge
  float under = -0.2 - 0.3 * p.x - 0.12 * p.x * p.x - p.y;
  vec3 ground = mix(uSplitLight, uNebA, halftone(px, pitch * 1.3, 0.2618, 0.8 * smoothstep(0.02, 0.42, under)));
  c = mix(c, ground, smoothstep(-w, w, under));
  c = mix(c, deep, smoothstep(w, -w, abs(under - 0.012) - 0.005));
  c = mix(c, uRimA, smoothstep(w, -w, abs(under + 0.017) - 0.0022));
  return mix(c, uRimB, smoothstep(w, -w, abs(under + 0.03) - 0.0014));
}

/* Where the two ways of drawing meet, the plates of the home side slip: short level streaks. */
vec3 slippedStreaks(vec3 c, vec2 uv) {
  float d = tearSide(uv);
  float row = floor(uv.y * uRes.y / (uPx * 4.0));
  float h = hash11(row * 1.37 + 4.0);
  float crowd = step(0.62, noise2(vec2(row * 0.055, 2.0)));
  float from = -0.03 - 0.12 * hash11(row * 2.3 + 1.0);
  float on = crowd * step(0.5, h) * step(from, d) * step(d, min(from + 0.02 + 0.1 * fract(h * 13.0), -0.004));
  float which = fract(h * 37.0);
  vec3 ink = which < 0.4 ? uRimA : which < 0.75 ? uSplitLight : vec3(1.0, 0.8, 0.95);
  return mix(c, ink, on * uSplit);
}


vec3 litPaint(vec4 col, vec4 aux, vec2 uv) {
  vec4 info = texture2D(tInfo, uv);
  float stuff = mod(floor(info.a * 255.0 + 0.5), 16.0);
  vec3 c = tone(col.rgb, info.r, info.g, info.b, stuff, uv * uRes);
  vec3 n = vec3(aux.rg, sqrt(max(0.0, 1.0 - dot(aux.rg, aux.rg))));
  return rimLight(c, n, info.r, info.g);
}

vec3 paint(vec2 uv) {
  vec4 aux = texture2D(tAux, uv);
  float home = uSplit > 0.003 && tearSide(uv) < 0.0 ? uSplit : 0.0;
  if (aux.b < 0.5) {
    vec3 bg = bloomGround(background(uv), uv);
    return home > 0.0 ? mix(bg, homeBackground(uv), home) : bg;
  }
  vec4 col = texture2D(tColor, uv);
  // A layer that shows another universe keeps that universe's colours whatever the look, and
  // is not there on the home side of a tear
  if (abs(col.a - 0.25) < 0.1) return mix(col.rgb, homeBackground(uv), home);
  vec3 c = col.a > 0.7 ? litPaint(col, aux, uv) : col.rgb;
  vec3 graded = bloomWash(grade(c), uv);
  if (uSplit > 0.3 && uDuo > 0.9 && home < 0.003 && col.a > 0.7) {
    // Past the tear in ink nothing keeps a colour: a hand and a ball are washes like the rest
    graded = mix(uDuoDark, uDuoLight, smoothstep(0.06, 0.8, dot(c, vec3(0.299, 0.587, 0.114))));
  }
  if (col.a < 0.1 && uFlatInk > 0.003) {
    // Flat marks (orbits, the dotted path) are light on a night sky; on paper they are ink
    float accent = smoothstep(0.18, 0.4, c.r - max(c.g, c.b));
    graded = mix(graded, uLineColor, uFlatInk * (1.0 - accent));
  }
  return mix(graded, c * uTint, home);
}
`;

const OVERLAYS_GLSL = /* glsl */ `
/* Who a point belongs to: 1 the figure, 2 the ball, 3 the hoop, 4 a planet, 0 anything else. */
float groupAt(vec2 uv) {
  return floor(texture2D(tInfo, uv).a * 255.0 / 16.0 + 0.01);
}

/* The colour plates slipped behind the figure: cyan shows on one side of it, magenta on the other. */
vec3 fringes(vec3 c, vec2 uv, float mask) {
  if (uFringe < 0.003) return c;
  float own = mask * groupAt(uv);
  if (own > 0.5 && own < 2.5) return c;
  vec2 way = normalize(uOffRim);
  float a = 0.0;
  float b = 0.0;
  for (int k = 1; k < 3; k++) {
    vec2 o = way * uFringe * uPx * float(k) * 0.5 / uRes;
    float ga = groupAt(uv - o);
    float gb = groupAt(uv + o);
    a = max(a, step(0.5, ga) * step(ga, 2.5));
    b = max(b, step(0.5, gb) * step(gb, 2.5));
  }
  c = mix(c, uRimA, a * (1.0 - b));
  return mix(c, uRimB, b * (1.0 - a));
}

/* A keyline of bare paper round the figure and the ball, as a printed cut-out has it. */
vec3 keyline(vec3 c, vec2 uv, float mask, float contour) {
  if (uHalo < 0.003) return c;
  float own = mask * groupAt(uv);
  if (own > 0.5 && own < 2.5) return c;
  float near = 0.0;
  for (int k = 0; k < 12; k++) {
    float ang = float(k) * 0.5235988;
    float g = groupAt(uv + vec2(cos(ang), sin(ang)) * (contour + uHalo * uPx) / uRes);
    near = max(near, step(0.5, g) * step(g, 2.5));
  }
  // Past the tear into neon city the line is one of light
  bool glows = uSplit > 0.003 && uDuo > 0.2 && uDuo < 0.5 && tearSide(uv) > 0.0;
  return mix(c, glows ? uRimA : vec3(1.0, 0.985, 0.95), near);
}

/* A solid thing is a cut-out: a rim of white card round it, and its shadow on the sheet. */
vec3 cutOut(vec3 c, vec2 uv) {
  float near = 0.0;
  for (int k = 0; k < 8; k++) {
    float ang = float(k) * 0.7853982;
    float id = texture2D(tAux, uv + vec2(cos(ang), sin(ang)) * 5.0 * uPx / uRes).b;
    near = max(near, solidId(id) ? 1.0 : 0.0);
  }
  float fell = solidId(texture2D(tAux, uv + vec2(-7.0, 9.0) * uPx / uRes).b) ? 1.0 : 0.0;
  c = mix(c, c * 0.7, uScrap * fell * (1.0 - near));
  return mix(c, vec3(1.0, 0.985, 0.95), uScrap * near);
}

vec4 ghostLines(vec2 uv) {
  vec4 g0 = texture2D(tGhost, uv);
  float r = 1.4 * uPx;
  float e = 0.0;
  vec3 tint = g0.rgb;
  for (int k = 0; k < 8; k++) {
    float ang = float(k) * 0.7853982;
    vec4 g = texture2D(tGhost, uv + vec2(cos(ang), sin(ang)) * r / uRes);
    if (abs(g.a - g0.a) > 0.002) {
      e += 1.0;
      tint = max(tint, g.rgb);
    }
  }
  return vec4(tint, smoothstep(0.05, 0.4, e / 8.0));
}

/*
 * Out of the lake: the deep the valley's dive ends in, with a few lights rising through it, a
 * hair wide. Both pages draw it the same way, so they read as one shot. As uStreaks falls from 1
 * to 0 the game's own water opens in it from the middle outward. Solid things, the diver first,
 * stay in front; flat layers (the lake's own picture) lie behind the deep like the sky.
 */
vec3 water(vec3 c, vec2 uv, float mask) {
  float column = uv.x * uRes.x / (uPx * 34.0);
  float ci = floor(column);
  float drift = hash11(ci * 0.71 + 9.1);
  float run = fract(uv.y * (0.55 + 0.5 * hash11(ci * 2.17 + 3.3)) - uClock * (0.16 + 0.2 * drift)
    + hash11(ci * 3.7 + 5.5) * 5.0);
  float hair = 1.0 - smoothstep(0.3, 1.0, abs(fract(column) - 0.2 - 0.6 * drift) * 34.0);
  float light = step(0.8, hash11(ci * 1.31 + 0.7)) * hair
    * smoothstep(0.0, 0.3, run) * (1.0 - smoothstep(0.3, 0.42, run));
  vec2 out1 = (uv - 0.5) * vec2(uRes.x / uRes.y, 1.0);
  float reach = (1.0 - min(uStreaks, 1.0)) * (0.62 * length(vec2(uRes.x / uRes.y, 1.0)) + 0.3);
  float edge = length(out1) + 0.09 * (noise2(uv * 7.0 + 2.0) - 0.5) + 0.03 * (noise2(uv * 23.0) - 0.5);
  float deep = uStreaks > 0.999 ? 1.0 : smoothstep(reach - 0.22, reach + 0.02, edge);
  // Above 1 there is nothing yet but the deep: the diver comes out of the dark
  float solid = mask * (1.0 - step(254.5, texture2D(tAux, uv).b)) * (2.0 - clamp(uStreaks, 1.0, 2.0));
  return mix(c, uWater + vec3(0.6, 0.66, 0.85) * light * 0.62, deep * (1.0 - solid));
}

/* The sheet of the other universe lies on top: its torn edge shows white fibre and a shadow. */
vec3 tornEdge(vec3 c, vec2 uv) {
  float d = tearSide(uv);
  if (abs(d) > 0.09) return c;
  vec2 px = uv * uRes / uPx;
  float rough = noise2(px / 9.0);
  float broad = noise2(px / 46.0 + 7.0);
  // It throws a shadow on the page under it, deepest right at the edge
  float fell = smoothstep(-0.05, 0.0, d - 0.012 * broad) * step(d, 0.0);
  c = mix(c, c * vec3(0.42, 0.36, 0.5), uSplit * fell * 0.85);
  // Hairs of paper stand out over the shadow
  float hair = noise2(vec2(px.x * 0.11 + px.y * 0.31, px.y * 0.05 - px.x * 0.02));
  float strand = step(0.8, noise2(vec2(px.y * 0.36 + px.x * 0.12, 5.0))) * step(-0.016 * hair, d) * step(d, 0.0);
  // The upper ply is torn furthest back: under it a rougher one shows, a shade darker
  float ply = 0.006 + 0.02 * broad + 0.007 * rough;
  float bare = ply + 0.007 + 0.02 * noise2(px / 31.0 + 21.0);
  vec3 white = vec3(1.0, 0.985, 0.95) * (0.93 + 0.09 * noise2(px / 2.6));
  vec3 under = vec3(0.86, 0.81, 0.73) * (0.9 + 0.14 * noise2(px / 3.4 + 3.0));
  float on = uSplit * step(0.0, d);
  c = mix(c, c * 0.82, on * smoothstep(bare + 0.016, bare, d));
  c = mix(c, white, on * step(d, bare));
  c = mix(c, under, on * step(d, ply) * step(0.35, rough + 0.3 * hair));
  c = mix(c, under * 0.6, on * step(abs(d - ply), 0.0009));
  return mix(c, white, uSplit * strand);
}

vec3 impactFrame(vec3 c, float mask) {
  if (uImpact == 1) return mix(vec3(0.05, 0.03, 0.08), vec3(1.0, 0.98, 0.94), mask);
  if (uImpact == 2) return mix(vec3(1.0, 0.98, 0.94), vec3(0.96, 0.48, 0.11), mask);
  if (uImpact == 3) return mix(vec3(0.05, 0.03, 0.08), vec3(0.1, 0.5, 0.92), mask);
  return c;
}
`;

const MAIN_GLSL = /* glsl */ `
void main() {
  // A picture let into the page: cut along a leaning line on its left, with a gutter of paper
  if (uCut.z > 0.0) {
    float into = (vUv.x - uCut.x - uCut.y * vUv.y) * uRes.x;
    if (into < 0.0) discard;
    if (into < uCut.z) {
      gl_FragColor = vec4(into < uCut.w || into > uCut.z - uCut.w ? uLineColor : vec3(1.0, 0.985, 0.95), 1.0);
      return;
    }
  }
  if (uMaskPass > 0.5) {
    bool across = abs(texture2D(tColor, vUv).a - 0.75) < 0.1;
    if (uMaskPass < 1.5 ? across : !across) discard;
  }
  vec2 uv = vUv;
  // The home side of a torn print keeps its fine dots: no squares, no cut-out edges
  float homeSide = uSplit > 0.003 && tearSide(vUv) < 0.0 ? 1.0 : 0.0;
  if (uPixel > 1.0 && homeSide < 0.5) {
    // Square pixels: every sample of the picture is taken at the middle of its square
    vec2 cell = uPixel * uPx / uRes;
    uv = (floor(vUv / cell) + 0.5) * cell;
  }
  vec3 c;
  if (dot(abs(uOffC) + abs(uOffM) + abs(uOffY), vec2(1.0)) > 0.05) {
    c = vec3(paint(uv + uOffC / uRes).r, paint(uv + uOffM / uRes).g, paint(uv + uOffY / uRes).b);
  } else {
    c = paint(uv);
  }

  vec2 ink = inkEdge(uv);
  float mask = step(0.5, texture2D(tAux, uv).b);
  // Only what has a body stands in the negative: fire and flat layers go with the ground
  if (uImpact > 0) c = impactFrame(c, mask * (1.0 - step(254.5, texture2D(tAux, uv).b)));
  if (uScrap > 0.003 && !solidId(texture2D(tAux, uv).b) && homeSide < 0.5) c = cutOut(c, uv);
  if (homeSide > 0.5 && !solidId(texture2D(tAux, uv).b)) c = slippedStreaks(c, uv);
  // In a torn print the slipped plates belong to the home side
  if (uSplit < 0.003 || homeSide > 0.5) c = fringes(c, uv, mask);
  c = keyline(c, uv, mask, ink.y);
  c = mix(c, uLineColor, ink.x);

  if (uGhost > 0.003) {
    vec4 g = ghostLines(uv);
    c = mix(c, g.rgb, g.a * uGhost * (1.0 - mask));
  }
  if (uStreaks > 0.003) c = water(c, uv, mask);
  if (uSplit > 0.003) c = tornEdge(c, uv);
  if (uPixel > 1.0 && homeSide < 0.5) c = floor(c * 5.0 + 0.5) / 5.0;

  c *= uPaper;
  float grain = noise2(uv * uRes / (uPx * 1.7)) * 0.6 + hash21(floor(uv * uRes / uPx)) * 0.4;
  c *= 1.0 - uGrain * (grain - 0.35);

  if (uBorder > 0.0) {
    vec2 edge = min(uv, 1.0 - uv) * uRes;
    float inside = step(uBorder * uPx, min(edge.x, edge.y));
    c = mix(vec3(1.0, 0.99, 0.96), c, inside);
  }
  gl_FragColor = vec4(c, 1.0);
}
`;

export const COMPOSITE_FRAGMENT = [
  "precision highp float;",
  UNIFORMS_GLSL,
  COMMON_GLSL,
  SKY_GLSL,
  TONE_GLSL,
  LINES_GLSL,
  BLOOM_GLSL,
  PAINT_GLSL,
  OVERLAYS_GLSL,
  MAIN_GLSL,
].join("\n");

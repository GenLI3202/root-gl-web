/**
 * The drawing pass. It reads the G-buffer, works out one light for the whole valley (the sun or
 * the moon with its shadows, the open sky, the lamps) and draws every pixel by hand: in coloured
 * pencil on the west bank, in mineral washes and brush lines on the east, or as pixel art when
 * asked. Both hands work under the same light and with the same colours; only the hand differs.
 */
import { GLSL3, Matrix4, NoBlending, RawShaderMaterial, Vector2, Vector3, Vector4 } from "three";
import type { Texture } from "three";
import { SIGNPOST_BLADES } from "../anchors";
import { MAT, SURFACE } from "../kit";
import { FIREFLIES } from "../drift";
import { climbMiddle, lakeMiddle } from "../pass/below";
import { MOUTH_HEIGHT } from "../pass/land";
import { CLIFF, SHORE_BAND } from "../terrain";
import { RAIN_LAYERS } from "../weather";
import {
  DIVE_DEEP,
  PAPER,
  PIXEL_PALETTE,
} from "../palette";
import {
  COMMON,
  DRAWN_SKY,
  GUST,
  HAND,
  LAMPS,
  LAMP_LIGHT,
  LIGHT_UNIFORMS,
  MIST,
  NOISE,
  SKY,
  SKY_UNIFORMS,
} from "./chunks";
import { FULLSCREEN_VERTEX } from "./fullscreen";
import type { LightUniforms, SkyUniforms } from "./light";
import { SHADOW_LOOKUP, SHADOW_UNIFORMS } from "./shadows";
import type { ShadowUniforms } from "./shadows";

const [VALE_X, , VALE_Z] = lakeMiddle();
const CLIMB_AT = climbMiddle();

/** Metres up the mountain's road over which rain turns into snow: where the ground turns white */
const SNOW_LINE = [MOUTH_HEIGHT + 26, MOUTH_HEIGHT + 38] as const;

/** Lights that can burn in the cliff's niches at once */
const NICHES = 16;

const FRAGMENT = /* glsl */ `
precision highp float;
precision highp sampler2D;
precision highp sampler2DShadow;

in vec2 vUv;
out vec4 outColor;

uniform sampler2D tColor;
uniform sampler2D tNormal;
uniform sampler2D tExtra;
uniform sampler2D tDepth;
uniform sampler2D tLake;
uniform sampler2D tNoise;
uniform sampler2D tHatch;
uniform sampler2D tVerse;
uniform sampler2D tSigns;
uniform mat4 uSignpost;
uniform vec3 uBlade[${SIGNPOST_BLADES.length}];
uniform float uSigned;
uniform mat4 uVerseAt;
uniform vec2 uVerse;

uniform mat4 uInvViewProj;
uniform vec3 uEye;
uniform vec2 uNearFar;
uniform vec2 uRes;
uniform float uPx;
uniform float uGust;
uniform float uDeepen;
// 1 on the mountain beyond the pass, 0 in the valley
uniform float uBeyond;

uniform float uSpatial;
uniform float uInkAll;
uniform float uPixel;
uniform float uBorder;
uniform float uReveal;
uniform float uHush;
uniform vec4 uShrine;
uniform vec4 uSmoke;
uniform vec4 uNiche[${NICHES}];
uniform vec3 uWaterSide;
uniform vec3 uKindly;
uniform vec4 uFly[${FIREFLIES}];

// The weather, each 0..1. x: fog, y: falling snow, z: rain
uniform vec3 uWeather;
uniform float uWind;
uniform vec3 uPaper;
uniform vec3 uPage;
uniform vec3 uPal[16];
uniform float uDive;
uniform vec2 uDiveAt;
uniform vec3 uDiveCol;
${LIGHT_UNIFORMS}
${SKY_UNIFORMS}
${SHADOW_UNIFORMS}

const int M_SKY = ${MAT.sky};
const int M_GROUND = ${MAT.ground};
const int M_ROCK = ${MAT.rock};
const int M_FOLIAGE = ${MAT.foliage};
const int M_WOOD = ${MAT.wood};
const int M_CLOTH = ${MAT.cloth};
const int SURFACE_NEEDLES = ${SURFACE.needles};
const int SURFACE_WEATHERED = ${SURFACE.weathered};
// The way he looks out of the cliff
const vec3 OUTWARD = vec3(${Math.sin(CLIFF.yaw).toFixed(5)}, 0.0, ${Math.cos(CLIFF.yaw).toFixed(5)});
// The middle of the valley as it lies at the mountain's foot, and that of the climb
const vec2 VALE = vec2(${VALE_X.toFixed(1)}, ${VALE_Z.toFixed(1)});
const vec2 CLIMB = vec2(${CLIMB_AT.x.toFixed(1)}, ${CLIMB_AT.z.toFixed(1)});
const int M_WATER = ${MAT.water};
const int M_ACCENT = ${MAT.accent};
const int M_GLOW = ${MAT.glow};
const int M_ROAD = ${MAT.road};
const int M_SNOW = ${MAT.snow};
const int M_SKIN = ${MAT.skin};
${COMMON}
${NOISE}
${SHADOW_LOOKUP}
${LAMP_LIGHT}
${SKY}
${HAND}
${DRAWN_SKY}
${GUST}
${MIST}

vec3 worldAt(vec2 uv, float depth) {
  vec4 p = uInvViewProj * vec4(uv * 2.0 - 1.0, depth * 2.0 - 1.0, 1.0);
  return p.xyz / p.w;
}

float linearDepth(float depth) {
  float z = depth * 2.0 - 1.0;
  return 2.0 * uNearFar.x * uNearFar.y /
    (uNearFar.y + uNearFar.x - z * (uNearFar.y - uNearFar.x));
}

// Nearest of the sixteen palette colours after ordered dithering. Red is reserved
vec3 quantize(vec3 c, vec2 cell, bool allowRed, float dither) {
  if (allowRed) return uPal[15];
  c += (bayer4(cell) - 0.5) * dither;
  float best = 1e9;
  vec3 pick = uPal[0];
  for (int i = 0; i < 15; i++) {
    vec3 d = c - uPal[i];
    float e = dot(d * d, vec3(0.3, 0.5, 0.2));
    if (e < best) { best = e; pick = uPal[i]; }
  }
  return pick;
}

// One layer of falling snow over the sheet. x: the flake itself, y: the faint ring about it
vec2 snowLayer(vec2 at, float size, float speed, float seed, float share) {
  vec2 g = at / size;
  g.y += uTime * speed;
  g.x -= uTime * speed * uWind * 0.35 + sin(g.y * 0.7 + seed) * 0.35;
  vec4 h = cellHash(floor(g) + seed);
  if (h.x > share) return vec2(0.0);
  float d = distance(fract(g), 0.25 + 0.5 * h.yz);
  float r = 0.045 + 0.05 * h.w;
  float core = 1.0 - smoothstep(r * 0.7, r, d);
  return vec2(core, (1.0 - smoothstep(r, r * 1.9, d)) - core);
}

// One layer of rain: short thin strokes running down the sheet, each column at a beat of its own
float rainLayer(vec2 at, vec2 size, float speed, float seed, float share) {
  vec2 g = vec2(at.x - at.y * (0.16 + uWind * 0.07), at.y) / size;
  g.y += uTime * speed + cellHash(vec2(floor(g.x), seed)).y * 7.0;
  vec4 h = cellHash(floor(g) + seed);
  if (h.x > share) return 0.0;
  vec2 f = fract(g);
  float along = smoothstep(0.1, 0.3, f.y) * (1.0 - smoothstep(0.36 + 0.2 * h.z, 0.62 + 0.2 * h.z, f.y));
  return along * (1.0 - smoothstep(0.35, 0.95, abs(f.x - 0.2 - 0.6 * h.y) * size.x));
}

// Outlines. x: where a thing ends before what lies behind it, on the thing's own side only, so
// that the line is one stroke and not two; y: where the form turns hard; z: where two stuffs meet
vec3 linesAt(vec2 uv, float radius, float kind0, float self0, float d0) {
  vec2 o = radius / uRes;
  float lap = 0.0;
  float turn = 0.0;
  float change = 0.0;
  for (int i = 0; i < 2; i++) {
    vec2 off = i == 0 ? vec2(o.x, o.y * 0.35) : vec2(-o.x * 0.35, o.y);
    float dp = linearDepth(texture(tDepth, uv + off).r);
    float dm = linearDepth(texture(tDepth, uv - off).r);
    lap = max(lap, (dp + dm - 2.0 * d0) / d0);
    vec4 np = texture(tNormal, uv + off);
    vec4 nm = texture(tNormal, uv - off);
    turn = max(turn, 1.0 - dot(np.xyz * 2.0 - 1.0, nm.xyz * 2.0 - 1.0));
    float self = texture(tExtra, uv + off).a;
    if (abs(np.a - kind0) > 0.02 || abs(self - self0) > 0.004) change = 1.0;
  }
  return vec3(smoothstep(0.012, 0.05, lap), smoothstep(0.35, 0.9, turn), change);
}

struct Hand {
  vec3 pigment;
  float light;   // 0..1, sun and sky together, before the paper breaks it
  float open;    // how much sky the point sees
  float ridge;
  float tooth;
  vec2 page;     // place on the page in CSS pixels
  vec3 at;       // place in the world
  int kind;
  int surface;
  float dist;
  float tender;  // 1 in the Buddha's recess, on figure and wall alike, 0 away from it
  float cliff;   // 1 on the Longmen cliff
};

// Coloured pencil. Light is paper and warm pigment, shadow a second, cooler layer of strokes;
// the border between them is broken by the paper's tooth, as a pencil breaks it
vec3 pencil(Hand h, vec3 paper) {
  vec3 pig = mix(vec3(luma(h.pigment)), h.pigment, 1.2);
  // Two pencils side by side: the hue wanders a little from stroke to stroke
  float wander = nz(h.at.xz * 0.043 + h.at.y * 0.061).g - 0.5;
  pig = clamp(pig * (1.0 + vec3(0.14, 0.02, -0.18) * wander * 1.4), 0.0, 1.0);
  if (h.kind == M_WOOD) pig = clamp(pig * vec3(1.16, 1.12, 1.04) + 0.02, 0.0, 1.0);
  vec3 warm = mix(pig, uSunTint, 0.12) * mix(vec3(1.14), uSunTint * 1.18, 0.6);
  // Near the eye the shade is open: light comes back from the ground and the sky
  float near = 1.0 - smoothstep(9.0, 30.0, h.dist);
  vec3 cool = pig * mix(uShadeTint, vec3(luma(uShadeTint)) * vec3(1.12, 1.04, 1.0), near * 0.55) * (1.04 + 0.34 * near) +
              vec3(0.012, 0.016, 0.045);
  float cut = smoothstep(0.12, 0.54, h.light + (h.tooth - 0.5) * mix(0.42, 0.24, near));
  vec3 col = mix(cool, warm, cut);
  // Corners the sky does not reach go darker and bluer
  float open = h.open * h.open * (3.0 - 2.0 * h.open);
  col *= mix(vec3(0.44, 0.45, 0.6), vec3(1.0), clamp(open * 1.15 - 0.02, 0.0, 1.0));
  vec2 q = h.page / 430.0;
  float lean = h.kind == M_GROUND ? 0.32 : (h.kind == M_FOLIAGE ? 1.05 : 0.74);
  float shade = clamp(1.0 - cut * 0.85 + (1.0 - open) * 0.35, 0.0, 1.0);
  float h1 = strokes(q, lean, 0.18 + shade * 0.72);
  float h2 = strokes(q * 1.31, lean - 1.1, clamp(shade * 1.3 - 0.55, 0.0, 1.0));
  col *= 1.0 - h1 * (0.1 + 0.12 * shade) - h2 * 0.16;
  // Bare paper shows through on the light side and along ridges
  float bare = (1.0 - strokes(q * 0.9, lean, 0.66)) * cut * (0.35 + 0.65 * h.tooth);
  float far = smoothstep(60.0, 420.0, h.dist);
  return mix(col, paper, clamp(bare * mix(0.24, 0.16, far) + max(h.ridge, 0.0) * cut * 0.34, 0.0, 0.75));
}

// The brush: mineral washes laid wet in three depths, the paper shining through the thin ones,
// ink kept for the line and for dry texture strokes in the shade
vec3 brush(Hand h, vec3 paper) {
  // The valley's washes are laid on full; limestone is left as quiet as it is
  vec3 pig = mix(vec3(luma(h.pigment)), h.pigment, mix(1.2, 1.14, h.cliff)) * 0.97;
  // Pale stone in full sun would come out as bare paper: hold it back to a honey tone
  pig *= mix(vec3(1.0), vec3(1.0, 0.985, 0.94), h.cliff) * (1.0 - 0.13 * h.tender);
  vec3 thin = mix(pig * mix(vec3(1.0), uSunTint, mix(0.5, 0.36, h.cliff)), paper * vec3(1.02, 1.0, 0.95), h.kind == M_ROCK || h.cliff > 0.5 ? 0.16 : 0.28);
  thin = mix(thin, pig * vec3(1.13, 1.1, 1.055), h.tender);
  vec3 deep = pig * mix(vec3(0.6, 0.68, 0.74), uShadeTint * 1.05, 0.4) + vec3(0.0, 0.015, 0.03);
  // Petals and needles glow in their own colour where the light comes through
  if (h.surface == SURFACE_NEEDLES) deep = pig * mix(vec3(0.74, 0.72, 0.76), vec3(0.8), uNight);
  float drift = (nz(h.at.xy * 0.13 + h.at.z * 0.07).r - 0.5) * (1.0 - 0.72 * h.cliff);
  float k = clamp(h.light * mix(mix(0.6, 0.25, h.tender), 1.0, h.open) + drift * 0.26, 0.0, 1.0);
  // Honey stone keeps warm in its shade, with a breath of green, and never goes grey
  deep = mix(deep, pig * vec3(0.8, 0.69, 0.57) + vec3(0.018, 0.024, 0.016), h.cliff);
  deep = mix(deep, pig * vec3(0.71, 0.585, 0.46) + vec3(0.026, 0.02, 0.012), h.tender);
  float a1 = smoothstep(mix(0.2, 0.1, h.tender), mix(0.34, 0.5, h.tender), k);
  float a2 = smoothstep(mix(0.52, 0.34, h.tender), mix(0.7, 0.78, h.tender), k);
  vec3 col = mix(mix(deep, pig, a1), thin, a2);
  // Wet washes leave a darker rim where they stop
  float rim = (1.0 - smoothstep(0.0, 0.05, abs(k - 0.27))) + (1.0 - smoothstep(0.0, 0.05, abs(k - 0.61)));
  col *= 1.0 - 0.08 * rim * (1.0 - h.tender);
  if (h.kind == M_ROCK || h.kind == M_GROUND || (h.kind == M_SKIN && h.cliff > 0.0)) {
    float dry = smoothstep(0.5, 0.66, nz(vec2(h.at.x + h.at.z, h.at.y * 0.35) * 0.4).a);
    vec3 stroke = mix(vec3(0.62, 0.66, 0.68), vec3(0.76, 0.66, 0.5), h.cliff);
    col = mix(col, col * stroke, dry * (1.0 - a2 * 0.7) * 0.4 * (1.0 - h.cliff * 0.7) * (1.0 - h.tender * 0.8));
  }
  // Colour settles in the paper's grain
  col *= 0.97 + 0.07 * h.tooth;
  return mix(col, paper, max(h.ridge, 0.0) * a1 * 0.25);
}

// What a wet or a damp road gives back: the sky low over it, broken up along the way one looks,
// and every lamp as a stretched pool of its light
vec3 wetSheen(vec3 col, vec3 p, vec3 n, vec3 dir, float dist, float wet) {
  vec2 q = vec2(dot(p.xz, normalize(dir.xz)) * 0.16, dot(p.xz, normalize(vec2(-dir.z, dir.x))) * 1.1);
  // Far off the ripples are finer than the picture's points: there it lies smooth
  float ripple = (nz(q * 0.21).r - 0.5) * smoothstep(30.0, 7.0, dist);
  float puddle = smoothstep(0.36, 0.66, nz(p.xz * 0.083).g + 0.35 * ripple);
  vec3 r = reflect(dir, normalize(n + vec3(ripple * 0.07, 0.0, ripple * 0.05)));
  r.y = max(r.y, 0.02);
  float cloud;
  vec3 sky = skyColor(normalize(r), ripple * 0.5, 0.0, cloud) * mix(vec3(1.0), uGrade * 1.3, uNight);
  // From up on the mountain one looks down on it more steeply, and still it shines
  float graze = pow(1.0 - clamp(dot(-dir, n), 0.0, 1.0), mix(3.0, 1.7, uBeyond));
  vec3 held = mix(col, mix(sky, col, 0.25), wet * (0.12 + 0.1 * uBeyond + 0.72 * graze) * mix(0.45, 1.0, puddle));
  for (int i = 0; i < ${LAMPS}; i++) {
    float reach = uLampAt[i].w;
    if (reach <= 0.0) continue;
    vec3 to = uLampAt[i].xyz - p;
    float d = length(to);
    if (d > reach * 1.6) continue;
    float on = uLampCol[i].a >= 2.0 ? 1.0 : uLampOn * uNight;
    vec3 off = to / d - r;
    // Drawn out toward the eye, as light is on wet ground
    float spot = exp(-dot(off.xz, off.xz) * 34.0 - off.y * off.y * 3.0);
    held += uLampCol[i].rgb * on * spot * wet * (0.5 + 0.5 * puddle) * (1.0 - d / (reach * 1.6)) * 0.55;
  }
  return held;
}

// Cloud that has settled in the valley: flat banks seen from above, torn at their edges
float valleyCloud(vec3 eye, vec3 dir, float dist) {
  float sum = 0.0;
  for (int i = 0; i < 3; i++) {
    float level = 17.0 + float(i) * 5.5;
    float t = (level - eye.y) / dir.y;
    if (t < 120.0 || t > dist) continue;
    vec2 at = (eye + dir * t).xz;
    float big = nz(at * 0.0021 + vec2(uTime * 0.0002, 0.31)).r;
    float torn = nz(at * 0.0093 + vec2(uTime * 0.0004, 0.77)).g;
    float body = smoothstep(0.6 + 0.025 * float(i), 0.72 + 0.025 * float(i), big + (torn - 0.5) * 0.3);
    // Clear over the lake and the houses and before them: the banks lie along the woods behind
    body *= smoothstep(210.0, 300.0, distance(at, VALE));
    sum = max(sum, body * smoothstep(330.0, 440.0, t));
  }
  return sum;
}

void main() {
  vec2 uv = vUv;
  float aspect = uRes.x / uRes.y;
  vec2 frag = uv * uRes / uPx;

  vec4 C = texture(tColor, uv);
  vec4 N = texture(tNormal, uv);
  vec4 X = texture(tExtra, uv);
  float depth = texture(tDepth, uv).r;
  int kind = int(floor(N.a * 16.0));
  int surface = int(floor(X.b * 32.0));
  bool sky = kind == M_SKY;
  bool water = kind == M_WATER;

  vec3 dir = normalize(worldAt(uv, 1.0) - uEye);
  vec3 p = sky ? uEye + dir * 900.0 : worldAt(uv, depth);
  float dist = sky ? 900.0 : distance(p, uEye);
  vec3 n = sky ? -dir : normalize(N.xyz * 2.0 - 1.0);
  float glow = sky || water ? 0.0 : C.a;
  float tooth = nz(frag / 190.0).b;
  vec3 paper = uPaper * (0.965 + 0.05 * nz(frag / 256.0).b) * (0.98 + 0.04 * nz(frag / 1100.0).r);
  vec2 cell = floor(uv * uRes);

  float handed = mix(uInkAll, brushAt(sky ? (uEye + dir * 240.0).xz : p.xz), uSpatial);

  vec3 col = paper;
  vec3 pixel = vec3(0.0);
  float lakeIn = 0.0;
  vec3 lakeCol = vec3(0.0);

  if (sky) {
    col = drawnSky(dir, frag, handed, tooth, paper, 1.0);
    if (uPixel > 0.001) {
      float cloud;
      pixel = quantize(skyColor(dir, 0.0, handed, cloud), cell, false, 0.085);
    }
  } else if (water) {
    // The lake has a picture of its own, point for point under this one
    vec3 held = texelFetch(tLake, ivec2(gl_FragCoord.xy), 0).rgb;
    pixel = quantize(held, cell, false, 0.085);
    // A thread of light where the water meets the bank, a pixel or two wide
    float thread = clamp(dist * dist * 0.0012 / max(uEye.y, 1.0), 0.015, 0.4);
    float rim = 1.0 - smoothstep(thread * 0.5, thread, C.a * SHORE_BAND);
    lakeIn = 1.0;
    lakeCol = mix(held, mix(vec3(0.93, 0.96, 0.96), uGrade * 1.4, uNight), rim * 0.32);
    lakeCol = mix(lakeCol, pixel, uPixel);
  } else {
    // Far mountains are modelled by a light from further round the side, as a drawing would
    float aside = smoothstep(170.0, 260.0, dist) * (1.0 - handed) * (1.0 - uBeyond);
    float fromFace = uShrine.w > 0.0 ? distance(p, uShrine.xyz) : 999.0;
    vec3 toSun = normalize(uSunDir * mix(vec3(1.0), vec3(1.5, 0.62, 0.2), aside));
    // The high range round the climb: every mountain of it has the light from the left and a little
    // from behind whoever looks at it from the road, as a painter would have it
    float ranged = uBeyond * smoothstep(520.0, 640.0, distance(p.xz, CLIMB));
    if (ranged > 0.0) {
      vec2 away = normalize(p.xz - CLIMB);
      toSun = normalize(mix(toSun, vec3(0.72 * away.y - 0.42 * away.x, 0.55, -0.72 * away.x - 0.42 * away.y), ranged));
    }
    float tender = 1.0 - smoothstep(5.5, 9.5, fromFace);
    float cliff = 1.0 - smoothstep(uShrine.w, uShrine.w * 1.25, fromFace);
    // Seen from the mountain only its rock is the cliff, not the meadow and the wood about it
    if (uBeyond > 0.5 && kind != M_ROCK && kind != M_SKIN) cliff = 0.0;
    // The recess and the Buddha in it are one rock under one light: the sun wraps softly round
    // every form in there, and one shadow with a broad edge lies over wall, halo and figure
    float niche = (1.0 - smoothstep(9.0, 18.0, fromFace)) * (uBeyond > 0.5 ? cliff : 1.0);
    // From the far bank the forms are small: there light and shade are set further apart
    float afar = smoothstep(45.0, 95.0, dist);
    // Over the cliff it stands a little lower than over the valley, and so do its shadows
    toSun = normalize(mix(toSun, uCliffSun, cliff));
    float sun = mix(max(dot(n, toSun), 0.0), pow(max((dot(n, toSun) + 0.1) / 1.1, 0.0), mix(1.5, 2.6, afar)) * mix(1.0, 1.25, afar), niche);
    if (sun > 0.0) {
      float thrown = shadowSoft(p, n, nz(uv * uRes / 256.0).b, mix(0.0035, mix(0.015, 0.008, smoothstep(4.0, 2.4, fromFace)), niche));
      sun *= mix(thrown, 0.1 + 0.9 * thrown, niche);
    }
    // What the lake throws back into the recess, low and from the front: it keeps the face gentle,
    // and it falls on the wall beside it just the same
    float lakeward = max(dot(n, uKindly), 0.0);
    float thrownBack = niche * (0.02 + 0.19 * lakeward * lakeward);
    // Where words come out of the rock a stray beam of sun gives way to them
    vec2 onVerse = vec2(-1.0);
    if (uVerse.y > 0.001 && cliff > 0.0 && (kind == M_ROCK || kind == M_SKIN)) {
      vec4 q = uVerseAt * vec4(p, 1.0);
      if (q.w > 0.0) onVerse = q.xy / q.w;
      vec2 off = max(abs(onVerse - 0.5) - vec2(0.42, 0.46), 0.0) * vec2(1.0, onVerse.y < 0.5 ? 0.42 : 1.4);
      sun *= 1.0 - smoothstep(0.62, 0.0, length(off)) * smoothstep(0.0, 0.35, uVerse.x) * uVerse.y;
    }
    float fill = 0.5 + 0.5 * n.y;
    // A hillside turned from the sun still lies open to the whole sky
    if (kind == M_GROUND) sun += 0.62 * n.y * (1.0 - smoothstep(-0.1, 0.34, dot(n, toSun)));
    // How far the carving is too fine for the picture: there it is left to light and shade, or
    // its lines would close up into black
    float coarse = smoothstep(0.035, 0.065, dist * length(dFdy(dir))) * cliff;
    // Leaves let light through: a tree is never black on its far side
    if (kind == M_FOLIAGE) sun = sun * 1.05 + 0.14 + 0.14 * uBeyond;
    // On the mountain road, meadow and snow throw light up at walls and stones from all sides
    if (kind == M_ROCK) sun += 0.2 * uBeyond * (1.0 - cliff) * (1.0 - smoothstep(60.0, 140.0, dist)) * (1.0 - smoothstep(0.0, 0.4, sun));

    Hand h;
    h.pigment = C.rgb;
    h.light = clamp(sun * 0.95 + 0.15 * fill + thrownBack, 0.0, 1.0);
    h.open = kind == M_FOLIAGE ? 0.5 + 0.5 * X.r : X.r;
    h.open = mix(h.open, max(h.open, 0.86), coarse * niche * 0.35);
    h.ridge = X.g * 2.0 - 1.0;
    // On a road the ridge tells how wet it is
    float wet = kind == M_ROAD ? max(h.ridge, 0.0) : 0.0;
    if (kind == M_ROAD) h.ridge = 0.0;
    h.tooth = tooth;
    h.page = frag;
    h.at = p;
    h.kind = kind;
    h.surface = surface;
    h.dist = dist;
    h.tender = niche;
    h.cliff = cliff;
    // Wind goes over the meadows in long bright waves
    if (kind == M_GROUND && handed < 0.9) {
      float gust = gustOver(p.xz, uGust);
      h.pigment *= 1.0 + gust * 0.16 * smoothstep(20.0, 60.0, dist);
    }
    vec3 a = handed < 0.995 ? pencil(h, paper) : vec3(0.0);
    vec3 b = handed > 0.005 ? brush(h, paper) : vec3(0.0);
    col = mix(a, b, handed);
    // Up here snow is most of what one sees: it is modelled softly, cream in the sun and lilac
    // blue in the shade, with a few strokes that follow the slope
    if (uBeyond > 0.5 && kind == M_SNOW) {
      float lit = clamp(sun * 0.92 + 0.06 * fill, 0.0, 1.0);
      // On the high range every fold of a sunny flank is to be told from the next
      lit = mix(lit, smoothstep(0.3, 1.02, lit), ranged * 0.8);
      // Near to, the wind has left long shallow waves in it, each with a little shade behind
      vec2 blown = vec2(dot(p.xz, vec2(0.82, 0.57)), dot(p.xz, vec2(-0.57, 0.82)) + p.y * 1.4);
      float wave = nz(blown * vec2(0.021, 0.074)).r * 0.7 + nz(blown * vec2(0.06, 0.19) + 0.4).g * 0.3;
      lit *= 1.0 - 0.5 * smoothstep(0.47, 0.66, wave) * (1.0 - smoothstep(60.0, 190.0, dist)) * smoothstep(0.15, 0.5, lit);
      float soft = smoothstep(0.1, 0.92, lit + (tooth - 0.5) * 0.14);
      vec3 shadow = uShadeTint * mix(1.36, 1.5, h.open) + vec3(0.05, 0.05, 0.02);
      vec3 bright = mix(vec3(1.0), uSunTint, 0.55) * 1.01;
      vec3 snow = mix(shadow, bright, soft) * mix(0.9, 1.0, smoothstep(0.55, 0.95, h.open));
      float mark = strokes(frag / 430.0, 0.5, 0.2 + 0.5 * (1.0 - soft));
      snow *= 1.0 - mark * mix(0.11, 0.045, soft);
      col = mix(col, clamp(snow, 0.0, 1.0) * mix(C.rgb, sqrt(C.rgb), smoothstep(0.75, 0.95, luma(C.rgb))), 0.92);
    }
    // White plumage stays white against the honey stone
    if (kind == M_CLOTH) col = mix(col, C.rgb * mix(uShadeTint * 1.3, vec3(1.04), smoothstep(0.1, 0.5, h.light)), 0.6 * smoothstep(0.7, 0.85, luma(C.rgb)));
    // Living skin and bright paint keep their colour; the Buddha's skin is stone in its own light
    if (kind == M_ACCENT || kind == M_SKIN) col = mix(col, C.rgb * mix(uShadeTint * 1.1, uSunTint, smoothstep(0.2, 0.55, h.light)), 0.45 * (1.0 - cliff));

    // Outlines: a sharp pencil in the west, an even iron wire in the east, and never black. A thing
    // is parted from the next by light and colour first; the line only says where it ends
    vec2 wobUv = uv * vec2(aspect, 1.0);
    vec2 wob = (nz(wobUv * 1.7).rg - 0.5) * 1.4 * uPx / uRes * (1.0 - handed);
    float swell = nz(wobUv * 2.6).a;
    float near = 1.0 - smoothstep(6.0, 26.0, dist);
    float radius = mix(0.62, 1.1, near) * mix(1.0, 0.85 + 0.3 * swell, handed) * max(uPx, 1.0);
    vec2 at = uv + wob;
    vec4 Nw = texture(tNormal, at);
    vec3 ln = linesAt(at, radius, Nw.a, texture(tExtra, at).a, linearDepth(texture(tDepth, at).r));
    float line = max(ln.x * 0.78, max(ln.y * 0.13, ln.z * 0.15)) + max(-h.ridge - 0.12, 0.0) * 0.2;
    if (kind == M_FOLIAGE) line = ln.x * 0.05;
    // A white bird must not vanish under its own outline
    if (kind == M_CLOTH) line *= 0.3;
    if (kind == M_GROUND || kind == M_SNOW) line = max(ln.x * 0.4, ln.z * 0.1);
    // Cliff, niche and Buddha are one rock: light alone tells them apart, never a line
    if (kind == M_SKIN) line *= 1.0 - cliff;
    // Forty metres off it has all but gone, unless the whole sheet is drawn in the one pen
    float alone = 1.0 - uSpatial;
    line *= mix(1.0, mix(0.06, 0.3, alone), smoothstep(12.0, 42.0, dist)) * mix(1.0, 1.35, alone);
    float press = mix(0.6 + 0.4 * nz(wobUv * 7.0).a, 0.9, handed);
    // The thing's own colour, pressed dark: brown on wood, green on a pine, deep blue by night
    vec3 own = clamp(mix(vec3(luma(C.rgb)), C.rgb, 1.45), 0.0, 1.0);
    vec3 lead = min(mix(own * 0.4 + vec3(0.02, 0.012, 0.01), own * 0.3 + vec3(0.03, 0.06, 0.2), uNight), col);
    col = mix(col, lead, clamp(line * press, 0.0, 1.0));

    if (uPixel > 0.001) {
      float steps = (floor(h.light * 3.0 + 0.5) / 3.0) * 0.6 + 0.45;
      vec3 lit = C.rgb * steps * uGrade + C.rgb * lampLight(p, n);
      pixel = quantize(mix(lit, C.rgb, glow), cell, kind == M_ACCENT, 0.085);
      pixel = mix(pixel, uPal[0], max(ln.x, ln.z) * 0.55);
    }

    // Warm on the side of the sun, and a warm brown on the other: it is the back of honey stone
    if (niche > 0.0) {
      vec3 twofold = mix(vec3(1.02, 0.985, 0.94), vec3(1.05, 1.02, 0.98), smoothstep(0.12, 0.62, sun));
      col *= mix(vec3(1.0), twofold, niche * (1.0 - uNight));
    }
    // The hour laid over the drawing, and the lamps' warmth on what they reach
    vec3 lamp = lampLight(p, n);
    vec3 dusky = col * uGrade;
    // In the recess, and there: him, or the wall he sits before. (From afar the cliff's own rock
    // looks through the thinned wall here and there)
    float within = surface == SURFACE_WEATHERED ? niche : kind == M_SKIN ? 1.0 - smoothstep(5.0, 6.5, fromFace) : 0.0;
    float him = surface == SURFACE_WEATHERED ? smoothstep(0.45, 0.55, X.a) : 0.0;
    // Shoulders and hair run back into the wall and cross it there: from near he grows out of
    // it by degrees, so that no seam shows; from afar no one could see it, and his outline counts
    him *= mix(smoothstep(-1.75, -0.9, dot(p - uShrine.xyz, OUTWARD)), 1.0, afar);
    if (cliff > 0.0 && uNight > 0.0) {
      // By night the cliff sinks back into the blue with the far mountains; the moon finds its
      // upper edges, and on the Buddha the brow, the nose, the shoulders and the folds
      float l = mix(luma(col), luma(C.rgb), 0.5);
      float edge = smoothstep(0.1, 0.85, sun) * mix(0.75, 1.0, smoothstep(-0.1, 0.6, n.y + 0.35));
      vec3 deepBlue = vec3(0.145, 0.205, 0.39);
      // It is brightest about the face and dies away over robe, wall and cliff alike; he takes a
      // little more of it than the rock about him, never so much that he would leave it
      float about = kind == M_SKIN ? 1.0 - smoothstep(4.0, 13.5, fromFace) : 0.0;
      float silvered = about * mix(0.4, 0.68, him);
      vec3 silver = mix(vec3(0.28, 0.38, 0.63), vec3(0.64, 0.72, 0.92), silvered);
      vec3 moonlit = l * mix(mix(deepBlue, vec3(0.24, 0.31, 0.5), about), silver, edge) * mix(1.12, 1.3, silvered);
      moonlit = mix(moonlit, dusky * 0.55, 0.2);
      dusky = mix(dusky, moonlit, cliff * uNight);
    }
    // Light alone brings him forward: brow, nose, shoulders and knees take a little more of it, the
    // wall behind him a little less. It is the same stone, and where he turns into the wall both
    // are at rest
    if (within > 0.0) {
      float facing = smoothstep(0.25, 0.9, dot(n, normalize(uCliffSun + uKindly)));
      dusky *= 1.0 + within * mix(mix(0.05, 0.085, afar), 0.05, uNight) * him * facing;
      dusky *= 1.0 - within * mix(0.09, 0.15, afar) * (1.0 - him);
    }
    col = dusky + mix(col, C.rgb, 0.35) * lamp;
    if (wet > 0.02) col = wetSheen(col, p, n, dir, dist, wet);
    // A dozen niches hold a small amber light, as on the evenings when Longmen is open
    if (cliff > 0.0 && uNight > 0.02) {
      for (int i = 0; i < ${NICHES}; i++) {
        float reach = uNiche[i].w;
        if (reach <= 0.0) continue;
        float d = distance(p, uNiche[i].xyz) / reach;
        if (d > 2.2) continue;
        float waver = 0.9 + 0.1 * sin(uTime * (1.1 + float(i) * 0.17) + float(i) * 2.3);
        col += C.rgb * vec3(1.0, 0.62, 0.24) * exp(-d * d * 2.0) * (reach > 1.5 ? 0.34 : 0.95) * waver * uNight * (1.0 - tender);
      }
    }
    if (glow > 0.01) col = mix(col, C.rgb * mix(0.97, 1.12, uNight), clamp(glow * (0.45 + 0.75 * uLampOn), 0.0, 1.0));

    // At the cliff the sun has one side of the face and the water the other. What the pool throws
    // back comes from the front and the side, never from below, and wavers on the stone
    if (uShrine.w > 0.0) {
      float reach = 1.0 - smoothstep(uShrine.w * 0.55, uShrine.w, fromFace);
      if (reach > 0.0) {
        float side = max(dot(n, uWaterSide), 0.0);
        vec2 net = vec2(dot(p.xz, vec2(uWaterSide.z, -uWaterSide.x)), p.y) * 0.052;
        float a1 = nz(net + vec2(uTime * 0.0045, uTime * 0.007)).r;
        float a2 = nz(net * 1.7 + vec2(-uTime * 0.006, uTime * 0.0055) + 0.37).g;
        float waver = pow(1.0 - abs(a1 + a2 - 1.0), 9.0);
        vec3 cool = mix(vec3(0.8, 0.76, 0.66), vec3(0.24, 0.34, 0.6), uNight);
        float shaded = 1.0 - 0.85 * smoothstep(0.08, 0.5, sun);
        col += C.rgb * cool * side * reach * shaded * (0.18 + 0.2 * waver) * mix(1.0, 0.7, uNight);
      }
    }

    // The signpost's names, dark brown paint worn thin along the grain
    if (uSigned > 0.5 && dist < 24.0) {
      vec3 q = (uSignpost * vec4(p, 1.0)).xyz;
      if (q.y > 1.9 && q.y < 2.42 && length(q.xz) < 0.75) {
        vec3 facing = mat3(uSignpost) * n;
        for (int i = 0; i < ${SIGNPOST_BLADES.length}; i += 1) {
          vec3 blade = uBlade[i];
          vec2 along = vec2(cos(blade.z), -sin(blade.z));
          float outward = dot(q.xz, along) * blade.y;
          float up = q.y - blade.x;
          vec2 across = vec2(-along.y, along.x);
          float front = dot(facing.xz, across);
          // Clear of the post and of the pointed end; the edges stay bare
          if (abs(up) > 0.066 || outward < 0.1 || outward > 0.56 || abs(dot(q.xz, across)) > 0.045) continue;
          if (abs(front) < 0.6) continue;
          float s = (outward - 0.1) / 0.46;
          s = blade.y * front > 0.0 ? s : 1.0 - s;
          float row = (float(${SIGNPOST_BLADES.length - 1} - i) + 0.5 + up / 0.132) / float(${SIGNPOST_BLADES.length});
          float paint = smoothstep(0.3, 0.62, texture(tSigns, vec2(s, row)).r);
          paint *= 0.8 + 0.2 * smoothstep(0.3, 0.6, nz(vec2(outward * 0.6, q.y * 3.0)).g);
          col = mix(col, col * vec3(0.3, 0.17, 0.13), paint * smoothstep(24.0, 15.0, dist));
          break;
        }
      }
    }

    // Words come out of the rock beside the face, one after the other: washed-in ink on the lit
    // stone, a paler cut where the stone is dark, moonlight by night
    if (onVerse.x > 0.0 && onVerse.x < 1.0 && onVerse.y > 0.0 && onVerse.y < 1.0) {
      vec2 ink = texture(tVerse, onVerse).rg;
      float come = smoothstep(0.0, 1.0, (uVerse.x * 1.5 - ink.g) * 2.0);
      // Worn by weather, as everything cut into this rock
      float worn = 0.62 + 0.38 * smoothstep(0.25, 0.6, nz(onVerse * vec2(0.5, 0.9) + 0.31).a);
      float cut = smoothstep(0.25, 0.7, ink.r) * come * worn * uVerse.y;
      vec3 onLit = col * vec3(0.4, 0.34, 0.31);
      vec3 onDark = col + vec3(0.34, 0.29, 0.2);
      vec3 word = mix(mix(onDark, onLit, smoothstep(0.3, 0.42, luma(col))), vec3(0.7, 0.79, 0.96), uNight);
      col = mix(col, word, cut * mix(0.72, 0.62, uNight));
    }

    // Air: far ground pales toward the haze, warm and blue by turns
    float far = 1.0 - exp(-max(dist - 48.0, 0.0) / 520.0);
    vec3 haze = mix(mix(uSkyMid, uMistCol, 0.3), uMistCol, handed);
    // The high country stands in clear air: what is far off turns a little bluer there, never grey
    haze = mix(haze, mix(uSkyMid, uSkyTop, 0.42), uBeyond);
    col = mix(col, haze, far * mix(mix(0.4, 0.42, handed), 0.24, uBeyond));
  }

  col = mix(col, pixel, uPixel);

  // Mist between the peaks: the same air for land and sky
  if (!water) {
    float veil = max(mistBanks(uEye, dir, dist), sky ? 0.0 : mistBelow(dir, p, dist));
    vec3 mist = mix(uMistCol, uMistCol * vec3(0.93, 0.96, 1.02), nz(frag / 500.0).g);
    if (uPixel > 0.001) veil = mix(veil, floor(veil * 4.0 + bayer4(cell)) / 4.0, uPixel);
    col = mix(col, mist, veil * (sky ? 0.82 : 1.0));
  }
  if (uBeyond > 0.5 && !sky && dir.y < -0.02) {
    float cloud = valleyCloud(uEye, dir, dist);
    col = mix(col, mix(vec3(0.995, 0.975, 0.95), uMistCol * 1.05, max(uNight, 0.25)), cloud * 0.8);
  }
  if (uLampOn > 0.3) col += lampHalo(uEye, dir, dist) * (1.0 - uPixel) * smoothstep(0.3, 1.0, uLampOn) * uNight;
  col = mix(col, lakeCol, lakeIn);
  // Smoke: a thin plume on an upright plane through the chimney, leaning with the wind and
  // coming apart as it rises, smudged rather than drawn
  if (uSmoke.w > 0.5) {
    vec2 to = normalize(uSmoke.xz - uEye.xz);
    float t = dot(uSmoke.xz - uEye.xz, to) / max(dot(dir.xz, to), 0.05);
    vec3 q = uEye + dir * t - uSmoke.xyz;
    if (q.y > 0.0 && q.y < 9.0 && t < dist + 0.5) {
      float across = dot(q.xz, vec2(-to.y, to.x));
      float rise = q.y - uTime * 0.16;
      float lean = q.y * q.y * (0.035 + 0.02 * uWind) + (nz(vec2(0.3, rise * 0.035)).r - 0.5) * q.y * 0.9;
      float wide = 0.09 + q.y * 0.07;
      float body = exp(-pow((across - lean) / wide, 2.0));
      float torn = smoothstep(0.3, 0.62, nz(vec2((across - lean) * 0.09, rise * 0.05)).g + 0.2 * (1.0 - q.y / 9.0));
      float thin = smoothstep(0.0, 0.5, q.y) * (1.0 - smoothstep(3.0, 9.0, q.y));
      col = mix(col, mix(vec3(0.95, 0.94, 0.95), uMistCol * 1.05, uNight), body * torn * thin * 0.45);
    }
  }
  // Fireflies: a small soft light about each, over whatever stands behind it
  if (uNight > 0.4) {
    for (int i = 0; i < ${FIREFLIES}; i++) {
      if (uFly[i].w < 0.02) continue;
      vec3 to = uFly[i].xyz - uEye;
      float along = dot(to, dir);
      if (along < 0.5 || along > dist + 0.4) continue;
      float off = length(to - dir * along);
      // Never smaller than a few points on the screen, however far away it is
      float wide = 0.13 + along * 0.0032;
      float r = off / wide;
      if (r > 3.0) continue;
      col += vec3(0.86, 0.92, 0.36) * uFly[i].w * (exp(-r * r * 9.0) * 0.9 + exp(-r * r * 1.1) * 0.24);
    }
  }

  // The light comes in from the left and lies a little warmer and fuller there
  float toward = smoothstep(0.0, 1.0, uv.x);
  col *= mix(mix(vec3(1.085, 1.075, 1.05), vec3(0.965, 0.97, 0.985), toward), vec3(1.0), uNight);

  // While a press is held on the water the valley about it falls quiet and dim
  if (uDeepen > 0.0 && !water) col *= mix(vec3(1.0), vec3(0.66, 0.68, 0.76), uDeepen);

  // Weather lies over the finished drawing. Fog is the paper left bare: far things and low
  // ground go first, in drifting patches
  if (uWeather.x > 0.001) {
    float far = sky ? 0.9 : smoothstep(14.0, 150.0, dist);
    float low = sky ? 0.0 : (1.0 - smoothstep(0.0, 14.0, p.y)) * smoothstep(20.0, 80.0, dist);
    float drift = nz(vec2(p.x, sky ? 0.0 : p.z) * 0.006 + vec2(uTime * 0.004, 0.0)).g;
    float veil = uWeather.x * clamp(far * 0.86 + low * 0.4, 0.0, 1.0) * (0.72 + 0.56 * drift);
    col = mix(col, uMistCol, clamp(veil, 0.0, 0.92));
  }
  vec2 fall = mix(frag, (floor(frag / 4.0) + 0.5) * 4.0, step(0.5, uPixel));
  // Up where the ground is white the rain comes down as a few small flakes
  float white = uBeyond * smoothstep(${SNOW_LINE[0].toFixed(1)}, ${SNOW_LINE[1].toFixed(1)}, uEye.y);
  float wet = uWeather.z * (1.0 - white);
  if (wet > 0.001) {
    // It hangs before what is far off: nothing of it crosses whoever walks here, and little the sky
    float seen = sky ? 0.5 : smoothstep(9.0, 30.0, dist);
    float drops = max(${RAIN_LAYERS.map(({ wide, tall, share, speed, faint }, n) =>
      `rainLayer(fall, vec2(${wide.toFixed(1)}, ${tall.toFixed(1)}), ${speed.toFixed(1)}, ${(3 + n * 8).toFixed(1)}, wet * ${share}) * ${faint.toFixed(1)}`
    ).join(",\n                      ")});
    col = mix(col, mix(vec3(0.44, 0.52, 0.68), vec3(0.72, 0.78, 0.95), uNight), drops * seen * mix(0.36, 0.5, wet));
  }
  if (uWeather.z * white > 0.001) {
    float share = 0.16 * uWeather.z * white;
    vec2 flakes = snowLayer(fall, 34.0, 1.0, 7.0, share) * 0.8 + snowLayer(fall, 22.0, 0.75, 13.0, share) * 0.65;
    float seen = mix(0.45, 1.0, sky ? 1.0 : smoothstep(7.0, 24.0, dist));
    col = mix(col, vec3(0.6, 0.67, 0.8), clamp(flakes.y, 0.0, 1.0) * 0.24 * seen);
    col = mix(col, vec3(1.0), clamp(flakes.x, 0.0, 1.0) * seen);
  }
  if (uWeather.y > 0.001) {
    float share = uWeather.y * 0.75;
    vec2 flakes = snowLayer(fall, 40.0, 1.5, 1.0, share) + snowLayer(fall, 27.0, 1.1, 7.0, share) * 0.85 +
                  snowLayer(fall, 18.0, 0.8, 13.0, share) * 0.7;
    col = mix(col, vec3(0.6, 0.67, 0.8), clamp(flakes.y, 0.0, 1.0) * 0.3);
    col = mix(col, vec3(1.0), clamp(flakes.x, 0.0, 1.0));
  }

  // The sheet: its fibres, and the ragged edge where the drawing stops short of the page
  float fibre = nz(frag / 256.0).b;
  vec3 page = uPage * (0.965 + 0.05 * fibre) * (0.975 + 0.05 * nz(frag / 1100.0).r);
  col *= 0.965 + 0.055 * fibre;
  vec2 q = min(uv, 1.0 - uv);
  q.x *= aspect;
  vec2 wobUv = uv * vec2(aspect, 1.0);
  float margin = min(q.x, q.y);
  float rag = (nz(wobUv * 2.1).r - 0.5) * 0.05 + (texture(tHatch, rot(0.7) * frag * 0.0031).g - 0.4) * 0.03;
  float fade = smoothstep(0.004, 0.044, margin + rag * uBorder + (1.0 - uBorder));
  col = mix(page, col, fade);

  // Entry: the finished picture goes quiet, and the land shows the model it was made from, a
  // contour map in thin pale lines. Then the light sweeps in from the left, as at sunrise; it
  // burns warm along its front and leaves the living valley behind it
  if (uReveal < 0.999 && uHush > 0.001) {
    vec3 night = uPage * 1.6 + 0.04;
    vec3 quiet = mix(vec3(luma(col)), col, 0.6) * vec3(0.74, 0.79, 0.96);
    quiet = mix(quiet, mix(quiet, night, 0.35), uNight);
    if (kind == M_GROUND || kind == M_ROCK || kind == M_SNOW) {
      float f = p.y / 2.0;
      float minor = 1.0 - smoothstep(0.4, 1.3, abs(fract(f - 0.5) - 0.5) / fwidth(f));
      float g = p.y / 10.0;
      float major = 1.0 - smoothstep(0.8, 1.9, abs(fract(g - 0.5) - 0.5) / fwidth(g));
      // Where the land is level or edge-on the lines would run together
      float room = 1.0 - smoothstep(0.25, 0.6, fwidth(f));
      quiet = mix(quiet, vec3(1.0, 0.9, 0.68), max(minor * 0.5, major * 0.85) * room);
    }
    float along = uv.x * 0.78 + (1.0 - uv.y) * 0.22 + (nz(wobUv * 1.2).g - 0.5) * 0.14;
    float reach = uReveal * 1.5 - 0.22;
    float shown = smoothstep(along - 0.05, along + 0.1, reach);
    float front = shown * (1.0 - smoothstep(along + 0.05, along + 0.38, reach));
    vec3 warm = mix(col, vec3(1.0, 0.83, 0.52), 0.34) + vec3(0.1, 0.055, 0.0);
    warm = mix(warm, col * 1.3 + vec3(0.03, 0.04, 0.07), uNight);
    col = mix(mix(col, mix(page, quiet, fade), uHush), mix(col, warm, front * fade), shown);
  }

  // The dive: the deep spreads from where the diver went in until it is all there is. A few lights
  // rise through it, a hair wide; the game's first picture is drawn the same way
  if (uDive > 0.001) {
    vec2 dv = (uv - uDiveAt) * vec2(aspect, 1.0);
    float ragged = (nz(wobUv * 2.3).r - 0.5) * 0.16 + (nz(wobUv * 8.0).g - 0.5) * 0.05;
    float open = uDive * (aspect + 1.45) - 0.12;
    float inside = 1.0 - smoothstep(open - 0.16, open + 0.04, length(dv) + ragged);
    float column = uv.x * uRes.x / (uPx * 34.0);
    vec4 h = cellHash(vec2(floor(column), 7.0));
    float run = fract(uv.y * (0.55 + 0.5 * h.y) - uTime * (0.16 + 0.2 * h.z) + h.w * 5.0);
    float hair = 1.0 - smoothstep(0.3, 1.0, abs(fract(column) - 0.2 - 0.6 * h.z) * 34.0);
    float light = step(0.8, h.x) * hair * smoothstep(0.0, 0.3, run) * (1.0 - smoothstep(0.3, 0.42, run));
    col = mix(col, uDiveCol + vec3(0.6, 0.66, 0.85) * light * 0.62, inside);
  }

  outColor = vec4(col, 1.0);
}
`;

export interface CompositeUniforms extends LightUniforms, SkyUniforms, ShadowUniforms {
  tColor: { value: Texture | null };
  tNormal: { value: Texture | null };
  tExtra: { value: Texture | null };
  tDepth: { value: Texture | null };
  tLake: { value: Texture | null };
  tNoise: { value: Texture | null };
  tHatch: { value: Texture | null };
  uInvViewProj: { value: Matrix4 };
  uEye: { value: Vector3 };
  uNearFar: { value: Vector2 };
  uRes: { value: Vector2 };
  uPx: { value: number };
  uTime: { value: number };
  /** Seconds since a gust came in over the west bank; negative while the air is still */
  uGust: { value: number };
  /** How far a press held on the water has gathered, 0..1 */
  uDeepen: { value: number };
  /** Whether the eye is on the mountain beyond the pass */
  uBeyond: { value: number };
  uSpatial: { value: number };
  uInkAll: { value: number };
  uPixel: { value: number };
  uBorder: { value: number };
  uReveal: { value: number };
  uHush: { value: number };
  /** The Buddha's face, and in w how far about it the water's light reaches */
  uShrine: { value: Vector4 };
  /** The words on the rock: their picture, where they stand, and how far written and how clear */
  tVerse: { value: Texture | null };
  /** The names on the signpost, one row for each blade: height, side and turn in `uBlade` */
  tSigns: { value: Texture | null };
  uSignpost: { value: Matrix4 };
  uBlade: { value: Vector3[] };
  uSigned: { value: number };
  uVerseAt: { value: Matrix4 };
  uVerse: { value: Vector2 };
  /** The chimney's top, and in w whether its stove burns */
  uSmoke: { value: Vector4 };
  /** Lights in the cliff's niches: place, and in w their reach */
  uNiche: { value: Vector4[] };
  /** The way the light off the water comes to it */
  uWaterSide: { value: Vector3 };
  /** The light on the Buddha for those who stand before it by day: the way to where it comes from */
  uKindly: { value: Vector3 };
  uFly: { value: Vector4[] };
  uWeather: { value: Vector3 };
  uWind: { value: number };
  /** The sheet inside the drawing, and the page around it */
  uPaper: { value: Vector3 };
  uPage: { value: Vector3 };
  uPal: { value: Vector3[] };
  uDive: { value: number };
  uDiveAt: { value: Vector2 };
  uDiveCol: { value: Vector3 };
}

export type CompositeMaterial = RawShaderMaterial & { uniforms: CompositeUniforms };

/** `taps` is how many looks a soft shadow edge takes */
export function createCompositeMaterial(
  shared: LightUniforms & SkyUniforms & ShadowUniforms &
    Pick<CompositeUniforms, "tNoise" | "tHatch" | "uTime" | "uGust">,
  taps: number
): CompositeMaterial {
  const uniforms: CompositeUniforms = {
    ...shared,
    tColor: { value: null },
    tNormal: { value: null },
    tExtra: { value: null },
    tDepth: { value: null },
    tLake: { value: null },
    uInvViewProj: { value: new Matrix4() },
    uEye: { value: new Vector3() },
    uNearFar: { value: new Vector2(1, 1000) },
    uRes: { value: new Vector2(1, 1) },
    uPx: { value: 1 },
    uDeepen: { value: 0 },
    uBeyond: { value: 0 },
    uSpatial: { value: 1 },
    uInkAll: { value: 0 },
    uPixel: { value: 0 },
    uBorder: { value: 1 },
    uReveal: { value: 1 },
    uHush: { value: 0 },
    uShrine: { value: new Vector4(0, 0, 0, 0) },
    tVerse: { value: null },
    tSigns: { value: null },
    uSignpost: { value: new Matrix4() },
    uBlade: { value: SIGNPOST_BLADES.map((blade) => new Vector3(...blade)) },
    uSigned: { value: 0 },
    uVerseAt: { value: new Matrix4() },
    uVerse: { value: new Vector2(0, 0) },
    uSmoke: { value: new Vector4(0, 0, 0, 0) },
    uNiche: { value: Array.from({ length: NICHES }, () => new Vector4()) },
    uWaterSide: { value: new Vector3(0, 0, 1) },
    uKindly: { value: new Vector3(0, 0, 1) },
    uFly: { value: Array.from({ length: FIREFLIES }, () => new Vector4()) },
    uWeather: { value: new Vector3(0, 0, 0) },
    uWind: { value: 0 },
    uPaper: { value: new Vector3(...PAPER) },
    uPage: { value: new Vector3(...PAPER) },
    uPal: { value: PIXEL_PALETTE.map((c) => new Vector3(...c)) },
    uDive: { value: 0 },
    uDiveAt: { value: new Vector2(0.5, 0.5) },
    uDiveCol: { value: new Vector3(...DIVE_DEEP) },
  };
  const material = new RawShaderMaterial({
    glslVersion: GLSL3,
    vertexShader: FULLSCREEN_VERTEX,
    fragmentShader: FRAGMENT,
    uniforms: uniforms as unknown as RawShaderMaterial["uniforms"],
    defines: { SHADE_TAPS: taps, SHORE_BAND },
    depthTest: false,
    depthWrite: false,
    blending: NoBlending,
  });
  return material as unknown as CompositeMaterial;
}

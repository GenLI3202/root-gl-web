/**
 * Shaders of the planets and of the rings. A planet reads the fields of its map (see
 * `planet-maps.ts`) and inks them: flat colours with clean edges, broken pen contours, strokes
 * along the wind, craters that keep coming as the camera comes near.
 */
import { COMMON_GLSL, NOISE3_GLSL } from "./common";
import { HATCH_GLSL, LIGHT_GLSL, WRITE_GLSL } from "./gbuffer";

export const PLANET_VERTEX = /* glsl */ `
varying vec3 vObject;
varying vec3 vWorld;
varying vec3 vRound;
varying float vAway;
flat varying vec4 vBall;
flat varying vec3 vAxis;

void main() {
  vObject = position;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  vRound = mat3(modelMatrix) * normal;
  // Where the planet is and how large, whoever placed it
  vBall = vec4(modelMatrix[3].xyz, length(modelMatrix[0].xyz));
  vAxis = normalize(modelMatrix[1].xyz);
  vec4 seen = viewMatrix * world;
  vAway = -seen.z;
  gl_Position = projectionMatrix * seen;
}
`;

/** A thin ring lying across the axis, never drawn narrower than a pen line however far away. */
export const THIN_RING_VERTEX = /* glsl */ `
uniform float uMiddle;
uniform float uHalf;
varying vec3 vNormal;
varying vec3 vObject;
varying vec3 vWorld;
varying float vAway;

void main() {
  vec3 out_ = normalize(position);
  vec4 middle = viewMatrix * modelMatrix * vec4(out_ * uMiddle, 1.0);
  float broad = max(uHalf, -middle.z * 0.0011 / length(modelMatrix[0].xyz));
  vObject = out_ * (uMiddle + (length(position) > uMiddle ? broad : -broad));
  vec4 world = modelMatrix * vec4(vObject, 1.0);
  vWorld = world.xyz;
  vNormal = normalize(normalMatrix * normal);
  vec4 seen = viewMatrix * world;
  vAway = -seen.z;
  gl_Position = projectionMatrix * seen;
}
`;

const SHARED_GLSL = /* glsl */ `
${WRITE_GLSL}
${LIGHT_GLSL}
${HATCH_GLSL}
${COMMON_GLSL}
${NOISE3_GLSL}
varying vec3 vObject;
varying vec3 vWorld;
varying vec3 vRound;
flat varying vec4 vBall;
flat varying vec3 vAxis;
uniform float uPrint;
uniform float uMono;
uniform float uCoarse;

/* Light at which the tones turn to solid black, and at which the first dots come. */
float blackAt() {
  return mix(0.1, 0.36, uPrint);
}

float dotsAt() {
  return mix(0.58, 0.52, uPrint);
}

/*
 * A print has black for its only shade, and would lay it over half of every ball. A planet
 * keeps its paint on most of its face there: dots from a little past the middle, and black for
 * a crescent at the far edge.
 */
float printed(float light) {
  float a = light * 2.0 - 1.0;
  // The more of the light comes from the camera's side, the less of the shade is to be seen
  float from = mix(0.55, 0.02, uSunShare);
  float to = mix(0.02, -0.7, uSunShare);
  float paint = mix(dotsAt() + 0.02, 1.0, (a - from) / (1.0 - from));
  float dots = mix(blackAt(), dotsAt() + 0.02, (a - to) / (from - to));
  float crescent = blackAt() * (a + 1.0) / (1.0 + to);
  float flat_ = a > from ? paint : a > to ? dots : crescent;
  return mix(light, flat_, smoothstep(0.05, 0.5, uPrint));
}

/* Light of what lies in the shadow of a ring or a planet; two inks keep it off the solid black. */
float umbra(float home) {
  return mix(home, blackAt() + mix(-0.06, 0.07, uMono), uPrint);
}

/* Pen lines feather the black only: in a print they are held back from the dots. */
float feathered(float line, float light) {
  float near_ = smoothstep(blackAt() + 0.1, blackAt() + 0.02, light);
  return mix(line, max(line, 1.0 - near_), smoothstep(0.05, 0.5, uPrint));
}

/* Direction to the light in the scene: the sun, or the key for a thing in the hand. */
vec3 toLight(vec3 world) {
  if (uNear > 0.5) return normalize((vec4(uKey, 0.0) * viewMatrix).xyz);
  return -normalize(world);
}

/*
 * The rings, by the distance from the axis in radii of the planet: x how bright a band is,
 * y how much light it holds back. The dark gap lets everything through.
 */
vec2 ringAt(float rho, float blur) {
  float t = (rho - 1.35) / 0.7;
  float band = 0.6;
  band += 0.34 * (noise3(vec3(t * 9.0, 1.5, 0.5)) - 0.5) * 2.0;
  band += 0.6 * (noise3(vec3(t * 31.0, 7.5, 0.5)) - 0.5)
    * (1.0 - smoothstep(0.01, 0.03, blur));
  band += 0.48 * (noise3(vec3(t * 96.0, 3.5, 0.5)) - 0.5)
    * (1.0 - smoothstep(0.003, 0.01, blur));
  float inner = 1.0 - smoothstep(0.17, 0.2, t);
  band = mix(band, band * 0.45, inner);
  band *= mix(1.0, 0.82, step(0.66, t));
  float held = mix(1.0, 0.45, inner) * step(0.0, t) * step(t, 1.0);
  held *= 1.0 - step(0.6, t) * step(t, 0.655);
  return vec2(band, held);
}
`;

export const PLANET_FRAGMENT = /* glsl */ `
${SHARED_GLSL}
uniform mat4 modelMatrix;
uniform samplerCube tMap;
uniform samplerCube tClouds;
uniform float uReady;
uniform float uCloudy;
uniform float uTurn;
uniform vec3 uInks[6];
uniform float uSteps[5];
uniform vec3 uMark;
uniform vec3 uCore;
uniform vec3 uCap;
uniform vec3 uAir;
uniform vec3 uCloud;
uniform vec3 uCloudShade;
// 0 all weather, 1 a bare ground with craters, 2 seas and coasts
uniform int uKind;
uniform float uCoreAt;
uniform float uContour;
uniform float uStroke;
uniform float uFine;
uniform float uRelief;
uniform float uPits;
uniform float uAirWidth;
uniform float uRinged;
uniform float uSpread;

/* Distance to the nearest of the lines on which "v" is a round number, at an even spacing on
   screen where one pixel is "px" of v. */
float linesAt(float v, float px) {
  float lod = -log2(max(px, 1e-6) * uHatchGap);
  float coarse = exp2(floor(lod));
  float grown = smoothstep(0.2, 0.9, fract(lod));
  float at = v * coarse;
  float old = 0.5 - abs(fract(at) - 0.5);
  float new = 0.5 - abs(fract(at + 0.5) - 0.5) + (1.0 - grown) * 0.5;
  return clamp(min(old, new) * mix(2.0, 4.0, grown), 0.0, 1.0);
}

/* How much of a detail "freq" cells to the radius can be drawn at "px" radii to a pixel. */
float seenAt(float freq, float px) {
  return 1.0 - smoothstep(0.12, 0.3, freq * px);
}

/* A pen line where "away" is 0, "w" pixels broad each side. */
float penLine(float away, float w) {
  return 1.0 - smoothstep(w - 0.6, w + 0.6, away);
}

/* Small craters: x how near the closest rim, yzw the slope of the ground. */
vec4 pits(vec3 p, float freq, float rare) {
  vec3 q = p * freq;
  vec3 cell = floor(q - 0.5);
  vec4 found = vec4(1.0, 0.0, 0.0, 0.0);
  for (int i = 0; i < 8; i++) {
    vec3 c = cell + vec3(i & 1, (i >> 1) & 1, i >> 2);
    vec3 h = hash33(c + 3.7);
    if (h.x + h.y < rare) continue;
    vec3 away = q - c - 0.3 - 0.4 * h;
    float radius = 0.22 + 0.38 * h.z * h.x;
    float x = length(away) / radius;
    if (x > 1.35) continue;
    float slope = x < 1.0 ? 1.5 * x * x : -2.2 * smoothstep(1.35, 1.0, x);
    found.yzw += slope * away / (x * radius + 1e-4);
    found.x = min(found.x, abs(x - 1.0) * radius / freq);
  }
  return found;
}

/* The ground's colour by its tone, and the pen line between two inks. */
vec4 groundOf(float tone, float px) {
  vec3 c = uInks[0];
  float w = max(fwidth(tone), 1e-5);
  float line = 0.0;
  for (int i = 0; i < 5; i++) {
    float off = tone - uSteps[i];
    c = mix(c, uInks[i + 1], smoothstep(-0.7 * w, 0.7 * w, off));
    line = max(line, penLine(abs(off) / w, 0.55 * uHatchGap * 0.16));
  }
  return vec4(c, line);
}

/* Finer weather, or a rougher edge to the ground, the nearer the camera is. */
float fineTone(vec3 p, float flow, float px) {
  float sum = 0.0;
  vec3 q = uKind == 0 ? vec3(p.x * 6.0, flow * 62.0, p.z * 6.0) : p * 34.0;
  float freq = uKind == 0 ? 62.0 : 34.0;
  float weight = 1.0;
  for (int i = 0; i < 4; i++) {
    float seen = seenAt(freq, px);
    if (seen <= 0.0) break;
    sum += (noise3(q) - 0.5) * weight * seen;
    q = q * 2.6 + 5.3;
    freq *= 2.6;
    weight *= 0.62;
  }
  return sum * uFine;
}

float ringShade(vec3 world, vec3 sun) {
  float along = dot(vBall.xyz - world, vAxis) / dot(sun, vAxis);
  if (along < 0.0) return 0.0;
  float rho = length(world + sun * along - vBall.xyz) / vBall.w;
  float blur = clamp(fwidth(rho), 1e-4, 0.05);
  vec2 ring = ringAt(rho, 1.0);
  return ring.y * smoothstep(1.35 - blur, 1.35 + blur, rho)
    * smoothstep(2.05 + blur, 2.05 - blur, rho);
}

/* Light of the round form; in a print nothing but its own form shades a planet. */
float planetLight(vec3 viewNormal) {
  vec3 toSun = normalize((viewMatrix * vec4(-normalize(vWorld), 0.0)).xyz);
  vec3 dir = normalize(mix(uFill, mix(toSun, uKey, uNear), uSunLight * uSunShare));
  float light = clamp(dot(viewNormal, dir) * 0.5 + 0.5, 0.0, 1.0);
  float open = mix(castShadow(vWorld, viewNormal), 1.0, smoothstep(0.05, 0.5, uPrint));
  return min(light, mix(0.32, 1.0, open));
}

float heightAt(vec3 p, float lod) {
  return textureLod(tMap, normalize(p), lod).a;
}

/* The colour a pen line takes on a paint: a deeper one of the same family. */
vec3 inked(vec3 paint) {
  return mix(paint * paint * 0.7, uInks[0], 0.45);
}

void main() {
  vec3 p = normalize(vObject);
  vec3 round_ = normalize(vRound);
  vec3 eye = normalize(cameraPosition - vWorld);
  float facing = dot(round_, eye);
  float px = length(fwidth(p)) * 0.7071 * uCoarse;
  float steady = max(fwidth(p.y), px * 0.35);
  vec3 sun = toLight(vWorld);
  // Across the ground, toward the light: what decides which wall of a crater is in shade
  vec3 slant = sun - round_ * dot(sun, round_);
  slant /= max(length(slant), 0.4);

  vec4 m = texture(tMap, p, log2(uCoarse));
  if (uReady < 0.5) m = vec4(0.5 + 0.3 * sin(p.y * 14.0 + 2.0 * noise3(p * 3.0)), 0.5, p.y, 0.0);
  float flow = m.b;

  // Relief from the height of the map, and from craters too small for it
  vec3 slope = vec3(0.0);
  float rim = uKind == 1 ? m.b : 1.0;
  if (uRelief > 0.0) {
    float e = max(px, 0.004);
    vec3 t1 = normalize(cross(p, abs(p.y) < 0.9 ? vec3(0, 1, 0) : vec3(1, 0, 0)));
    vec3 t2 = cross(p, t1);
    float lod = max(0.0, log2(e * float(textureSize(tMap, 0).x) / 1.5708));
    slope = t1 * (heightAt(p + t1 * e, lod) - heightAt(p - t1 * e, lod));
    slope += t2 * (heightAt(p + t2 * e, lod) - heightAt(p - t2 * e, lod));
    slope *= uRelief / (2.0 * e);
  }
  if (uPits > 0.0) {
    float freq = 17.0;
    float rare = mix(1.3, 0.95, smoothstep(0.2, 0.5, uPits));
    for (int i = 0; i < 2; i++) {
      float seen = seenAt(freq * 1.4, px);
      if (seen <= 0.0) break;
      vec4 pit = pits(p + float(i) * 0.37, freq, rare);
      slope += pit.yzw * uPits * seen * step(m.g, 0.7);
      rim = min(rim, pit.x + (1.0 - seen) * 0.1 + step(0.7, m.g));
      freq *= 4.1;
      rare += 0.4;
    }
  }
  slope -= p * dot(slope, p);
  vec3 bent = normalize(round_ - mat3(modelMatrix) * slope / vBall.w);
  float lean = dot(bent - round_, slant);

  float tone = m.r + fineTone(p, flow, px);
  vec4 ground = groundOf(tone, px);
  vec3 col = ground.rgb;
  float worn = noise3(p * 23.0) * 0.6 + noise3(p * 61.0) * 0.4;
  float near_ = 1.0 - smoothstep(0.004, 0.02, px);
  float lines = ground.a * uContour * smoothstep(0.36, 0.56, worn) * near_;

  // Strokes along the wind, or along the coast at sea, where the pen felt like it
  if (uStroke > 0.0) {
    float where = uKind == 0
      ? noise3(vec3(p.x * 4.0, flow * 24.0, p.z * 4.0) + 3.0)
      : smoothstep(0.09, 0.0, flow) * step(0.004, flow) * (0.35 + 0.5 * noise3(p * 14.0));
    float weight = clamp((where - 0.54) * 1.9, 0.0, 0.42) * uStroke;
    // Where the wind breaks off, at the edge of a storm, no line runs on
    if (uKind == 0) weight *= step(fwidth(flow), steady * 6.0);
    float stroke = linesAt(flow * 0.5, (uKind == 0 ? steady : px) * 0.9);
    stroke = smoothstep(weight + 0.12, weight - 0.12, stroke) * step(0.01, weight);
    lines = max(lines, stroke * 0.8 * near_);
  }
  col = mix(col, inked(col), lines);

  // Two inks tell pale paints apart by brightness only: each tone gets a step of its own
  if (uMono * uSpread > 0.0) {
    float rank = 0.0;
    for (int i = 0; i < 5; i++) rank += smoothstep(-0.02, 0.02, tone - uSteps[i]) * 0.2;
    float bright = dot(col, vec3(0.299, 0.587, 0.114));
    vec3 grey = vec3(mix(0.16, 0.86, rank) * mix(1.0, 0.45, lines));
    col = mix(col, mix(grey, col * grey.r / max(bright, 0.05), 0.25), uMono * uSpread);
  }

  // What lies over the ground
  float wm = max(fwidth(m.g), 1e-5);
  float edge = uFine * 0.35 * (noise3(p * 40.0) - 0.5) * seenAt(40.0, px);
  float cover = m.g + edge;
  float mark = smoothstep(0.7 - wm, 0.7 + wm, cover);
  float cap = 1.0 - smoothstep(0.3 - wm, 0.3 + wm, cover);
  vec3 over = mix(uMark, uCore, smoothstep(uCoreAt - wm, uCoreAt + wm, cover));
  over = mix(over, inked(over), uKind == 0 ? lines : 0.0);
  col = mix(col, over, mark);
  col = mix(col, uCap, cap);
  float outline = penLine(min(abs(cover - 0.7), abs(cover - 0.3)) / wm, uHatchGap * 0.12);
  col = mix(col, col * col * 0.35, outline * near_ * uContour * step(0.2, worn));

  // Walls of craters: solid ink away from the light, bare paper toward it
  float shade = 0.0;
  if (uRelief + uPits > 0.0) {
    float wl = max(fwidth(lean), 1e-4);
    shade = smoothstep(0.2 - wl, 0.2 + wl, -lean);
    float deep = smoothstep(0.42 - wl, 0.42 + wl, -lean);
    float lit = smoothstep(0.24 - wl, 0.24 + wl, lean);
    col = mix(col, col * mix(vec3(0.62), col, 0.35), shade);
    col = mix(col, uInks[0] * 0.5, deep * 0.85);
    col = mix(col, mix(col, uInks[5], 0.75), lit);
    float heavy = mix(0.05, 0.17, clamp(0.5 - lean * 1.6, 0.0, 1.0));
    float pen_ = penLine(rim / max(px, 0.0011), uHatchGap * heavy);
    col = mix(col, uInks[0] * 0.45, pen_ * smoothstep(0.3, 0.46, worn) * near_);
  }

  // Clouds turn slowly over the ground and throw their shadow on it
  if (uCloudy > 0.5) {
    float c = cos(uTurn);
    float s = sin(uTurn);
    mat3 turned = mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c);
    vec3 q = turned * p;
    vec3 lift = turned * (normalize(slant * mat3(modelMatrix) + 1e-5) * 0.022);
    float puff = (noise3(q * 30.0) - 0.5) * 0.1 * seenAt(30.0, px)
      + (noise3(q * 80.0) - 0.5) * 0.05 * seenAt(80.0, px);
    float cloud = texture(tClouds, q).r + puff;
    float under = texture(tClouds, normalize(q + lift)).r + puff;
    float wc = max(fwidth(cloud), 1e-5);
    col = mix(col, col * vec3(0.5, 0.52, 0.72), smoothstep(0.5 - wc, 0.5 + wc, under));
    vec3 white = mix(uCloudShade, uCloud, smoothstep(0.56 - wc, 0.56 + wc, cloud));
    col = mix(col, white, smoothstep(0.5 - wc, 0.5 + wc, cloud));
    float brim = penLine(abs(cloud - 0.5) / wc, uHatchGap * 0.11) * step(0.4, worn);
    col = mix(col, uInks[0] * 0.7, brim * near_);
  }

  // The air, seen edge on
  if (uAirWidth > 0.0) {
    float wf = max(fwidth(facing), 1e-4);
    float thin = uAirWidth * 0.5;
    col = mix(col, uAir, 0.45 * smoothstep(uAirWidth + wf, uAirWidth - wf, facing));
    col = mix(col, uAir, 0.7 * smoothstep(thin + wf, thin - wf, facing));
  }

  // The normal as the eye meets it, so the light round the edge keeps to the limb; on a planet
  // that fills the picture it draws in to a thin line
  float rise = pow(clamp(facing, 0.0, 1.0), mix(0.4, 1.0, smoothstep(0.0008, 0.005, px)));
  vec2 way = normalize((viewMatrix * vec4(round_ - eye * facing, 0.0)).xy + 1e-6);
  vec3 n = vec3(way * sqrt(max(0.0, 1.0 - rise * rise)), rise);
  vec3 lit_ = normalize((viewMatrix * vec4(normalize(mix(round_, bent, 0.55)), 0.0)).xyz);
  float light = printed(planetLight(lit_));
  if (uRinged > 0.5) {
    light = min(light, mix(1.0, umbra(0.33), ringShade(vWorld, sun)));
  }
  float along = uKind == 0 ? flow * 0.5 : dot(p, uHatch.xyz) * uHatch.w + 0.03 * noise3(p * 7.0);
  float hatch = uKind == 0 ? linesAt(along, steady * 0.5) : linesAt(along, px * uHatch.w * 0.8);
  writePoint(col, n, light, 1.0, feathered(hatch, light));
}
`;

export const RING_FRAGMENT = /* glsl */ `
${SHARED_GLSL}
uniform vec3 uBands[4];

void main() {
  float rho = length(vObject.xy);
  float blur = max(fwidth(rho), 1e-5);
  vec2 ring = ringAt(rho, blur);
  if (ring.y < 0.1) discard;
  float w = max(fwidth(ring.x), 1e-4);
  vec3 col = uBands[0];
  col = mix(col, uBands[1], smoothstep(0.24 - w, 0.24 + w, ring.x));
  col = mix(col, uBands[2], smoothstep(0.46 - w, 0.46 + w, ring.x));
  col = mix(col, uBands[3], smoothstep(0.7 - w, 0.7 + w, ring.x));

  // The planet stands between part of the ring and the sun
  vec3 sun = toLight(vWorld);
  vec3 back = vBall.xyz - vWorld;
  float toward = dot(back, sun);
  float miss = length(back - sun * toward) / vBall.w;
  float wm = max(fwidth(miss), 1e-4);
  float shaded = toward > 0.0 ? 1.0 - smoothstep(1.0 - wm, 1.0 + wm, miss) : 0.0;
  float hatch = hatchAt(rho * 0.6);
  // A flat sheet has no edge for the light to run round, so its normal looks at the camera
  writePoint(col, vec3(0.0, 0.0, 1.0), mix(0.76, umbra(0.25), shaded), 1.0, hatch);
}
`;

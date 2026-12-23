/**
 * Shaders that fill the three-target G-buffer.
 *   target 0 (8 bit): rgb = paint colour, a = 1 when the comic pass should light it, 0.75 when
 *             it should light it in the way of drawing across a door (a limb half through one),
 *             0.5 for fire, flat but never turned to ink, 0.25 for a layer of another universe,
 *             0 when it is a flat, ready-inked layer
 *   target 1 (16 bit float): rg = view-space normal, b = object id, a = distance from the camera
 *   target 2 (8 bit): r = light, 0.5 where light turns to shadow; g = open sky; b = how far the
 *             nearest line of the hatching is, 0 on it and 1 halfway to the next; a = what it is
 * Ids: 0 is empty sky, 1..254 are solid objects (they get ink outlines), 255 marks flat layers.
 */
import { NOISE3_GLSL } from "./common";
import { GLASS_GLSL } from "./glass";

/** What target 2 says a thing is: sixteen times who it belongs to, plus what it is made of. */
export const GROUP = { world: 0, figure: 1, ball: 2, hoop: 3, planet: 4 } as const;
export const STUFF = { plain: 0, metal: 1, rubber: 2, glass: 3, body: 4 } as const;

export type GroupName = keyof typeof GROUP;
export type StuffName = keyof typeof STUFF;

export function tagOf(group: GroupName, stuff: StuffName): number {
  return (GROUP[group] * 16 + STUFF[stuff]) / 255;
}

export const GBUFFER_VERTEX = /* glsl */ `
#ifdef MODEL_PAINT
attribute vec4 _fx;
varying vec3 vPaint;
varying float vOpen;
varying float vRidge;
varying float vGlow;
flat varying float vKind;
#endif
varying vec3 vNormal;
varying vec3 vObject;
varying vec3 vObjectNormal;
varying vec3 vWorld;
varying vec2 vUv;
varying float vAway;

void main() {
  vObject = position;
  vObjectNormal = normal;
  vUv = uv;
  vec4 local = vec4(position, 1.0);
  vec3 localNormal = normal;
#ifdef USE_INSTANCING
  local = instanceMatrix * local;
  localNormal = mat3(instanceMatrix) * normal;
#endif
#ifdef MODEL_PAINT
  vPaint = color.rgb;
  vOpen = color.a;
  vKind = _fx.x;
  vRidge = _fx.z / 127.5 - 1.0;
  vGlow = _fx.w / 255.0;
#endif
  vec4 world = modelMatrix * local;
  vWorld = world.xyz;
  vNormal = normalize(normalMatrix * localNormal);
  vec4 seen = viewMatrix * world;
  vAway = -seen.z;
  gl_Position = projectionMatrix * seen;
}
`;

export const GBUFFER_OUTPUTS = /* glsl */ `
layout(location = 0) out highp vec4 outColor;
layout(location = 1) out highp vec4 outAux;
layout(location = 2) out highp vec4 outInfo;
`;

/**
 * Light: 0.5 is the edge between light and shadow. The figure and what is near it are lit by a
 * key that is the sun brought round to the camera's side, and stand in each other's shadow;
 * bodies are lit by the sun where it is. `uSunShare` hands part of it to a fill from the camera.
 */
export const LIGHT_GLSL = /* glsl */ `
uniform vec3 uFill;
uniform vec3 uKey;
uniform float uNear;
uniform float uSunLight;
uniform float uSunShare;
uniform float uShadowOn;
uniform highp sampler2DShadow tShadow;
uniform mat4 uShadowMatrix;

float castShadow(vec3 world, vec3 viewNormal) {
  if (uNear < 0.5 || uShadowOn < 0.5) return 1.0;
  vec3 n = normalize((vec4(viewNormal, 0.0) * viewMatrix).xyz);
  vec4 s = uShadowMatrix * vec4(world + n * 0.03, 1.0);
  vec3 q = s.xyz / s.w * 0.5 + 0.5;
  if (min(q.x, q.y) < 0.0 || max(q.x, q.y) > 1.0 || q.z > 1.0) return 1.0;
  float sum = 0.0;
  for (int i = 0; i < 4; i++) {
    vec2 o = vec2(float(i & 1) - 0.5, float(i >> 1) - 0.5) * 0.0016;
    sum += texture(tShadow, vec3(q.xy + o, q.z - 0.002));
  }
  return sum * 0.25;
}

float lightValue(vec3 viewNormal, vec3 world) {
  vec3 toSun = normalize((viewMatrix * vec4(-normalize(world), 0.0)).xyz);
  vec3 main = mix(toSun, uKey, uNear);
  vec3 dir = normalize(mix(uFill, main, uSunLight * uSunShare));
  float light = clamp(dot(viewNormal, dir) * 0.5 + 0.5, 0.0, 1.0);
  return min(light, mix(0.32, 1.0, castShadow(world, viewNormal)));
}
`;

/**
 * Lines that follow the form: planes across `uHatchAxis` cut the thing into rings, as a pen
 * shades a limb. Their spacing on screen stays the same at any distance: every time the thing
 * comes twice as near, a new line grows between two old ones.
 */
export const HATCH_GLSL = /* glsl */ `
uniform vec4 uHatch;
uniform float uHatchGap;

float hatchAt(float along) {
  float step1 = max(fwidth(along), 1e-6) * uHatchGap;
  float lod = -log2(step1);
  float coarse = exp2(floor(lod));
  float grown = smoothstep(0.2, 0.9, fract(lod));
  float at = along * coarse;
  float old = 0.5 - abs(fract(at) - 0.5);
  float new = 0.5 - abs(fract(at + 0.5) - 0.5) + (1.0 - grown) * 0.5;
  return clamp(min(old, new) * mix(2.0, 4.0, grown), 0.0, 1.0);
}
`;

/** Puts a lit point into the buffers. */
export const WRITE_GLSL = /* glsl */ `
${GBUFFER_OUTPUTS}
uniform float uId;
uniform float uLit;
uniform float uAcross;
uniform float uTag;
varying float vAway;

void writePoint(vec3 paint, vec3 n, float light, float open, float line) {
  outColor = vec4(paint, uLit * (1.0 - 0.25 * uAcross));
  outAux = vec4(n.xy, uId, vAway);
  outInfo = vec4(light, open, line, uTag);
}
`;

/**
 * The general solid material: one or two paint colours split by a pattern in object space.
 * uPattern.x selects the pattern:
 *   0 none
 *   1 side panels: second colour where |x| > y
 *   2 ring: second colour where z < objectY < w   (unit geometry spans -0.5..0.5)
 *   3 twin stripes: second colour where ||x| - y| < z, front and back
 *   4 latitude bands: wavy bands, y = count, z = wobble
 *   5 blotches: 3D noise cells, y = scale, z = threshold
 * uColor3 is a third paint for the darkest blotches (pattern 5 only, where the noise exceeds w).
 */
export const TOON_FRAGMENT = /* glsl */ `
${WRITE_GLSL}
uniform vec3 uColor;
uniform vec3 uColor2;
uniform vec3 uColor3;
uniform vec4 uPattern;
varying vec3 vNormal;
varying vec3 vObject;
varying vec3 vWorld;
${LIGHT_GLSL}
${HATCH_GLSL}
${NOISE3_GLSL}

float pattern(vec3 p) {
  int mode = int(uPattern.x + 0.5);
  if (mode == 1) return step(uPattern.y, abs(p.x));
  if (mode == 2) return step(uPattern.z, p.y) * step(p.y, uPattern.w);
  if (mode == 3) return step(abs(abs(p.x) - uPattern.y), uPattern.z);
  if (mode == 4) {
    float wob = noise3(p * 3.0) * uPattern.z;
    return step(0.5, fract((p.y + wob) * uPattern.y));
  }
  if (mode == 5) return step(uPattern.z, noise3(p * uPattern.y));
  return 0.0;
}

void main() {
  vec3 n = normalize(vNormal);
  if (!gl_FrontFacing) n = -n;
  vec3 col = mix(uColor, uColor2, pattern(vObject));
  if (int(uPattern.x + 0.5) == 5 && uPattern.w > 0.0) {
    col = mix(col, uColor3, step(uPattern.w, noise3(vObject * uPattern.y)));
  }
  float along = dot(vObject, uHatch.xyz) * uHatch.w + 0.05 * noise3(vObject * 7.0);
  writePoint(col, n, lightValue(n, vWorld), 1.0, hatchAt(along));
}
`;

/**
 * A model from a pack: paint, open sky and ridges sit on its corners (`src/models/load.ts`).
 * Ridges catch the light, creases close up to ink.
 */
export const MODEL_FRAGMENT = /* glsl */ `
${WRITE_GLSL}
varying vec3 vNormal;
varying vec3 vObject;
varying vec3 vWorld;
varying vec3 vPaint;
varying float vOpen;
varying float vRidge;
varying float vGlow;
flat varying float vKind;
${LIGHT_GLSL}
${HATCH_GLSL}
${NOISE3_GLSL}
${GLASS_GLSL}

void main() {
  vec3 n = normalize(vNormal);
  if (!gl_FrontFacing) n = -n;
  if (vKind == 15.0) {
    // Glass shows what is round it: flat, but never turned to ink
    writePoint(glassPaint(vPaint, n, vWorld), n, 1.0, 1.0, 1.0);
    outColor.a = 0.5;
    return;
  }
  float light = lightValue(n, vWorld);
  light += max(vRidge - 0.1, 0.0) * 0.22 * step(0.45, light);
  float open = vOpen * (1.0 - 0.8 * smoothstep(0.12, 0.5, -vRidge));
  float along = dot(vObject, uHatch.xyz) * uHatch.w + 0.05 * noise3(vObject * uHatch.w * 7.0);
  // A dark thing shows its make by its ridges: the tread of a sole, the folds of a bellows
  float dark = 1.0 - smoothstep(0.1, 0.32, dot(vPaint, vec3(0.299, 0.587, 0.114)));
  vec3 worn = vPaint * 2.4 + vec3(0.2, 0.17, 0.16);
  vec3 paint = mix(vPaint, worn, dark * smoothstep(0.04, 0.3, vRidge) * 0.85);
  writePoint(paint, n, mix(light, 1.0, vGlow), open, hatchAt(along));
  // Metal says so itself; the rest keeps the tag of the whole
  if (vKind == 14.0) outInfo.a = (floor(uTag * 255.0 / 16.0 + 0.01) * 16.0 + 1.0) / 255.0;
}
`;

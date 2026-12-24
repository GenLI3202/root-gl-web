/**
 * What every surface of the mountain shares: the light of the hour, the still shadow map, and
 * pencil strokes that lie on things. A stroke has its place on the surface in metres and never
 * moves; two sizes of it are blended by distance, so on the screen it stays about as wide.
 */
import { Matrix4, Vector2, Vector3, Vector4 } from "three";
import type { DepthTexture, Texture } from "three";
import { UNFOLD } from "../drawing/hill";
import { PENCILS, channels } from "./tones";
import type { Tones } from "./tones";

/** Most floodlights there can be */
export const LAMPS = 12;
export const LAMP_FAR = 190;
const DISC = 0.0265;

export interface Shared {
  [name: string]: { value: unknown };
  tHatch: { value: Texture | null };
  tNoise: { value: Texture | null };
  tShade: { value: DepthTexture | null };
  uShadeM: { value: Matrix4 };
  uSun: { value: Vector3 };
  uEye: { value: Vector3 };
  /** The middle of the rider, whom nothing may hide */
  uWho: { value: Vector3 };
  /** How wide a CSS pixel is, one metre away */
  uPix: { value: number };
  uLit: { value: Vector3 };
  uShade: { value: Vector3 };
  uPen: { value: Vector3 };
  uHaze: { value: Vector3 };
  uPencils: { value: Vector3[] };
  uTime: { value: number };
  /** 0 … 1: how much far things fade; nothing does in the view from above */
  uAir: { value: number };
  /** 0 … 1: how far the mountain has unfolded into the last picture, and how much wider it gets */
  uMorph: { value: number };
  uSpread: { value: number };
  /** Half the last picture's width in metres, at the summit and at the lodge */
  uWide: { value: Vector2 };
  uShadeTexel: { value: Vector2 };
  /** 0 by day, 1 when the windows shine */
  uNight: { value: number };
  /** Floodlights on the lift's towers: x, y, z */
  uLamps: { value: Vector3[] };
  /** How far their light reaches: metres, squared */
  uLampFar: { value: number };
  /** The disc of the sun or the moon: which way it stands, and how large it is */
  uDisc: { value: Vector4 };
}

const colour = (hex: string): Vector3 => new Vector3(...channels(hex));

export function createShared(tones: Tones): Shared {
  const shared: Shared = {
    tHatch: { value: null },
    tNoise: { value: null },
    tShade: { value: null },
    uShadeM: { value: new Matrix4() },
    uSun: { value: new Vector3(0, 1, 0) },
    uEye: { value: new Vector3() },
    uWho: { value: new Vector3() },
    uPix: { value: 0.001 },
    uLit: { value: new Vector3() },
    uShade: { value: new Vector3() },
    uPen: { value: new Vector3() },
    uHaze: { value: new Vector3() },
    uPencils: { value: PENCILS.map(colour) },
    uTime: { value: 0 },
    uAir: { value: 1 },
    uMorph: { value: 0 },
    uSpread: { value: 1 },
    uWide: { value: new Vector2(1, 1) },
    uShadeTexel: { value: new Vector2(1 / 2048, 1 / 2048) },
    uNight: { value: 0 },
    uLamps: { value: Array.from({ length: LAMPS }, () => new Vector3(0, -999, 0)) },
    uLampFar: { value: LAMP_FAR },
    uDisc: { value: new Vector4(0, 1, 0, DISC) },
  };
  setTones(shared, tones);
  return shared;
}

export function setTones(shared: Shared, tones: Tones): void {
  shared.uLit.value.set(...channels(tones.lit));
  shared.uShade.value.set(...channels(tones.shade));
  shared.uPen.value.set(...channels(tones.pen));
  shared.uHaze.value.set(...channels(tones.haze));
  shared.uNight.value = tones.night;
  const high = (tones.sunHigh * Math.PI) / 180;
  const at = (tones.sunAt * Math.PI) / 180;
  shared.uSun.value.set(
    Math.sin(at) * Math.cos(high),
    Math.sin(high),
    -Math.cos(at) * Math.cos(high),
  );
  const { x, y, z } = shared.uSun.value;
  shared.uDisc.value.set(x, y, z, DISC);
}

/** What stands between the eye and the rider is rubbed out: all of it so many metres off the way
 *  from one to the other, nothing of it further off, and up to so near before the rider */
export const SEEN = { off: [1.3, 1.9], ends: [0.4, 0.1] } as const;

/** For the vertex shaders of whatever lies on the ground */
export { UNFOLD };

export const STROKES = /* glsl */ `
precision highp float;
precision highp sampler2DShadow;
uniform sampler2D tHatch, tNoise;
uniform sampler2DShadow tShade;
uniform mat4 uShadeM;
uniform vec3 uSun, uEye, uWho, uLit, uShade, uPen, uHaze;
uniform vec3 uPencils[4];
uniform float uPix, uTime, uAir, uMorph, uNight, uLampFar;
uniform vec3 uLamps[${LAMPS}];
uniform vec2 uShadeTexel;

float tone(vec3 h, float l) {
  return max(h.r * clamp(l * 3.0, 0.0, 1.0),
    max(h.g * clamp(l * 3.0 - 1.0, 0.0, 1.0), h.b * clamp(l * 3.0 - 2.0, 0.0, 1.0)));
}

// Strokes at a place p in metres on a surface; foot is what a pixel covers there
float hatchAt(vec2 p, float foot, float level, float angle) {
  if (level < 0.02) return 0.0;
  float c = cos(angle), s = sin(angle);
  p = mat2(c, -s, s, c) * p;
  float o = log2(foot * 430.0);
  float k = floor(o), f = smoothstep(0.25, 0.75, o - k);
  vec2 dx = dFdx(p), dy = dFdy(p);
  float a = exp2(-k), b = a * 0.5;
  float A = tone(textureGrad(tHatch, p * a + k * 0.37, dx * a, dy * a).rgb, level);
  float B = tone(textureGrad(tHatch, p * b + (k + 1.0) * 0.37, dx * b, dy * b).rgb, level);
  return mix(A, B, f);
}

// Rubbed out dot by dot: what comes right before the eye, and by \`between\`, 0 … 1, also what
// stands between the eye and the rider
bool rubbed(vec3 p, vec2 at, float close, float between) {
  vec3 q = p - uEye;
  float far = length(q);
  float gone = 1.0 - smoothstep(close * 0.6, close, far);
  if (between > 0.0) {
    // Off the line to the middle of the body, and before it as the ground plan shows it: a bough
    // before the knees counts as well as one before the head
    vec3 way = uWho - uEye;
    float reach = length(way.xz);
    float off = length(cross(q, way)) / length(way);
    float along = dot(q.xz, way.xz) / reach;
    float before = step(0.0, along) * (1.0 - smoothstep(reach - ${SEEN.ends[0].toFixed(2)}, reach - ${SEEN.ends[1].toFixed(2)}, along));
    gone = max(gone, (1.0 - smoothstep(${SEEN.off[0].toFixed(2)}, ${SEEN.off[1].toFixed(2)}, off)) * before * between);
  }
  return gone > fract(52.9829189 * fract(dot(at, vec2(0.06711056, 0.00583715)))) * 0.98 + 0.01;
}

// How much of the sun reaches a place
float sunAt(vec3 p, vec3 n) {
  vec3 q = (uShadeM * vec4(p + n * 0.35, 1.0)).xyz;
  if (q.x < 0.0 || q.y < 0.0 || q.x > 1.0 || q.y > 1.0) return 1.0;
  float s = 0.0;
  for (int i = 0; i < 4; i++) {
    vec2 o = vec2(i < 2 ? -0.6 : 0.6, (i & 1) == 0 ? -0.6 : 0.6) * uShadeTexel;
    s += texture(tShade, vec3(q.xy + o, q.z - 0.0012));
  }
  return s * 0.25;
}

// Warm pools of light under the towers at night, 0 where none reaches
float lampAt(vec3 p) {
  if (uNight < 0.01) return 0.0;
  float sum = 0.0;
  for (int i = 0; i < ${LAMPS}; i++) {
    float off = distance(p.xz, uLamps[i].xz) + 0.4 * abs(p.y - uLamps[i].y + 9.0);
    sum += exp(-off * off / uLampFar);
  }
  return min(sum, 1.0) * uNight;
}

vec3 warmed(vec3 c, vec3 p) {
  // On the white paper of the last picture the light of the windows is a wash of gold
  vec3 lit = mix(min(c * vec3(1.2, 1.09, 0.92) + vec3(0.09, 0.05, 0.0), 1.0), c * vec3(1.02, 0.93, 0.74), uMorph);
  return mix(c, lit, lampAt(p) * 0.85);
}

vec3 airy(vec3 c, float d) {
  return mix(c, uHaze, uAir * 0.62 * (1.0 - exp(-max(d - 70.0, 0.0) / 380.0)));
}
`;

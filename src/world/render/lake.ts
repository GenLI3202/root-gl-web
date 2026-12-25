/**
 * The lake: deep water without a breath of wind. It holds the valley and the sky upside down,
 * drawn with the same hands and as finely as they stand above it, only deeper, a little bluer
 * and softer the further they reach out from the shore. Two things live in it: now and then a
 * hairline ring where a petal has come down, and far below a light that swells and fades so
 * slowly that one feels it more than one sees it. Where a pointer passes, fine cracks open as in
 * old glaze, and through them, nowhere else, one sees what lies beneath.
 */
import { GLSL3, Matrix4, NoBlending, RawShaderMaterial, Vector2, Vector3, Vector4 } from "three";
import type { Texture } from "three";
import { MAT } from "../kit";
import { C, COSMOS_PALETTE, LAKE_DEEP, LAKE_DEEP_NIGHT, LAKE_TINT, PAPER } from "../palette";
import {
  COMMON,
  DRAWN_SKY,
  FOLD,
  HAND,
  LIGHT_UNIFORMS,
  NOISE,
  SKY,
  SKY_UNIFORMS,
} from "./chunks";
import { FULLSCREEN_VERTEX } from "./fullscreen";
import type { LightUniforms, SkyUniforms } from "./light";

/** Rings that can lie on the water at once */
export const RINGS = 6;
/** Seconds until a ring has run out */
export const RING_SECONDS = 3;
/** Seconds from one breath of the light below to the next */
export const BREATH_SECONDS = 12.6;

const FRAGMENT = /* glsl */ `
precision highp float;
precision highp sampler2D;

in vec2 vUv;
out vec4 outColor;

uniform sampler2D tKind;
uniform sampler2D tRefl;
uniform sampler2D tCosmos;
uniform sampler2D tNoise;
uniform sampler2D tHatch;
uniform mat4 uInvViewProj;
uniform vec3 uEye;
uniform vec2 uShear;
uniform vec3 uAhead;
uniform vec4 uFarLight;
uniform vec2 uRes;
uniform float uPx;
uniform vec3 uPaper;
uniform vec3 uTint;
uniform vec3 uDeep;
uniform vec3 uDeepNight;
uniform vec3 uCos[12];
uniform vec4 uRings[${RINGS}];
uniform float uRain;
uniform sampler2D tCrack;
uniform float uCracked;
uniform vec4 uGather;
uniform float uFlash;
uniform float uOpen;
uniform float uSunk;
uniform float uAfar;
${LIGHT_UNIFORMS}
${SKY_UNIFORMS}
${COMMON}
${NOISE}
${SKY}
${HAND}
${DRAWN_SKY}
${FOLD}

vec3 rayAt(vec2 uv) {
  vec4 p = uInvViewProj * vec4(uv * 2.0 - 1.0, 1.0, 1.0);
  return normalize(p.xyz / p.w - uEye);
}

/** A circle on the water as a line one point wide, however the water is foreshortened */
float hairline(vec2 from, float radius, vec2 gx, vec2 gy) {
  float d = max(length(from), 0.001);
  vec2 out_ = from / d;
  float metres = max(length(vec2(dot(out_, gx), dot(out_, gy))) * uPx, 0.0001);
  return 1.0 - smoothstep(0.3, 1.0, abs(d - radius) / metres);
}

// What lies under the water: indigo, a little violet, dust of gold
vec3 beneath(vec2 at, vec3 dir) {
  vec2 q = at * 0.021 + dir.xz * 0.2;
  float neb = nz(q).r * 0.6 + nz(q * 2.7).g * 0.4;
  vec3 c = mix(uCos[0], uCos[1], smoothstep(0.3, 0.6, neb));
  c = mix(c, uCos[3], smoothstep(0.5, 0.8, neb) * 0.55);
  float dust = smoothstep(0.6, 0.66, nz(at * 0.47).g) * smoothstep(0.42, 0.55, nz(at * 0.13).r);
  // By night the water is as dark as the deep: there it is the glow that is seen
  c = mix(c, c * 1.2 + vec3(0.42, 0.45, 0.62), uNight);
  return mix(c, uCos[10] * vec3(0.95, 0.88, 0.8), dust * 0.7);
}

void main() {
  vec3 dir = rayAt(vUv);
  vec3 wp = uEye + dir * (uEye.y / max(-dir.y, 0.0005));
  vec2 gx = dFdx(wp.xz);
  vec2 gy = dFdy(wp.xz);
  if (int(floor(texture(tKind, vUv).a * 16.0)) != ${MAT.water} || dir.y > -0.0005) {
    outColor = vec4(0.0);
    return;
  }
  vec2 frag = vUv * uRes / uPx;
  float tooth = nz(frag / 190.0).b;
  float handed = brushAt(wp.xz);

  // The sheet is folded along the shore, so the horizon lies there in the water too
  float flat1 = max(length(dir.xz), 0.001);
  float ahead = max(dot(dir.xz, uAhead.xz), 0.001);
  float up = -dir.y / ahead - foldToward(uShear, dot(dir.xz, vec2(-uAhead.z, uAhead.x)) / ahead).x;
  // Looked down on from high above, the lake still holds the whole sky: light along the far
  // shore, deep at the near one
  float steep = smoothstep(0.5, 1.2, uShear.x);
  float aloft = abs(-dir.y / ahead - foldToward(uShear, 1.0).x);
  float height = mix(up, 0.3 * (1.0 - exp(-aloft / 0.75)), steep);
  vec3 back = normalize(vec3(dir.x / flat1, max(height, 0.004), dir.z / flat1));

  // What stands on the shore, softer the further it reaches out over the water
  float soft = smoothstep(0.015, 0.26, up);
  vec2 r = vec2(0.45 + 1.0 * soft, 0.45 + 2.9 * soft) * uPx / uRes;
  // In the last moment of a held press the water shivers once, by a point or two
  vec2 held = wp.xz - uGather.xy;
  float near = length(held) / uGather.z;
  float shiver = smoothstep(0.9, 1.0, uGather.w) * exp(-near * 0.9) * sin(near * 26.0 - uTime * 38.0);
  vec2 seenAt = vUv + vec2(0.35, 1.0) * shiver * 1.3 * uPx / uRes;
  vec4 R = texture(tRefl, seenAt) * 0.2;
  for (int i = 0; i < 4; i++) {
    float a = 0.6 + float(i) * 1.5707963;
    R += texture(tRefl, seenAt + vec2(cos(a), sin(a)) * r) * 0.11;
    R += texture(tRefl, seenAt + vec2(cos(a + 0.8), sin(a + 0.8)) * r * 0.52) * 0.09;
  }
  // A mirror shows no strokes: only along the shore is there a trace of the hand
  float hand = 0.4 * (1.0 - smoothstep(0.0, 0.12, up)) + 0.05;
  // The sky turned over, its strokes with it. Water is never as pale as what it holds: cream and
  // gold lie in it as silver, and the open sky as a clear, deep blue
  starry = 1.0 - steep;
  vec3 sky = drawnSky(back, vec2(frag.x, -frag.y), handed, tooth, uPaper, hand);
  float pale = luma(sky);
  vec3 silver = mix(uTint * (0.42 + 0.62 * pale), sky, 0.5);
  sky = mix(silver, sky, uNight);
  // Held by the pencil in level strokes, by the brush in a wash that pools a little
  vec3 stood = R.a > 0.001 ? R.rgb / R.a : vec3(0.0);
  float shade = 1.0 - smoothstep(0.12, 0.72, luma(stood));
  float laid = strokes(frag / 430.0, 0.74, 0.18 + shade * 0.6);
  stood *= mix(1.0 - laid * (0.08 + 0.1 * shade) * hand, 0.985 + 0.03 * tooth, handed);
  vec3 col = mix(sky, stood, R.a);

  // Deeper than it stands, with less between light and dark, and a breath of blue
  vec3 mean = mix(vec3(0.36, 0.45, 0.52), uGrade * 0.42, uNight);
  col = mix(mean, col, 0.89) * mix(vec3(0.82, 0.87, 0.92), vec3(0.87, 0.89, 0.93), uNight);

  // Near the eye one looks through the mirror, down into the deep
  float down = mix(smoothstep(0.07, 0.46, -dir.y), smoothstep(0.2, 1.7, aloft), steep);
  vec3 deep = mix(uDeep, uDeepNight, uNight);
  float seen = down * mix(0.7, 0.42, R.a);
  col = mix(col, deep * (0.96 + 0.08 * tooth), seen);

  // The light below: as wide as the open water, and never more than a hair brighter
  float breath = 0.5 - 0.5 * cos(uTime * ${(Math.PI * 2 / BREATH_SECONDS).toFixed(5)});
  vec2 heart = (wp.xz - vec2(-9.0, 7.0)) / 17.0;
  col += vec3(0.55, 0.72, 1.0) * 0.02 * breath * exp(-dot(heart, heart)) * (0.4 + 0.6 * down);

  // A few stars, far down in the dark water
  vec2 par = wp.xz * 0.34 + dir.xz / max(-dir.y, 0.12) * 0.5;
  vec4 s = cellHash(floor(par) + 17.0);
  vec2 off = (fract(par) - 0.2 - 0.6 * s.yz) / 0.34;
  float metres = max(length(vec2(length(gx), length(gy)) * 0.7071) * uPx, 0.0001);
  float star = (1.0 - uAfar) * step(0.72, s.x) * (1.0 - smoothstep(0.4, 1.1, length(off) / metres));
  col = mix(col, mix(vec3(0.93, 0.95, 1.0), vec3(1.0, 0.9, 0.66), step(0.6, s.w)),
            star * (0.12 + 0.3 * s.w) * smoothstep(0.25, 0.6, seen + 0.35 * uNight) * (1.0 - R.a));

  // Lamps lay a still, soft path of their light toward an eye that looks out over the water
  float over = uNight * (1.0 - smoothstep(0.24, 0.5, -dir.y));
  if (over > 0.01) {
    vec2 to = normalize(wp.xz - uEye.xz);
    float away = length(wp.xz - uEye.xz);
    for (int i = 0; i < 3; i++) {
      if (uLampAt[i].w <= 0.0) continue;
      vec2 lamp = uLampAt[i].xz - uEye.xz;
      float reach = length(lamp);
      lamp /= reach;
      if (dot(to, lamp) < 0.0) continue;
      float aside = to.x * lamp.y - to.y * lamp.x;
      float broad = 0.008 + 0.018 * smoothstep(reach, reach * 0.35, away);
      float gold = exp(-aside * aside / (broad * broad)) * smoothstep(reach * 0.3, reach * 0.85, away);
      // Out of the study's window its own lamp stands at one's side: no path runs on behind it
      gold *= 1.0 - smoothstep(reach, reach * 1.3, away) * (1.0 - smoothstep(9.0, 14.0, reach));
      col += uLampCol[i].rgb * gold * uLampOn * over * 0.2;
    }
    // So does the light on the hills, from its image in the water on toward the eye
    vec2 far = uFarLight.xz - uEye.xz;
    float farOff = max(length(far), 0.001);
    far /= farOff;
    if (uFarLight.w > 0.0 && dot(to, far) > 0.0) {
      float below = -dir.y / flat1 * farOff / (uEye.y + uFarLight.y);
      float aside = to.x * far.y - to.y * far.x;
      float gold = exp(-aside * aside / 0.00007) * smoothstep(0.62, 0.98, below) * (1.0 - smoothstep(1.1, 2.6, below));
      col += vec3(${C.lampWarm.join(", ")}) * gold * uLampOn * over * uFarLight.w;
    }
  }

  // A held press: all grows darker and stiller, and slowly a light comes up from below
  if (uGather.w > 0.0) {
    float w = uGather.w;
    col *= mix(vec3(1.0), vec3(0.62, 0.64, 0.74), w * smoothstep(3.4, 0.6, near) * 0.9 + w * 0.1);
    float rise = w * w * exp(-near * near * 2.8);
    col = mix(col, mix(vec3(0.2, 0.2, 0.62), vec3(0.62, 0.7, 1.0), 0.15 + 0.7 * rise * rise), rise * 0.66);
  }
  // Cracks: through them, and only through them, one sees what lies beneath
  if (uCracked > 0.5) {
    float crack = texture(tCrack, vUv).r;
    if (crack > 0.0) {
      vec3 under = beneath(wp.xz, dir);
      float strength = mix(0.38, 0.42, uNight);
      if (uGather.w > 0.0) {
        float close = uGather.w * smoothstep(1.5, 0.3, near);
        under = mix(under, vec3(0.74, 0.78, 1.0), close * 0.75);
        strength = mix(strength, 0.8, close);
      }
      under = mix(under, vec3(0.86, 0.9, 1.0), uFlash);
      col = mix(col, under, crack * mix(strength, 0.92, uFlash));
    }
  }
  // After the flash the water gives way: under it there is only depth, and stars
  if (uOpen > 0.001) {
    float open = (1.0 - smoothstep(0.35, 1.05, near)) * uOpen;
    if (open > 0.001) {
      vec2 q = wp.xz * 0.02 + dir.xz * 0.25;
      float neb = nz(q).r * 0.6 + nz(q * 2.6).g * 0.4;
      vec3 c = mix(uCos[0], uCos[2], smoothstep(0.35, 0.75, neb) * 0.7 + 0.3 * exp(-near * near * 5.0));
      vec2 cell = wp.xz * 1.6;
      vec4 h = cellHash(floor(cell) + 5.0);
      float spot = length((fract(cell) - 0.25 - 0.5 * h.yz) / 1.6) / metres;
      c = mix(c, mix(vec3(0.9, 0.93, 1.0), uCos[10], step(0.8, h.w)),
              step(0.7, h.x) * (1.0 - smoothstep(0.3, 1.0, spot)) * (0.3 + 0.6 * h.w));
      col = mix(col, c, open);
    }
  }
  // What was plucked in the game hangs in the deep: small, and dim
  if (uSunk > 0.001) {
    vec4 K = texture(tCosmos, vUv);
    if (K.a > 0.01 && int(floor(K.a * 16.0)) == ${MAT.glow}) col = mix(col, K.rgb, uSunk);
  }

  // Rings: a hair wide, running out within three seconds
  float ring = 0.0;
  for (int i = 0; i < ${RINGS}; i++) {
    vec4 q = uRings[i];
    float age = (uTime - q.z) / ${RING_SECONDS.toFixed(1)};
    if (q.w <= 0.0 || age < 0.0 || age > 1.0) continue;
    vec2 from = wp.xz - q.xy;
    if (dot(from, from) > q.w * q.w * 1.2) continue;
    float grown = 1.0 - (1.0 - age) * (1.0 - age);
    float fade = (1.0 - age) * (1.0 - age);
    ring = max(ring, hairline(from, q.w * grown, gx, gy) * fade);
    ring = max(ring, hairline(from, q.w * grown * 0.55, gx, gy) * fade * 0.6 * smoothstep(0.12, 0.3, age));
  }
  // Rain: here and there a drop with a small ring of its own
  if (uRain > 0.001) {
    for (int k = 0; k < 2; k++) {
      vec2 g = wp.xz / 1.7 + float(k) * 0.5;
      float beat = uTime * 1.1 + cellHash(floor(g) + float(k) * 31.0).x * 7.0;
      vec4 h = cellHash(floor(g) + floor(beat) * 3.7 + float(k) * 11.0);
      if (h.x > uRain * 0.24) continue;
      vec2 from = (fract(g) - 0.25 - 0.5 * h.yz) * 1.7;
      ring = max(ring, hairline(from, fract(beat) * 0.42, gx, gy) * (1.0 - fract(beat)) * 0.8);
    }
  }
  col = mix(col, mix(vec3(0.95, 0.97, 1.0), vec3(0.66, 0.74, 0.95), uNight), ring * 0.55);

  // The breath is finer than the steps of a screen: let the grain carry it
  col += (cellHash(frag).x - 0.5) / 255.0;
  outColor = vec4(col, 1.0);
}
`;

export interface LakeUniforms extends LightUniforms, SkyUniforms {
  /** The picture's normals, whose fourth channel says what each point is */
  tKind: { value: Texture | null };
  /** The valley upside down, its colours multiplied by how much of the point it covers */
  tRefl: { value: Texture | null };
  tCosmos: { value: Texture | null };
  tNoise: { value: Texture | null };
  tHatch: { value: Texture | null };
  uInvViewProj: { value: Matrix4 };
  uEye: { value: Vector3 };
  uShear: { value: Vector2 };
  /** Which way the eye looks over the ground */
  uAhead: { value: Vector3 };
  /** A light on the hills over the lake, its place; w is 0 until it is there */
  uFarLight: { value: Vector4 };
  uRes: { value: Vector2 };
  /** Pixels of the picture to one of the page */
  uPx: { value: number };
  uTime: { value: number };
  uPaper: { value: Vector3 };
  uTint: { value: Vector3 };
  uDeep: { value: Vector3 };
  uDeepNight: { value: Vector3 };
  uCos: { value: Vector3[] };
  /** Rings on the water: place, when they began, and how far they run in metres */
  uRings: { value: Vector4[] };
  uRain: { value: number };
  /** The cracks on the water, and whether there are any */
  tCrack: { value: Texture | null };
  uCracked: { value: number };
  /** A held press: place, radius, and in w how far it has gathered; and the flash at its end */
  uGather: { value: Vector4 };
  uFlash: { value: number };
  /** How far the water has given way where the press was held */
  uOpen: { value: number };
  /** How clearly the stars from the game are seen in the deep */
  uSunk: { value: number };
  /** 1 for an eye on the mountain beyond the pass: from up there no star in the deep is seen */
  uAfar: { value: number };
}

export type LakeMaterial = RawShaderMaterial & { uniforms: LakeUniforms };

export function createLakeMaterial(
  shared: LightUniforms &
    SkyUniforms &
    Pick<LakeUniforms, "uShear" | "uAhead" | "uFarLight" | "tNoise" | "tHatch" | "uTime">
): LakeMaterial {
  const uniforms: LakeUniforms = {
    ...shared,
    tKind: { value: null },
    tRefl: { value: null },
    tCosmos: { value: null },
    uInvViewProj: { value: new Matrix4() },
    uEye: { value: new Vector3() },
    uRes: { value: new Vector2(1, 1) },
    uPx: { value: 1 },
    uPaper: { value: new Vector3(...PAPER) },
    uTint: { value: new Vector3(...LAKE_TINT) },
    uDeep: { value: new Vector3(...LAKE_DEEP) },
    uDeepNight: { value: new Vector3(...LAKE_DEEP_NIGHT) },
    uCos: { value: COSMOS_PALETTE.map((c) => new Vector3(...c)) },
    // Empty slots reach nowhere (a bare Vector4 has w = 1, a ring at the origin)
    uRings: { value: Array.from({ length: RINGS }, () => new Vector4(0, 0, -100, 0)) },
    uRain: { value: 0 },
    tCrack: { value: null },
    uCracked: { value: 0 },
    uGather: { value: new Vector4(0, 0, 1, 0) },
    uFlash: { value: 0 },
    uOpen: { value: 0 },
    uSunk: { value: 0 },
    uAfar: { value: 0 },
  };
  const material = new RawShaderMaterial({
    glslVersion: GLSL3,
    vertexShader: FULLSCREEN_VERTEX,
    fragmentShader: FRAGMENT,
    uniforms: uniforms as unknown as RawShaderMaterial["uniforms"],
    depthTest: false,
    depthWrite: false,
    blending: NoBlending,
  });
  return material as unknown as LakeMaterial;
}

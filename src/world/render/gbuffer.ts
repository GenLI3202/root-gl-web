/**
 * The one material every mesh in the valley uses. In the main view it writes the G-buffer:
 *   0 · own colour, and in alpha how much it shines on its own
 *   1 · world normal, and in alpha its kind
 *   2 · open sky (corners are dark), ridge, surface, and a number of its own per object
 * It has three more modes: the valley flipped into the lake, already lit, in plain colour; what
 * lies under the lake; and depth alone, for the shadows.
 * Plants are drawn many at a time with a second material that shares every uniform.
 */
import { DoubleSide, GLSL3, NoBlending, RawShaderMaterial, Vector3, Vector4 } from "three";
import type { DataArrayTexture, Matrix4, Texture, Vector2 } from "three";
import { MAT, SURFACE } from "../kit";
import { COMMON, FOLD, GUST, LAMP_LIGHT, LIGHT_UNIFORMS, ROOFED, SHADE_ON } from "./chunks";
import { CARD_ROWS } from "./sheets";
import type { LightUniforms } from "./light";
import { SHADOW_LOOKUP, SHADOW_UNIFORMS } from "./shadows";
import type { ShadowUniforms } from "./shadows";

/** What the material draws; the pipeline sets it before each pass */
export const PASS = { main: 0, mirror: 1, lake: 2, depth: 3 } as const;

/** Slots for the hand-drawn sheets in the shader's tables */
const SHEETS = 24;
/** Shares of the Buddha's pictures: the head above, the body to the second line, the niche below */
const CARVED_HEAD = 1540 / 4174;
const CARVED_BODY = 2974 / 4174;

const VERTEX = /* glsl */ `
precision highp float;

in vec3 position;
in vec3 normal;
in vec4 color;
in vec4 _fx;
in vec2 uv;
#ifdef INSTANCED
in mat4 instanceMatrix;
in vec3 instanceColor;
#endif

uniform mat4 modelMatrix;
uniform mat4 viewMatrix;
uniform mat4 projectionMatrix;
uniform float uPass;
uniform float uTime;
uniform float uSway;
uniform float uGust;
uniform vec3 uEye;
uniform vec3 uAhead;
uniform vec2 uShear;

const float BANK = 0.8;
${GUST}
${FOLD}

out vec3 vWorld;
out vec3 vLocal;
out vec3 vNormal;
out vec3 vLocalNormal;
out vec4 vColor;
out vec2 vUv;
out vec2 vRidgeGlow;
out float vHeight;
flat out vec3 vIds;

void main() {
#ifdef INSTANCED
  mat4 place = modelMatrix * instanceMatrix;
  float object = fract(dot(instanceMatrix[3].xz, vec2(0.137, 0.731)));
#else
  mat4 place = modelMatrix;
  float object = fract(dot(modelMatrix[3].xz, vec2(0.137, 0.731)));
#endif
  vec4 world = place * vec4(position, 1.0);
  // The air stands still. Now and then a gust walks over from the west bank to the east: what
  // grows leans with it once, more the higher it is above its own root, and rights itself
  if (uSway > 0.0 && uGust >= 0.0 && abs(_fx.x - ${MAT.foliage}.0) < 0.5) {
    float lean = uSway * gustOver(world.xz, uGust) * min(0.005 * position.y + 0.03 * min(position.y, 1.0), 0.085);
    world.x += lean;
    world.z += lean * 0.35 * sin(world.x * 0.9 + world.z * 0.5);
  }
  vNormal = mat3(place) * normal;
  vLocal = position;
  vLocalNormal = normal;
  vColor = color;
#ifdef INSTANCED
  vColor.rgb *= instanceColor;
#endif
  vUv = uv;
  vIds = vec3(_fx.x, _fx.y, object);
  vRidgeGlow = vec2((_fx.z - 128.0) / 127.0, _fx.w / 255.0);
  vHeight = world.y;
  if (uPass > 0.5 && uPass < 1.5) vHeight -= BANK * min(uShear.x * 10.0, 1.0);
  vWorld = world.xyz;
  if (uPass > 0.5 && uPass < 1.5) {
    // Upside down about the water. In the wide view far things are lowered further, so that
    // the whole picture folds along the shore and the mountains lie in the lake with it
    // A drawing lets the shore's things stand right on their own reflection
    world.y -= BANK * min(uShear.x * 10.0, 1.0);
    vec3 off = world.xyz - uEye;
    float ahead = dot(off, uAhead);
    float right = dot(off.xz, vec2(-uAhead.z, uAhead.x)) / max(ahead, 1.0);
    vec2 fold = foldToward(uShear, right);
    // From up there the peaks would hide behind the hill's reflection: let them reach further out
    float reach = 1.0 + 1.3 * smoothstep(0.5, 1.2, uShear.x) * smoothstep(110.0, 230.0, ahead);
    world.y = -world.y * reach - fold.x * max(ahead - fold.y, 0.0);
  }
  gl_Position = projectionMatrix * viewMatrix * world;
  // Stars are single points: one pixel, the bright ones two
  gl_PointSize = vRidgeGlow.y > 0.85 ? 2.0 : 1.0;
}
`;

const FRAGMENT = /* glsl */ `
precision highp float;
precision highp sampler2DArray;
precision highp sampler2DShadow;

in vec3 vWorld;
in vec3 vLocal;
in vec3 vNormal;
in vec3 vLocalNormal;
in vec4 vColor;
in vec2 vUv;
in vec2 vRidgeGlow;
in float vHeight;
flat in vec3 vIds;

uniform float uPass;
uniform float uSnowCover;
uniform float uRub;
uniform vec3 uEye;
uniform sampler2DArray tSurfaces;
uniform sampler2D tCards;
uniform sampler2D tCarvedForm;
uniform sampler2D tCarvedColour;
uniform float uCarved;
uniform mat4 modelMatrix;
uniform float uSheet[${SHEETS}];
uniform vec4 uShrine;
${LIGHT_UNIFORMS}
${SHADOW_UNIFORMS}

layout(location = 0) out vec4 gColor;
layout(location = 1) out vec4 gNormal;
layout(location = 2) out vec4 gExtra;

${COMMON}
${SHADE_ON}
${LAMP_LIGHT}
${SHADOW_LOOKUP}
${ROOFED}

// A smooth number in 0..1 wandering through space
float nz3(vec3 p) {
  return 0.5 + 0.25 * (sin(p.x * 2.1 + 1.7 * sin(p.y * 1.3)) + sin(p.z * 2.7 + p.x * 0.9 + 2.0 * sin(p.y * 0.7)));
}

// A hand-drawn sheet laid on from the three sides, by the thing's own axes
vec3 sheetAt(float layer, float size, vec3 p, vec3 n) {
  vec3 w = pow(abs(n), vec3(6.0));
  w /= w.x + w.y + w.z;
  vec3 c = vec3(0.0);
  if (w.x > 0.02) c += w.x * texture(tSurfaces, vec3(p.zy / size, layer)).rgb;
  if (w.y > 0.02) c += w.y * texture(tSurfaces, vec3(p.xz / size, layer)).rgb;
  if (w.z > 0.02) c += w.z * texture(tSurfaces, vec3(p.xy / size, layer)).rgb;
  return c / max(step(0.02, w.x) * w.x + step(0.02, w.y) * w.y + step(0.02, w.z) * w.z, 0.001);
}

// The great Buddha for a near look: how the stone lies, told in the frame of the chart the place
// belongs to. The head was unrolled about its axis, the body laid flat, both seen from below; the
// wall of the niche lies upright and is told as it stands
vec3 carvedSlope(vec2 at, vec2 slope) {
  vec3 side = vec3(1.0, 0.0, 0.0);
  vec3 ray = vec3(0.0, -0.241922, 0.970296);
  if (at.y < ${CARVED_HEAD.toFixed(6)}) {
    float a = (at.x - 0.5) * 4.118977;
    side = vec3(cos(a), 0.0, -sin(a));
    ray = vec3(sin(a) * 0.956305, -0.292372, cos(a) * 0.956305);
  }
  if (at.y > ${CARVED_BODY.toFixed(6)}) ray = vec3(0.0, 0.0, 1.0);
  float outward = sqrt(max(0.0025, 1.0 - dot(slope, slope)));
  return side * slope.x + cross(ray, side) * slope.y + ray * outward;
}

// How squarely the chart saw the place: a side seen edge-on has only drawn-out grain to tell
float carvedTrust(vec2 slope) {
  return smoothstep(0.3, 0.62, sqrt(max(0.0, 1.0 - dot(slope, slope))));
}

void main() {
  int kind = int(vIds.x + 0.5);
  int surface = int(vIds.y + 0.5);
  // Turned over into the lake, front faces wind the other way
  bool turned = uPass > 0.5 && uPass < 1.5;
  vec3 n = normalize(gl_FrontFacing != turned ? vNormal : -vNormal);
  // Boughs and blades take the light as one round crown, whichever side is seen
  if (kind == ${MAT.foliage}) n = normalize(vNormal);
  vec3 col = vColor.rgb;

  if (surface == ${SURFACE.needles}) {
    vec4 card = texture(tCards, vec2(vUv.x, vUv.y / CARD_ROWS));
    if (card.a < 0.45) discard;
    col = card.rgb * (0.4 + 0.6 * col) * 1.25;
    // Autumn grass is brown and olive in the light, not lemon: what is yellow without being gold
    // is held back, its brightest tips most
    float lemon = smoothstep(0.06, 0.34, min(col.r, col.g) - col.b) * smoothstep(0.74, 0.88, col.g / max(col.r, 0.01));
    float l = luma(col);
    vec3 straw = mix(vec3(l), col, 0.7) * vec3(0.93, 0.88, 0.86);
    col = mix(col, straw * mix(1.0, 0.82, smoothstep(0.45, 0.85, l)), lemon);
  }
  // Whoever walks through the valley is not lost behind the blade of grass before the lens: what
  // grows right by the eye is left out, its edge torn like paper
  if (uRub > 0.0 && uPass < 0.5 && kind == ${MAT.foliage}) {
    float off = distance(vWorld, uEye);
    if (off < uRub && off < uRub * (0.72 + 0.28 * nz3(vWorld * 7.0))) discard;
  }
  // A drawn spray seen along its edge would be a smear of stripes: near the eye it goes, a flower
  // at a time. Not what one looks down on: blades of grass stand upright under every eye
  if (uPass < 0.5 && kind == ${MAT.foliage}) {
    float off = distance(vWorld, uEye);
    if (off < 9.0) {
      vec3 way = (vWorld - uEye) / off;
      vec3 face = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
      float edge = 1.0 - smoothstep(0.06, 0.38, abs(dot(face, way)));
      edge *= (1.0 - smoothstep(5.5, 9.0, off)) * smoothstep(-0.6, -0.25, way.y);
      if (edge > 0.05 + 0.9 * nz3(vWorld * 23.0)) discard;
    }
  }
  float open = vColor.a;
  if (surface == ${SURFACE.weathered} && uCarved > 0.5 && !turned) {
    vec3 form = texture(tCarvedForm, vUv).rgb;
    vec2 slope = form.rg * 2.0 - 1.0;
    n = normalize(mix(n, normalize(mat3(modelMatrix) * carvedSlope(vUv, slope)), carvedTrust(slope)));
    col = texture(tCarvedColour, vUv).rgb;
    open *= mix(1.0, form.b, 0.7);
  }
  // Lit panes throw no shadow into the room behind them: the sun comes in through its windows.
  // And seen from inside they are no panes at all: one looks out
  bool pane = kind == ${MAT.glow} && roofed(vWorld, 0.45);
  if (uPass > 2.5) {
    if (pane) discard;
    gColor = vec4(1.0);
    return;
  }
  if (pane && uPass < 0.5 && uIndoors > 0.5 && !gl_FrontFacing) discard;

  // All stone of Longmen is one rock: where figure, wall and cliff meet, nothing changes
  bool longmen = surface == ${SURFACE.limestone} || surface == ${SURFACE.weathered};
  float tag = (longmen ? ${MAT.skin}.5 : vIds.x + 0.5) / 16.0;
  if (uPass > 1.5) {
    // Under the lake: only what is below the surface, in flat bands of its own colour
    if (vHeight > 0.0) discard;
    float band = kind == ${MAT.glow} ? 1.0 : 0.55 + 0.45 * step(0.35, dot(n, uSunDir) * 0.5 + 0.5);
    gColor = vec4(col * band, tag);
    return;
  }

  // Snow lies on what faces the sky: the ground, roofs, the tops of trees and rocks
  // No snow in a room, nor in the joints of its walls, and next to none under the roofs beside it
  if (uSnowCover > 0.001 && kind != ${MAT.water} && kind != ${MAT.glow} && kind != ${MAT.accent} && !roofed(vWorld, 0.12)) {
    float up = kind == ${MAT.foliage} ? smoothstep(0.05, 0.5, n.y) : smoothstep(0.42, 0.72, n.y);
    col = mix(col, vec3(0.95, 0.96, 0.99), up * uSnowCover * (1.0 - covered(vWorld, 0.0)));
  }

  // Figure and niche carry the sheet of the cliff they are cut out of, laid on in the same frame
  int sheet = surface == ${SURFACE.weathered} ? ${SURFACE.limestone} : surface == ${SURFACE.lime} ? ${SURFACE.plain} : surface;
  float size = sheet < ${SHEETS} ? uSheet[sheet] : 0.0;
  if (size > 0.0 && surface != ${SURFACE.needles} && uPass < 1.5) {
    // The sheet carries strokes and grain about a mean of one half; the paint is the thing's own
    vec3 s = sheetAt(float(sheet), size, vLocal, normalize(vLocalNormal));
    float grey = luma(s);
    // Peaks far off would lose their wrinkles in the distance: press them harder
    float cliff = 1.0 - smoothstep(uShrine.w, uShrine.w * 1.25, distance(vWorld, uShrine.xyz));
    if (sheet == ${SURFACE.inkrock} || sheet == ${SURFACE.limestone}) {
      // From afar the cliff is read by its ledges and niches, not by its wrinkles
      float away = smoothstep(40.0, 95.0, distance(vWorld, uEye));
      grey = clamp((grey - 0.5) * mix(1.9, mix(1.1, 0.42, away), cliff) + 0.5, 0.0, 1.0);
      // On the honey cliff the wrinkles run ochre and the wet streaks green, not black
      col = mix(col, col * mix(vec3(1.05, 0.96, 0.84), vec3(0.94, 1.02, 0.92), nz3(vLocal * 0.13)), cliff * (1.0 - grey) * 0.3);
      grey = mix(grey, 0.5 + (grey - 0.5) * 0.62, cliff);
      // Near to, its grain also turns the light, so that no face of the cliff is a bare plane
      float grain = cliff * (1.0 - away);
      if (surface == ${SURFACE.weathered}) grain *= smoothstep(2.7, 5.5, distance(vWorld, uShrine.xyz)) * (vUv.y > ${CARVED_BODY.toFixed(6)} ? 0.4 : 0.2);
      if (grain > 0.0 && uPass < 0.5) {
        vec3 px = dFdx(vWorld);
        vec3 py = dFdy(vWorld);
        vec3 rx = cross(py, n);
        vec3 ry = cross(n, px);
        float det = dot(px, rx);
        vec3 slope = sign(det) * (dFdx(grey) * rx + dFdy(grey) * ry);
        n = normalize(n - clamp(slope * 0.16 / max(abs(det), 1e-7), -0.4, 0.4) * grain);
      }
    }
    if (surface == ${SURFACE.weathered}) {
      // Worn smooth in the niche, and not a stroke on the face or the throat
      float bare = smoothstep(2.7, 5.5, distance(vWorld, uShrine.xyz));
      grey = 0.5 + (grey - 0.5) * 0.5 * bare;
      s = mix(vec3(grey), s, 0.4 * bare);
    }
    // The Buddha's skin is polished: hardly a stroke on it
    if (kind == ${MAT.skin}) {
      grey = mix(grey, 0.5 + (grey - 0.5) * 0.2, cliff);
      s = mix(s, vec3(grey), cliff);
    }
    col = clamp(col * mix(0.5, 1.5, grey) + (s - grey) * mix(0.55, 0.25, cliff), 0.0, 1.0);
  }

  if (uPass > 0.5) {
    // Only what stands above the water has a counterpart in it. It is lit here, once and for all:
    // the lake lays its strokes over what it finds
    if (vHeight < 0.02) discard;
    float sun = max(dot(n, uSunDir), 0.0) * shadowHard(vWorld, n);
    float lit = kind == ${MAT.foliage} ? 0.35 + 0.65 * smoothstep(0.0, 0.5, sun) : smoothstep(0.02, 0.62, sun);
    // The recess has the cliff's own sun, soft and round, as it has it above; the figure in it
    // yields a little to the one up there
    float recess = 1.0 - smoothstep(9.0, 18.0, distance(vWorld, uShrine.xyz));
    lit = mix(lit, 0.22 + 0.78 * smoothstep(-0.1, 0.85, dot(n, uCliffSun)), recess * 0.8);
    float figure = surface == ${SURFACE.weathered} ? recess
                 : surface == ${SURFACE.limestone} ? 1.0 - smoothstep(5.0, 6.5, distance(vWorld, uShrine.xyz)) : 0.0;
    bool wall = surface != ${SURFACE.weathered} || vUv.y > ${CARVED_BODY.toFixed(6)};
    vec3 bright = clamp(mix(vec3(luma(col)), col, kind == ${MAT.foliage} ? 1.0 : 1.16) * (kind == ${MAT.foliage} ? 0.98 : 1.08) + 0.02, 0.0, 1.0);
    vec3 drawn = bright * mix(shadeOn(surface) * (surface == ${SURFACE.lime} ? 0.87 : 1.16), uSunTint * 1.08, lit) * mix(0.8, 1.0, vColor.a);
    vec3 dusky = drawn * uGrade;
    // The cliff lies as blue in the water by night as it stands above it
    float rock = 1.0 - smoothstep(uShrine.w, uShrine.w * 1.25, distance(vWorld, uShrine.xyz));
    if (kind == ${MAT.rock} || kind == ${MAT.skin}) dusky = mix(dusky, luma(bright) * mix(vec3(0.15, 0.21, 0.4), vec3(0.36, 0.46, 0.72), lit), rock * uNight * 0.85);
    drawn = lampOn(surface, dusky, col, col, lampLight(vWorld, n));
    drawn *= 1.0 - (wall ? 0.22 : 0.08) * figure;
    gColor = vec4(mix(drawn, vColor.rgb, vRidgeGlow.y * (0.4 + 0.6 * uLampOn)), 1.0);
    return;
  }

  gColor = vec4(col, vRidgeGlow.y);
  gNormal = vec4(n * 0.5 + 0.5, tag);
  // On the carved stone the last channel tells him from the wall he sits before
  float own = surface == ${SURFACE.weathered} ? (vUv.y > ${CARVED_BODY.toFixed(6)} ? 0.25 : 0.75) : vIds.z;
  gExtra = vec4(open, vRidgeGlow.x * 0.5 + 0.5, (vIds.y + 0.5) / 32.0, own);
}
`;

/** The one room of the valley that is walked into: see `ROOFED` in `chunks.ts` */
export interface RoomUniforms {
  uRoom: { value: Matrix4 };
  uRoomSize: { value: Vector4 };
  uRoomSag: { value: number };
  /** Whether the eye is in it */
  uIndoors: { value: number };
}

export interface GBufferUniforms extends LightUniforms, ShadowUniforms, RoomUniforms {
  uPass: { value: number };
  uTime: { value: number };
  uSway: { value: number };
  /** Seconds since a gust came in over the west bank; negative while the air is still */
  uGust: { value: number };
  /** Where the eye is and which way it looks over the ground, for folding the reflection */
  uEye: { value: Vector3 };
  uAhead: { value: Vector3 };
  /** A light on the hills over the lake, for the water to hold: its place, and in w whether it is there */
  uFarLight: { value: Vector4 };
  /** x: how much further each metre lowers the reflection, y: from how far on */
  uShear: { value: Vector2 };
  uSnowCover: { value: number };
  /** How near the eye, in metres, leaves and grass are left out; 0 nowhere */
  uRub: { value: number };
  tSurfaces: { value: DataArrayTexture | null };
  tCards: { value: Texture | null };
  /** The Buddha's two pictures for a near look, and whether they have come */
  tCarvedForm: { value: Texture | null };
  tCarvedColour: { value: Texture | null };
  uCarved: { value: number };
  /** The Buddha's face, and in w how far about it the cliff reaches */
  uShrine: { value: Vector4 };
  /** Metres one tile of each sheet covers; 0 where there is no sheet */
  uSheet: { value: Float32Array };
}

export type GBufferMaterial = RawShaderMaterial & { uniforms: GBufferUniforms };

export interface GBufferMaterials {
  /** For single meshes */
  plain: GBufferMaterial;
  /** For `InstancedMesh`, with a tint per instance */
  crowd: GBufferMaterial;
}

export function createGBufferMaterials(
  shared: LightUniforms & ShadowUniforms & RoomUniforms & { uShear: GBufferUniforms["uShear"] }
): GBufferMaterials {
  const uniforms: GBufferUniforms = {
    ...shared,
    uPass: { value: PASS.main },
    uTime: { value: 0 },
    uSway: { value: 1 },
    uGust: { value: -1 },
    uEye: { value: new Vector3() },
    uAhead: { value: new Vector3(0, 0, -1) },
    uFarLight: { value: new Vector4(0, 0, 0, 0) },
    uSnowCover: { value: 0 },
    uRub: { value: 0 },
    tSurfaces: { value: null },
    tCards: { value: null },
    tCarvedForm: { value: null },
    tCarvedColour: { value: null },
    uCarved: { value: 0 },
    uShrine: { value: new Vector4() },
    uSheet: { value: new Float32Array(SHEETS) },
  };
  const make = (instanced: boolean): GBufferMaterial => {
    const material = new RawShaderMaterial({
      glslVersion: GLSL3,
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms: uniforms as unknown as RawShaderMaterial["uniforms"],
      defines: { SHADE_TAPS: 1, CARD_ROWS, ...(instanced ? { INSTANCED: 1 } : {}) },
      side: DoubleSide,
      blending: NoBlending,
    });
    return material as unknown as GBufferMaterial;
  };
  const plain = make(false);
  const crowd = make(true);
  return { plain, crowd };
}

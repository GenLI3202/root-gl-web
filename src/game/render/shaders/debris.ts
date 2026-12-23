/**
 * Rocks and dust between the player and the night. Rocks are lit solids, every one tumbling on
 * its own axis; dust is flat strokes that lie along the flight. Both are placed by the vertex
 * shader, so a frame costs the processor nothing.
 */
import { GBUFFER_OUTPUTS } from "./gbuffer";

/**
 * Where a grain at `seed` (0..1 along one side of the box) is as seen from `eye`: the box moves
 * with the eye, and what leaves it on one side comes in on the other.
 */
export const WRAP = "mod(seed * box - eye + box * 0.5, box) - box * 0.5";

/**
 * How much of a rock is left whose near side is "gap" away from the eye: none closer than the
 * figure ever is, so no rock comes between the two.
 */
export const NEAR_SHARE = "smoothstep(6.0, 14.0, gap)";

/**
 * How much of a rock is left that lies "ahead" of the eye and "aside" of the middle of the view
 * while a ball is in play: nothing stands on the crosshair or the line of a throw.
 */
export const SIGHT_SHARE = "smoothstep(0.06, 0.17, (aside - size) / max(ahead, 0.1))";

const WRAP_GLSL = /* glsl */ `
vec3 wrapped(vec3 seed, vec3 eye, float box) {
  return ${WRAP};
}
`;

/** How `kind` of a rock is spelled in the shader: in the belt, hanging in place, or wrapped. */
export const ROCK = { belt: 0, fixed: 1, pebble: 2 } as const;

export const ROCK_VERTEX = /* glsl */ `
attribute vec3 relief;
attribute vec4 place;
attribute vec4 spin;
attribute vec4 build;
attribute vec3 paint;
uniform float uTime;
uniform float uTurn;
uniform float uBox;
uniform vec3 uNight;
uniform float uAiming;
uniform float uLoose;
uniform float uHair;
uniform float uLeast;
varying vec3 vPaint;
varying float vOpen;
varying float vRidge;
varying float vGlow;
flat varying float vKind;
varying vec3 vNormal;
varying vec3 vObject;
varying vec3 vObjectNormal;
varying vec3 vWorld;
varying vec2 vUv;
varying float vAway;
${WRAP_GLSL}

vec3 turned(vec3 p, vec3 axis, float angle) {
  float c = cos(angle);
  return p * c + cross(axis, p) * sin(angle) + axis * dot(axis, p) * (1.0 - c);
}

void main() {
  float size = place.w;
  vec3 middle = place.xyz;
  float far = 1.0;
  if (build.w < 0.5) {
    float s = sin(uTurn);
    float c = cos(uTurn);
    middle = vec3(middle.x * c + middle.z * s, middle.y, middle.z * c - middle.x * s);
  } else if (build.w < 1.5) {
    middle += 0.7 * sin(uTime * vec3(0.11, 0.17, 0.13) + spin.w * 9.0);
  } else {
    vec3 off = wrapped(place.xyz + uTime * 0.006 * spin.xyz, cameraPosition, uBox);
    far = 1.0 - smoothstep(0.34 * uBox, 0.48 * uBox, length(off));
    middle = cameraPosition + off;
    far *= uLoose;
  }
  // Out of the way: a rock shrinks to nothing before it can fill the view or hide the aim
  float gap = distance(middle, cameraPosition) - size;
  vec3 view = (viewMatrix * vec4(middle, 1.0)).xyz;
  float ahead = -view.z;
  float aside = length(view.xy);
  float sight = ahead > 0.0 ? ${SIGHT_SHARE} : 1.0;
  size *= far * ${NEAR_SHARE} * mix(1.0, sight, uAiming);

  // Where things are cut out of paper, a rock too small to hold a rim is left out
  if (uLeast > 0.0) {
    float wide = size / max(uHair * distance(middle, cameraPosition), 1e-5);
    size *= step(uLeast, wide);
  }

  float angle = spin.w * 6.2831853 + uTime * (0.1 + 0.35 * fract(spin.w * 17.0));
  vec3 local = turned(position * build.xyz, spin.xyz, angle);
  vec3 n = turned(normalize(normal / build.xyz), spin.xyz, angle);
  vec4 world = modelMatrix * vec4(middle + local * size, 1.0);
  vec4 seen = viewMatrix * world;

  vObject = position;
  vObjectNormal = normal;
  vUv = vec2(0.0);
  vWorld = world.xyz;
  vNormal = normalize(mat3(viewMatrix) * n);
  vAway = -seen.z;
  vOpen = relief.x;
  vRidge = relief.y;
  // Light thrown back by the gas all round: the dark side is stone in dots and strokes, not a
  // hole, and its edge catches a little more of it
  vec3 toEye = normalize(cameraPosition - world.xyz);
  float edge = 1.0 - abs(dot(n, toEye));
  vGlow = 0.17 + 0.2 * smoothstep(0.35, 0.95, edge);
  vKind = 0.0;
  // Far ones sink into the night
  vPaint = mix(paint * relief.z, uNight, 0.62 * smoothstep(70.0, 260.0, vAway));
  gl_Position = projectionMatrix * seen;
}
`;

export const DUST_VERTEX = /* glsl */ `
attribute vec4 place;
uniform vec3 uMotion;
uniform float uBox;
uniform float uTime;
uniform float uHair;
varying vec2 vStrip;
varying float vLong;
varying float vAway;
${WRAP_GLSL}
void main() {
  float speed = length(uMotion);
  vec3 way = speed > 0.01 ? uMotion / speed : vec3(0.0, 1.0, 0.0);
  vec3 drift = 0.004 * uTime * (fract(place.wxy * vec3(7.0, 13.0, 29.0)) - 0.5);
  vec3 off = wrapped(place.xyz + drift, cameraPosition, uBox);
  float away = length(off);
  // Nothing next to the camera, nothing in the line of flight, nothing that pops at the border
  float aside = length(cross(off, way));
  float shown = smoothstep(2.5, 6.0, away) * (1.0 - smoothstep(0.36 * uBox, 0.49 * uBox, away));
  vLong = smoothstep(7.0, 22.0, speed);
  shown *= mix(1.0, smoothstep(3.0, 8.0, aside), vLong);
  float grain = 0.45 + 0.55 * place.w;
  float wide = max(0.028 * grain, 0.9 * uHair * away) * mix(1.0, 1.25, vLong) * shown;
  float long1 = max(wide, vLong * grain * min(speed * 0.075, 4.0) * shown);
  vec3 side = cross(way, off);
  side /= max(length(side), 1e-3);
  vStrip = position.xy;
  vec3 at = cameraPosition + off + side * position.x * wide + way * position.y * long1;
  vec4 seen = viewMatrix * vec4(at, 1.0);
  vAway = -seen.z;
  gl_Position = projectionMatrix * seen;
}
`;

export const DUST_FRAGMENT = /* glsl */ `
${GBUFFER_OUTPUTS}
uniform vec3 uColor;
varying vec2 vStrip;
varying float vLong;
varying float vAway;
void main() {
  // At rest a round grain; at speed a stroke that is heavy in front and runs out behind
  float body = mix(sqrt(max(1.0 - vStrip.y * vStrip.y, 0.0)),
    smoothstep(-1.0, 0.7, vStrip.y) * (1.0 - smoothstep(0.86, 1.0, vStrip.y)), vLong);
  if (abs(vStrip.x) > body) discard;
  outColor = vec4(uColor, 0.0);
  outAux = vec4(0.0, 0.0, 255.0, vAway);
  outInfo = vec4(1.0, 1.0, 1.0, 0.0);
}
`;

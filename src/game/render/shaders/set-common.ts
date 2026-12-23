/** What the shaders of every universe's set share. */
import { COMMON_GLSL } from "./common";
import { GBUFFER_OUTPUTS } from "./gbuffer";

/**
 * A set follows an eye that leaves the room of play (`uDrift`), more the further out a thing
 * stands: what is close round the sun stays there.
 */
export const SET_VERTEX_GLSL = /* glsl */ `
uniform vec3 uDrift;
uniform float uGrow;
uniform float uTime;
varying float vAway;

vec3 drifted(vec3 p) {
  return p + uDrift * smoothstep(60.0, 260.0, length(p));
}

void project(vec3 world) {
  vec4 seen = viewMatrix * vec4(world, 1.0);
  vAway = -seen.z;
  gl_Position = projectionMatrix * seen;
}
`;

/**
 * A set is a flat layer that keeps its own colours whatever the look. `ground()` is the colour
 * the sky has at this pixel: things sink into it with distance.
 */
export const SET_FRAGMENT_GLSL = /* glsl */ `
${GBUFFER_OUTPUTS}
${COMMON_GLSL}
uniform float uGrow;
uniform float uTime;
uniform float uTall;
uniform vec3 uGroundTop;
uniform vec3 uGroundLow;
uniform float uDot;
uniform vec3 uHoop;
uniform float uCell;
varying float vAway;

/* 0 behind the hoop as the eye sees it, 1 well beside it: detail keeps away from the aim. */
float besideHoop(vec3 world) {
  vec3 at = normalize(world - cameraPosition);
  vec3 to = normalize(uHoop - cameraPosition);
  return smoothstep(0.985, 0.86, dot(at, to));
}

vec3 ground() {
  return mix(uGroundLow, uGroundTop, smoothstep(0.0, 1.0, gl_FragCoord.y / uTall));
}

void writeSet(vec3 paint) {
  outColor = vec4(paint, 0.25);
  outAux = vec4(0.0, 0.0, 255.0, vAway);
  outInfo = vec4(1.0, 1.0, 1.0, 0.0);
}
`;

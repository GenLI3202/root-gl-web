/**
 * Fire, drawn the way a comic inks it: four flat colours with ragged borders, tongues that curl
 * and tear off at the tip. Time runs in steps, so the drawing changes on twos.
 */
import { NOISE3_GLSL } from "./common";
import { GBUFFER_OUTPUTS } from "./gbuffer";

/** Writes a point of fire: flat, and never turned to ink on a paper sky. */
const WRITE_OWN = /* glsl */ `
void writeOwn(vec3 paint, float id, float away, float tag) {
  outColor = vec4(paint, 0.5);
  outAux = vec4(0.0, 0.0, id, away);
  outInfo = vec4(1.0, 1.0, 1.0, tag);
}
`;

const FLAME_GLSL = /* glsl */ `
uniform vec3 uRamp[5];
uniform float uTime;

/* How hot the fire is at height h (0 root, 1 tallest tip) over the point "round" of its line. */
float heatAt(vec3 round, vec3 along, float h, float t) {
  float curl = noise3(round * 0.8 + vec3(0.0, 0.0, h * 1.4 - t * 0.7)) - 0.5;
  vec3 p = round + along * (curl * 1.5 * h + 0.45 * h * h);
  float rise = pow(h, 0.8);
  float big = noise3(p + vec3(0.0, 0.0, rise * 1.5 - t * 1.1));
  float mid = noise3(p * 2.3 + vec3(3.0, 0.0, rise * 2.8 - t * 2.0));
  float small = noise3(p * 5.1 + vec3(0.0, 7.0, rise * 5.0 - t * 3.3));
  float n = big * 0.52 + mid * 0.32 + small * 0.16;
  return (n - 0.36) * 1.9 + 0.62 * (1.0 - h) - h * 0.72;
}

/* The colour of a heat; w is 0 where there is no fire. */
vec4 flameInk(float heat) {
  vec3 c = uRamp[0];
  c = mix(c, uRamp[1], step(0.07, heat));
  c = mix(c, uRamp[2], step(0.2, heat));
  c = mix(c, uRamp[3], step(0.42, heat));
  c = mix(c, uRamp[4], step(0.8, heat));
  return vec4(c, step(0.0, heat));
}
`;

/** The face of the sun: cells of light, dark seams between them, all of it slowly turning over. */
export const SUN_FRAGMENT = /* glsl */ `
${GBUFFER_OUTPUTS}
${WRITE_OWN}
${NOISE3_GLSL}
uniform vec3 uRamp[5];
uniform float uTime;
uniform float uShrink;
varying vec3 vNormal;
varying vec3 vObject;
varying float vAway;

void main() {
  vec3 p = vObject * uShrink;
  float t = uTime * 0.16;
  vec3 q = vec3(fbm3(p * 1.6 + t), fbm3(p * 1.6 + 5.2 - t), fbm3(p * 1.6 + 9.1)) - 0.5;
  float cells = fbm3(p * 2.6 + q * 3.2 + vec3(0.0, t * 1.3, 0.0));
  float seam = abs(noise3(p * 5.5 + q * 5.0 + t) - 0.5) * 2.0;
  float heat = smoothstep(0.24, 0.72, cells) * 0.85 + 0.28 * smoothstep(0.0, 0.5, seam) - 0.12;
  // The limb glows, as the fire behind it shines through
  float edge = 1.0 - max(normalize(vNormal).z, 0.0);
  heat += 0.35 * smoothstep(0.55, 0.98, edge);
  vec3 c = uRamp[0];
  c = mix(c, uRamp[1], step(0.17, heat));
  c = mix(c, uRamp[2], step(0.36, heat));
  c = mix(c, uRamp[3], step(0.64, heat));
  c = mix(c, uRamp[4], step(0.93, heat));
  // Fine strokes run through the dark parts, along the flow
  float strokes = step(0.62, fract(cells * 26.0 + q.x * 5.0)) * step(heat, 0.5) * step(0.16, heat);
  c = mix(c, uRamp[0], strokes * 0.85);
  writeOwn(c, 255.0, vAway, 0.0);
}
`;

export const CORONA_VERTEX = /* glsl */ `
varying vec2 vAt;
varying float vAway;
void main() {
  vAt = position.xy;
  vec4 seen = modelViewMatrix * vec4(position, 1.0);
  vAway = -seen.z;
  gl_Position = projectionMatrix * seen;
}
`;

/**
 * The corona, on a sheet that faces the eye: `vAt` is 1 on the edge of the sun. Tongues all
 * round it, and loops of fire that leave the edge and fall back to it.
 */
export const CORONA_FRAGMENT = /* glsl */ `
${GBUFFER_OUTPUTS}
${WRITE_OWN}
${NOISE3_GLSL}
${FLAME_GLSL}
uniform float uReach;
uniform vec4 uLoops[4];
varying vec2 vAt;
varying float vAway;

/* A loop: an arch of width that swells and thins, open where it meets the sun. */
float loopHeat(vec4 loop, float r) {
  vec2 foot = vec2(cos(loop.x), sin(loop.x));
  vec2 q = vAt - foot * (1.0 + loop.z * 0.25);
  float turn = atan(q.y, q.x);
  float wave = noise3(vec3(cos(turn), sin(turn), uTime * 0.5 + loop.x) * 2.2) - 0.5;
  float ring = abs(length(q * vec2(1.0, 1.0 + loop.w)) - loop.y * (1.0 + 0.22 * wave));
  float width = loop.z * (0.55 + 0.9 * noise3(vec3(cos(turn), sin(turn), loop.x - uTime * 0.9) * 3.1));
  return (1.0 - ring / max(width, 0.001)) * 0.85 * smoothstep(0.96, 1.03, r);
}

void main() {
  float r = length(vAt);
  if (r < 0.9) discard;
  vec2 dir = vAt / r;
  float h = (r - 0.985) / uReach;
  // Some stretches of the edge burn high, others lie low
  float tall = 0.45 + 0.9 * noise3(vec3(dir * 1.7, uTime * 0.12));
  float heat = heatAt(vec3(dir * 6.5, 0.0), vec3(-dir.y, dir.x, 0.0), max(h, 0.0) / tall, uTime);
  if (h > tall) heat = -1.0;
  for (int i = 0; i < 4; i++) heat = max(heat, loopHeat(uLoops[i], r));
  vec4 ink = flameInk(heat);
  if (ink.w < 0.5) discard;
  writeOwn(ink.rgb, 255.0, vAway, 0.0);
}
`;

/**
 * The fire of a hoop: a strip along the ring that always turns its breadth to the eye, one
 * outward and one inward. `turn` runs round the ring, `rise` from the ring to the tips.
 */
export const RING_FIRE_VERTEX = /* glsl */ `
attribute float turn;
attribute float rise;
uniform float uRadius;
uniform float uLength;
uniform float uSide;
varying float vTurn;
varying float vRise;
varying float vAway;

void main() {
  vec3 radial = vec3(cos(turn), sin(turn), 0.0);
  vec4 centre = modelViewMatrix * vec4(radial * uRadius, 1.0);
  vec3 tangent = normalize((modelViewMatrix * vec4(-radial.y, radial.x, 0.0, 0.0)).xyz);
  vec3 out3 = normalize((modelViewMatrix * vec4(radial, 0.0)).xyz);
  // To the eye: straight back in a flattened picture, toward the camera in perspective
  vec3 toEye = projectionMatrix[3][3] > 0.5 ? vec3(0.0, 0.0, 1.0) : normalize(-centre.xyz);
  vec3 across = normalize(cross(tangent, toEye));
  float faces = dot(across, out3);
  across *= faces < 0.0 ? -1.0 : 1.0;
  // Seen from the front the fire stands outward; seen from the edge, as much to either side
  float open = abs(faces);
  float tall = uSide > 0.0 ? 1.0 : mix(0.95, 0.42, open);
  vec3 p = centre.xyz + across * uSide * rise * uLength * tall * length(modelMatrix[0].xyz);
  vTurn = turn;
  vRise = rise;
  vAway = -p.z;
  gl_Position = projectionMatrix * vec4(p, 1.0);
}
`;

export const RING_FIRE_FRAGMENT = /* glsl */ `
${GBUFFER_OUTPUTS}
${WRITE_OWN}
${NOISE3_GLSL}
${FLAME_GLSL}
uniform float uSide;
varying float vTurn;
varying float vRise;
varying float vAway;

void main() {
  vec3 round = vec3(cos(vTurn), sin(vTurn), 0.0);
  vec3 along = vec3(-round.y, round.x, 0.0) * 0.8;
  float tall = 0.5 + 0.75 * noise3(round * 2.6 + vec3(0.0, 4.0 * uSide, uTime * 0.6));
  float heat = vRise > tall ? -1.0 : heatAt(round * 5.2 + uSide * 3.0, along, vRise / tall, uTime * 1.25);
  vec4 ink = flameInk(heat);
  if (ink.w < 0.5) discard;
  writeOwn(ink.rgb, 255.0, vAway, 0.0);
}
`;

/**
 * A jet: a strip from a nozzle along an axis, turned to the eye. `rise` runs from the mouth to
 * the tip, `side` across it.
 */
export const JET_VERTEX = /* glsl */ `
attribute float rise;
attribute float side;
uniform float uLength;
uniform float uWidth;
varying float vRise;
varying float vSide;
varying float vAway;

void main() {
  vec4 root = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  vec3 axis = (modelViewMatrix * vec4(0.0, -1.0, 0.0, 0.0)).xyz;
  vec3 at = root.xyz + axis * rise * uLength;
  vec3 toEye = projectionMatrix[3][3] > 0.5 ? vec3(0.0, 0.0, 1.0) : normalize(-at);
  vec3 across = cross(normalize(axis), toEye);
  float l = length(across);
  // Seen from right behind, the flame is a round glow rather than a sliver
  across = l > 0.05 ? across / l : vec3(1.0, 0.0, 0.0);
  vec3 p = at + across * side * uWidth * length(axis);
  vRise = rise;
  vSide = side;
  vAway = -p.z;
  gl_Position = projectionMatrix * vec4(p, 1.0);
}
`;

export const JET_FRAGMENT = /* glsl */ `
${GBUFFER_OUTPUTS}
${WRITE_OWN}
${NOISE3_GLSL}
${FLAME_GLSL}
uniform float uSeed;
uniform float uId;
varying float vRise;
varying float vSide;
varying float vAway;

void main() {
  float t = uTime * 1.6 + uSeed;
  float sway = (noise3(vec3(vRise * 2.2 - t * 2.0, uSeed, 1.0)) - 0.5) * vRise * 0.9;
  float x = abs(vSide - sway);
  // A teardrop: full near the mouth, drawn out to torn tips
  float body = 0.62 * pow(1.0 - vRise, 0.75) * smoothstep(-0.06, 0.12, vRise) + 0.05;
  float torn = noise3(vec3(vSide * 3.0, vRise * 3.2 - t * 3.0, uSeed)) - 0.5;
  float heat = (body - x) / body * 0.9 + torn * 0.75 * vRise - 0.28 * vRise;
  vec4 ink = flameInk(heat);
  if (ink.w < 0.5) discard;
  writeOwn(ink.rgb, uId, vAway, 0.0);
}
`;

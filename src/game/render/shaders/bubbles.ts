/**
 * Bubbles that turn into stars: a bubble is a ring of light with a round highlight; as it leaves
 * the water the ring draws in until only the highlight is left, and that is a star.
 */
import { GBUFFER_OUTPUTS } from "./gbuffer";

export const BUBBLE_VERTEX = /* glsl */ `
attribute vec4 place;
attribute vec2 fate;
uniform float uTurn;
uniform float uTime;
uniform float uFade;
uniform float uHair;
uniform float uTop;
varying vec2 vAt;
varying float vStar;
varying float vPixel;
varying float vSpark;
varying float vAway;
void main() {
  // Each has its own moment; those lowest in the water turn first
  float turn = smoothstep(fate.x, fate.x + 0.22, uTurn);
  vec3 at = place.xyz;
  vec2 sway = vec2(sin(uTime * 2.1 + fate.y * 40.0), cos(uTime * 1.7 + fate.y * 23.0));
  at.xz += (1.0 - turn) * 0.12 * sway;
  at.y += uTime * (1.0 - turn) * (0.5 + fate.y);
  // None breaks through the surface
  at.y = min(at.y, uTop - 1.3 * place.w);
  vec4 seen = viewMatrix * vec4(at, 1.0);
  float away = max(-seen.z, 0.01);
  float star = uHair * away * (fate.y > 0.8 ? 7.0 : 1.2 + 1.6 * fate.y);
  float size = mix(place.w, star, turn) * uFade * smoothstep(0.5, 1.4, away);
  seen.xy += position.xy * size;
  vAt = position.xy;
  vStar = turn;
  vSpark = step(0.8, fate.y);
  vPixel = uHair * away / max(size, 1e-5);
  vAway = -seen.z;
  gl_Position = projectionMatrix * seen;
  // A star belongs to the sky: it is behind everything
  if (turn > 0.5) gl_Position.z = 0.99999 * gl_Position.w;
}
`;

export const BUBBLE_FRAGMENT = /* glsl */ `
${GBUFFER_OUTPUTS}
uniform vec3 uLight;
uniform vec3 uShade;
uniform vec3 uFoam;
uniform float uId;
varying vec2 vAt;
varying float vStar;
varying float vPixel;
varying float vSpark;
varying float vAway;
void main() {
  float r = length(vAt);
  if (r > 1.0) discard;
  vec3 c = uFoam;
  // Large enough to be drawn round; the small ones are beads of light
  bool drawn = vStar < 0.02 && vPixel < 0.07;
  if (vStar > 0.985) {
    // A star: a dot, or a spark with four points
    if (vSpark > 0.5 && abs(vAt.x * vAt.y) * 40.0 + r * 0.9 > 1.0) discard;
  } else if (vPixel < 0.3) {
    // A ball of pale water with a round highlight, which comes to its middle and grows as the
    // ball draws in, until it is all there is
    float close = smoothstep(0.0, 0.7, vStar);
    float glint = length(vAt - vec2(-0.36, 0.4) * (1.0 - close)) - mix(0.2, 1.0, close * close);
    bool shine = abs(r - 0.76) < 0.07 && dot(vAt / r, vec2(0.6, -0.8)) > 0.6;
    c = mix(uShade, uLight, step(-0.32, dot(vAt, vec2(-0.5, 0.8)) - 0.35 * r * r));
    if (glint < 0.0 || shine) c = uFoam;
    // Too small for the pen's contour: a fine ring of its own shade
    if (!drawn && r > 1.0 - max(0.12, vPixel * 1.2) && close < 0.2) c = uShade * 0.62;
  }
  outColor = vec4(c, 0.0);
  // In the water a thing with an outline, as a star only light
  outAux = vec4(0.0, 0.0, drawn ? uId : 255.0, vAway);
  outInfo = vec4(1.0, 1.0, 1.0, 0.0);
}
`;

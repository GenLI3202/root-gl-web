/** Draws a captured panel as a sheet with a white margin and a torn edge, anywhere on screen. */
export const PANEL_VERTEX = /* glsl */ `
uniform vec4 uRect;
uniform float uAngle;
uniform vec2 uRes;
varying vec2 vUv;
void main() {
  vUv = uv;
  vec2 p = (uv - 0.5) * uRect.zw;
  float c = cos(uAngle);
  float s = sin(uAngle);
  p = vec2(c * p.x - s * p.y, s * p.x + c * p.y) + uRect.xy;
  gl_Position = vec4(p / uRes * 2.0 - 1.0, 0.0, 1.0);
}
`;

export const PANEL_FRAGMENT = /* glsl */ `
precision highp float;
uniform sampler2D tPanel;
uniform vec4 uRect;
uniform float uMargin;
uniform float uTear;
uniform float uAlpha;
varying vec2 vUv;

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1, 0)), f.x),
             mix(hash21(i + vec2(0, 1)), hash21(i + vec2(1, 1)), f.x), f.y);
}

void main() {
  vec2 px = vUv * uRect.zw;
  vec2 edge = min(px, uRect.zw - px);
  float rag = noise2(vUv * vec2(42.0, 30.0)) * 0.7 + noise2(vUv * vec2(140.0, 110.0)) * 0.3;
  float d = min(edge.x, edge.y) - rag * uTear;
  if (d < 0.0) discard;
  vec2 inner = (px - uMargin) / (uRect.zw - 2.0 * uMargin);
  vec3 c = vec3(1.0, 0.985, 0.95);
  if (inner.x > 0.0 && inner.x < 1.0 && inner.y > 0.0 && inner.y < 1.0) {
    c = texture2D(tPanel, inner).rgb;
  }
  c *= 1.0 - 0.1 * smoothstep(uTear * 0.6 + 2.0, 0.0, d);
  gl_FragColor = vec4(c, uAlpha);
}
`;

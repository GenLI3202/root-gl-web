/** A star of colour bursting over the picture from the focus point, as a planet is plucked. */
export const BLOOM_GLSL = /* glsl */ `
/* How far inside the star a point is, in picture heights: below 0 it is outside. */
float bloomIn(vec2 uv) {
  vec2 d = (uv - uFocus) * uRes / uRes.y;
  float k = (atan(d.y, d.x) / 6.2831853 + 0.5) * 19.0;
  float i = floor(k);
  float f = abs(fract(k) - 0.5) * 2.0;
  float long_ = 0.55 + 0.75 * hash11(i * 3.7 + 2.0);
  float tip = mix(long_, 0.34, pow(f, 0.7));
  return uBloom * uBloom * 4.2 * tip - length(d);
}

vec3 bloomGround(vec3 c, vec2 uv) {
  if (uBloom < 0.003) return c;
  float inside = bloomIn(uv);
  float r = length((uv - uFocus) * uRes / uRes.y);
  vec3 star = mix(uBloomA, uBloomB, halftone(uv * uRes, uDotPitch * uPx * 1.5, 0.2618,
    clamp(r * 0.75 - 0.42, 0.0, 0.85)));
  // The torn rim of the star burns yellow while it runs outward
  star = mix(star, vec3(1.0, 0.78, 0.16), step(inside, 0.035) * step(uBloom, 0.97));
  return mix(c, star, step(0.0, inside));
}

vec3 bloomWash(vec3 c, vec2 uv) {
  if (uBloom < 0.003) return c;
  vec3 washed = mix(c, c * vec3(1.0, 0.7, 0.62), 0.75);
  return mix(c, washed, step(0.0, bloomIn(uv)));
}
`;

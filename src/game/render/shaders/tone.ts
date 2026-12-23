/**
 * How a lit thing is inked and printed. From light to dark: a highlight, the paint itself, dots
 * of the shadow colour at the border, flat shadow, pen lines that follow the form and swell
 * toward the dark, and solid black where neither sun nor sky reaches. A flattened print has two
 * tones: the paint, and black that frays into pen lines at its edge.
 */
export const TONE_GLSL = /* glsl */ `
/* The shadow colour laid over a paint: it keeps the hue, so red stays red in the dark. */
vec3 shadowOf(vec3 paint) {
  return mix(paint * (uShadow * 1.55 + 0.1), uShadow, 0.3);
}

/* A pen line of the hatching where "dark" 0..1 is asked for: 0 leaves the paper, 1 closes up. */
float pen(float line, float dark) {
  float w = dark * 0.8;
  float aa = 0.16 / uPx + 0.05;
  return smoothstep(w + aa, w - aa, line) * smoothstep(0.02, 0.1, dark);
}

vec3 tone(vec3 base, float light, float open, float line, float stuff, vec2 px) {
  float l = light - (1.0 - open) * 0.3;
  float flatly = uFlatten;
  float dotFrom = mix(0.58, 0.52, flatly);
  float dotTo = mix(0.36, 0.3, flatly);
  float black = mix(0.1, 0.36, flatly);
  vec3 dark = shadowOf(base);

  vec3 c = mix(mix(base * 0.93, dark, 0.07), base, aastep(mix(0.7, 0.5, flatly), l));
  float bright = aastep(0.9, l) * (1.0 - flatly);
  c = mix(c, min(vec3(1.0), base * 1.08 + 0.05), bright);

  float d = clamp((dotFrom - l) / (dotFrom - dotTo), 0.0, 1.0);
  float dots = halftone(px, uDotPitch * uPx, 0.7854, d * mix(1.0, 0.5, flatly));
  c = mix(c, dark, dots);
  c = mix(c, dark, (1.0 - aastep(dotTo, l)) * mix(1.0, 0.6, flatly));

  float hatchFrom = mix(0.45, 0.55, flatly);
  float hatched = clamp((hatchFrom - l) / (hatchFrom - black), 0.0, 1.0);
  c = mix(c, uLineColor, pen(line, hatched * mix(0.72, 1.0, flatly)) * uHatching);
  c = mix(c, uLineColor, 1.0 - aastep(black, l));

  if (stuff > 0.5 && stuff < 1.5) {
    // Metal: a hard band of sky across the light side, and one of ground under it
    float band = aastep(0.8, l) * (1.0 - aastep(0.88, l));
    c = mix(c, vec3(1.0), band * 0.8 * (1.0 - flatly * 0.4));
    c = mix(c, dark, aastep(0.6, l) * (1.0 - aastep(0.65, l)) * 0.6);
  } else if (stuff > 1.5 && stuff < 2.5) {
    // Rubber: near black, its folds picked out by thin lines of light
    float lit = clamp((l - 0.5) * 2.6, 0.0, 1.0);
    c = mix(mix(uLineColor, base, 0.5), base * 2.4 + 0.12, pen(line, lit * 0.42) * uHatching);
  }
  return c;
}

/* Light round the edge of a form: cyan from one side, magenta from the other. */
vec3 rimLight(vec3 c, vec3 n, float light, float open) {
  if (uRim < 0.003) return c;
  float edge = 1.0 - n.z;
  vec2 way = normalize(uOffRim);
  float side = dot(normalize(n.xy + 1e-5), way);
  float shaded = 1.0 - smoothstep(0.42, 0.62, light);
  float band = smoothstep(0.6, 0.68, edge) * uRim * mix(0.25, 1.0, shaded) * smoothstep(0.1, 0.4, open);
  c = mix(c, uRimA, band * smoothstep(0.1, 0.35, side));
  return mix(c, uRimB, band * smoothstep(0.35, 0.6, -side) * 0.9);
}
`;

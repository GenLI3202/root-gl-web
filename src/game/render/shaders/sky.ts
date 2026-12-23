/**
 * What is behind everything: the night with its printed clouds and stars, speed lines and
 * shards, mountains of ink, the grid, and torn paper.
 */
export const SKY_GLSL = /* glsl */ `
vec3 viewRay(vec2 uv) {
  return normalize(uCamBasis * vec3((uv * 2.0 - 1.0) * uTanHalf, -1.0));
}

/* A star per cell of a lattice; every now and then one is a four-pointed spark. */
float starLayer(vec3 d, float scale, float density) {
  vec3 q = d * scale;
  vec3 cell = floor(q);
  vec3 h = hash33(cell);
  if (h.x < 1.0 - density) return 0.0;
  vec3 at = normalize((cell + 0.25 + 0.5 * h) / scale);
  vec2 off = (transpose(uCamBasis) * (d - at)).xy / (uPixAngle * uPx);
  float size = mix(0.6, 1.9, h.y * h.y);
  float dotted = smoothstep(size, size * 0.4, length(off));
  float spark = step(0.93, h.z) * smoothstep(1.5, 0.4, abs(off.x * off.y)) * step(length(off), 9.0);
  return max(dotted, spark);
}

/* Thin tapered strokes running away from the focus, each with its own start and length. */
float speedLines(vec2 px, float amount, float seed) {
  vec2 d = px - uFocus * uRes;
  float r = length(d) / uRes.y;
  float turn = atan(d.y, d.x) / 6.2831853 + 0.5;
  float ink = 0.0;
  for (int layer = 0; layer < 2; layer++) {
    float count = layer == 0 ? 150.0 : 74.0;
    float k = turn * count;
    float i = floor(k);
    float a = hash11(i + seed * 17.0 + float(layer) * 91.0);
    float b = hash11(i * 1.7 + 3.1 + seed * 5.0);
    float from = 0.2 + 0.75 * b;
    float reach = 0.16 + 0.5 * hash11(i * 3.3 + 7.0 + seed);
    float run = (r - from) / reach;
    float taper = smoothstep(0.0, 0.75, run) * smoothstep(1.0, 0.92, run);
    float width = (layer == 0 ? 1.3 : 2.6) * uPx * taper;
    float off = abs(fract(k) - 0.5) / count * 6.2831853 * r * uRes.y;
    ink = max(ink, step(1.0 - amount, a) * smoothstep(width + 0.6, width - 0.6, off) * step(0.05, taper));
  }
  return ink;
}

/* Tapered wedges pointing at the focus: thin near it, wide at the frame. */
float wedges(vec2 px, float count, float amount, float seed, float inner, float width) {
  vec2 d = px - uFocus * uRes;
  float r = length(d) / uRes.y;
  float k = (atan(d.y, d.x) / 6.2831853 + 0.5) * count;
  float i = floor(k);
  float f = abs(fract(k) - 0.5);
  float h = hash11(i + seed * 17.0);
  float h2 = hash11(i * 1.7 + 3.1 + seed * 5.0);
  float r0 = inner * (0.6 + 0.9 * h2);
  float w = width * (0.25 + 0.75 * h2) * smoothstep(r0, r0 + 0.9, r);
  float aa = count / (6.2831853 * max(r, 0.02) * uRes.y);
  return step(1.0 - amount, h) * smoothstep(w + aa, w - aa, f) * step(r0, r);
}

/* A flat ink laid down where "x" is over "edge"; just outside it breaks up into dots. */
float flatInk(vec2 px, float x, float edge, float band) {
  return halftone(px, uDotPitch * uPx, 0.2618, smoothstep(edge - band, edge, x));
}

/* Clouds of gas in three flat tones over the night; only their edges are dots. */
vec3 nebula(vec3 c, vec3 d, vec2 px) {
  vec2 at = vec2(atan(d.z, d.x) / 6.2831853 + 0.5, asin(clamp(d.y, -1.0, 1.0)) / 3.14159265 + 0.5);
  vec3 gas = texture2D(tSky, at).rgb;
  c = mix(c, mix(c, uNebA, 0.42), flatInk(px, gas.r, 0.22, 0.2) * uNebula);
  c = mix(c, mix(c, uNebA, 0.8), flatInk(px, gas.r, 0.58, 0.17) * uNebula);
  c = mix(c, uNebB, flatInk(px, gas.g, 0.36, 0.2) * uNebula);
  // A few strokes of the pen along the flow of the cloud
  float vein = smoothstep(0.965, 0.99, gas.b) * smoothstep(0.3, 0.55, gas.r);
  return mix(c, uBgBottom, vein * 0.4 * uNebula);
}

/* Two ranges of mountains all round the horizon, for a print in ink: flat washes, darkest under
   a dry crest, that thin into bare paper a strength at a time. */
vec3 mountains(vec3 c, vec3 d) {
  float el = asin(clamp(d.y, -1.0, 1.0));
  vec2 round = normalize(d.xz + vec2(1e-5, 0.0));
  for (int i = 0; i < 2; i++) {
    float near = float(i);
    vec2 at = round * (2.4 + near) + 3.0 + near * 5.0;
    float tall = noise2(at) * 0.62 + noise2(at * 2.7) * 0.28 + noise2(at * 13.0) * 0.06 + noise2(at * 47.0) * 0.03;
    float under = -0.12 - near * 0.3 + 0.34 * tall - el;
    float hair = noise2(vec2(dot(at, vec2(31.0, 17.0)), el * 9.0));
    float tone = (1.0 - smoothstep(0.0, 0.3, under)) * (0.3 + 0.22 * near);
    tone = floor(tone * 7.0 + 0.7 * hair) / 7.0;
    tone = max(tone, step(under, 0.004 + 0.012 * near * hair) * step(0.3, hair) * (0.4 + 0.45 * near));
    c = mix(c, uLineColor, uWash * tone * step(0.0, under));
  }
  return c;
}

/* Lines of longitude and latitude, about seven and a half degrees apart. */
vec3 graticule(vec3 c, vec3 d) {
  float az = atan(d.z, d.x) * 7.639437;
  float el = asin(clamp(d.y, -1.0, 1.0)) * 7.639437;
  float w = (0.9 + uPixel * 0.5) * uPx * uPixAngle * 7.639437;
  float line = max(step(abs(fract(az) - 0.5), w), step(abs(fract(el) - 0.5), w));
  return mix(c, uLinesColor, uGrid * line * 0.8);
}

/* The wall behind the scrapbook: three broad sheets glued over each other from the horizon up,
   each with a torn white edge that throws a shadow on the one below. */
vec3 tornSheets(vec3 c, vec3 d) {
  vec2 round1 = normalize(d.xz + vec2(1e-5, 0.0));
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float roll = noise2(round1 * (1.6 + fi * 0.5) + fi * 9.3 + 4.0) - 0.5;
    float rag = noise2(round1 * 34.0 + fi * 5.0) - 0.5;
    float hair = noise2(round1 * 150.0 + fi) - 0.5;
    float e = d.y - (-0.06 + 0.36 * fi + 0.26 * roll + 0.035 * rag + 0.01 * hair);
    vec3 sheet = i == 0 ? uBgDot : (i == 1 ? uLinesColor : uShardColor);
    c *= 1.0 - 0.18 * uScrap * smoothstep(-0.045, 0.0, e) * step(e, 0.0);
    float white = 0.016 + 0.016 * noise2(round1 * 21.0 + fi * 3.0);
    c = mix(c, mix(vec3(1.0, 0.985, 0.95), sheet, step(white, e)), uScrap * step(0.0, e));
  }
  return c;
}

vec3 background(vec2 uv) {
  vec2 px = uv * uRes;
  vec3 d = viewRay(uv);
  vec3 c = mix(uBgBottom, uBgTop, smoothstep(0.0, 1.0, uv.y));
  if (uNebula > 0.003) c = nebula(c, d, px);
  float away = length((px - uFocus * uRes) / uRes.y);
  float g = clamp(away * 0.85 - 0.12, 0.0, 1.0) * uBgDotAmt;
  c = mix(c, uBgDot, halftone(px, uDotPitch * uPx, 0.2618, g));
  if (uStars > 0.003) {
    float s = starLayer(d, 46.0, 0.13) + starLayer(d.zxy, 23.0, 0.1);
    c = mix(c, vec3(1.0, 0.97, 0.9), clamp(s, 0.0, 1.0) * uStars);
  }
  if (uWash > 0.003) c = mountains(c, d);
  if (uGrid > 0.003) c = graticule(c, d);
  if (uScrap > 0.003) c = tornSheets(c, d);
  if (uLines > 0.003) c = mix(c, uLinesColor, speedLines(px, uLines * 0.62, uSeed));
  if (uShards > 0.003) c = mix(c, uShardColor, wedges(px, 26.0, uShards * 0.6, uSeed + 9.0, 0.26, 0.42));
  return mix(c, uBand.rgb, step(uv.y, uBand.a));
}
`;

/**
 * The snow: bare paper where the sun lies on it, blue pencil where it does not. The groomer's
 * fine ridges run down the piste and fade out before they could shimmer. The track of the board
 * is drawn with the same shader on a band that lies in the snow, so light, shade and strokes run
 * through it unbroken.
 */
import { DoubleSide, GLSL3, RawShaderMaterial } from "three";
import { STROKES, UNFOLD } from "./strokes";
import type { Shared } from "./strokes";

const VERTEX = /* glsl */ `
precision highp float;
in vec3 position;
in vec3 normal;
in vec4 lie;
uniform mat4 viewMatrix, projectionMatrix;
${UNFOLD}
out vec3 vP;
out vec3 vN;
out vec4 vLie;
#ifdef TRACK
in vec4 groove;
out vec4 vGroove;
uniform float uWiden;
uniform vec3 uFrom;
uniform float uPixel;
#endif
void main() {
  vec3 p = position;
#ifdef TRACK
  // groove: right of the way (x, z), metres to the side (sign tells which), half the width
  vGroove = groove;
  float side = sign(groove.z);
  float least = uPixel * distance(p, uFrom) * uWiden;
  float half_ = max(groove.w, least);
  vGroove.w = half_;
  vGroove.z = side * (half_ + 0.03);
  p.xz += groove.xy * vGroove.z;
#endif
  vec3 n = normal;
  unfold(p, n);
  vP = p;
  vN = n;
  vLie = lie;
#ifdef TRACK
  // A little nearer to the eye than the snow it lies in, the more the further off
  float off = distance(p, uFrom);
  p += (uFrom - p) / off * min(0.02 + 0.004 * off, 0.3 * off);
#endif
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}
`;

const FRAGMENT = /* glsl */ `
${STROKES}
in vec3 vP;
in vec3 vN;
// Metres right of the piste's middle, on the piste 0..1 (less than 0: in deep snow), ice 0..1, seam
// between two pistes 0..1.
// On a track: how much it scrapes, how flat the base is, metres along it, which pencil
in vec4 vLie;
#ifdef TRACK
in vec4 vGroove;
uniform float uInk;
#endif
uniform vec2 uWide;
out vec4 colour;

void main() {
  vec3 n = normalize(vN);
  vec3 e = uEye - vP;
  float d = length(e);
  e /= d;
  float foot = uPix * d / sqrt(max(dot(n, e), 0.12));
  float sun = sunAt(vP, n);
  vec4 broad = texture(tNoise, vP.xz * 0.031);
  vec4 fine = texture(tNoise, vP.xz * 0.21);
  float lit = smoothstep(0.02, 0.32, dot(n, uSun) + (fine.b - 0.5) * 0.1 + (broad.r - 0.5) * 0.08)
    * smoothstep(0.25, 0.75, sun + (fine.b - 0.5) * 0.5);
  float dark = 1.0 - lit;
  if (uMorph > 0.0) {
    // In the picture the middle of the slope is bare paper, shade lies along the sides
    float v = clamp((8.0 - vP.z) / 648.0, 0.0, 1.1);
    float off = abs(vP.x) / mix(uWide.x, uWide.y, v);
    float far = texture(tNoise, vP.xz * vec2(0.0011, 0.0016) + 0.3).r;
    float fold = smoothstep(0.42, 1.15, off * 0.82 + (far - 0.5) * 1.5 + 0.22 * smoothstep(0.86, 1.1, v));
    dark = mix(dark, max((1.0 - sun) * 0.95, fold * 0.62), uMorph);
  }
  vec3 paper = uLit * (0.985 + 0.03 * fine.b);
  vec3 pen = uPen;

#ifdef TRACK
  float scrape = vLie.x, flat_ = vLie.y;
  vec3 pencil = uPencils[int(vLie.w + 0.25)];
  // Measured from the nearest whole number: some cards hand 1 over as 0.99999
  float starry = step(0.12, vLie.w - floor(vLie.w + 0.5));
  float half_ = vGroove.w;
  float u = vGroove.z;
  float soft = max(fwidth(u), 0.004);
  // The tooth of the paper: no stroke has a clean edge, and the pencil presses unevenly
  float tooth = texture(tNoise, vec2(vLie.z * 0.9, u * 2.3)).a;
  float press = 0.72 + 0.5 * (texture(tNoise, vec2(vLie.z * 0.06, 0.37)).r - 0.5);
  // One clean line where the edge cuts
  float cut = max(min(half_, 0.05), foot * 0.75);
  float line = 1.0 - smoothstep(cut * 0.72 - soft, cut + soft, abs(u) + (tooth - 0.5) * 0.03);
  line *= press * (0.8 + 0.4 * tooth);
  // Three faint ones under a flat base
  vec3 off = abs(vec3(u + half_ * 0.62, u - half_ * 0.08, u - half_ * 0.7));
  vec3 thin = 1.0 - smoothstep(vec3(0.006), vec3(0.016 + soft), off + (tooth - 0.5) * 0.02);
  float faint = max(thin.x * 0.42, max(thin.y * 0.55, thin.z * 0.34)) * smoothstep(0.3, 0.62, tooth);
  // Loose strokes across the way where it scrapes, thinning out to the sides, paper between
  float side = 1.0 - smoothstep(0.35, 1.0, abs(u) / half_ + (tooth - 0.5) * 0.5);
  float loose = hatchAt(vec2(vLie.z, u), foot, 0.36, 0.62) * side;
  float far = smoothstep(0.012, 0.045, foot);
  loose = mix(loose * 0.8, side * 0.34, far);
  float ink = mix(mix(line, faint, flat_), loose, smoothstep(0.0, 0.45, scrape));
  // Where it scrapes a little, the edge still leaves its line in the strokes
  ink = max(ink, line * 0.6 * (1.0 - flat_) * (1.0 - smoothstep(0.3, 0.9, scrape)));
  vec3 col = mix(paper, uShade, dark * 0.72);
  col = mix(col, pencil * mix(0.86, 1.0, lit), clamp(ink * 1.25, 0.0, 1.0));
  if (starry > 0.5) {
    // Where the edge has cut, the snow opens onto the night
    float cutOpen = 1.0 - smoothstep(0.62, 0.95, abs(u) / half_ + (tooth - 0.5) * 0.35);
    vec2 g = vec2(vLie.z * 7.0, u * 7.0);
    vec4 h = fract(sin(vec4(dot(floor(g), vec2(127.1, 311.7)), dot(floor(g), vec2(269.5, 183.3)),
      dot(floor(g), vec2(419.2, 371.9)), 1.0)) * 43758.5453);
    float near = 1.0 - smoothstep(0.02, 0.09, foot);
    float star = step(0.62, h.x) * (1.0 - smoothstep(0.08, 0.2, length(fract(g) - 0.25 - 0.5 * h.yz)));
    vec3 night = mix(vec3(0.16, 0.13, 0.5), vec3(0.36, 0.27, 0.8), texture(tNoise, vec2(vLie.z * 0.11, u)).r);
    night = mix(night, vec3(1.0, 0.95, 0.78), star * near);
    // Its rim glows, and from afar it is a violet line
    night = mix(night, vec3(0.72, 0.62, 1.0), smoothstep(0.45, 0.8, abs(u) / half_) * 0.8);
    col = mix(col, night, cutOpen);
    ink = max(ink, cutOpen);
  }
  // The band wipes the groomer's ridges away, softly
  float wiped = (1.0 - smoothstep(0.6, 1.0, abs(u) / half_)) * mix(0.25, 0.45, scrape);
  colour = vec4(airy(warmed(col, vP), d), clamp(max(ink, wiped * (1.0 - dark)), 0.0, 1.0) * uInk);
#else
  float drawn = 1.0 - uMorph;
  float t = vLie.x, groomed = max(vLie.y, 0.0) * (1.0 - vLie.w) * drawn, ice = vLie.z * drawn;
  float deep = smoothstep(0.15, 0.7, -vLie.y) * drawn;
  // The groomer's ridges, one every 12 cm, gone before they are finer than the screen
  float per = 0.12;
  float w = fwidth(t) / per;
  float cord = exp(-9.0 * w * w) * groomed * (1.0 - ice);
  float broken = smoothstep(0.25, 0.6, texture(tNoise, vec2(vP.z * 0.05, t * 2.1)).a);
  float ridge = cos(6.2831853 * t / per) * cord * (0.55 + 0.9 * (fine.a - 0.2));
  vec3 col = mix(mix(paper, vec3(0.86, 0.94, 0.985) * uLit, ice * 0.45), uShade, dark * 0.72);
  float level = dark * 0.62;
  float h = hatchAt(vP.xz, foot, level, 0.9);
  float cross_ = hatchAt(vP.xz * 1.27, foot, clamp(dark - 0.55, 0.0, 1.0) * 0.8, -0.5);
  col = mix(col, pen, clamp(h * 0.5 + cross_ * 0.3, 0.0, 0.8));
  col = mix(col, pen, clamp(smoothstep(0.1, 0.9, -ridge) * 0.24 * broken * (0.3 + 0.7 * lit)
    + 0.03 * groomed * (1.0 - cord), 0.0, 1.0));
  if (deep > 0.0) {
    // Untouched snow lies in soft cushions, each with a breath of blue on the side away from the sun
    vec2 q = vP.xz * 0.16;
    float a = texture(tNoise, q).r, b = texture(tNoise, q + normalize(uSun.xz + 1e-4) * 0.05).r;
    float dent = smoothstep(0.004, 0.05, a - b);
    float near = 1.0 - smoothstep(0.05, 0.16, foot);
    col = mix(col, uShade, dent * deep * (0.3 + 0.2 * lit) * mix(0.45, 1.0, near));
    col = mix(col, pen, hatchAt(vP.xz * 1.6, foot, dent * 0.4, 0.4) * deep * 0.3);
    // and crystals that glint
    vec2 g = vP.xz * 5.0;
    float spark = fract(sin(dot(floor(g), vec2(127.1, 311.7))) * 43758.5453);
    float star = step(0.975, spark) * (1.0 - smoothstep(0.06, 0.16, length(fract(g) - 0.5)));
    col = mix(col, vec3(1.0), star * deep * (1.0 - smoothstep(0.02, 0.06, foot)) * 0.9);
  }
  // Long scratches on the ice
  col = mix(col, pen, ice * hatchAt(vec2(vP.z, t) * vec2(0.35, 1.6), foot, 0.2, 0.06) * 0.35);
  colour = vec4(airy(warmed(col, vP), d), 1.0);
#endif
}
`;

export function snowMaterial(shared: Shared, kind: "ground" | "track"): RawShaderMaterial {
  const material = new RawShaderMaterial({
    glslVersion: GLSL3,
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms: shared,
    defines: kind === "track" ? { TRACK: 1 } : {},
    side: DoubleSide,
  });
  if (kind === "track") {
    material.transparent = true;
    material.depthWrite = false;
    material.uniforms = {
      ...shared,
      uWiden: { value: 0.7 },
      uInk: { value: 1 },
      uFrom: shared.uEye,
      uPixel: shared.uPix,
    };
  }
  return material;
}

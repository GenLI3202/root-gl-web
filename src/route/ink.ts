/**
 * How a standing route is painted: every surface has two or three flat tones and nothing between
 * them, and things stand out by a dark line, as in the lessons' own drawings. A vertex carries the
 * number of its colour; the colours themselves are uniforms, so day turns to night without touching
 * a single model.
 */
import { BackSide, Color, DoubleSide, ShaderMaterial, Vector2, Vector3 } from "three";
import type { IUniform } from "three";
import { FOLD, foldUniforms } from "./fold";

/** One paint: in the light, half turned away, in the shade; then where the tones change (light on the face, 0 to 1) */
export interface Paint {
  tones: readonly [string, string, string];
  steps?: readonly [number, number];
}

export type Palette = Readonly<Record<string, Paint>>;

export interface Air {
  /** what things far away fade into */
  haze: string;
  from: number;
  to: number;
  most: number;
}

const MOST_PAINTS = 48;
const vectors = (): Vector3[] => Array.from({ length: MOST_PAINTS }, () => new Vector3());

/** Everything the materials of one route share */
export class Inks {
  readonly names: ReadonlyMap<string, number>;
  readonly uniforms: Record<string, IUniform> = {
    uLit: { value: vectors() },
    uMid: { value: vectors() },
    uDark: { value: vectors() },
    uStep: { value: Array.from({ length: MOST_PAINTS }, () => new Vector2(0.55, 0.3)) },
    uSun: { value: new Vector3(0, 1, 0) },
    uHaze: { value: new Vector3() },
    uAir: { value: new Vector3(1e4, 2e4, 0) },
    uSize: { value: new Vector2(1, 1) },
    /** device pixels in one CSS pixel */
    uDot: { value: 1 },
    ...foldUniforms(),
  };
  readonly surface: ShaderMaterial;
  /** the same for what lies flat on the ground: drawn a little nearer, so uneven snow does not swallow it */
  readonly lying: ShaderMaterial;
  readonly line: ShaderMaterial;
  private readonly rims: ShaderMaterial[] = [];

  constructor(palette: Palette, air: Air, sun: Vector3) {
    this.names = new Map(Object.keys(palette).map((name, i) => [name, i]));
    if (this.names.size > MOST_PAINTS) throw new Error("Too many paints");
    this.uniforms.uSun.value = sun.clone().normalize();
    this.surface = new ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader: SURFACE_VS,
      fragmentShader: SURFACE_FS,
      side: DoubleSide,
    });
    this.lying = new ShaderMaterial({
      uniforms: this.uniforms,
      defines: { LYING: 1 },
      vertexShader: SURFACE_VS,
      fragmentShader: SURFACE_FS,
      side: DoubleSide,
    });
    this.line = new ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader: LINE_VS,
      fragmentShader: LINE_FS,
      side: DoubleSide,
    });
    this.dress(palette, air);
  }

  /** the same names in other colours */
  dress(palette: Palette, air: Air): void {
    for (const [name, i] of this.names) {
      const paint = palette[name];
      if (!paint) continue;
      const [lit, mid, dark] = paint.tones;
      rgb(lit, this.uniforms.uLit.value[i]);
      rgb(mid, this.uniforms.uMid.value[i]);
      rgb(dark, this.uniforms.uDark.value[i]);
      if (paint.steps) this.uniforms.uStep.value[i].set(...paint.steps);
    }
    rgb(air.haze, this.uniforms.uHaze.value);
    this.uniforms.uAir.value.set(air.from, air.to, air.most);
  }

  /** a line round a rounded shape: its shell from behind, pushed out by so many metres, `most` CSS pixels at the widest */
  rim(paint: string, metres: number, most = 2.6): ShaderMaterial {
    const material = new ShaderMaterial({
      uniforms: {
        ...this.uniforms,
        uInk: { value: this.names.get(paint) ?? 0 },
        uWide: { value: new Vector2(metres, most) },
      },
      vertexShader: RIM_VS,
      fragmentShader: LINE_FS,
      side: BackSide,
    });
    this.rims.push(material);
    return material;
  }

  dispose(): void {
    for (const m of [this.surface, this.lying, this.line, ...this.rims]) m.dispose();
  }
}

/** The page's colours as they are written: nothing here is lit or tone-mapped */
function rgb(css: string, into: Vector3): void {
  const c = new Color().setStyle(css, "");
  into.set(c.r, c.g, c.b);
}

const PLACE = /* glsl */ `
${FOLD}
uniform vec3 uLit[${MOST_PAINTS}];
uniform vec3 uAir;
uniform vec2 uSize;
uniform float uDot;
varying float vFar;
mat4 place() {
  #ifdef USE_INSTANCING
    return modelMatrix * instanceMatrix;
  #else
    return modelMatrix;
  #endif
}
/* where a point of this shape is, before the eye looks at it; one of many alike moves as a whole */
vec4 stand(mat4 m, vec3 p) {
  vec3 w = (m * vec4(p, 1.0)).xyz;
  #ifdef USE_INSTANCING
    return vec4(w + folded(m[3].xyz) - m[3].xyz, 1.0);
  #else
    return vec4(folded(w), 1.0);
  #endif
}
float hazeAt(float depth) { return smoothstep(uAir.x, uAir.y, depth) * uAir.z; }
`;

const SURFACE_VS = /* glsl */ `
${PLACE}
uniform vec3 uMid[${MOST_PAINTS}];
uniform vec3 uDark[${MOST_PAINTS}];
uniform vec2 uStep[${MOST_PAINTS}];
attribute vec2 paint;
varying vec3 vLit;
varying vec3 vMid;
varying vec3 vDark;
varying vec3 vN;
varying vec3 vRule;
void main() {
  int i = int(paint.x + 0.5);
  vLit = uLit[i]; vMid = uMid[i]; vDark = uDark[i];
  vRule = vec3(uStep[i], paint.y);
  mat4 m = place();
  vN = mat3(m) * normal;
  vec4 p = viewMatrix * stand(m, position);
  vFar = hazeAt(-p.z);
  if (vRule.z > 2.5) { vFar = 0.0; vRule.z -= 3.0; }
  #ifdef LYING
    p.xyz *= max(0.5, 1.0 + 0.3 / p.z);
  #endif
  gl_Position = projectionMatrix * p;
}`;

const SURFACE_FS = /* glsl */ `
uniform vec3 uSun;
uniform vec3 uHaze;
varying float vFar;
varying vec3 vLit;
varying vec3 vMid;
varying vec3 vDark;
varying vec3 vN;
varying vec3 vRule;
void main() {
  float s = dot(normalize(vN), uSun);
  float w = max(fwidth(s) * 0.75, 1e-4);
  vec3 c = mix(vDark, vMid, smoothstep(vRule.y - w, vRule.y + w, s));
  c = mix(c, vLit, smoothstep(vRule.x - w, vRule.x + w, s));
  /* a face that says its own tone: 0 light, 1 middle, 2 shade */
  if (vRule.z > -0.5) c = vRule.z < 0.5 ? vLit : vRule.z < 1.5 ? vMid : vDark;
  gl_FragColor = vec4(mix(c, uHaze, vFar), 1.0);
}`;

const LINE_VS = /* glsl */ `
${PLACE}
attribute vec3 tip;
attribute vec4 pen;
varying vec3 vInk;
void main() {
  vInk = uLit[int(pen.z + 0.5)];
  mat4 m = place();
  vec4 a = viewMatrix * stand(m, position);
  vec4 b = viewMatrix * stand(m, tip);
  /* the part behind the eye is cut off, or its end would land on the wrong side of the picture */
  if (a.z > -0.06 && b.z < -0.06) a = mix(a, b, (a.z + 0.06) / (a.z - b.z));
  if (b.z > -0.06 && a.z < -0.06) b = mix(b, a, (b.z + 0.06) / (b.z - a.z));
  vFar = hazeAt(-a.z);
  /* a hair nearer than the faces it runs along */
  a.xyz *= 0.9985; b.xyz *= 0.9985;
  vec4 p = projectionMatrix * a, q = projectionMatrix * b;
  vec2 d = (q.xy / q.w - p.xy / p.w) * uSize;
  float l = length(d);
  d = l > 1e-4 ? d / l : vec2(1.0, 0.0);
  float px = clamp(pen.w * projectionMatrix[1][1] * uSize.y * 0.5 / p.w, 0.7 * uDot, 2.6 * uDot);
  vec2 off = (vec2(-d.y, d.x) * pen.x + d * pen.y * 0.8) * px * 0.5;
  p.xy += off / uSize * 2.0 * p.w;
  gl_Position = p;
}`;

const RIM_VS = /* glsl */ `
${PLACE}
uniform float uInk;
uniform vec2 uWide;
attribute vec3 bulge;
varying vec3 vInk;
void main() {
  vInk = uLit[int(uInk + 0.5)];
  mat4 m = place();
  mat4 mv = viewMatrix * m;
  vec4 v = viewMatrix * stand(m, position);
  vFar = hazeAt(-v.z);
  vec4 p = projectionMatrix * v;
  vec3 n = normalize(mat3(mv) * bulge);
  vec2 d = n.xy / max(length(n.xy), 1e-3);
  float px = clamp(uWide.x * projectionMatrix[1][1] * uSize.y * 0.5 / p.w, 0.6 * uDot, uWide.y * uDot);
  p.xy += d * px / uSize * 2.0 * p.w;
  gl_Position = p;
}`;

const LINE_FS = /* glsl */ `
uniform vec3 uHaze;
varying float vFar;
varying vec3 vInk;
void main() { gl_FragColor = vec4(mix(vInk, uHaze, vFar), 1.0); }`;

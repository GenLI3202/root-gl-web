import {
  CanvasTexture,
  LinearFilter,
  Mesh,
  PlaneGeometry,
  type ShaderMaterial,
  Vector3,
} from "three";
import { seeded } from "./bodies";
import { flatLayerMaterial } from "./materials";
import { INK, rgb } from "./palette";

/**
 * Flat, ready-inked layers that sit in the 3D scene: clouds, bursts, brush rings, the seal and
 * lettering. Each is a unit quad whose picture is drawn by its fragment shader or a canvas, so
 * the figure can stand in front of one and behind another.
 */

const QUAD = new PlaneGeometry(1, 1);

const LAYER_NOISE = /* glsl */ `
float lhash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float lnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(lhash(i), lhash(i + vec2(1, 0)), f.x),
             mix(lhash(i + vec2(0, 1)), lhash(i + vec2(1, 1)), f.x), f.y);
}
float ldots(vec2 p, float pitch, float amount) {
  vec2 q = mat2(0.7071, -0.7071, 0.7071, 0.7071) * p / pitch;
  return step(length(fract(q) - 0.5), sqrt(clamp(amount, 0.0, 1.0)) * 0.7) * step(0.01, amount);
}
`;

const ENSO_BODY = /* glsl */ `
uniform vec3 uInk;
uniform float uDraw;
uniform float uSeed;
${LAYER_NOISE}
vec4 layer(vec2 uv) {
  vec2 p = (uv - 0.5) * 2.0;
  float r = length(p);
  // The stroke starts at the upper right and runs counter-clockwise
  float turn = fract((atan(p.y, p.x) - 0.9) / 6.2831853);
  if (turn > uDraw) {
    // Splashes thrown off where the brush lands
    float splash = 0.0;
    for (int i = 0; i < 7; i++) {
      float fi = float(i);
      vec2 c = vec2(0.62, 0.62) + (vec2(lhash(vec2(fi, uSeed)), lhash(vec2(uSeed, fi))) - 0.4) * 0.6;
      splash = max(splash, step(length(p - c), 0.012 + 0.03 * lhash(vec2(fi * 3.1, uSeed))));
    }
    return vec4(uInk, splash * step(0.05, uDraw));
  }
  float load = 1.0 - turn / 0.97;
  float width = 0.085 * (0.45 + 0.75 * load) * (0.85 + 0.3 * lnoise(vec2(turn * 9.0, uSeed)));
  float mid = 0.8 + 0.035 * sin(turn * 6.2831853 * 1.0 + 1.0);
  float across = (r - mid) / width;
  if (abs(across) > 1.0) {
    float splash = 0.0;
    for (int i = 0; i < 7; i++) {
      float fi = float(i);
      vec2 c = vec2(0.62, 0.62) + (vec2(lhash(vec2(fi, uSeed)), lhash(vec2(uSeed, fi))) - 0.4) * 0.6;
      splash = max(splash, step(length(p - c), 0.012 + 0.03 * lhash(vec2(fi * 3.1, uSeed))));
    }
    return vec4(uInk, splash);
  }
  // Dry brush: bristle streaks break up as the ink runs out
  float bristle = lnoise(vec2(across * 9.0 + uSeed, turn * 5.0));
  float fine = lnoise(vec2(across * 31.0, turn * 60.0));
  float dry = smoothstep(0.25, 0.95, turn) * 1.1;
  float keep = step(dry * 0.9, bristle * 0.75 + fine * 0.5);
  float ragged = step(abs(across), 0.78 + 0.22 * lnoise(vec2(turn * 140.0, across * 3.0)));
  return vec4(uInk, keep * ragged);
}
`;

/** A circle drawn in one dry brush stroke: the hoop of an ink print. */
export class Enso {
  readonly mesh: Mesh;

  constructor(seed: number) {
    const material = flatLayerMaterial(ENSO_BODY, {
      uInk: { value: rgb(INK.black) },
      uDraw: { value: 1 },
      uSeed: { value: seed },
    });
    this.mesh = new Mesh(QUAD, material);
  }

  /** How much of the stroke has been drawn, 0..1. */
  setDrawn(drawn: number): void {
    (this.mesh.material as ShaderMaterial).uniforms.uDraw.value = drawn;
    this.mesh.visible = drawn > 0.01;
  }

  dispose(): void {
    (this.mesh.material as ShaderMaterial).dispose();
    this.mesh.removeFromParent();
  }
}

const SPIKE_BODY = /* glsl */ `
uniform vec3 uFill;
uniform float uGrow;
vec4 layer(vec2 uv) {
  // A long thorn pointing left, its base on the right edge
  float reach = 1.0 - uGrow;
  if (uv.x < reach) return vec4(0.0);
  float spread = 0.5 * (uv.x - reach) / max(1.0 - reach, 0.001);
  return vec4(uFill, step(abs(uv.y - 0.5), spread));
}
`;

/** A flat thorn of colour entering from the side of the frame. */
export class Spike {
  readonly mesh: Mesh;

  constructor(color: number) {
    const material = flatLayerMaterial(SPIKE_BODY, {
      uFill: { value: rgb(color) },
      uGrow: { value: 1 },
    });
    this.mesh = new Mesh(QUAD, material);
  }

  setGrowth(growth: number): void {
    (this.mesh.material as ShaderMaterial).uniforms.uGrow.value = growth;
    this.mesh.visible = growth > 0.01;
  }

  dispose(): void {
    (this.mesh.material as ShaderMaterial).dispose();
    this.mesh.removeFromParent();
  }
}

const TEXTURE_BODY = /* glsl */ `
uniform sampler2D tMap;
vec4 layer(vec2 uv) {
  return texture(tMap, uv);
}
`;

/** A layer whose picture comes from a 2D canvas; pixels under half opacity are cut away. */
export class CanvasLayer {
  readonly mesh: Mesh;
  readonly texture: CanvasTexture;
  /** Width over height of the canvas. */
  readonly aspect: number;

  constructor(canvas: HTMLCanvasElement) {
    this.texture = new CanvasTexture(canvas);
    this.texture.minFilter = LinearFilter;
    this.texture.magFilter = LinearFilter;
    this.texture.generateMipmaps = false;
    this.aspect = canvas.width / canvas.height;
    this.mesh = new Mesh(QUAD, flatLayerMaterial(TEXTURE_BODY, { tMap: { value: this.texture } }));
  }

  dispose(): void {
    this.texture.dispose();
    (this.mesh.material as ShaderMaterial).dispose();
    this.mesh.removeFromParent();
  }
}

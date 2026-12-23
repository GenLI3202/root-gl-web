/**
 * Shadows of the one sun (or moon). What stands still is drawn into two depth pictures, a close
 * one over the lake and its banks and a wide one over the whole valley, and kept: they are drawn
 * again only when the light moves or the valley changes. What moves (people, the bike, the boat,
 * the crane) has a small picture of its own, drawn for every frame.
 */
import {
  DepthTexture,
  LessEqualCompare,
  LinearFilter,
  Matrix4,
  NearestFilter,
  OrthographicCamera,
  UnsignedByteType,
  Vector2,
  Vector3,
  WebGLRenderTarget,
} from "three";
import type { Scene, Texture, WebGLRenderer } from "three";
import { PLACE, toWorld } from "../layout";
import { BEYOND_COVERS } from "../pass/look";
import type { Cover, Side } from "../pass/look";

/** Things on this layer stand still and throw shadows; things on the next one move */
export const LAYER_CAST = 5;
export const LAYER_CAST_MOVING = 6;

/** What each depth picture covers */
const CLOSE: Cover = { centre: [-12, 2, 0], radius: 40 };
const WIDE: Cover = { centre: [-2, 16, -92], radius: 142 };
/** The Longmen cliff, for a look from near: fine enough for the shadow of a brow */
const SHRINE: Cover = {
  centre: toWorld(PLACE.longmen, [-2, 12, 2]),
  radius: 22,
};
/** About someone on the move: a small picture that goes with them */
const ABOUT = 13;
/** How near the eye comes before that picture is made and used, in metres: the wide view has it too */
const SHRINE_WITHIN = 170;
/**
 * The sun of the cliff: the valley's own, that never climbs so high there that the brow of the
 * recess would leave him in the dark. Rock, wall and figure all have this one light and its shadows
 */
const LOW = 0.42;
const cliffSun = (sun: Vector3, into: Vector3): Vector3 =>
  into.set(sun.x, LOW * Math.tanh(sun.y / LOW), sun.z).normalize();

export const SHADOW_UNIFORMS = /* glsl */ `
uniform sampler2DShadow tShadeClose;
uniform sampler2DShadow tShadeWide;
uniform sampler2DShadow tShadeMoving;
uniform sampler2DShadow tShadeShrine;
uniform mat4 uShadeShrine;
uniform float uShadeShrineOn;
uniform vec3 uCliffSun;
uniform mat4 uShadeClose;
uniform mat4 uShadeWide;
uniform vec2 uShadeTexel;
uniform float uShadeMoves;
uniform mat4 uShadeMoving;
uniform vec2 uShadeStep;
`;

export const SHADOW_LOOKUP = /* glsl */ `
bool shadeInside(vec3 q) {
  return all(greaterThan(q.xy, vec2(0.004))) && all(lessThan(q.xy, vec2(0.996))) && q.z < 1.0;
}

// One look at the shadow, for small pictures
float shadowHard(vec3 p, vec3 n) {
  vec3 q = (uShadeClose * vec4(p + n * uShadeTexel.x * 1.8, 1.0)).xyz;
  if (shadeInside(q)) return texture(tShadeClose, vec3(q.xy, q.z - 0.0008));
  q = (uShadeWide * vec4(p + n * uShadeTexel.y * 1.8, 1.0)).xyz;
  return shadeInside(q) ? texture(tShadeWide, vec3(q.xy, q.z - 0.0008)) : 1.0;
}

// The shadows of what moves, from a picture of their own. uShadeStep: how far off the surface one
// looks from, in metres, and how wide the edge is, as a share of the picture
float shadowMoving(vec3 p, vec3 n, float a) {
  if (uShadeMoves < 0.5) return 1.0;
  vec3 q = (uShadeMoving * vec4(p + n * uShadeStep.x, 1.0)).xyz;
  if (!shadeInside(q)) return 1.0;
  float lit = 0.0;
  for (int i = 0; i < 4; i++) {
    float r = sqrt((float(i) + 0.5) / float(SHADE_TAPS)) * uShadeStep.y;
    float t = a + float(i) * 2.39996;
    lit += texture(tShadeMoving, vec3(q.xy + r * vec2(cos(t), sin(t)), q.z - 0.0007));
  }
  return lit / 4.0;
}

// A soft edge from a turning ring of looks; turn is a number of the pixel's own, wide how far
// the ring reaches at the shrine, where a face must not be cut by the shadow of its own nose
float shadowSoft(vec3 p, vec3 n, float turn, float wide) {
  float moving = shadowMoving(p, n, turn * 6.2831);
  if (uShadeShrineOn > 0.5) {
    vec3 s = (uShadeShrine * vec4(p + n * 0.05, 1.0)).xyz;
    if (shadeInside(s)) {
      float lit = 0.0;
      for (int i = 0; i < SHADE_TAPS * 2; i++) {
        float r = sqrt((float(i) + 0.5) / float(SHADE_TAPS * 2)) * wide;
        float t = turn * 6.2831 + float(i) * 2.39996;
        lit += texture(tShadeShrine, vec3(s.xy + r * vec2(cos(t), sin(t)), s.z - 0.0016 - r * 0.7));
      }
      return min(lit / float(SHADE_TAPS * 2), moving);
    }
  }
  vec3 q = (uShadeClose * vec4(p + n * uShadeTexel.x * 2.0, 1.0)).xyz;
  bool close = shadeInside(q);
  if (!close) q = (uShadeWide * vec4(p + n * uShadeTexel.y * 1.8, 1.0)).xyz;
  if (!shadeInside(q)) return moving;
  float sum = 0.0;
  float a = turn * 6.2831;
  for (int i = 0; i < SHADE_TAPS; i++) {
    float r = sqrt((float(i) + 0.5) / float(SHADE_TAPS)) * (close ? 0.00125 : 0.0009);
    float t = a + float(i) * 2.39996;
    vec3 at = vec3(q.xy + r * vec2(cos(t), sin(t)), q.z - 0.0007);
    sum += close ? texture(tShadeClose, at) : texture(tShadeWide, at);
  }
  sum /= float(SHADE_TAPS);
  return min(sum, moving);
}
`;

export interface ShadowUniforms {
  tShadeClose: { value: Texture | null };
  tShadeWide: { value: Texture | null };
  tShadeMoving: { value: Texture | null };
  tShadeShrine: { value: Texture | null };
  uShadeShrine: { value: Matrix4 };
  uShadeShrineOn: { value: number };
  /** The way to the light that shades the cliff and throws the shadows in `tShadeShrine` */
  uCliffSun: { value: Vector3 };
  uShadeClose: { value: Matrix4 };
  uShadeWide: { value: Matrix4 };
  uShadeTexel: { value: Vector2 };
  uShadeMoves: { value: number };
  uShadeMoving: { value: Matrix4 };
  uShadeStep: { value: Vector2 };
}

/** From the light's clip space, -1..1, to a picture's own 0..1 */
const TO_PICTURE = new Matrix4().set(
  0.5, 0, 0, 0.5,
  0, 0.5, 0, 0.5,
  0, 0, 0.5, 0.5,
  0, 0, 0, 1
);

function depthPicture(size: number): WebGLRenderTarget {
  const depth = new DepthTexture(size, size);
  depth.compareFunction = LessEqualCompare;
  depth.minFilter = LinearFilter;
  depth.magFilter = LinearFilter;
  return new WebGLRenderTarget(size, size, {
    type: UnsignedByteType,
    minFilter: NearestFilter,
    magFilter: NearestFilter,
    depthBuffer: true,
    depthTexture: depth,
  });
}

export class Shadows {
  readonly uniforms: ShadowUniforms = {
    tShadeClose: { value: null },
    tShadeWide: { value: null },
    tShadeMoving: { value: null },
    tShadeShrine: { value: null },
    uShadeShrine: { value: new Matrix4() },
    uShadeShrineOn: { value: 0 },
    uCliffSun: { value: new Vector3(0, 1, 0) },
    uShadeClose: { value: new Matrix4() },
    uShadeWide: { value: new Matrix4() },
    uShadeTexel: { value: new Vector2(0.04, 0.14) },
    uShadeMoves: { value: 0 },
    uShadeMoving: { value: new Matrix4() },
    uShadeStep: { value: new Vector2() },
  };
  private readonly close: WebGLRenderTarget;
  private readonly wide: WebGLRenderTarget;
  private moving: WebGLRenderTarget | null;
  private readonly shrine: WebGLRenderTarget;
  private readonly shrineEye = new OrthographicCamera(-1, 1, 1, -1, 0.1, 1);
  private shrineStale = true;
  private shrineDrawn = false;
  private readonly closeEye = new OrthographicCamera(-1, 1, 1, -1, 0.1, 1);
  private readonly wideEye = new OrthographicCamera(-1, 1, 1, -1, 0.1, 1);
  /** What the picture of the moving things covers, and the eye it is drawn with */
  private about: Cover = CLOSE;
  private readonly movingEye = new OrthographicCamera(-1, 1, 1, -1, 0.1, 1);
  private readonly drawnFrom = new Vector3();
  private stale = true;
  /** Where the eye is: the mountain beyond the pass has pictures of its own */
  private side: Side = "valley";
  /** Which state of the scene's standing things the kept pictures show */
  private standing: unknown = undefined;

  constructor(private readonly lean: boolean) {
    const size = lean ? 1024 : 2048;
    this.close = depthPicture(size);
    this.wide = depthPicture(size);
    this.shrine = depthPicture(size);
    this.moving = lean ? null : depthPicture(1024);
    this.uniforms.uShadeTexel.value.set((CLOSE.radius * 2) / size, (WIDE.radius * 2) / size);
    this.uniforms.uShadeMoves.value = this.moving ? 1 : 0;
    this.goWith(null);
  }

  /**
   * Somebody walks or rides through the valley: the shadows of what moves are drawn about them,
   * wherever they are. With null they are drawn about the lake again, on a laptop only.
   */
  goWith(place: readonly [number, number, number] | null): void {
    if (place) this.moving ??= depthPicture(this.lean ? 512 : 1024);
    const u = this.uniforms;
    u.uShadeMoves.value = this.moving && (place || !this.lean) ? 1 : 0;
    this.about = place ? { centre: place, radius: ABOUT } : CLOSE;
    if (place) u.uShadeStep.value.set(0.05, this.lean ? 0.0034 : 0.0024);
    else u.uShadeStep.value.set(((CLOSE.radius * 2) / 2048) * 2, 0.00125);
  }

  /** The eye has gone over to another part of the world: other things stand there */
  setSide(side: Side): void {
    if (side === this.side) return;
    this.side = side;
    const { close, wide } = this.covers;
    const size = this.close.width;
    this.uniforms.uShadeTexel.value.set((close.radius * 2) / size, (wide.radius * 2) / size);
    this.invalidate();
  }

  private get covers(): { close: Cover; wide: Cover; fine: Cover } {
    return this.side === "beyond" ? BEYOND_COVERS : { close: CLOSE, wide: WIDE, fine: SHRINE };
  }

  /** The standing things have changed: draw their shadows again */
  invalidate(): void {
    this.stale = true;
    this.shrineStale = true;
  }

  /** Draw what has to be drawn. `depthOnly` turns the scene's material to depth and back */
  render(
    renderer: WebGLRenderer,
    scene: Scene,
    sunDir: Vector3,
    eye: Vector3,
    depthOnly: (on: boolean) => void
  ): void {
    const u = this.uniforms;
    if (scene.userData.standing !== this.standing) {
      this.standing = scene.userData.standing;
      this.invalidate();
    }
    const { close, wide, fine } = this.covers;
    const beyond = this.side === "beyond";
    const atShrine = Math.hypot(eye.x - fine.centre[0], eye.z - fine.centre[2]) < SHRINE_WITHIN;
    // A depth picture must not be read while it is drawn
    u.tShadeClose.value = null;
    u.tShadeWide.value = null;
    u.tShadeMoving.value = null;
    u.tShadeShrine.value = null;
    cliffSun(sunDir, u.uCliffSun.value);
    depthOnly(true);
    if (this.stale || this.drawnFrom.distanceToSquared(sunDir) > 1e-6) {
      this.stale = false;
      this.shrineStale = true;
      this.drawnFrom.copy(sunDir);
      this.aim(this.closeEye, close, sunDir, u.uShadeClose.value);
      this.aim(this.wideEye, wide, sunDir, u.uShadeWide.value);
      this.draw(renderer, scene, this.close, this.closeEye, LAYER_CAST);
      this.draw(renderer, scene, this.wide, this.wideEye, LAYER_CAST);
    }
    if (atShrine && this.shrineStale) {
      this.shrineStale = false;
      this.shrineDrawn = true;
      // The summit has the one sun of the mountain; only the cliff has a lower one of its own
      this.aim(this.shrineEye, fine, beyond ? sunDir : u.uCliffSun.value, u.uShadeShrine.value);
      this.draw(renderer, scene, this.shrine, this.shrineEye, LAYER_CAST);
    }
    u.uShadeShrineOn.value = atShrine ? 1 : 0;
    if (this.moving && u.uShadeMoves.value > 0.5) {
      this.aim(this.movingEye, this.about, sunDir, u.uShadeMoving.value);
      this.draw(renderer, scene, this.moving, this.movingEye, LAYER_CAST_MOVING);
    }
    depthOnly(false);
    u.tShadeClose.value = this.close.depthTexture;
    u.tShadeWide.value = this.wide.depthTexture;
    // Not drawn yet it is no depth picture to the card: anything that is one will do meanwhile
    u.tShadeShrine.value = (this.shrineDrawn ? this.shrine : this.close).depthTexture;
    u.tShadeMoving.value = this.moving?.depthTexture ?? this.close.depthTexture;
  }

  private aim(eye: OrthographicCamera, cover: Cover, sunDir: Vector3, matrix: Matrix4): void {
    const { radius } = cover;
    const centre = new Vector3(...cover.centre);
    eye.left = -radius;
    eye.right = radius;
    eye.top = radius;
    eye.bottom = -radius;
    eye.near = 0.5;
    eye.far = radius * 4;
    eye.position.copy(centre).addScaledVector(sunDir, radius * 2);
    eye.up.set(0, 1, 0);
    eye.lookAt(centre);
    eye.updateMatrixWorld(true);
    eye.updateProjectionMatrix();
    matrix.copy(TO_PICTURE).multiply(eye.projectionMatrix).multiply(eye.matrixWorldInverse);
  }

  private draw(
    renderer: WebGLRenderer,
    scene: Scene,
    target: WebGLRenderTarget,
    eye: OrthographicCamera,
    layer: number
  ): void {
    eye.layers.set(layer);
    renderer.setRenderTarget(target);
    renderer.setClearColor(0xffffff, 1);
    renderer.clear(true, true, false);
    renderer.render(scene, eye);
  }

  dispose(): void {
    for (const target of [this.close, this.wide, this.shrine, this.moving]) {
      target?.depthTexture?.dispose();
      target?.dispose();
    }
  }
}

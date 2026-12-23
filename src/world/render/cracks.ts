/** Draws the cracks on the water into a picture of their own, which the lake looks through */
import {
  BufferAttribute,
  CustomBlending,
  GLSL3,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  LinearFilter,
  MaxEquation,
  Mesh,
  OneFactor,
  RawShaderMaterial,
  Scene,
  Sphere,
  Vector2,
  Vector3,
  WebGLRenderTarget,
} from "three";
import type { PerspectiveCamera, Texture, WebGLRenderer } from "three";
import { CRACK_FADES, CRACK_PIECES } from "../cracks";
import type { CrackPiece } from "../cracks";

const VERTEX = /* glsl */ `
precision highp float;
in vec2 position;
in vec4 aEnds;
in vec4 aTimes;
in vec2 aWidth;
uniform mat4 viewMatrix;
uniform mat4 projectionMatrix;
uniform vec2 uRes;
uniform float uPx;
uniform float uThick;
out float vAcross;
out float vAlong;
out float vHalf;
flat out vec4 vTimes;

void main() {
  vec4 a = projectionMatrix * viewMatrix * vec4(aEnds.x, 0.0, aEnds.y, 1.0);
  vec4 b = projectionMatrix * viewMatrix * vec4(aEnds.z, 0.0, aEnds.w, 1.0);
  vTimes = aTimes;
  vHalf = mix(aWidth.x, aWidth.y, position.x) * 0.5 * uPx * uThick;
  if (a.w < 0.2 || b.w < 0.2) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vec2 pa = a.xy / a.w * uRes * 0.5;
  vec2 pb = b.xy / b.w * uRes * 0.5;
  vec2 way = pb - pa;
  float length_ = max(length(way), 0.001);
  way /= length_;
  // A hair longer than the piece, so that the next one joins without a gap
  float over = 0.5 * uPx / length_;
  float along = position.x * (1.0 + 2.0 * over) - over;
  float half_ = vHalf + 1.0;
  vec2 at = mix(pa, pb, along) + vec2(-way.y, way.x) * position.y * half_;
  vAlong = clamp(along, 0.0, 1.0);
  vAcross = position.y * half_;
  gl_Position = vec4(at / (uRes * 0.5), 0.0, 1.0);
}
`;

const FRAGMENT = /* glsl */ `
precision highp float;
in float vAcross;
in float vAlong;
in float vHalf;
flat in vec4 vTimes;
out vec4 outColor;
uniform float uNow;

void main() {
  float born = mix(vTimes.x, vTimes.y, vAlong);
  float gone = mix(vTimes.z, vTimes.w, vAlong);
  float open = smoothstep(0.0, 0.07, uNow - born);
  float shut = 1.0 - smoothstep(gone - ${CRACK_FADES.toFixed(2)}, gone, uNow);
  // It closes as it heals: the line grows finer before it is gone
  float half_ = vHalf * (0.45 + 0.55 * shut);
  // Finer than a point of the picture it cannot get: from there on it only pales
  float line = (1.0 - smoothstep(half_ - 0.5, half_ + 0.5, abs(vAcross))) * min(1.0, half_ * 2.0 + 0.15);
  float seen = line * open * shut;
  if (seen < 0.004) discard;
  outColor = vec4(seen);
}
`;

/** Healing that lies further off than this is no healing: a held press */
const NEVER = 1e6;

export class CrackPicture {
  private readonly scene = new Scene();
  private readonly geometry = new InstancedBufferGeometry();
  private readonly ends = new InstancedBufferAttribute(new Float32Array(CRACK_PIECES * 4), 4);
  private readonly times = new InstancedBufferAttribute(new Float32Array(CRACK_PIECES * 4), 4);
  private readonly widths = new InstancedBufferAttribute(new Float32Array(CRACK_PIECES * 2), 2);
  readonly material: RawShaderMaterial;
  private readonly target = new WebGLRenderTarget(4, 4, {
    minFilter: LinearFilter,
    magFilter: LinearFilter,
    depthBuffer: false,
  });
  private version = -1;

  constructor() {
    const { geometry } = this;
    geometry.setAttribute(
      "position",
      new BufferAttribute(new Float32Array([0, -1, 1, -1, 0, 1, 1, 1]), 2)
    );
    geometry.setIndex([0, 1, 2, 2, 1, 3]);
    geometry.setAttribute("aEnds", this.ends);
    geometry.setAttribute("aTimes", this.times);
    geometry.setAttribute("aWidth", this.widths);
    geometry.instanceCount = 0;
    // It is wherever the lake is, and the corners say nothing of that
    geometry.boundingSphere = new Sphere(new Vector3(), Infinity);
    this.material = new RawShaderMaterial({
      glslVersion: GLSL3,
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms: {
        uRes: { value: new Vector2(1, 1) },
        uPx: { value: 1 },
        uThick: { value: 1 },
        uNow: { value: 0 },
      },
      depthTest: false,
      depthWrite: false,
      // Where two lines meet it is one crack, not twice as bright a one
      blending: CustomBlending,
      blendEquation: MaxEquation,
      blendSrc: OneFactor,
      blendDst: OneFactor,
    });
    const mesh = new Mesh(geometry, this.material);
    mesh.frustumCulled = false;
    this.scene.add(mesh);
  }

  get texture(): Texture {
    return this.target.texture;
  }

  setSize(width: number, height: number): void {
    this.target.setSize(width, height);
  }

  /** `version` says whether these are other pieces than the last time */
  setPieces(pieces: readonly CrackPiece[], version: number): void {
    if (version === this.version) return;
    this.version = version;
    const count = Math.min(pieces.length, CRACK_PIECES);
    for (let i = 0; i < count; i += 1) {
      const { a, b, bornA, bornB, goneA, goneB, widthA, widthB } = pieces[i];
      this.ends.setXYZW(i, a[0], a[1], b[0], b[1]);
      this.times.setXYZW(i, bornA, bornB, Math.min(goneA, NEVER), Math.min(goneB, NEVER));
      this.widths.setXY(i, widthA, widthB);
    }
    this.geometry.instanceCount = count;
    for (const attribute of [this.ends, this.times, this.widths]) attribute.needsUpdate = true;
  }

  /** `thick` widens every line; `px` is how many pixels of the picture one of the page has */
  render(renderer: WebGLRenderer, camera: PerspectiveCamera, now: number, px: number, thick: number): void {
    const u = this.material.uniforms;
    (u.uRes.value as Vector2).set(this.target.width, this.target.height);
    u.uPx.value = px;
    u.uThick.value = thick;
    u.uNow.value = now;
    renderer.setRenderTarget(this.target);
    renderer.setClearColor(0x000000, 0);
    renderer.clear(true, false, false);
    renderer.render(this.scene, camera);
  }

  dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
    this.target.dispose();
  }
}

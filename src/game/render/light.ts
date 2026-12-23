/**
 * The light of the figure: the sun, brought round to the camera's side so its form is always
 * read, and a small shadow map that follows it, so an arm throws its shadow on the chest.
 */
import {
  type Camera,
  DepthTexture,
  FloatType,
  LessEqualCompare,
  LinearFilter,
  Matrix4,
  MeshBasicMaterial,
  type Object3D,
  OrthographicCamera,
  type Scene,
  type Texture,
  Vector3,
  type WebGLRenderer,
  WebGLRenderTarget,
} from "three";

/** Scene layer of what throws a shadow on the figure. */
export const LAYER_CASTER = 2;

const SHADOW_SIZE = 1024;
/** Half the side of the box round the figure the shadow map sees, in scene units. */
const SHADOW_REACH = 2.7;

/** The least the key comes from the camera's side: as much of the figure is lit as shaded. */
const KEY_FRONT = 0.3;
/** How high the key stands when the sun is straight ahead or behind. */
const KEY_RISE = 0.62;

/** What every lit material reads; one object, shared by all of them. */
export const LIGHT = {
  /** Direction to the key light in view space. */
  uKey: { value: new Vector3(-0.4, 0.6, 0.7).normalize() },
  /** How much of its usual say the sun keeps; prints turn it down. */
  uSunShare: { value: 1 },
  uShadowOn: { value: 0 },
  tShadow: { value: null as Texture | null },
  uShadowMatrix: { value: new Matrix4() },
};

/**
 * Direction to the key light in view space, for a sun that lies along `toSun` (unit, view
 * space). A sun behind the figure would leave all of it in shadow: the key is taken from the
 * same side, raised, and never from further back than a little in front of the figure.
 */
export function keyDirection(toSun: Vector3, out: Vector3): Vector3 {
  const across = Math.hypot(toSun.x, toSun.y);
  const lost = 1 - Math.min(1, across);
  out.set(
    toSun.x + 0.5 * Math.tanh(toSun.x * 4) * lost,
    toSun.y + KEY_RISE * lost,
    Math.max(KEY_FRONT, toSun.z),
  );
  return out.normalize();
}

/** A key light set for a picture: its way as the eye has it, and how much of a say it has. */
export interface StagedKey {
  way: Vector3;
  /** 0 leaves the key to the sun, 1 takes it over. */
  share: number;
}

/** Follows a subject with the key light and draws what shades it. */
export class FigureLight {
  private readonly target: WebGLRenderTarget;
  private readonly camera = new OrthographicCamera(
    -SHADOW_REACH, SHADOW_REACH, SHADOW_REACH, -SHADOW_REACH, 0.1, SHADOW_REACH * 4,
  );
  private readonly depthOnly = new MeshBasicMaterial({ colorWrite: false });
  private readonly middle = new Vector3();
  private readonly direction = new Vector3();
  private readonly wanted = new Vector3();

  constructor() {
    const depth = new DepthTexture(SHADOW_SIZE, SHADOW_SIZE, FloatType);
    depth.compareFunction = LessEqualCompare;
    depth.minFilter = LinearFilter;
    depth.magFilter = LinearFilter;
    this.target = new WebGLRenderTarget(SHADOW_SIZE, SHADOW_SIZE, { depthTexture: depth });
    this.camera.layers.set(LAYER_CASTER);
    LIGHT.tShadow.value = depth;
  }

  /**
   * Points the key from `sun` at `subject` as `camera` sees it, or from where a staged picture
   * wants it (`staged`, in view space), and draws the shadow map.
   */
  update(
    renderer: WebGLRenderer,
    scene: Scene,
    subject: Object3D | null,
    sun: Object3D | null,
    camera: Camera,
    staged: StagedKey | null = null,
  ): void {
    LIGHT.uShadowOn.value = subject?.visible ? 1 : 0;
    if (!subject?.visible) return;
    camera.updateMatrixWorld();
    subject.updateWorldMatrix(true, false);
    sun?.updateWorldMatrix(true, false);
    this.middle.setFromMatrixPosition(subject.matrixWorld);
    if (sun) this.direction.setFromMatrixPosition(sun.matrixWorld);
    else this.direction.set(0, 0, 0);
    this.direction.sub(this.middle).normalize();
    this.direction.transformDirection(camera.matrixWorldInverse);
    keyDirection(this.direction, LIGHT.uKey.value);
    if (staged) {
      this.wanted.copy(staged.way).normalize();
      LIGHT.uKey.value.lerp(this.wanted, staged.share).normalize();
    }
    this.direction.copy(LIGHT.uKey.value).transformDirection(camera.matrixWorld);
    this.look();
    const before = scene.overrideMaterial;
    scene.overrideMaterial = this.depthOnly;
    renderer.setRenderTarget(this.target);
    renderer.clear(true, true, false);
    renderer.render(scene, this.camera);
    scene.overrideMaterial = before;
  }

  dispose(): void {
    LIGHT.tShadow.value = null;
    LIGHT.uShadowOn.value = 0;
    this.target.depthTexture?.dispose();
    this.target.dispose();
    this.depthOnly.dispose();
  }

  private look(): void {
    const light = this.camera;
    light.position.copy(this.middle).addScaledVector(this.direction, SHADOW_REACH * 2);
    light.up.set(0, 1, 0);
    if (Math.abs(this.direction.y) > 0.95) light.up.set(1, 0, 0);
    light.lookAt(this.middle);
    light.updateMatrixWorld();
    LIGHT.uShadowMatrix.value.multiplyMatrices(light.projectionMatrix, light.matrixWorldInverse);
  }
}

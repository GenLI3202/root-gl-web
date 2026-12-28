/**
 * The shadows of the wood and the hills. The sun stands still during a run, so one picture of
 * the whole mountain seen from the sun is drawn when the hour changes and only read afterwards.
 */
import {
  DepthTexture,
  Frustum,
  LessEqualCompare,
  LinearFilter,
  Matrix4,
  OrthographicCamera,
  Scene,
  Vector3,
  WebGLRenderTarget,
} from "three";
import type { Object3D, WebGLRenderer } from "three";
import { FIELD } from "../sim/map";
import type { Mountain } from "../sim/mountain";
import type { Shared } from "./strokes";

const HALVED = new Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);

/** One map for all of the mountain would be too coarse: it lies round the half one is in, with a
 *  good stretch of the other. Where one goes over to the lower one, and back on the chair */
const HALVES = { middles: [-330, -900], reach: 440, over: -560, back: -500 } as const;

/** Half the side of a part that is drawn anew, metres: a flag and its cloth, whichever way it leans */
const PATCH = 2.6;

export class Shade {
  private readonly target: WebGLRenderTarget;
  private readonly camera = new OrthographicCamera();
  private readonly points: Vector3[] = [];
  /** Which half of the mountain the shadows were drawn for last: where its middle lies */
  private middle: number = HALVES.middles[0];
  /** For a small part of it */
  private readonly part = new OrthographicCamera();
  private readonly seen = new Frustum();
  private readonly see = new Matrix4();
  private readonly at = new Vector3();

  constructor(mountain: Mountain, width: number) {
    const high = Math.round(width * 2.5);
    const depth = new DepthTexture(width, high);
    depth.compareFunction = LessEqualCompare;
    depth.minFilter = LinearFilter;
    depth.magFilter = LinearFilter;
    this.target = new WebGLRenderTarget(width, high, { depthTexture: depth });
    // What has to fit: the pistes, the trees beside them, and their tips
    for (let z = 20; z > FIELD.north + 30; z -= 15) {
      for (let x = -100; x <= 100; x += 20) {
        if (mountain.past(x, z) > 34) continue;
        const y = mountain.height(x, z);
        this.points.push(new Vector3(x, y, z), new Vector3(x, y + 10, z));
      }
    }
  }

  /** Somebody is at this place: whether the shadows lie round the other half, and have to be drawn anew */
  moves(z: number): boolean {
    const [upper, lower] = HALVES.middles;
    const here = this.middle === upper ? (z < HALVES.over ? lower : upper) : z > HALVES.back ? upper : lower;
    if (here === this.middle) return false;
    this.middle = here;
    return true;
  }

  /** `fit`: other points that have to lie in the shadow map than the mountain's own */
  draw(
    renderer: WebGLRenderer,
    casters: readonly Object3D[],
    shared: Shared,
    fit: readonly Vector3[] = this.points.filter(({ z }) => Math.abs(z - this.middle) < HALVES.reach),
  ): void {
    const sun = shared.uSun.value;
    const { camera } = this;
    const middle = new Vector3(0, 60, this.middle);
    camera.up.set(0, 0, -1);
    camera.position.copy(middle).addScaledVector(sun, 900);
    camera.lookAt(middle);
    camera.updateMatrixWorld();
    const low = new Vector3(Infinity, Infinity, Infinity);
    const high = low.clone().negate();
    const p = new Vector3();
    for (const point of fit) {
      p.copy(point).applyMatrix4(camera.matrixWorldInverse);
      low.min(p);
      high.max(p);
    }
    camera.left = low.x - 4;
    camera.right = high.x + 4;
    camera.bottom = low.y - 4;
    camera.top = high.y + 4;
    // Hills outside the picture still throw shadows into it
    camera.near = Math.max(1, -high.z - 160);
    camera.far = -low.z + 10;
    camera.updateProjectionMatrix();

    this.render(renderer, casters);
    shared.uShadeM.value
      .copy(HALVED)
      .multiply(camera.projectionMatrix)
      .multiply(camera.matrixWorldInverse);
    shared.uShadeTexel.value.set(1 / this.target.width, 1 / this.target.height);
    shared.tShade.value = this.target.depthTexture;
  }

  /** Draws a small part anew, round one place: what stands there has moved, everything else is as
   *  it was. `casters`: whatever throws a shadow into this part of what the sun sees */
  patch(renderer: WebGLRenderer, at: Vector3, casters: (part: Frustum) => readonly Object3D[]): void {
    const { camera, target, part } = this;
    const { left, right, bottom, top, near, far } = camera;
    const p = this.at.copy(at).applyMatrix4(camera.matrixWorldInverse);
    part.copy(camera, false);
    [part.left, part.right, part.bottom, part.top] = [p.x - PATCH, p.x + PATCH, p.y - PATCH, p.y + PATCH];
    [part.near, part.far] = [near, far];
    part.updateProjectionMatrix();
    this.seen.setFromProjectionMatrix(this.see.multiplyMatrices(part.projectionMatrix, camera.matrixWorldInverse));
    const [wide, high] = [target.width / (right - left), target.height / (top - bottom)];
    const [x, y] = [Math.floor((part.left - left) * wide), Math.floor((part.bottom - bottom) * high)];
    target.scissor.set(x, y, Math.ceil(2 * PATCH * wide) + 1, Math.ceil(2 * PATCH * high) + 1);
    target.scissorTest = true;
    this.render(renderer, casters(this.seen));
    target.scissorTest = false;
  }

  /** The casters seen from the sun, wherever else they belong */
  private render(renderer: WebGLRenderer, casters: readonly Object3D[]): void {
    const scene = new Scene();
    scene.matrixWorldAutoUpdate = false;
    const homes = casters.map((c) => c.parent);
    scene.add(...casters);
    const before = renderer.getRenderTarget();
    renderer.setRenderTarget(this.target);
    renderer.clear();
    renderer.render(scene, this.camera);
    renderer.setRenderTarget(before);
    casters.forEach((c, i) => {
      if (homes[i]) homes[i]?.add(c);
      else scene.remove(c);
    });
  }

  dispose(): void {
    this.target.depthTexture?.dispose();
    this.target.dispose();
  }
}

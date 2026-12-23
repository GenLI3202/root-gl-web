/**
 * The shadows of the wood and the hills. The sun stands still during a run, so one picture of
 * the whole mountain seen from the sun is drawn when the hour changes and only read afterwards.
 */
import {
  DepthTexture,
  LessEqualCompare,
  LinearFilter,
  Matrix4,
  OrthographicCamera,
  Scene,
  Vector3,
  WebGLRenderTarget,
} from "three";
import type { Object3D, WebGLRenderer } from "three";
import type { Mountain } from "../sim/mountain";
import type { Shared } from "./strokes";

const HALVED = new Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);

export class Shade {
  private readonly target: WebGLRenderTarget;
  private readonly camera = new OrthographicCamera();
  private readonly points: Vector3[] = [];

  constructor(mountain: Mountain, width: number) {
    const high = width * 2;
    const depth = new DepthTexture(width, high);
    depth.compareFunction = LessEqualCompare;
    depth.minFilter = LinearFilter;
    depth.magFilter = LinearFilter;
    this.target = new WebGLRenderTarget(width, high, { depthTexture: depth });
    // What has to fit: the pistes, the trees beside them, and their tips
    for (let z = 20; z > -670; z -= 15) {
      for (let x = -100; x <= 100; x += 20) {
        if (mountain.past(x, z) > 34) continue;
        const y = mountain.height(x, z);
        this.points.push(new Vector3(x, y, z), new Vector3(x, y + 10, z));
      }
    }
  }

  /** `fit`: other points that have to lie in the shadow map than the mountain's own */
  draw(
    renderer: WebGLRenderer,
    casters: readonly Object3D[],
    shared: Shared,
    fit: readonly Vector3[] = this.points,
  ): void {
    const sun = shared.uSun.value;
    const { camera } = this;
    const middle = new Vector3(0, 60, -325);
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

    const scene = new Scene();
    scene.matrixWorldAutoUpdate = false;
    const homes = casters.map((c) => c.parent);
    scene.add(...casters);
    const before = renderer.getRenderTarget();
    renderer.setRenderTarget(this.target);
    renderer.clear();
    renderer.render(scene, camera);
    renderer.setRenderTarget(before);
    casters.forEach((c, i) => {
      if (homes[i]) homes[i]?.add(c);
      else scene.remove(c);
    });
    shared.uShadeM.value
      .copy(HALVED)
      .multiply(camera.projectionMatrix)
      .multiply(camera.matrixWorldInverse);
    shared.uShadeTexel.value.set(1 / this.target.width, 1 / this.target.height);
    shared.tShade.value = this.target.depthTexture;
  }

  dispose(): void {
    this.target.depthTexture?.dispose();
    this.target.dispose();
  }
}

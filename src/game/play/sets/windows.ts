/**
 * The ways between universes are windows: through each one sees the universe beyond as it stands,
 * from where one is. All of them share one picture. First every way in view is marked in its
 * stencil, the nearer over the farther; then each universe beyond is drawn where its mark is,
 * by the same camera. What is painted is never more than what the ways cover of the screen.
 */
import {
  AlwaysStencilFunc,
  type Camera,
  DoubleSide,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  NearestFilter,
  type PlaneGeometry,
  ReplaceStencilOp,
  Scene,
  type Texture,
  Vector3,
  type WebGLRenderer,
  WebGLRenderTarget,
} from "three";
import { cruiseLookOf, type Universe } from "../universes";
import { Backdrops } from "./backdrops";
import { type Bounds, boundsOf, noBounds } from "./bounds";
import { markOf, type Sets } from "./sets";

/** What a way reads the universe beyond with. */
export interface WindowUniforms {
  uWindow: { value: Texture };
  /** Side of the squares of the universe beyond, in device pixels; 0 when it has none. */
  uSquare: { value: number };
  /** The paper it is printed on. */
  uPaper: { value: Vector3 };
}

interface Way {
  mask: Mesh<PlaneGeometry, MeshBasicMaterial>;
  /** What is drawn in the scene; its place and whether it is shown are taken from here. */
  mesh: Mesh;
  universe: Universe;
  uniforms: WindowUniforms;
  /** Half its breadth and its height. */
  half: readonly [number, number];
}

const WHITE = new Vector3(1, 1, 1);
const WHOLE: Bounds = { left: 0, low: 0, right: 1, high: 1 };

export class Windows {
  private readonly target = new WebGLRenderTarget(1, 1, {
    depthBuffer: true,
    stencilBuffer: true,
    minFilter: NearestFilter,
    magFilter: NearestFilter,
  });
  private readonly ways: Way[] = [];
  private readonly masks = new Scene();
  private readonly backdrops = new Backdrops();
  private readonly matrix = new Matrix4();
  private readonly place = new Matrix4();
  /** The universes beyond the ways in view, and where on the picture. */
  private readonly seen = new Map<Universe, Bounds>();
  /** A universe drawn over the whole picture instead of through the ways, and from where. */
  private whole: { universe: Universe; view: Camera | null } | null = null;
  private passed = 0;

  constructor(private readonly sets: Sets) {
    this.masks.matrixWorldAutoUpdate = false;
  }

  /** The uniforms the material of a way needs. */
  uniforms(): WindowUniforms {
    return { uWindow: { value: this.target.texture }, uSquare: { value: 0 }, uPaper: { value: WHITE.clone() } };
  }

  /** Makes `mesh`, whose material reads `uniforms`, a way into another universe. */
  open(mesh: Mesh<PlaneGeometry>, uniforms: WindowUniforms): void {
    const material = new MeshBasicMaterial({ colorWrite: false, side: DoubleSide });
    material.stencilWrite = true;
    material.stencilFunc = AlwaysStencilFunc;
    material.stencilZPass = ReplaceStencilOp;
    const mask = new Mesh(mesh.geometry, material);
    this.masks.add(mask);
    const { width, height } = mesh.geometry.parameters;
    this.ways.push({ mask, mesh, universe: "home", uniforms, half: [width / 2, height / 2] });
  }

  /** Says which universe lies beyond a way. */
  lead(mesh: Mesh, universe: Universe): void {
    const way = this.ways.find((w) => w.mesh === mesh);
    if (!way) return;
    way.universe = universe;
    way.mask.material.stencilRef = markOf(universe);
    way.uniforms.uPaper.value.copy(cruiseLookOf(universe)?.paper ?? WHITE);
  }

  /**
   * Draws `universe` over the whole of the picture, seen from `view` or, without one, from the
   * camera of the picture itself; null goes back to what the ways show.
   */
  fill(universe: Universe | null, view: Camera | null = null): void {
    this.whole = universe ? { universe, view } : null;
  }

  /** What `uniforms` have to say to read `universe` rightly. */
  tune(uniforms: WindowUniforms, universe: Universe): void {
    uniforms.uPaper.value.copy(cruiseLookOf(universe)?.paper ?? WHITE);
    uniforms.uSquare.value = this.sets.squareOf(universe);
  }

  /** Size of the picture last drawn, in device pixels. */
  get size(): { width: number; height: number } {
    return this.target;
  }

  update(dt: number): void {
    this.passed += dt;
    this.backdrops.update(dt);
  }

  dispose(): void {
    this.target.dispose();
    this.backdrops.dispose();
    for (const { mask } of this.ways) mask.material.dispose();
  }

  /** Draws what lies beyond every way `camera` has in view, ahead of a picture of this size. */
  draw(renderer: WebGLRenderer, camera: Camera, width: number, height: number): void {
    if (!this.whole) {
      this.markWays(camera);
      if (this.seen.size === 0) return;
    }
    if (this.target.width !== width || this.target.height !== height) this.target.setSize(width, height);
    if (this.whole) {
      const { universe, view } = this.whole;
      const { stencil } = renderer.state.buffers;
      stencil.setClear(markOf(universe));
      this.keepTo(renderer, WHOLE);
      renderer.clear(true, true, true);
      stencil.setClear(0);
      this.drawBeyond(renderer, universe, view ?? camera, height, view !== null);
    } else {
      this.keepTo(renderer, WHOLE);
      renderer.clear(true, true, true);
      renderer.render(this.masks, camera);
      renderer.clearDepth();
      for (const [universe, bounds] of this.seen) {
        // The stencil alone would have the sets painted all over and thrown away again
        this.keepTo(renderer, bounds);
        this.drawBeyond(renderer, universe, camera, height);
      }
    }
    renderer.setRenderTarget(null);
    this.passed = 0;
  }

  /** Puts the masks where their ways are, and notes the universes behind those in view. */
  private markWays(camera: Camera): void {
    this.matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    this.seen.clear();
    for (const { mask, mesh, universe, half } of this.ways) {
      mask.visible = false;
      if (!mesh.visible || !(mesh.parent?.visible ?? true)) continue;
      const bounds = this.seen.get(universe) ?? noBounds();
      boundsOf(half[0], half[1], this.place.multiplyMatrices(this.matrix, mesh.matrixWorld), bounds);
      if (bounds.right <= bounds.left) continue;
      mask.visible = true;
      mask.matrixWorld.copy(mesh.matrixWorld);
      this.seen.set(universe, bounds);
    }
  }

  /** Keeps what is drawn next to a part of the picture. */
  private keepTo(renderer: WebGLRenderer, { left, low, right, high }: Bounds): void {
    const { width, height, scissor } = this.target;
    const x = Math.floor(left * width);
    const y = Math.floor(low * height);
    scissor.set(x, y, Math.ceil(right * width) - x, Math.ceil(high * height) - y);
    this.target.scissorTest = true;
    renderer.setRenderTarget(this.target);
  }

  private drawBeyond(
    renderer: WebGLRenderer,
    universe: Universe,
    camera: Camera,
    tall: number,
    quiet = false,
  ): void {
    this.backdrops.draw(renderer, universe, camera, markOf(universe));
    if (universe !== "home") {
      this.sets.prepare(universe, this.passed);
      this.sets.peek(renderer, universe, camera, tall, quiet);
    }
    const square = this.sets.squareOf(universe);
    for (const way of this.ways) if (way.universe === universe) way.uniforms.uSquare.value = square;
  }
}

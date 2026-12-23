/** What stands behind the set of a universe where it is seen from another: its sky. */
import {
  type Camera,
  EqualStencilFunc,
  GLSL3,
  Matrix3,
  Mesh,
  type OrthographicCamera,
  type PerspectiveCamera,
  PlaneGeometry,
  ShaderMaterial,
  Vector2,
  Vector3,
  type WebGLRenderer,
} from "three";
import { HATCH_GAP } from "../../render/materials";
import { INK, rgb, SET, SPACE } from "../../render/palette";
import { BACKDROP_VERTEX, GROUND_FRAGMENT, HOME_FRAGMENT } from "../../render/shaders/window";
import { BODIES } from "../../sim/system";
import { cruiseLookOf, type Universe } from "../universes";

/** Skies that are not the ground of their look: behind the scrapbook a green sheet is glued. */
const SKY: Partial<Record<Universe, Vector3>> = { scrap: rgb(SET.tealPale) };

type Sheet = Mesh<PlaneGeometry, ShaderMaterial>;

/** A sheet over the whole picture, behind everything, kept to a mark in the stencil. */
function sheet(fragmentShader: string, uniforms: ShaderMaterial["uniforms"]): Sheet {
  const material = new ShaderMaterial({
    glslVersion: GLSL3,
    vertexShader: BACKDROP_VERTEX,
    fragmentShader,
    uniforms,
    depthTest: false,
    depthWrite: false,
  });
  material.stencilWrite = true;
  material.stencilFunc = EqualStencilFunc;
  const mesh = new Mesh(new PlaneGeometry(2, 2), material);
  mesh.frustumCulled = false;
  return mesh;
}

export class Backdrops {
  private readonly time = { value: 0 };
  private readonly tanHalf = { value: new Vector2(1, 1) };
  private readonly turn = { value: new Matrix3() };
  private readonly ground = sheet(GROUND_FRAGMENT, {
    uTop: { value: new Vector3() },
    uLow: { value: new Vector3() },
    uStars: { value: 0 },
    uTanHalf: this.tanHalf,
    uTurn: this.turn,
  });
  /** Home has no set: all of it is painted on its sheet, each thing where it is. */
  private readonly home = sheet(HOME_FRAGMENT, {
    uTop: { value: rgb(INK.night) },
    uLow: { value: rgb(INK.nightDeep) },
    uGas: { value: rgb(INK.gas) },
    uHot: { value: rgb(INK.gasHot) },
    uString: { value: rgb(SPACE.giantViolet) },
    uFire: { value: [INK.fireSeam, INK.orangeDeep, INK.orange, INK.yellow].map(rgb) },
    uOrbits: { value: BODIES.slice(1).map((body) => body.orbit?.a ?? 0) },
    uSun: { value: BODIES[0].radius },
    uTime: this.time,
    uDot: HATCH_GAP,
    uTanHalf: this.tanHalf,
    uTurn: this.turn,
    uEye: { value: new Vector3() },
  });

  update(dt: number): void {
    this.time.value = (this.time.value + dt) % 3600;
  }

  /** Paints the sky of `universe` as `camera` sees it, where the stencil holds `mark`. */
  draw(renderer: WebGLRenderer, universe: Universe, camera: Camera, mark: number): void {
    const look = cruiseLookOf(universe);
    const mesh = look ? this.ground : this.home;
    const { uniforms } = mesh.material;
    if (look) {
      uniforms.uTop.value.copy(SKY[universe] ?? look.bgTop);
      uniforms.uLow.value.copy(SKY[universe] ?? look.bgBottom);
      uniforms.uStars.value = look.stars;
    } else {
      uniforms.uEye.value.setFromMatrixPosition(camera.matrixWorld);
    }
    this.seeFrom(camera);
    mesh.material.stencilRef = mark;
    mesh.material.uniformsNeedUpdate = true;
    renderer.render(mesh, camera);
  }

  dispose(): void {
    for (const mesh of [this.ground, this.home]) {
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
  }

  private seeFrom(camera: Camera): void {
    const lens = camera as PerspectiveCamera;
    const flat = camera as OrthographicCamera;
    // A picture without perspective is seen as through the longest of lenses
    const tan = lens.isPerspectiveCamera ? Math.tan((lens.fov * Math.PI) / 360) : 0.01;
    const aspect = lens.isPerspectiveCamera ? lens.aspect : (flat.right - flat.left) / (flat.top - flat.bottom);
    this.tanHalf.value.set(tan * aspect, tan);
    this.turn.value.setFromMatrix4(camera.matrixWorld);
  }
}

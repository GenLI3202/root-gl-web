/**
 * What stands past the tear in the print of a throw through a door: the universe beyond, seen
 * from a place where it makes a picture, with the ring of the hoop drawn the way it is there.
 */
import {
  GLSL3,
  Mesh,
  type Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  type Scene,
  ShaderMaterial,
  Vector3,
} from "three";
import { INK, rgb } from "../render/palette";
import { BEHIND_VERTEX, PAST_TEAR_FRAGMENT } from "../render/shaders/door";
import type { BeyondView } from "../show/crossing";
import { FIRST_HEADING } from "./sets/room";
import type { Windows, WindowUniforms } from "./sets/windows";
import { WALL_HOOP_RADIUS } from "./tunnel-map";
import { type Universe, UNIVERSES } from "./universes";

/** Where a universe is looked at from for a print. */
interface Outlook {
  eye: readonly [number, number, number];
  /** Degrees round from the first view, and up from level. */
  turn: number;
  tilt: number;
  fov: number;
}

const OUTLOOKS: Record<Exclude<Universe, "home">, Outlook> = {
  ink: { eye: [60, -40, -40], turn: 196, tilt: 8, fov: 56 },
  pixel: { eye: [0, -60, 0], turn: 4, tilt: 7, fov: 58 },
  neon: { eye: [0, 40, 0], turn: 24, tilt: -14, fov: 70 },
  scrap: { eye: [0, 20, 0], turn: 118, tilt: 4, fov: 62 },
};

const DEG = Math.PI / 180;

export class CrossingView implements BeyondView {
  private readonly mesh: Mesh<PlaneGeometry, ShaderMaterial>;
  private readonly view = new PerspectiveCamera(60, 1, 1, 4000);
  private readonly look: WindowUniforms;
  private readonly ring = { value: new Vector3() };
  private readonly kind = { value: 1 };
  private readonly point = new Vector3();
  private up = false;
  /** The ways this picture has put out of sight. */
  private hidden: Object3D[] = [];

  /** `ways` are the things that leave the picture while this one is up. */
  constructor(scene: Scene, private readonly windows: Windows, private readonly ways: () => readonly Object3D[]) {
    this.look = windows.uniforms();
    const material = new ShaderMaterial({
      glslVersion: GLSL3,
      vertexShader: BEHIND_VERTEX,
      fragmentShader: PAST_TEAR_FRAGMENT,
      depthWrite: false,
      uniforms: {
        ...this.look,
        uRing: this.ring,
        uKind: this.kind,
        uRadius: { value: WALL_HOOP_RADIUS },
        uInk: { value: rgb(INK.inkBlack) },
        uGutter: { value: rgb(INK.white) },
        uDark: { value: rgb(INK.pixelDeep) },
        uGold: { value: rgb(INK.yellow) },
        uGlow: { value: rgb(INK.orange) },
      },
    });
    this.mesh = new Mesh(new PlaneGeometry(2, 2), material);
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
    this.mesh.renderOrder = -10;
    scene.add(this.mesh);
  }

  show(universe: Universe, camera: PerspectiveCamera, center: Vector3, radius: number): void {
    if (universe === "home") return;
    if (!this.up) {
      this.up = true;
      this.mesh.visible = true;
      this.kind.value = UNIVERSES.indexOf(universe);
      this.hidden = this.ways().filter((way) => way.visible);
      for (const way of this.hidden) way.visible = false;
      this.lookAt(OUTLOOKS[universe], camera.aspect);
      this.windows.fill(universe, this.view);
    }
    this.windows.tune(this.look, universe);
    // The whole of the picture is printed on that paper already
    this.look.uPaper.value.set(1, 1, 1);
    const { width, height } = this.windows.size;
    const at = this.point.copy(center).project(camera);
    this.ring.value.set((at.x * 0.5 + 0.5) * width, (at.y * 0.5 + 0.5) * height, 1);
    const away = this.point.copy(center).applyMatrix4(camera.matrixWorldInverse).z;
    this.ring.value.z = (radius / -away / Math.tan((camera.fov * DEG) / 2)) * 0.5 * height;
  }

  end(): void {
    if (!this.up) return;
    this.up = false;
    this.mesh.visible = false;
    for (const way of this.hidden) way.visible = true;
    this.hidden = [];
    this.windows.fill(null);
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
    this.mesh.removeFromParent();
  }

  private lookAt({ eye, turn, tilt, fov }: Outlook, aspect: number): void {
    const a = FIRST_HEADING + turn * DEG;
    const level = Math.cos(tilt * DEG);
    this.view.position.set(...eye);
    this.point.set(Math.cos(a) * level, Math.sin(tilt * DEG), Math.sin(a) * level).add(this.view.position);
    this.view.lookAt(this.point);
    this.view.fov = fov;
    this.view.aspect = aspect;
    this.view.updateProjectionMatrix();
    this.view.updateMatrixWorld();
  }
}

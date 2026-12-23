/**
 * Going through a way between universes: the page that hung in it is torn open from the figure
 * outward, its rolled edge sweeps off the picture, and scraps of both universes fly past the
 * lens. It lasts less than half a second and stops nothing.
 */
import {
  type Camera,
  DoubleSide,
  GLSL3,
  Mesh,
  type Object3D,
  PlaneGeometry,
  type Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
} from "three";
import { seeded } from "../render/bodies";
import { HATCH_GAP } from "../render/materials";
import { LOOKS } from "../render/look";
import { INK, rgb, SET } from "../render/palette";
import { ORDER_DOORWAY, ORDER_FIGURE } from "../render/pipeline";
import { PAGE_RIP_FRAGMENT, PAGE_RIP_VERTEX, SCRAP_FRAGMENT, SCRAP_VERTEX } from "../render/shaders/rip";
import { instanced } from "./sets/piece";
import type { Windows, WindowUniforms } from "./sets/windows";
import { cruiseLookOf, type Universe } from "./universes";

/** Seconds the page takes to be off the picture, and the scraps to be past. */
export const RIP_SECONDS = 0.42;
export const SCRAP_SECONDS = 0.62;
/** Scraps, and on a small screen. */
const SCRAPS = 34;
const SCRAPS_SMALL = 20;

/** Two inks each universe is known by, on its scraps. */
const SCRAP_INKS: Record<Universe, readonly [number, number]> = {
  home: [INK.gas, INK.magenta],
  ink: [INK.inkPaper, INK.inkMist],
  pixel: [SET.bitGrass, SET.bitMoon],
  neon: [SET.street, INK.cyan],
  scrap: [SET.mustard, SET.teal],
};

/** A way between universes as it is flown through. */
export interface Way {
  object: Object3D;
  /** True once an eye at `eye` is through it as well. */
  through(eye: Vector3): boolean;
}

const PAPER = rgb(INK.paper);
const FIBRE = rgb(INK.white);
/** How light a colour is to the eye. */
const LIGHTNESS = new Vector3(0.2126, 0.7152, 0.0722);
/** How light the rolled paper is on a dark picture. */
const DARK_PAPER = 0.42;
const HOME_LOOK = LOOKS.cruise();

/** How far the hole reaches `t` seconds after the pass, in heights of the picture. */
export function openAt(t: number, aspect: number): number {
  const k = Math.min(1, Math.max(0, t / RIP_SECONDS));
  // From the breadth of the figure to past the corners, ever faster
  const corner = Math.hypot(aspect, 1) * 1.15;
  return 0.1 + (corner / 0.62 - 0.1) * k ** 1.7;
}

function scrapGeometry(count: number): PlaneGeometry | ReturnType<typeof instanced> {
  const random = seeded(808);
  const items = Array.from({ length: count }, () => ({
    from: [random() * Math.PI * 2, 0.9 + 2.6 * random(), 0.75 + 0.4 * random(), 0.32 * random()],
    make: [0.1 + 0.34 * random() ** 2, 2 + 5 * random(), Math.floor(random() * 4), random()],
  }));
  return instanced(new PlaneGeometry(2, 2, 6, 1), {
    from: items.map((item) => item.from),
    make: items.map((item) => item.make),
  });
}

export class Passage {
  private readonly page: Mesh<PlaneGeometry, ShaderMaterial>;
  private readonly scraps: Mesh;
  private readonly look: WindowUniforms;
  private readonly fly = { value: 0 };
  private readonly open = { value: 0 };
  private readonly at = { value: new Vector2() };
  private readonly span = { value: new Vector2(1, 1) };
  private readonly ahead = { value: new Vector3(0, 0, -5) };
  private readonly inks = { value: Array.from({ length: 4 }, () => new Vector3()) };
  private readonly seed = { value: 1 };
  private readonly bare = { value: rgb(INK.paper) };
  private readonly fibre = { value: rgb(INK.white) };
  private readonly scratch = new Vector3();
  private t = Infinity;
  /** The way being passed: out of the picture until the camera is through it too. */
  private way: Way | null = null;

  constructor(scene: Scene, private readonly windows: Windows) {
    this.look = windows.uniforms();
    this.page = this.makePage();
    this.scraps = this.makeScraps();
    scene.add(this.page, this.scraps);
  }

  /** True while the page is still in the picture. */
  get tearing(): boolean {
    return this.t < RIP_SECONDS;
  }

  /**
   * The figure bursts from `from` into `to`, through `way`. A `calm` pass has no page and no
   * scraps: the way is only kept from standing between the camera and the figure.
   */
  begin(from: Universe, to: Universe, way: Way, calm: boolean): void {
    this.way = way;
    way.object.visible = false;
    if (calm) return;
    this.t = 0;
    // On a dark picture white paper would flash by: there it lies in the shade
    const look = cruiseLookOf(to) ?? HOME_LOOK;
    const share = look.bgTop.dot(LIGHTNESS) > 0.5 ? 1 : DARK_PAPER;
    this.bare.value.copy(PAPER).multiplyScalar(share);
    this.fibre.value.copy(FIBRE).multiplyScalar(0.3 + 0.7 * share);
    this.seed.value = (this.seed.value * 7.3 + 1.7) % 50;
    this.windows.tune(this.look, to);
    // The picture is printed on that paper as a whole already
    this.look.uPaper.value.set(1, 1, 1);
    this.windows.fill(to);
    [...SCRAP_INKS[from], ...SCRAP_INKS[to]].forEach((ink, i) => this.inks.value[i].copy(rgb(ink)));
  }

  /** Moves on by `dt`; `figure` is where the figure is, seen by `camera`, `aspect` wide. */
  update(dt: number, figure: Vector3, camera: Camera, aspect: number): void {
    if (this.way && !this.tearing && this.way.through(camera.getWorldPosition(this.scratch))) this.showWay();
    if (this.t === Infinity) return;
    this.t += dt;
    const flying = this.t < SCRAP_SECONDS;
    this.page.visible = this.tearing;
    this.scraps.visible = flying;
    if (!this.tearing) this.windows.fill(null);
    if (!flying) {
      this.t = Infinity;
      return;
    }
    const seen = this.scratch.copy(figure).applyMatrix4(camera.matrixWorldInverse);
    this.ahead.value.set(seen.x * 0.6, seen.y * 0.6, Math.min(-3, seen.z));
    const p = this.scratch.copy(figure).project(camera);
    this.at.value.set(p.x, p.y);
    this.span.value.set(aspect * 0.5, 0.5);
    this.open.value = openAt(this.t, aspect);
    this.fly.value = this.t / SCRAP_SECONDS;
  }

  /** Puts everything away at once. */
  end(): void {
    this.showWay();
    if (this.t === Infinity) return;
    this.windows.fill(null);
    this.page.visible = false;
    this.scraps.visible = false;
    this.t = Infinity;
  }

  private showWay(): void {
    if (this.way) this.way.object.visible = true;
    this.way = null;
  }

  dispose(): void {
    for (const mesh of [this.page, this.scraps]) {
      mesh.geometry.dispose();
      (mesh.material as ShaderMaterial).dispose();
      mesh.removeFromParent();
    }
  }

  private makePage(): Mesh<PlaneGeometry, ShaderMaterial> {
    const mesh = new Mesh(
      new PlaneGeometry(2, 2),
      this.material(PAGE_RIP_VERTEX, PAGE_RIP_FRAGMENT, {
        ...this.look,
        uAt: this.at,
        uSpan: this.span,
        uOpen: this.open,
        uSeed: this.seed,
        uBare: this.bare,
        uFibre: this.fibre,
        uBack: { value: rgb(INK.steel) },
        uShade: { value: rgb(SET.shade) },
      }),
    );
    // Over the world, under the figure that comes through it
    mesh.renderOrder = (ORDER_DOORWAY + ORDER_FIGURE) / 2;
    return this.hidden(mesh);
  }

  private makeScraps(): Mesh {
    const shape = scrapGeometry(innerWidth < 820 ? SCRAPS_SMALL : SCRAPS);
    const material = this.material(SCRAP_VERTEX, SCRAP_FRAGMENT, {
      uFly: this.fly,
      uAhead: this.ahead,
      uInks: this.inks,
      uShade: { value: rgb(SET.shade) },
    });
    material.side = DoubleSide;
    const mesh = new Mesh(shape, material);
    mesh.renderOrder = ORDER_FIGURE + 1;
    return this.hidden(mesh);
  }

  private hidden<T extends Mesh>(mesh: T): T {
    mesh.frustumCulled = false;
    mesh.visible = false;
    return mesh;
  }

  private material(vertexShader: string, fragmentShader: string, uniforms: ShaderMaterial["uniforms"]): ShaderMaterial {
    return new ShaderMaterial({
      glslVersion: GLSL3,
      vertexShader,
      fragmentShader,
      depthTest: false,
      depthWrite: false,
      uniforms: { uDot: HATCH_GAP, uFibre: { value: rgb(INK.white) }, ...uniforms },
    });
  }
}

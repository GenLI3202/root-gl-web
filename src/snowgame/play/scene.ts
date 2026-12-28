/** Everything there is to see, put together once: ground, wood, tracks, riders, things, sky. */
import {
  Color,
  InstancedBufferGeometry,
  LinearSRGBColorSpace,
  Matrix4,
  Mesh,
  PerspectiveCamera,
  Scene,
  Vector3,
  WebGLRenderer,
} from "three";
import type { Object3D, RawShaderMaterial } from "three";
import { loadPack } from "@/models/load";
import type { Model, ModelPack } from "@/models/load";
import { createHatchTexture, createNoiseTexture } from "@/world/render/textures";
import type { Figure } from "../body/present";
import { Pencil } from "../drawing/pencil";
import type { Line } from "../drawing/pencil";
import { Peaks } from "../drawing/peaks";
import { Forest, forestMaterial } from "../render/forest";
import { GroundMesh } from "../render/ground";
import { IceSheet } from "../render/icesheet";
import type { Sheet } from "../sim/ice";
import { ANEW, Props } from "../render/props";
import { Riders } from "../render/rider";
import type { Special } from "../render/rider";
import { Shade } from "../render/shade";
import { Signs } from "../render/signs";
import { SkyMesh, farMountains } from "../render/sky";
import { snowMaterial } from "../render/snow";
import { Spray } from "../render/spray";
import { Strips } from "../render/strips";
import { LAMPS, LAMP_FAR, createShared, setTones } from "../render/strokes";
import type { Shared } from "../render/strokes";
import { TONES, channels } from "../render/tones";
import type { Tones } from "../render/tones";
import { TrackMesh } from "../render/tracks";
import { LIFT } from "../sim/map";
import type { Item } from "../sim/course";
import type { Bend } from "../sim/poles";
import type { Rope } from "../sim/lift";
import type { Mountain } from "../sim/mountain";
import type { Prints } from "../sim/prints";
import type { Ride } from "../sim/ride";
import type { Wood } from "../sim/wood";
import type { Mark } from "./moments";
import { CHAIR } from "./chair";
import type { ChairRide } from "./chair";
import type { Vortex } from "../cave/vortex";
import type { V3 } from "../body/vec";
import type { CaveMesh } from "../render/cave";

/** The wood is sorted anew when the eye has moved this far, or turned this much */
const MOVED = 3;
const TURNED = 0.05;
export const PACK = "/models/snowgame.glb";

interface SceneOptions {
  calm: boolean;
  small: boolean;
}

/** The board where no rider stands on it: its middle, along its nose, to the toes, out of the deck */
export interface Loose {
  at: V3;
  nose: V3;
  toes: V3;
  deck: V3;
}

/** Something that floats before the whirl: where it is, and how it is turned */
export interface Afloat {
  at: V3;
  turn: (v: V3) => V3;
}

/** How the rider is drawn over the mountain when it is not simply on the board */
export interface Extra extends Special {
  board?: Loose;
  /** Snow in the air as it was at another moment */
  flakes?: Float32Array;
}

/** Still so much of half a turn away from where one looks: 1 … 0 */
function round(left: number): (v: V3) => V3 {
  const angle = Math.PI * left * left * (3 - 2 * left);
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  return ({ x, y, z }) => ({ x: x * c - z * s, y, z: x * s + z * c });
}

export class Mountainside {
  readonly renderer: WebGLRenderer;
  readonly camera = new PerspectiveCamera(60, 1, 0.3, 3200);
  readonly spray: Spray;
  private readonly scene = new Scene();
  readonly shared: Shared;
  private readonly ground: GroundMesh;
  readonly forest: Forest;
  private readonly tracks: TrackMesh;
  private readonly riders: Riders;
  /** Oneself, the day before; made when there is somebody to draw */
  private ghost: Riders | null = null;
  private readonly rider: Model;
  readonly props: Props;
  private readonly strips: Strips;
  private readonly sheet: IceSheet;
  private readonly marks: Signs;
  private readonly pencil: Pencil;
  readonly peaks: Peaks;
  private readonly sky: SkyMesh;
  private readonly shade: Shade;
  private readonly casters: Mesh[];
  /** The cave of this run and what is behind it, when there are caves at all */
  cave: CaveMesh | null = null;
  private vortex: Vortex | null = null;
  /** The marks last drawn; they go back with the tape */
  private prints: Prints | null = null;
  private readonly snowUnder = { y: 0, gx: 0, gz: 0 };
  /** Where the player was drawn last */
  placed: readonly [number, number, number] = [0, 0, 0];
  private sorted = { x: 1e9, z: 1e9, yaw: 9 };
  private high = 1;
  private readonly under = new Color();

  static async build(
    canvas: HTMLCanvasElement,
    mountain: Mountain,
    wood: Wood,
    rope: Rope,
    options: SceneOptions,
  ): Promise<Mountainside> {
    const [noise, pack] = await Promise.all([createNoiseTexture(), loadPack(PACK)]);
    return new Mountainside(canvas, mountain, wood, rope, options, pack, noise);
  }

  private constructor(
    canvas: HTMLCanvasElement,
    private readonly mountain: Mountain,
    wood: Wood,
    private readonly rope: Rope,
    options: SceneOptions,
    pack: ModelPack,
    noise: Awaited<ReturnType<typeof createNoiseTexture>>,
  ) {
    const renderer = new WebGLRenderer({
      canvas,
      antialias: true,
      stencil: true,
      powerPreference: "high-performance",
    });
    renderer.outputColorSpace = LinearSRGBColorSpace;
    renderer.autoClear = false;
    this.renderer = renderer;
    const shared = createShared(TONES.dawn);
    this.shared = shared;
    shared.tNoise.value = noise;
    const hatch = createHatchTexture();
    hatch.anisotropy = 8;
    shared.tHatch.value = hatch;

    const rider = pack.get("rider");
    if (!rider) throw new Error("the pack has no rider");
    this.ground = new GroundMesh(mountain, snowMaterial(shared, "ground"));
    const [bark, dark] = [forestMaterial(shared), forestMaterial(shared, true)];
    this.forest = new Forest(wood.trees, pack, bark, dark, options.small ? "small" : "wide");
    this.tracks = new TrackMesh(mountain, snowMaterial(shared, "track"));
    this.riders = new Riders(shared, rider);
    this.rider = rider;
    this.props = new Props(shared, pack, mountain, rope);
    this.strips = new Strips(shared, mountain);
    this.sheet = new IceSheet(shared, mountain);
    this.marks = new Signs(shared, mountain);
    this.spray = new Spray(shared, options.calm);
    this.sky = new SkyMesh(shared, TONES.dawn);
    this.pencil = new Pencil(shared.tNoise);
    this.peaks = new Peaks(shared);
    this.lamps();
    this.casters = [this.forest.shadow, ...this.props.shadows];
    this.scene.add(
      this.riders.group,
      ...this.props.meshes,
      this.forest.group,
      this.ground.group,
      farMountains(shared),
      this.sky.mesh,
      this.peaks.mesh,
      this.strips.mesh,
      this.sheet.mesh,
      this.marks.mesh,
      this.tracks.mesh,
      this.pencil.mesh,
      this.spray.group,
    );
    this.shade = new Shade(mountain, options.small ? 1024 : 1536);
  }

  /** Caves come with a part of the game of their own */
  open(cave: CaveMesh, vortex: Vortex): void {
    this.cave = cave;
    this.vortex = vortex;
    this.casters.push(cave.shadow);
    this.scene.add(cave.group, vortex.mesh);
    const { width, height } = this.renderer.domElement;
    vortex.size(width || 1, height || 1);
  }

  /** Something else that lives on the mountain */
  add(thing: Object3D): void {
    this.scene.add(thing);
  }

  /**
   * Draws everything there is once, also what only comes later in the day: the graphics card needs
   * a moment for each thing it has never drawn, and that moment should not be when the deer leaps.
   * What it draws is wiped away at once.
   */
  warm(): void {
    const { scene, renderer, camera } = this;
    const hidden: Object3D[] = [];
    const empty: InstancedBufferGeometry[] = [];
    scene.traverse((thing) => {
      if (!thing.visible) hidden.push(thing);
      if (!(thing instanceof Mesh)) return;
      const geometry: unknown = thing.geometry;
      if (geometry instanceof InstancedBufferGeometry && geometry.instanceCount === 0) empty.push(geometry);
    });
    for (const thing of hidden) thing.visible = !(thing instanceof Mesh) || thing.geometry.hasAttribute("position");
    for (const geometry of empty) geometry.instanceCount = 1;
    renderer.render(scene, camera);
    for (const thing of hidden) thing.visible = false;
    for (const geometry of empty) geometry.instanceCount = 0;
    renderer.clear();
  }

  setTones(tones: Tones): void {
    setTones(this.shared, tones);
    this.sky.setTones(tones);
    // Where two pieces of the ground meet, a hair of what lies under them can show: that is snow too
    const [r, g, b] = channels(tones.lit);
    this.renderer.setClearColor(this.under.setRGB(r, g, b), 1);
  }

  /** Draws the mountain's shadows for where the sun is now, round where the eye is */
  shadows(z = this.placed[2]): void {
    this.shade.moves(z);
    this.shade.draw(this.renderer, this.casters, this.shared);
  }

  /** The flags lean as they are met, and their shadows with them */
  bend(bent: ReadonlyMap<number, Bend>): void {
    for (const i of this.props.bend(bent)) {
      const { x, y, z } = this.props.poles[i];
      this.foot.set(x, y + 0.9, z);
      this.shade.patch(this.renderer, this.foot, (part) => [this.forest.casting(part), ...this.casters.slice(1)]);
    }
  }

  private readonly foot = new Vector3();

  /** The shadows have to be drawn again when the graphics card has forgotten everything */
  restore(): void {
    this.shadows();
  }

  size(width: number, height: number, ratio: number): void {
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(width, height, false);
    this.vortex?.size(width, height);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.high = height;
    // Sides that were out of the picture have no trees yet
    this.sorted.x = Infinity;
  }

  /** What lies on the snow, and from where it was looked at last */
  private items: readonly Item[] = [];
  private laidAt = 0;

  /** `anew`: other things than before, not the same ones with some taken away */
  lay(items: readonly Item[], anew = false): void {
    this.items = items;
    this.laidAt = this.placed[2];
    this.props.lay(items, this.laidAt);
    if (anew || !items.some((i) => i.taken)) this.strips.lay(items);
  }

  /** The ice that lies across the way */
  ice(sheets: readonly Sheet[]): void {
    this.sheet.lay(sheets);
  }

  /** What is good now and what makes one fall; `who`: where the board is drawn */
  signs(marks: readonly Mark[], who: { x: number; z: number; yaw: number }): void {
    this.marks.show(marks, who);
  }

  chairs(rope: Rope, time: number, own: ChairRide | null): void {
    this.props.chairs(rope, time, own && own.t < CHAIR.stand ? own.metres : null, this.camera.position);
  }

  /** Where the player is now; between two steps of the ride the picture lies between them too */
  place(figure: Figure, x: number, y: number, z: number, spin = 0): void {
    this.placed = [x, y, z];
    this.shared.uWho.value.set(x, y + 0.9, z);
    this.riders.clear();
    this.mountain.ground(x, z, this.snowUnder);
    this.riders.add(figure, x, y, z, this.snowUnder, 0, spin > 0 ? { turn: round(spin) } : {});
  }

  /** Somebody else on the piste */
  other(figure: Figure, ride: Ride, look: number): void {
    this.mountain.ground(ride.x, ride.z, this.snowUnder);
    this.riders.add(figure, ride.x, ride.y, ride.z, this.snowUnder, 1 + (look % 4));
  }

  /** Somebody will ride along: the sketch of them is made ready. True the first time */
  expect(): boolean {
    if (this.ghost) return false;
    this.ghost = new Riders(this.shared, this.rider, true);
    this.ghost.group.visible = false;
    this.scene.add(this.ghost.group);
    return true;
  }

  /** Oneself, the day before, as a faint sketch; null: not there */
  sketch(figure: Figure | null, x = 0, y = 0, z = 0): void {
    if (this.ghost) this.ghost.group.visible = figure !== null;
    if (!figure || !this.ghost) return;
    this.mountain.ground(x, z, this.snowUnder);
    this.ghost.clear();
    this.ghost.add(figure, x, y, z, this.snowUnder);
    this.ghost.done();
  }

  /** The towers' floodlights, for the night */
  private lamps(): void {
    // The nearest ones are enough: no light reaches from one half of the mountain to the other
    const [, , at] = this.placed;
    const near = [...this.rope.towers].sort((a, b) => Math.abs(a.z - at) - Math.abs(b.z - at)).slice(0, LAMPS);
    near.forEach(({ x, y, z }, i) => this.shared.uLamps.value[i].set(x, y + LIFT.high, z));
    this.shared.uLampFar.value = LAMP_FAR;
  }

  private eye(): void {
    const { camera, shared } = this;
    this.riders.done();
    shared.uEye.value.copy(camera.position);
    shared.uPix.value = (2 * Math.tan((camera.fov * Math.PI) / 360)) / this.high;
    this.sky.look(camera);
  }

  /**
   * The last picture, or a moment on the way to it. `morph`: how far the mountain has unfolded,
   * `ink`: how much of the real tracks still shows, `fit`: what has to lie in the shadow map
   */
  paint(to: { morph: number; ink: number; lines: readonly Line[]; fit: readonly Vector3[] }): void {
    const { camera, renderer, tracks } = this;
    this.eye();
    const { width, height } = renderer.domElement;
    const see = this.see.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const ratio = height / this.high;
    this.pencil.lay(to.lines, see, camera.position, width / ratio, this.high);
    tracks.mesh.material.uniforms.uInk.value = to.ink;
    tracks.mesh.visible = to.ink > 0;
    this.strips.mesh.visible = false;
    this.sheet.mesh.visible = false;
    this.marks.mesh.visible = false;
    this.spray.group.visible = false;
    this.riders.group.visible = to.morph < 0.3;
    this.peaks.mesh.visible = to.morph > 0.9;
    this.ground.spread(true);
    this.shade.draw(renderer, this.casters, this.shared, to.fit);
    renderer.clear();
    renderer.render(this.scene, camera);
  }

  /** The mountain as it is again, after the last picture */
  fold(): void {
    this.pencil.mesh.visible = false;
    this.peaks.mesh.visible = false;
    this.tracks.mesh.visible = true;
    this.tracks.mesh.material.uniforms.uInk.value = 1;
    this.spray.group.visible = true;
    this.sheet.mesh.visible = true;
    this.riders.group.visible = true;
    this.ground.spread(false);
    this.lamps();
    this.sorted.x = Infinity;
  }

  private readonly see = new Matrix4();

  /** The mountain with the rider somewhere on it, and over it as much of the whirl as is open */
  over(
    figure: Figure | null,
    at: { x: number; y: number; z: number },
    time: number,
    extra: Extra = {},
    dt = 0,
  ): void {
    const { board, flakes } = extra;
    this.shared.uTime.value = time;
    if (figure) this.put(figure, at, extra);
    else this.riders.clear();
    if (board) {
      this.mountain.ground(board.at.x, board.at.z, this.snowUnder);
      this.riders.board(board.at, board.nose, board.toes, board.deck, this.snowUnder);
    }
    if (this.prints) this.tracks.update(this.prints);
    if (flakes) this.spray.paste(flakes);
    else if (dt > 0) this.spray.drift(dt);
    this.eye();
    this.ground.look(this.camera.position);
    this.sort();
    this.whirl(false);
    this.renderer.clear();
    this.renderer.render(this.scene, this.camera);
  }

  /** Nothing but the whirl, and before it whoever falls */
  space(
    rider: (Special & { figure: Figure; x: number; y: number; z: number }) | null,
    board: Afloat | null,
    gear: { pack: Afloat; bubble: Afloat } | null = null,
  ): void {
    this.riders.clear();
    // No snow far and wide for a shadow to lie on
    const none = { y: -9000, gx: 0, gz: 0 };
    if (rider) this.riders.add(rider.figure, rider.x, rider.y, rider.z, none, 0, { ...rider, bare: true });
    if (board) {
      const way = (x: number, y: number, z: number): V3 => board.turn({ x, y, z });
      this.riders.board(board.at, way(1, 0, 0), way(0, 0, 1), way(0, 1, 0), none);
    }
    for (const name of ["pack", "bubble"] as const) {
      const one = gear?.[name];
      if (!one) continue;
      const way = (x: number, y: number, z: number): V3 => one.turn({ x, y, z });
      this.riders.loose(name, one.at, way(1, 0, 0), way(0, 1, 0), way(0, 0, 1));
    }
    this.eye();
    this.whirl(true);
    const others = this.scene.children.filter((o) => o !== this.riders.group && o !== this.vortex?.mesh);
    const seen = others.map((o) => o.visible);
    for (const o of others) o.visible = false;
    this.renderer.clear();
    this.renderer.render(this.scene, this.camera);
    others.forEach((o, i) => (o.visible = seen[i]));
  }

  private whirl(behind: boolean): void {
    if (!this.vortex) return;
    const { look, mesh } = this.vortex;
    mesh.visible = behind || (look.iris.value > 0 && look.veil.value > 0);
    this.vortex.layer(behind);
  }

  private put(figure: Figure, { x, y, z }: { x: number; y: number; z: number }, special: Special): void {
    this.placed = [x, y, z];
    this.shared.uWho.value.set(x, y + 0.9, z);
    this.riders.clear();
    this.mountain.ground(x, z, this.snowUnder);
    this.riders.add(figure, x, y, z, this.snowUnder, 0, special);
  }

  /** Chooses the trees anew when the eye has moved or turned enough */
  private sort(): void {
    const { camera } = this;
    const yaw = Math.atan2(-camera.matrixWorld.elements[8], -camera.matrixWorld.elements[10]);
    const moved = Math.hypot(camera.position.x - this.sorted.x, camera.position.z - this.sorted.z);
    if (moved <= MOVED && Math.abs(yaw - this.sorted.yaw) <= TURNED) return;
    this.sorted = { x: camera.position.x, z: camera.position.z, yaw };
    this.forest.look(camera.position, camera);
  }

  draw(ride: Ride, prints: Prints, time: number, dt: number): void {
    const { camera } = this;
    this.shared.uTime.value = time;
    this.eye();
    this.prints = prints;
    this.tracks.update(prints);
    if (dt > 0) this.spray.update(ride, camera.position, dt);
    if (Math.abs(this.placed[2] - this.laidAt) > ANEW) {
      this.laidAt = this.placed[2];
      this.props.lay(this.items, this.laidAt);
    }
    if (this.shade.moves(camera.position.z)) {
      this.shadows(camera.position.z);
      this.lamps();
    }
    this.ground.look(camera.position);
    this.sort();
    this.whirl(false);
    this.renderer.clear();
    this.renderer.render(this.scene, camera);
  }

  dispose(): void {
    this.shade.dispose();
    for (const thing of [this.scene, ...this.casters]) {
      thing.traverse((o) => {
        if (!(o instanceof Mesh)) return;
        o.geometry.dispose();
        (o.material as RawShaderMaterial).dispose();
      });
    }
    this.shared.tHatch.value?.dispose();
    this.shared.tNoise.value?.dispose();
    this.renderer.dispose();
  }
}

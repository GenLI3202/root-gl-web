/** The fire of the game: the sun with its corona, the hoop that burns, and the jets of the pack. */
import {
  BufferAttribute,
  BufferGeometry,
  type Camera,
  CircleGeometry,
  DoubleSide,
  GLSL3,
  Group,
  Matrix4,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  Vector4,
} from "three";
import { FLAT_ID, type IdAllocator, toonMaterial } from "./materials";
import { INK, rgb } from "./palette";
import { Rim } from "./rim";
import {
  CORONA_FRAGMENT,
  CORONA_VERTEX,
  JET_FRAGMENT,
  JET_VERTEX,
  RING_FIRE_FRAGMENT,
  RING_FIRE_VERTEX,
  SUN_FRAGMENT,
} from "./shaders/fire";
import { GBUFFER_VERTEX } from "./shaders/gbuffer";

/** Drawings of the fire a second. */
export const FIRE_RATE = 12;
/** How far the corona reaches over the edge of the sun, in its radii. */
const CORONA_REACH = 0.42;
/** Half the side of the corona's sheet, in radii of the sun. */
const CORONA_SHEET = 1.62;

/** Share of the hoop's tube that is drawn solid; the fire covers the rest. */
const RING_CORE = 0.6;

/** The universes the sun and its hoop can be painted for. */
export type SkyPaint = "home" | "ink" | "pixel" | "neon" | "scrap";

/** Five inks of a fire, from its torn edge to its heart. */
type Ramp = readonly [number, number, number, number, number];

const SUN_RAMP: Record<SkyPaint, Ramp> = {
  home: [INK.fireSeam, INK.orangeDeep, INK.orange, INK.yellow, INK.yellowPale],
  ink: [INK.inkBlack, INK.inkWash, INK.inkBlack, INK.inkMist, INK.inkSky],
  pixel: [INK.orangeDeep, INK.orange, INK.yellow, INK.pixelStar, INK.white],
  neon: [INK.neonNight, INK.neonViolet, INK.magenta, INK.cyan, INK.neonGlow],
  scrap: [INK.scrapLine, INK.orangeDeep, INK.scrapRed, INK.scrapMustard, INK.scrapCard],
};

const HOOP_RAMP: Record<SkyPaint, Ramp> = {
  home: [INK.fireSeam, INK.orangeDeep, INK.orange, INK.yellow, INK.yellowPale],
  ink: [INK.orangeDeep, INK.orangeDeep, INK.orange, INK.orange, INK.orange],
  pixel: [INK.pixelGrid, INK.cyan, INK.white, INK.white, INK.white],
  neon: [INK.neonNight, INK.orange, INK.yellow, INK.yellowPale, INK.white],
  scrap: [INK.scrapLine, INK.scrapTeal, INK.scrapTeal, INK.scrapCard, INK.scrapCard],
};

/** The ring inside the fire, the steel rim of a print, and whether there is a hole in it. */
const HOOP_RING: Record<SkyPaint, { ring: number; rim: number; hole: boolean }> = {
  home: { ring: INK.yellowPale, rim: INK.orangeDeep, hole: false },
  ink: { ring: INK.orange, rim: INK.orange, hole: true },
  pixel: { ring: INK.white, rim: INK.orangeDeep, hole: false },
  neon: { ring: INK.white, rim: INK.yellow, hole: false },
  scrap: { ring: INK.scrapCard, rim: INK.scrapRed, hole: false },
};

function paintRamp(material: ShaderMaterial, ramp: Ramp): void {
  ramp.forEach((color, i) => (material.uniforms.uRamp.value[i] as Vector3).copy(rgb(color)));
}

function fireMaterial(
  vertexShader: string,
  fragmentShader: string,
  uniforms: ShaderMaterial["uniforms"],
): ShaderMaterial {
  return new ShaderMaterial({
    glslVersion: GLSL3,
    vertexShader,
    fragmentShader,
    side: DoubleSide,
    uniforms: {
      uRamp: { value: Array.from({ length: 5 }, () => new Vector3()) },
      uTime: { value: 0 },
      ...uniforms,
    },
  });
}

/** Meshes that are thrown away together. */
abstract class Fire {
  readonly group = new Group();
  protected readonly meshes: Mesh[] = [];
  protected readonly fires: ShaderMaterial[] = [];

  /** Turns to the next drawing; call on the animation beat. */
  setBeat(beat: number): void {
    // A whole hour of beats keeps the noise far from where floats run out of digits
    const time = (beat % (FIRE_RATE * 3600)) / FIRE_RATE;
    for (const material of this.fires) material.uniforms.uTime.value = time;
  }

  dispose(): void {
    for (const mesh of this.meshes) {
      mesh.geometry.dispose();
      (mesh.material as ShaderMaterial).dispose();
    }
    this.group.removeFromParent();
  }

  protected add(mesh: Mesh): void {
    this.meshes.push(mesh);
    this.group.add(mesh);
  }
}

/** Loops of fire on the edge of the sun: where, how wide, how thick, how flattened. */
const LOOPS: readonly [number, number, number, number][] = [
  [2.35, 0.2, 0.055, 0.3],
  [0.62, 0.13, 0.04, 0.0],
  [4.3, 0.24, 0.05, 0.5],
  [5.5, 0.11, 0.035, 0.1],
];

/** The sun: a ball of boiling light, and a corona on a sheet that always faces the eye. */
export class Sun extends Fire {
  private readonly body: Mesh;
  private readonly corona: Mesh;
  private readonly eye = new Vector3();
  private readonly middle = new Vector3();

  constructor(private readonly radius: number) {
    super();
    const face = fireMaterial(GBUFFER_VERTEX, SUN_FRAGMENT, {
      uShrink: { value: 1 / radius },
    });
    this.body = new Mesh(new SphereGeometry(radius, 64, 40), face);
    const crown = fireMaterial(CORONA_VERTEX, CORONA_FRAGMENT, {
      uReach: { value: CORONA_REACH },
      uLoops: { value: LOOPS.map((loop) => new Vector4(...loop)) },
    });
    this.corona = new Mesh(new PlaneGeometry(CORONA_SHEET * 2, CORONA_SHEET * 2), crown);
    this.corona.frustumCulled = false;
    this.fires.push(face, crown);
    this.add(this.body);
    this.add(this.corona);
    this.setPaint("home");
  }

  /**
   * Turns the corona to the eye; call once per frame. Near a ball one sees less than half of
   * it: the sheet stands where the edge is seen, and is as wide as that edge.
   */
  face(camera: Camera): void {
    camera.getWorldPosition(this.eye);
    this.group.getWorldPosition(this.middle);
    const flat = (camera as { isOrthographicCamera?: boolean }).isOrthographicCamera === true;
    const toEye = this.eye.sub(this.middle);
    const share = flat ? 0 : Math.min(0.98, this.radius / Math.max(toEye.length(), 1e-3));
    toEye.normalize();
    this.corona.position.copy(toEye).multiplyScalar(this.radius * share);
    this.corona.scale.setScalar(this.radius * Math.sqrt(1 - share * share));
    if (flat) this.corona.quaternion.copy(camera.quaternion);
    else this.corona.lookAt(camera.getWorldPosition(this.middle));
  }

  /** Paints the sun the way a universe has it. */
  setPaint(paint: SkyPaint): void {
    for (const fire of this.fires) paintRamp(fire, SUN_RAMP[paint]);
  }
}

/** A strip round a ring: `turn` runs round it, `rise` across. */
function ringStrip(segments: number, rows: number): BufferGeometry {
  const turns = new Float32Array((segments + 1) * (rows + 1));
  const rises = new Float32Array(turns.length);
  const index: number[] = [];
  for (let i = 0; i <= segments; i++) {
    for (let k = 0; k <= rows; k++) {
      const at = i * (rows + 1) + k;
      turns[at] = (i / segments) * Math.PI * 2;
      rises[at] = k / rows;
      if (i < segments && k < rows) {
        index.push(at, at + rows + 1, at + 1, at + 1, at + rows + 1, at + rows + 2);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(turns.length * 3), 3));
  geometry.setAttribute("turn", new BufferAttribute(turns, 1));
  geometry.setAttribute("rise", new BufferAttribute(rises, 1));
  geometry.setIndex(index);
  return geometry;
}

/** The hoop: a ring of fire. Local z is the axis; the ball has to come from +z. */
export class FlameHoop extends Fire {
  /** The solid ring itself. */
  readonly ring: Mesh;
  /** The fire round it, outward and inward. */
  readonly tongues: Mesh[] = [];
  /** In the ink pool the hoop is the disc of a black hole: this is the hole inside it. */
  readonly hole: Mesh;
  /** The rim and the net that stand in for the fire in the print of a dunk. */
  readonly rim: Rim;
  private paint: SkyPaint = "home";
  private plain = false;
  private readonly lengths: number[] = [];

  constructor(ids: IdAllocator, radius: number, tube: number) {
    super();
    const id = ids.take();
    const glowing = toonMaterial({ color: INK.yellowPale, id, fire: true, group: "hoop" });
    this.ring = new Mesh(new TorusGeometry(radius, tube * RING_CORE, 12, 128), glowing);
    // Its ink outline tells the ring from the fire round it, and from the sun behind it
    this.add(this.ring);
    this.hole = new Mesh(
      new CircleGeometry(radius - tube * 0.5, 48),
      toonMaterial({ color: INK.inkBlack, id: ids.take(), lit: false, doubleSided: true }),
    );
    this.hole.visible = false;
    this.add(this.hole);
    this.rim = new Rim(ids, radius);
    this.group.add(this.rim.group);
    for (const side of [1, -1]) {
      const length = radius * (side > 0 ? 0.92 : 0.62);
      const material = fireMaterial(RING_FIRE_VERTEX, RING_FIRE_FRAGMENT, {
        uRadius: { value: radius },
        uLength: { value: length },
        uSide: { value: side },
      });
      const mesh = new Mesh(ringStrip(160, 2), material);
      mesh.frustumCulled = false;
      this.lengths.push(length);
      this.fires.push(material);
      this.tongues.push(mesh);
      this.add(mesh);
    }
    this.setPaint("home");
  }

  /** Points the axis of the hoop along `normal` and puts it at `center`. */
  place(center: Vector3, normal: Vector3): void {
    this.group.position.copy(center);
    this.group.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), normal.clone().normalize());
  }

  /** How much the hoop answers to being aimed at, 0..1: its flames reach out. */
  setHot(amount: number): void {
    this.setReach(1 + 0.55 * amount);
  }

  /** How far the flames reach, as a share of what they do at rest. */
  setReach(share: number): void {
    this.fires.forEach((fire, i) => {
      fire.uniforms.uLength.value = this.lengths[i] * share;
    });
  }

  /** Burns in the orange of home whatever the universe: the one thing a drained picture picks out. */
  setPlain(plain: boolean): void {
    if (plain === this.plain) return;
    this.plain = plain;
    for (const fire of this.fires) paintRamp(fire, HOOP_RAMP[plain ? "home" : this.paint]);
    const { uColor } = (this.ring.material as ShaderMaterial).uniforms;
    uColor.value.copy(rgb(plain ? INK.orange : HOOP_RING[this.paint].ring));
  }

  /** Puts the painted rim where the ring is, with a net `depth` of its length, or takes it away. */
  setPrinted(printed: boolean, depth = 1): void {
    this.rim.group.visible = printed;
    this.rim.setNet(depth);
  }

  dispose(): void {
    this.rim.dispose();
    super.dispose();
  }

  /** Paints the hoop the way a universe has it: the ring is the same ring everywhere. */
  setPaint(paint: SkyPaint): void {
    this.paint = paint;
    this.plain = false;
    const { ring, rim, hole } = HOOP_RING[paint];
    this.rim.setColor(rim);
    (this.ring.material as ShaderMaterial).uniforms.uColor.value.copy(rgb(ring));
    for (const fire of this.fires) paintRamp(fire, HOOP_RAMP[paint]);
    this.hole.visible = hole;
  }
}

/** A strip from the mouth of a jet to its tip. */
function jetStrip(rows: number): BufferGeometry {
  const rises = new Float32Array((rows + 1) * 2);
  const sides = new Float32Array(rises.length);
  const index: number[] = [];
  for (let k = 0; k <= rows; k++) {
    rises.set([k / rows, k / rows], k * 2);
    sides.set([-1, 1], k * 2);
    if (k < rows) index.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 2, k * 2 + 1, k * 2 + 3);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(rises.length * 3), 3));
  geometry.setAttribute("rise", new BufferAttribute(rises, 1));
  geometry.setAttribute("side", new BufferAttribute(sides, 1));
  geometry.setIndex(index);
  return geometry;
}

const JET_RAMP: Ramp = [INK.fireSeam, INK.orangeDeep, INK.orange, INK.yellow, INK.white];

/** The flame of one nozzle: it stands at the origin of its mesh and burns down local y. */
export class Jet {
  readonly mesh: Mesh;
  private readonly material: ShaderMaterial;

  constructor(seed: number, private readonly length: number, width: number) {
    this.material = fireMaterial(JET_VERTEX, JET_FRAGMENT, {
      uLength: { value: length },
      uWidth: { value: width },
      uSeed: { value: seed },
      uId: { value: FLAT_ID },
    });
    paintRamp(this.material, JET_RAMP);
    this.mesh = new Mesh(jetStrip(8), this.material);
    this.mesh.frustumCulled = false;
  }

  /** How hard it burns: 0 is out, 1 full thrust. */
  setPower(power: number): void {
    this.mesh.visible = power > 0.03;
    this.material.uniforms.uLength.value = this.length * Math.min(1.5, 0.25 + 0.75 * power);
  }

  setBeat(beat: number): void {
    this.material.uniforms.uTime.value = (beat % (FIRE_RATE * 3600)) / FIRE_RATE;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.material.dispose();
    this.mesh.removeFromParent();
  }
}

/** Rotation that turns local -y along `direction`, keeping x near `side`. */
export function jetTurn(direction: Vector3, side: Vector3, out: Matrix4): Matrix4 {
  const y = direction.clone().normalize().multiplyScalar(-1);
  const z = new Vector3().crossVectors(side, y).normalize();
  const x = new Vector3().crossVectors(y, z);
  return out.makeBasis(x, y, z);
}

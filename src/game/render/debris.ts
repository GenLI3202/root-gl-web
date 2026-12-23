/** Rocks and dust that give the empty space of the game its middle and near distance. */
import {
  BufferAttribute,
  BufferGeometry,
  type Camera,
  DoubleSide,
  GLSL3,
  Group,
  IcosahedronGeometry,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  type PerspectiveCamera,
  ShaderMaterial,
  Vector3,
  type WebGLRenderer,
} from "three";
import { BODIES, SUN_HOOP } from "../sim/system";
import type { Vec3 } from "../sim/types";
import { seeded } from "./bodies";
import type { SkyPaint } from "./fire";
import { ORDER_DUST } from "./lake";
import { type IdAllocator, modelMaterial } from "./materials";
import { INK, rgb, SPACE } from "./palette";
import { DUST_FRAGMENT, DUST_VERTEX, ROCK, ROCK_VERTEX } from "./shaders/debris";

/** Side of the box round the camera that dust and pebbles live in. */
export const BOX = 60;
/** No rock comes nearer to the hoop than this, measured from its ring. */
export const HOOP_CLEAR = 8;
/** Air between a rock and the space a planet passes through. */
const PLANET_CLEAR = 1;
/** Seconds the belt takes to go round the sun once: a body at 2.7 times Earth's distance. */
const BELT_PERIOD = 355;
/** The belt, between the orbits of Mars and Jupiter: where it begins and ends, half its height. */
const BELT = { from: 106.5, to: 121.5, half: 5.5 } as const;
/** Rocks at least this large get the finer shape. */
const LARGE = 0.85;

/** Half the breadth in pixels below which a rock is no cut-out of its own. */
const CARD_LEAST = 4.5;

/** One rock: where it is and how large. */
export interface Rock extends Vec3 {
  size: number;
}

/** Rocks near the start of the game, at the edges of its first view: x y z, size. */
export const START_ROCKS: readonly Rock[] = Object.freeze([
  { x: 34, y: 75.1, z: 47, size: 1.25 },
  { x: 61.1, y: 70, z: 34.1, size: 0.6 },
  { x: 52.1, y: 72.7, z: 49.6, size: 0.55 },
  { x: 51.8, y: 66.9, z: 5.7, size: 1.9 },
  { x: 10.6, y: 64.5, z: 25.9, size: 1.3 },
]);

/** The shell round the sun a planet stays in: its nearest and farthest reach. */
function shellOf(index: number): { from: number; to: number } | null {
  const { orbit, radius } = BODIES[index];
  if (!orbit) return null;
  return { from: orbit.a * (1 - orbit.e) - radius, to: orbit.a * (1 + orbit.e) + radius };
}

/** True when a rock at `p` touches neither the way to the hoop nor any planet, ever. */
export function isClear(p: Vec3, size: number): boolean {
  const { center, radius } = SUN_HOOP;
  const toHoop = Math.hypot(p.x - center.x, p.y - center.y, p.z - center.z);
  if (toHoop - size < radius + HOOP_CLEAR) return false;
  const r = Math.hypot(p.x, p.y, p.z);
  // Far above the plane no planet comes by
  if (Math.abs(p.y) - size > r * 0.35) return true;
  for (let i = 1; i < BODIES.length; i++) {
    const shell = shellOf(i);
    if (!shell) continue;
    if (r + size > shell.from - PLANET_CLEAR && r - size < shell.to + PLANET_CLEAR) return false;
  }
  return true;
}

/** The rocks of the belt at time 0, in loose crowds with thin stretches between them. */
export function beltRocks(count: number): Rock[] {
  const random = seeded(2707);
  const rocks: Rock[] = [];
  while (rocks.length < count) {
    const turn = random() * Math.PI * 2;
    const crowd = 0.55 + 0.3 * Math.sin(turn * 5 + 1) + 0.25 * Math.sin(turn * 11 + 4);
    const keep = random();
    const across = (random() + random()) / 2;
    const rise = random() + random() - 1;
    const size = 0.15 + 1.45 * random() ** 4.6;
    if (keep > crowd) continue;
    const r = BELT.from + (BELT.to - BELT.from) * across;
    const rock = { x: Math.cos(turn) * r, y: rise * BELT.half, z: Math.sin(turn) * r, size };
    if (isClear(rock, size)) rocks.push(rock);
  }
  return rocks;
}

/**
 * The speed the dust streams by at, from two places of the camera `dt` seconds apart, eased
 * from `out`, the speed so far. A leap (a cut, a move by hand) counts as standing still.
 */
export function streamSpeed(from: Vec3, to: Vec3, dt: number, out: Vector3): Vector3 {
  if (dt <= 0) return out;
  const x = (to.x - from.x) / dt;
  const y = (to.y - from.y) / dt;
  const z = (to.z - from.z) / dt;
  const speed = Math.hypot(x, y, z);
  if (speed > LEAP) return out.set(0, 0, 0);
  const k = 1 - Math.exp(-dt * 9);
  return out.set(out.x + (x - out.x) * k, out.y + (y - out.y) * k, out.z + (z - out.z) * k);
}

const LEAP = 160;

interface Crater {
  at: Vector3;
  reach: number;
}

/** Unit vector in a random direction. */
function direction(random: () => number): Vector3 {
  const y = random() * 2 - 1;
  const a = random() * Math.PI * 2;
  const r = Math.sqrt(1 - y * y);
  return new Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
}

/**
 * A rock: a ball cut by planes, so it has faces and corners, and dug out by craters. `relief`
 * holds how open to the sky a corner is, how sharp a ridge it is on, and its share of the paint.
 */
export function rockGeometry(seed: number, detail: number, craters: number): BufferGeometry {
  const random = seeded(seed);
  const cuts = Array.from({ length: 13 }, () => ({
    n: direction(random),
    d: 0.66 + 0.26 * random(),
  }));
  const pits: Crater[] = Array.from({ length: craters }, () => ({
    at: direction(random),
    reach: 0.32 + 0.3 * random(),
  }));
  const geometry = new IcosahedronGeometry(1, detail);
  const position = geometry.getAttribute("position");
  const relief = new Float32Array(position.count * 3);
  const p = new Vector3();
  for (let i = 0; i < position.count; i++) {
    p.fromBufferAttribute(position, i).normalize();
    let r = 1;
    for (const { n, d } of cuts) {
      const along = p.dot(n);
      if (along > 0.05) r = Math.min(r, d / along);
    }
    let open = 1;
    let ridge = 0;
    for (const { at, reach } of pits) {
      const far = p.angleTo(at) / reach;
      if (far > 1.35) continue;
      if (far < 0.8) {
        r -= 0.4 * reach * (1 - far * far);
        open = 0.5 + 0.4 * far * far;
      } else {
        const lip = 1 - Math.abs(far - 1.05) / 0.3;
        r += 0.12 * reach * lip;
        ridge = Math.max(ridge, 0.75 * lip);
      }
    }
    relief.set([open, ridge, open < 1 ? 0.8 : 0.94 + 0.12 * random()], i * 3);
    position.setXYZ(i, p.x * r, p.y * r, p.z * r);
  }
  geometry.setAttribute("relief", new BufferAttribute(relief, 3));
  geometry.computeVertexNormals();
  geometry.deleteAttribute("uv");
  return geometry;
}

const STONES = [SPACE.rockWarm, SPACE.rockMauve, SPACE.rockSlate].map(rgb);

/** Gives every rock its tumble, its proportions and its stone. */
function instances(
  shape: BufferGeometry,
  rocks: readonly (Rock & { kind: number })[],
  seed: number,
): InstancedBufferGeometry {
  const random = seeded(seed);
  const geometry = new InstancedBufferGeometry();
  for (const name of ["position", "normal", "relief"]) {
    geometry.setAttribute(name, shape.getAttribute(name));
  }
  const place = new Float32Array(rocks.length * 4);
  const spin = new Float32Array(rocks.length * 4);
  const build = new Float32Array(rocks.length * 4);
  const paint = new Float32Array(rocks.length * 3);
  rocks.forEach((rock, i) => {
    const axis = direction(random);
    const stone = STONES[Math.floor(random() * STONES.length)];
    const shade = 0.86 + 0.26 * random();
    place.set([rock.x, rock.y, rock.z, rock.size], i * 4);
    spin.set([axis.x, axis.y, axis.z, random()], i * 4);
    const long = 0.85 + 0.45 * random();
    const flat = 0.62 + 0.4 * random();
    build.set([long, flat, 0.8 + 0.3 * random(), rock.kind], i * 4);
    paint.set([stone.x * shade, stone.y * shade, stone.z * shade], i * 3);
  });
  geometry.setAttribute("place", new InstancedBufferAttribute(place, 4));
  geometry.setAttribute("spin", new InstancedBufferAttribute(spin, 4));
  geometry.setAttribute("build", new InstancedBufferAttribute(build, 4));
  geometry.setAttribute("paint", new InstancedBufferAttribute(paint, 3));
  geometry.instanceCount = rocks.length;
  return geometry;
}

/** Everything small that drifts through the system: the belt, rocks at the start, dust. */
export class Debris {
  readonly group = new Group();
  private readonly meshes: Mesh<InstancedBufferGeometry, ShaderMaterial>[] = [];
  private readonly time = { value: 0 };
  private readonly turn = { value: 0 };
  private readonly motion = { value: new Vector3() };
  private readonly hair = { value: 0.001 };
  private readonly aiming = { value: 0 };
  private readonly loose = { value: 1 };
  private readonly least = { value: 0 };
  private dust: Mesh | null = null;
  private readonly eye = new Vector3();
  private readonly before = new Vector3();
  private passed = 0;

  constructor(ids: IdAllocator, private readonly reduced: boolean) {
    const small = innerWidth < 820;
    this.addRocks(ids, small);
    this.addDust(small ? 90 : 210);
  }

  /**
   * Puts the rocks where they are at simulation time `t`; `dt` seconds of real time passed.
   * While a ball is in play (`inPlay`) the line of sight is kept clear.
   */
  update(t: number, dt: number, inPlay: boolean): void {
    this.aiming.value += ((inPlay ? 1 : 0) - this.aiming.value) * (1 - Math.exp(-dt * 8));
    this.passed += dt;
    this.time.value = this.reduced ? t * 0.3 : t;
    this.turn.value = ((t / BELT_PERIOD) % 1) * Math.PI * 2;
  }

  /** Leaves out the smallest rocks where every solid thing gets a rim of card. */
  setPaint(paint: SkyPaint): void {
    this.least.value = paint === "scrap" ? CARD_LEAST * (innerWidth < 820 ? 1.5 : 1) : 0;
  }

  /** Takes away or brings back what floats round the camera itself: the dust and the pebbles. */
  setLoose(loose: boolean): void {
    this.loose.value = loose ? 1 : 0;
    if (this.dust) this.dust.visible = loose;
  }

  dispose(): void {
    for (const mesh of this.meshes) {
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
    this.group.removeFromParent();
  }

  private add(geometry: InstancedBufferGeometry, material: ShaderMaterial): Mesh {
    const mesh = new Mesh(geometry, material);
    mesh.frustumCulled = false;
    this.meshes.push(mesh);
    this.group.add(mesh);
    return mesh;
  }

  private addRocks(ids: IdAllocator, small: boolean): void {
    const random = seeded(918);
    const belt = beltRocks(small ? 190 : 420).map((rock) => ({ ...rock, kind: ROCK.belt }));
    const near = START_ROCKS.map((rock) => ({ ...rock, kind: ROCK.fixed }));
    const pebbles = Array.from({ length: small ? 14 : 34 }, () => ({
      x: random(),
      y: random(),
      z: random(),
      size: 0.035 + 0.12 * random() ** 3,
      kind: ROCK.pebble,
    }));
    const large = [...near, ...belt.filter((rock) => rock.size >= LARGE)];
    const rest = [...pebbles, ...belt.filter((rock) => rock.size < LARGE)];
    const sets = [
      { shape: rockGeometry(31, 3, 6), rocks: large.filter((_, i) => i % 2 === 0) },
      { shape: rockGeometry(77, 3, 4), rocks: large.filter((_, i) => i % 2 === 1) },
      { shape: rockGeometry(12, 1, 1), rocks: rest },
    ];
    sets.forEach(({ shape, rocks }, i) => {
      const material = modelMaterial({ id: ids.take(), sunLight: 0.6, hatch: [0.3, 1, 0.2, 1] });
      material.vertexShader = ROCK_VERTEX;
      material.vertexColors = false;
      material.uniforms.uTime = this.time;
      material.uniforms.uTurn = this.turn;
      material.uniforms.uBox = { value: BOX };
      material.uniforms.uAiming = this.aiming;
      material.uniforms.uLoose = this.loose;
      material.uniforms.uHair = this.hair;
      material.uniforms.uLeast = this.least;
      material.uniforms.uNight = { value: rgb(INK.night) };
      this.add(instances(shape, rocks, 400 + i), material);
    });
  }

  private addDust(count: number): void {
    const random = seeded(606);
    const geometry = new InstancedBufferGeometry();
    const corners = new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]);
    geometry.setAttribute("position", new BufferAttribute(corners, 3));
    geometry.setIndex([0, 1, 2, 2, 1, 3]);
    const place = Float32Array.from({ length: count * 4 }, random);
    geometry.setAttribute("place", new InstancedBufferAttribute(place, 4));
    geometry.instanceCount = count;
    const material = new ShaderMaterial({
      glslVersion: GLSL3,
      vertexShader: DUST_VERTEX,
      fragmentShader: DUST_FRAGMENT,
      side: DoubleSide,
      depthWrite: false,
      uniforms: {
        uMotion: this.motion,
        uBox: { value: BOX },
        uTime: this.time,
        uHair: this.hair,
        uColor: { value: rgb(INK.cream) },
      },
    });
    const dust = this.add(geometry, material);
    this.dust = dust;
    // Under everything solid, so no stroke ever crosses the figure
    dust.renderOrder = ORDER_DUST;
    dust.onBeforeRender = (renderer, _scene, camera) => {
      this.watch(renderer, camera);
      material.uniformsNeedUpdate = true;
    };
  }

  /** Reads the flight off the camera: how fast it moves, and how wide a pixel is at distance 1. */
  private watch(renderer: WebGLRenderer, camera: Camera): void {
    camera.getWorldPosition(this.eye);
    if (this.passed > 0) {
      if (this.reduced) this.motion.value.set(0, 0, 0);
      else streamSpeed(this.before, this.eye, this.passed, this.motion.value);
      this.before.copy(this.eye);
      this.passed = 0;
    }
    const lens = camera as PerspectiveCamera;
    const tall = renderer.getRenderTarget()?.height ?? innerHeight;
    this.hair.value = lens.isPerspectiveCamera
      ? (2 * Math.tan((lens.fov * Math.PI) / 360)) / tall
      : 0;
  }
}

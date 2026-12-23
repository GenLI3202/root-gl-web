import {
  BufferAttribute,
  BufferGeometry,
  CapsuleGeometry,
  Group,
  InstancedMesh,
  LineLoop,
  Matrix4,
  Mesh,
  type Scene,
  type ShaderMaterial,
  SphereGeometry,
  Vector3,
} from "three";
import { Planet, PLANET_PAINT } from "../render/bodies";
import { Debris } from "../render/debris";
import type { SkyPaint } from "../render/fire";
import { mirrorPath } from "../render/glass";
import { Giant } from "../render/giant";
import { Lake } from "../render/lake";
import { FLAT_ID, ghostMaterial, type IdAllocator, toonMaterial } from "../render/materials";
import { INK, rgb } from "../render/palette";
import { LAYER_GHOST } from "../render/pipeline";
import { orbitPosition } from "../sim/kepler";
import { BODIES, BODY_COUNT, bodyPosition } from "../sim/system";
import type { Vec3 } from "../sim/types";
import { Sets } from "./sets/sets";
import { MARK_DOTS } from "./solver-story";

const ORBIT_POINTS = 160;
const PREDICTION_DOTS = 90;
const ECHO_DOTS = 70;
/** Dots of one flight the solver tried, and how many such flights are drawn at once. */
const TRIAL_DOTS = 44;
const TRIAL_LINES = 6;

/** Centre of the lake that hangs over the system, its radius, and how deep its surface reaches. */
export const LAKE = { x: 0, y: 150, z: 0, radius: 40 } as const;

interface OrbitLine {
  line: LineLoop;
  base: Float32Array;
  attribute: BufferAttribute;
  /** Seconds since the string was plucked; negative when at rest. */
  ringing: number;
  /** Index of the point nearest the planet when it was plucked. */
  origin: number;
  /** How far the string swings, in units: a pluck swings it wide, a bounce a little. */
  swing: number;
}

/** The point of an orbit line nearest to somewhere. */
export interface StringPoint {
  /** Body whose orbit it is; 0 when there is none. */
  body: number;
  index: number;
  distance: number;
}

const STRING_COLOR = 0x6f5bd6;
const STRING_RGB = rgb(STRING_COLOR);
const STRING_LIT_RGB = rgb(0xf4ecd8);

/**
 * Everything in the sky that is not the sun: nine planets on their orbit lines, the lake
 * overhead, the pencil line of a throw being aimed and the echoes of throws that missed.
 */
export class Sky {
  /** Planets and orbit lines still in the sky; the ball is lifted out of this group. */
  readonly group = new Group();
  readonly planets: Planet[] = [];
  readonly lake: Group;
  private readonly water: Lake;
  private readonly debris: Debris;
  private readonly giant = new Giant();
  /** What stands round the room of play past the doors. */
  readonly sets: Sets;
  private readonly orbits: OrbitLine[] = [];
  private readonly prediction: InstancedMesh;
  private readonly echoes: InstancedMesh[] = [];
  /** The player's own echo: a line-only body that flies a stretch of the past once more. */
  private readonly ghostBody: Mesh;
  private readonly trials: InstancedMesh;
  private readonly marks: InstancedMesh;
  private readonly materials: ShaderMaterial[] = [];
  private readonly matrix = new Matrix4();
  private readonly point: Vec3 = { x: 0, y: 0, z: 0 };
  private readonly echoPaths: (Float32Array | undefined)[] = [];
  private echoNext = 0;
  private litString = 0;
  echoCount = 0;

  constructor(private readonly scene: Scene, ids: IdAllocator, reduced = false) {
    scene.add(this.group);
    for (let i = 1; i < BODY_COUNT; i++) {
      const body = BODIES[i];
      const planet = new Planet(ids, PLANET_PAINT[body.id] ?? PLANET_PAINT.saturn);
      planet.group.scale.setScalar(body.radius);
      // Tilt after spin: the axis keeps its lean while the planet turns about it
      planet.group.rotation.order = "ZYX";
      this.group.add(planet.group);
      this.planets.push(planet);
      this.orbits.push(this.makeOrbit(i));
    }

    this.debris = new Debris(ids, reduced);
    this.sets = new Sets(reduced);
    this.group.add(this.debris.group, this.giant.mesh, this.sets.group);
    this.water = new Lake(LAKE.radius, reduced);
    this.lake = this.water.group;
    this.lake.position.set(LAKE.x, LAKE.y, LAKE.z);
    scene.add(this.lake);

    const dotMaterial = toonMaterial({ color: INK.cream, id: FLAT_ID, lit: false });
    this.materials.push(dotMaterial);
    this.prediction = new InstancedMesh(new SphereGeometry(1, 8, 6), dotMaterial, PREDICTION_DOTS);
    this.prediction.frustumCulled = false;
    this.prediction.count = 0;
    scene.add(this.prediction);

    // The flights the solver tried: the same dots, thinner, in the violet of the orbit lines
    const trialMaterial = toonMaterial({ color: INK.violetLight, id: FLAT_ID, lit: false });
    this.materials.push(trialMaterial);
    this.trials = new InstancedMesh(this.prediction.geometry, trialMaterial, TRIAL_DOTS * TRIAL_LINES);
    this.trials.frustumCulled = false;
    this.trials.count = 0;
    scene.add(this.trials);
    // The marks of what the solver's show tells, in the orange of its panel
    const markMaterial = toonMaterial({ color: INK.orange, id: FLAT_ID, lit: false });
    this.materials.push(markMaterial);
    this.marks = new InstancedMesh(this.prediction.geometry, markMaterial, MARK_DOTS);
    this.marks.frustumCulled = false;
    this.marks.count = 0;
    scene.add(this.marks);

    const ghostBodyMaterial = ghostMaterial(INK.yellowPale, ids.take());
    this.materials.push(ghostBodyMaterial);
    this.ghostBody = new Mesh(new CapsuleGeometry(0.8, 1.6, 4, 10), ghostBodyMaterial);
    this.ghostBody.visible = false;
    this.ghostBody.layers.set(LAYER_GHOST);
    scene.add(this.ghostBody);

    for (const color of [INK.cyan, INK.magenta, INK.yellowPale]) {
      const material = ghostMaterial(color, ids.take());
      this.materials.push(material);
      const echo = new InstancedMesh(this.prediction.geometry, material, ECHO_DOTS);
      echo.frustumCulled = false;
      echo.count = 0;
      echo.layers.set(LAYER_GHOST);
      scene.add(echo);
      this.echoes.push(echo);
    }
  }

  /**
   * Places every planet for simulation time `t`. `ballBody` (0 for none) is drawn at `ballAt`
   * with radius `ballRadius` and taken out of the group the prints hide.
   */
  update(t: number, dt: number, ballBody: number, ballAt: Vec3, ballRadius: number): void {
    this.water.update(dt);
    this.debris.update(t, dt, ballBody > 0);
    for (let i = 1; i < BODY_COUNT; i++) {
      const drawn = this.planets[i - 1];
      const planet = drawn.group;
      const body = BODIES[i];
      const isBall = i === ballBody;
      drawn.setRole(isBall ? "ball" : "planet");
      if (isBall && planet.parent === this.group) this.scene.add(planet);
      if (!isBall && planet.parent !== this.group) this.group.add(planet);
      if (isBall) {
        planet.position.set(ballAt.x, ballAt.y, ballAt.z);
        planet.scale.setScalar(ballRadius);
      } else {
        bodyPosition(i, t, this.point);
        planet.position.set(this.point.x, this.point.y, this.point.z);
        planet.scale.setScalar(body.radius);
      }
      planet.rotation.set(0, body.spin * t, body.tilt);
      drawn.turn(t);
    }
    for (const orbit of this.orbits) this.ring(orbit, dt);
  }

  /** Draws what hangs in space the way a universe has it. */
  setUniverse(universe: SkyPaint): void {
    this.water.setPaint(universe);
    this.giant.setPaint(universe);
    this.sets.setUniverse(universe);
    this.debris.setPaint(universe);
  }

  /** Clears the set for the picture of a dunk: nothing floats before the lens or looms behind. */
  setStaged(staged: boolean): void {
    this.debris.setLoose(!staged);
    this.giant.setAway(staged);
    this.sets.setStaged(staged);
  }

  /** Sets the orbit line of `body` ringing like a plucked string, from where the planet was. */
  pluckString(body: number, t: number): void {
    const orbit = this.orbits[body - 1];
    if (!orbit) return;
    bodyPosition(body, t, this.point);
    let best = 0;
    let bestD = Infinity;
    for (let k = 0; k < ORBIT_POINTS; k++) {
      const dx = orbit.base[k * 3] - this.point.x;
      const dy = orbit.base[k * 3 + 1] - this.point.y;
      const dz = orbit.base[k * 3 + 2] - this.point.z;
      const d = dx * dx + dy * dy + dz * dz;
      if (d < bestD) {
        bestD = d;
        best = k;
      }
    }
    orbit.origin = best;
    orbit.ringing = 0;
    orbit.swing = 3.2;
  }

  /** The point of any orbit line nearest `at`, written to `out`. */
  nearestString(at: Vec3, out: Vector3, found: StringPoint): StringPoint {
    found.body = 0;
    found.index = 0;
    let bestD = Infinity;
    for (let i = 0; i < this.orbits.length; i++) {
      const base = this.orbits[i].base;
      for (let k = 0; k < ORBIT_POINTS; k++) {
        const dx = base[k * 3] - at.x;
        const dy = base[k * 3 + 1] - at.y;
        const dz = base[k * 3 + 2] - at.z;
        const d = dx * dx + dy * dy + dz * dz;
        if (d < bestD) {
          bestD = d;
          found.body = i + 1;
          found.index = k;
        }
      }
    }
    found.distance = Math.sqrt(bestD);
    if (found.body > 0) {
      const base = this.orbits[found.body - 1].base;
      out.set(base[found.index * 3], base[found.index * 3 + 1], base[found.index * 3 + 2]);
    }
    return found;
  }

  /** A ball struck the orbit line of `body` at point `index`: a smaller wave than a pluck. */
  strikeString(body: number, index: number): void {
    const orbit = this.orbits[body - 1];
    if (!orbit) return;
    orbit.origin = index;
    orbit.ringing = 0;
    orbit.swing = 1.5;
  }

  /** Draws the orbit line of `body` bright, as the string within reach; 0 lights none. */
  lightString(body: number): void {
    if (body === this.litString) return;
    this.litString = body;
    for (let i = 0; i < this.orbits.length; i++) {
      const material = this.orbits[i].line.material as ShaderMaterial;
      (material.uniforms.uColor.value as Vector3).copy(i + 1 === body ? STRING_LIT_RGB : STRING_RGB);
    }
  }

  /**
   * Draws the pencil line of a throw from prediction samples (x y z per sample). `eye` is where
   * the camera stands: dots grow with distance, so the line keeps its weight on screen.
   */
  showPrediction(points: Float32Array, count: number, weight: number, scoring: boolean, eye: Vector3): void {
    const n = Math.min(PREDICTION_DOTS, count);
    const material = this.prediction.material as ShaderMaterial;
    (material.uniforms.uColor.value as Vector3).copy(SCORING[scoring ? 1 : 0]);
    for (let i = 0; i < n; i++) {
      const k = Math.floor((i / Math.max(1, n - 1)) * (count - 1)) * 3;
      // Dashes: two dots, one gap
      const s = i % 3 === 2 ? 0 : weight * dotSize(points, k, eye);
      this.matrix.makeScale(s, s, s).setPosition(points[k], points[k + 1], points[k + 2]);
      this.prediction.setMatrixAt(i, this.matrix);
    }
    this.prediction.count = n;
    this.prediction.instanceMatrix.needsUpdate = true;
    mirrorPath(points, count, scoring);
  }

  hidePrediction(): void {
    this.prediction.count = 0;
    mirrorPath([], 0, false);
  }

  /**
   * Draws the flights the solver tried: the first `shown` whole, the next one as far as `grow`
   * (0..1) of its way. The last flight is the throw itself and is drawn as the line of a throw
   * that goes in; the ones before it are thin, the older the thinner.
   */
  showTrials(
    flights: readonly { points: Float32Array; count: number }[],
    shown: number,
    grow: number,
    eye: Vector3,
  ): void {
    const last = flights.length - 1;
    let used = 0;
    let final = 0;
    for (let f = 0; f < flights.length && f < TRIAL_LINES + 1; f++) {
      const part = f < shown ? 1 : f === shown ? grow : 0;
      if (part <= 0) break;
      const flight = flights[f];
      if (f === last) {
        final = Math.max(2, Math.floor(flight.count * part));
        this.showPrediction(flight.points, final, 1, true, eye);
        break;
      }
      if (f >= TRIAL_LINES) continue;
      const weight = 0.42 + 0.3 * ((f + 1) / Math.max(1, last));
      const n = Math.max(1, Math.floor(TRIAL_DOTS * part));
      for (let i = 0; i < n; i++) {
        const k = Math.floor((i / (TRIAL_DOTS - 1)) * (flight.count - 1)) * 3;
        const s = i % 2 === 1 ? 0 : weight * dotSize(flight.points, k, eye);
        this.matrix.makeScale(s, s, s).setPosition(flight.points[k], flight.points[k + 1], flight.points[k + 2]);
        this.trials.setMatrixAt(used++, this.matrix);
      }
    }
    if (final === 0) this.hidePrediction();
    this.trials.count = used;
    this.trials.instanceMatrix.needsUpdate = true;
  }

  hideTrials(): void {
    this.trials.count = 0;
    this.marks.count = 0;
  }

  /** Dots at `count` places of `points`, x y z each: the marks of the solver's show. */
  showMarks(points: Float32Array, count: number, eye: Vector3): void {
    const n = Math.min(count, MARK_DOTS);
    for (let i = 0; i < n; i++) {
      const s = 0.8 * dotSize(points, i * 3, eye);
      this.matrix.makeScale(s, s, s).setPosition(points[i * 3], points[i * 3 + 1], points[i * 3 + 2]);
      this.marks.setMatrixAt(i, this.matrix);
    }
    this.marks.count = n;
    this.marks.instanceMatrix.needsUpdate = true;
  }

  /** Shows the player's own echo at a place, or puts it away. */
  setGhost(at: { x: number; y: number; z: number } | null): void {
    this.ghostBody.visible = at !== null;
    if (at) this.ghostBody.position.set(at.x, at.y, at.z);
  }

  /** Leaves the path of a missed throw in the sky as a line-only echo. */
  addEcho(path: ArrayLike<number>): void {
    const count = Math.floor(path.length / 3);
    if (count < 2) return;
    const slot = this.echoNext;
    this.echoNext = (this.echoNext + 1) % this.echoes.length;
    const n = Math.min(ECHO_DOTS, count);
    const samples = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const k = Math.floor((i / Math.max(1, n - 1)) * (count - 1)) * 3;
      samples.set([path[k], path[k + 1], path[k + 2]], i * 3);
    }
    this.echoPaths[slot] = samples;
    this.echoes[slot].count = n;
    this.echoCount = Math.min(this.echoes.length, this.echoCount + 1);
  }

  /** Sizes the dots of every echo for a camera at `eye`; call once a frame while echoes hang. */
  faceEchoes(eye: Vector3): void {
    for (let slot = 0; slot < this.echoes.length; slot++) {
      const samples = this.echoPaths[slot];
      if (!samples) continue;
      const echo = this.echoes[slot];
      for (let i = 0; i < echo.count; i++) {
        const s = 1.3 * dotSize(samples, i * 3, eye);
        this.matrix.makeScale(s, s, s).setPosition(samples[i * 3], samples[i * 3 + 1], samples[i * 3 + 2]);
        echo.setMatrixAt(i, this.matrix);
      }
      echo.instanceMatrix.needsUpdate = true;
    }
  }

  dispose(): void {
    for (const planet of this.planets) planet.dispose();
    for (const orbit of this.orbits) {
      orbit.line.geometry.dispose();
      orbit.line.removeFromParent();
    }
    for (const material of this.materials) material.dispose();
    this.prediction.geometry.dispose();
    this.prediction.removeFromParent();
    for (const echo of this.echoes) echo.removeFromParent();
    this.ghostBody.geometry.dispose();
    this.ghostBody.removeFromParent();
    this.trials.removeFromParent();
    this.water.dispose();
    this.debris.dispose();
    this.giant.dispose();
    this.sets.dispose();
    this.group.removeFromParent();
  }

  private makeOrbit(index: number): OrbitLine {
    const orbit = BODIES[index].orbit;
    const base = new Float32Array(ORBIT_POINTS * 3);
    if (orbit !== null) {
      for (let k = 0; k < ORBIT_POINTS; k++) {
        orbitPosition(orbit, (k / ORBIT_POINTS) * orbit.period, this.point);
        base.set([this.point.x, this.point.y, this.point.z], k * 3);
      }
    }
    const attribute = new BufferAttribute(base.slice(), 3);
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", attribute);
    const material = toonMaterial({ color: STRING_COLOR, id: FLAT_ID, lit: false });
    this.materials.push(material);
    const line = new LineLoop(geometry, material);
    line.frustumCulled = false;
    this.group.add(line);
    return { line, base, attribute, ringing: -1, origin: 0, swing: 3.2 };
  }

  /** A travelling, dying wave along the orbit line, strongest where it was plucked. */
  private ring(orbit: OrbitLine, dt: number): void {
    if (orbit.ringing < 0) return;
    orbit.ringing += dt;
    const life = 1.6;
    const done = orbit.ringing >= life;
    const array = orbit.attribute.array as Float32Array;
    const decay = Math.exp(-orbit.ringing * 3.2);
    for (let k = 0; k < ORBIT_POINTS; k++) {
      let away = Math.abs(k - orbit.origin);
      away = Math.min(away, ORBIT_POINTS - away);
      const reach = Math.exp(-away / (10 + orbit.ringing * 60));
      const wave = Math.sin(away * 0.9 - orbit.ringing * 38) * decay * reach;
      const amount = done ? 0 : wave * orbit.swing;
      array[k * 3] = orbit.base[k * 3];
      array[k * 3 + 1] = orbit.base[k * 3 + 1] + amount;
      array[k * 3 + 2] = orbit.base[k * 3 + 2];
    }
    orbit.attribute.needsUpdate = true;
    if (done) orbit.ringing = -1;
  }
}

const SCORING = [new Vector3(0.96, 0.93, 0.85), new Vector3(1.0, 0.84, 0.12)];

/** Radius of a dot at sample `k` of `points` that looks the same size from any distance. */
function dotSize(points: ArrayLike<number>, k: number, eye: Vector3): number {
  const distance = Math.hypot(points[k] - eye.x, points[k + 1] - eye.y, points[k + 2] - eye.z);
  return Math.max(0.06, distance * 0.0042);
}

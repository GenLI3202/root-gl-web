/** Snow thrown up by the edge, and the thin strokes of wind at speed. */
import {
  BufferAttribute,
  DoubleSide,
  DynamicDrawUsage,
  GLSL3,
  Group,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  RawShaderMaterial,
} from "three";
import type { Vector3 } from "three";
import { random } from "../sim/noise";
import type { Ride } from "../sim/ride";
import type { Stance } from "../sim/riding";
import { STROKES } from "./strokes";
import type { Shared } from "./strokes";

const FLAKES = 860;
const WINDS = 60;
/** Grains a cut edge throws up for every metre */
const TRAIL = 24;
/** So many of the strokes of wind run right over the snow */
const LOW = 0.4;

const FLAKE_VERTEX = /* glsl */ `
precision highp float;
in vec3 position;
in vec4 flake;
in vec2 life;
uniform mat4 viewMatrix, projectionMatrix;
out vec2 vAt;
out vec2 vLife;
out vec3 vP;
void main() {
  vec4 eye = viewMatrix * vec4(flake.xyz, 1.0);
  eye.xy += position.xy * flake.w;
  vAt = position.xy;
  vLife = life;
  vP = flake.xyz;
  gl_Position = projectionMatrix * eye;
}
`;

const FLAKE_FRAGMENT = /* glsl */ `
${STROKES}
in vec2 vAt;
in vec2 vLife;
in vec3 vP;
out vec4 colour;
void main() {
  float grain = texture(tNoise, vAt * 0.21 + vLife.y).a - 0.5;
  float r = length(vAt) + grain * 0.7;
  float a = (1.0 - smoothstep(0.55, 0.95, r)) * vLife.x;
  if (a < 0.02) discard;
  // Lit from the sun's side, blue on the other
  float lit = smoothstep(-0.5, 0.5, vAt.y + vAt.x * 0.4 + grain);
  colour = vec4(mix(mix(uShade, uPen, 0.18), uLit, lit), a);
}
`;

const WIND_VERTEX = /* glsl */ `
precision highp float;
in vec3 position;
in vec4 from;
in vec3 way;
uniform mat4 viewMatrix, projectionMatrix;
out vec2 vAt;
out float vFade;
void main() {
  vec4 a = viewMatrix * vec4(from.xyz, 1.0);
  vec4 b = viewMatrix * vec4(from.xyz + way, 1.0);
  vec2 d = normalize(b.xy - a.xy + 1e-5);
  vec4 p = mix(a, b, position.x);
  p.xy += vec2(-d.y, d.x) * position.y * 0.019;
  vAt = position.xy;
  vFade = from.w;
  gl_Position = projectionMatrix * p;
}
`;

const WIND_FRAGMENT = /* glsl */ `
${STROKES}
in vec2 vAt;
in float vFade;
out vec4 colour;
void main() {
  float grain = texture(tNoise, vec2(vAt.x * 0.9, vAt.y * 0.08 + vFade)).a;
  float a = (1.0 - vAt.y * vAt.y) * sin(3.14159 * vAt.x) * smoothstep(0.35, 0.6, grain);
  // Darker than snow, lighter than shade: it has to show before both
  colour = vec4(mix(uShade, uPen, 0.35), a * vFade * 0.62);
}
`;

function quads(
  corners: number[],
  names: Record<string, InstancedBufferAttribute>,
): InstancedBufferGeometry {
  const geometry = new InstancedBufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(corners), 3));
  geometry.setIndex([0, 1, 2, 1, 3, 2]);
  for (const [name, attribute] of Object.entries(names)) {
    attribute.setUsage(DynamicDrawUsage);
    geometry.setAttribute(name, attribute);
  }
  return geometry;
}

interface Flake {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  size: number;
  /** How much of it there is to see, 0 … 1 */
  thick: number;
  age: number;
  lasts: number;
}

export class Spray {
  readonly group = new Group();
  private readonly next = random(11);
  private readonly flakes: Flake[] = Array.from({ length: FLAKES }, () => ({
    x: 0,
    y: 0,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    size: 0,
    thick: 1,
    age: 1,
    lasts: 0,
  }));
  private readonly flake = new InstancedBufferAttribute(new Float32Array(FLAKES * 4), 4);
  private readonly life = new InstancedBufferAttribute(new Float32Array(FLAKES * 2), 2);
  private readonly from = new InstancedBufferAttribute(new Float32Array(WINDS * 4), 4);
  private readonly way = new InstancedBufferAttribute(new Float32Array(WINDS * 3), 3);
  private readonly winds = Array.from({ length: WINDS }, () => ({ x: 0, y: 0, z: 0, on: 0 }));
  private readonly wind: Mesh;
  private slot = 0;
  private owed = 0;
  private trails = 0;

  constructor(
    shared: Shared,
    private readonly calm: boolean,
  ) {
    const material = (vertexShader: string, fragmentShader: string): RawShaderMaterial =>
      new RawShaderMaterial({
        glslVersion: GLSL3,
        vertexShader,
        fragmentShader,
        uniforms: shared,
        transparent: true,
        depthWrite: false,
        side: DoubleSide,
      });
    const flakes = new Mesh(
      quads([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], { flake: this.flake, life: this.life }),
      material(FLAKE_VERTEX, FLAKE_FRAGMENT),
    );
    this.wind = new Mesh(
      quads([0, -1, 0, 1, -1, 0, 0, 1, 0, 1, 1, 0], { from: this.from, way: this.way }),
      material(WIND_VERTEX, WIND_FRAGMENT),
    );
    for (const [mesh, order] of [
      [flakes, 5],
      [this.wind, 6],
    ] as const) {
      mesh.frustumCulled = false;
      mesh.matrixAutoUpdate = false;
      mesh.renderOrder = order;
      this.group.add(mesh);
    }
  }

  /** What the body's own keys throw up: a fan out of a plain turn, a wall before a board across the way;
   *  a cut edge leaves that to `trail`. How many a second, how hard, how much of a cloud */
  private flung(ride: Ride, { cut, across }: Stance, aside: number, more: number): [number, number, number] {
    const fan = aside * (0.35 + 0.65 * Math.abs(ride.edge)) * (1 - 0.94 * cut);
    const many = fan * (1.1 + 2.75 * across) * more;
    return [many, Math.min(3.8 + 4.7 * across, aside * (1.1 - 0.3 * across) + 0.5 * cut), Math.max(0.75 * ride.soft, 0.16 * Math.min(1, fan / 4) + 0.95 * across * Math.min(1, aside / 5))];
  }

  /** Behind a cut edge a thin high plume: fine snow thrown up at the tail, out of the turn, that hangs there
   *  after one is gone */
  private trail(ride: Ride, side: number, cut: number): void {
    const f = this.flakes[this.slot];
    this.slot = (this.slot + 1) % FLAKES;
    const { next } = this;
    const [nx, nz] = [Math.sin(ride.yaw), -Math.cos(ride.yaw)];
    const back = 0.45 + 0.45 * next();
    const u = next();
    const out = (0.7 + 1.5 * u) * cut;
    Object.assign(f, { x: ride.x - nx * back - nz * side * 0.12, y: ride.y + 0.05, z: ride.z - nz * back + nx * side * 0.12 });
    const goes = 0.34 + 0.16 * next();
    f.vx = ride.vx * goes + nz * side * out;
    f.vz = ride.vz * goes - nx * side * out;
    f.vy = ride.vy * goes + (1.2 + 0.3 * ride.speed * u) * cut;
    // Most of it is powder that spreads and hangs, with a few grains in it
    const mist = next() < 0.45;
    f.size = mist ? 0.12 + 0.2 * next() : 0.012 + 0.03 * next();
    f.thick = mist ? 0.2 + 0.16 * next() : 0.9;
    f.age = 0;
    f.lasts = 0.55 + 0.6 * next();
  }

  private throw(ride: Ride, side: number, hard: number, puff: number): void {
    const f = this.flakes[this.slot];
    this.slot = (this.slot + 1) % FLAKES;
    const { next } = this;
    const nx = Math.sin(ride.yaw);
    const nz = -Math.cos(ride.yaw);
    const s = (next() - 0.35) * 1.1;
    // Out over the edge that bites, away from the turn, up in a low fan
    const out = hard * (0.25 + 0.5 * next());
    f.x = ride.x + nx * s - nz * side * 0.14;
    f.z = ride.z + nz * s + nx * side * 0.14;
    f.y = ride.y + 0.04;
    // Before a board across the way the snow flies on ahead of one, and does not close over the rider
    const across = ride.stance?.across ?? 0;
    const goes = 0.3 + 0.35 * next() + 0.75 * across;
    f.vx = ride.vx * goes - nz * -side * out;
    f.vz = ride.vz * goes + nx * -side * out;
    f.vy = 0.5 + hard * 0.3 * next() + puff * 1.6 * next();
    f.size = (0.045 + 0.1 * next() * next()) * (1 + puff);
    f.thick = 1;
    f.age = 0;
    f.lasts = 0.42 + 0.5 * next();
  }

  /** A few sparks where something was picked up */
  glitter(x: number, y: number, z: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const f = this.flakes[this.slot];
      this.slot = (this.slot + 1) % FLAKES;
      const a = this.next() * Math.PI * 2;
      const out = 0.8 + 1.6 * this.next();
      Object.assign(f, { x, y, z, vx: Math.cos(a) * out, vz: Math.sin(a) * out - 4 });
      f.vy = 1.2 + 2 * this.next();
      f.size = 0.05 + 0.05 * this.next();
      f.thick = 1;
      f.age = 0;
      f.lasts = 0.4 + 0.3 * this.next();
    }
  }

  /** A cloud, for a landing or a fall */
  burst(ride: Ride, count: number): void {
    for (let i = 0; i < count; i++) this.throw(ride, i % 2 ? 1 : -1, 3 + 2 * this.next(), 1);
  }

  update(ride: Ride, eye: Vector3, dt: number): void {
    const nx = Math.sin(ride.yaw);
    const nz = -Math.cos(ride.yaw);
    const aside = Math.abs(ride.vx * -nz + ride.vz * nx);
    const onSnow = ride.mode === "ride" || ride.mode === "fall";
    // Deep snow flies wherever the board goes, ice hardly at all
    const ice = ride.mountain.ice(ride.x, ride.z);
    const more = (1 + 1.3 * ride.soft) * (1 - 0.6 * ice);
    const deep = 0.28 * ride.soft * ride.speed;
    const own = ride.stance && ride.mode === "ride" ? this.flung(ride, ride.stance, aside, more) : null;
    const scrape = own ? own[0] + deep : onSnow ? aside * (0.3 + Math.abs(ride.edge)) * more + deep : 0;
    this.owed = Math.min(26, this.owed + scrape * 58 * dt * (this.calm ? 0.2 : 1));
    while (this.owed > 1) {
      this.owed -= 1;
      const side = Math.sign(ride.edge) || (this.next() > 0.5 ? 1 : -1);
      if (own) this.throw(ride, side, Math.max(own[1], 2.2 * ride.soft), own[2]);
      else this.throw(ride, side, Math.min(7.5, Math.max(aside * 1.15, 2.2 * ride.soft)), Math.max(0.75 * ride.soft, 0.4 * Math.min(1, scrape / 6)));
    }
    const cut = ride.mode === "ride" && !this.calm ? (ride.stance?.cut ?? 0) : 0;
    this.trails = cut > 0.35 ? Math.min(9, this.trails + cut * ride.speed * TRAIL * dt) : 0;
    for (; this.trails > 1; this.trails -= 1) this.trail(ride, Math.sign(ride.edge) || 1, cut);
    this.drift(dt);
    this.blow(ride, eye, dt);
  }

  /** What is in the air flies on, and nothing is added */
  drift(dt: number): void {
    this.flakes.forEach((f, i) => {
      f.age += dt;
      const u = f.lasts > 0 ? f.age / f.lasts : 1;
      if (u >= 1) {
        this.life.setXY(i, 0, 0);
        this.flake.setXYZW(i, 0, -999, 0, 0);
        return;
      }
      const slow = Math.exp(-dt * 2.2);
      f.vx *= slow;
      f.vz *= slow;
      f.vy -= 6.5 * dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.z += f.vz * dt;
      this.flake.setXYZW(i, f.x, f.y, f.z, f.size * (1 + 2.4 * u));
      this.life.setXY(i, (1 - u) ** 1.3 * 0.92 * f.thick, (i % 17) / 17);
    });
    this.flake.needsUpdate = true;
    this.life.needsUpdate = true;
  }

  /** Everything in the air as it is drawn now, to be shown again later */
  copy(): Float32Array {
    const all = new Float32Array(FLAKES * 6);
    all.set(this.flake.array, 0);
    all.set(this.life.array, FLAKES * 4);
    return all;
  }

  paste(all: Float32Array): void {
    this.flake.array.set(all.subarray(0, FLAKES * 4));
    this.life.array.set(all.subarray(FLAKES * 4));
    this.flake.needsUpdate = true;
    this.life.needsUpdate = true;
    this.wind.visible = false;
  }

  /** Nothing in the air any more */
  still(): void {
    for (const f of this.flakes) f.lasts = 0;
    this.drift(0);
  }

  /** A ring of snow thrown up by something that comes down */
  puff(x: number, y: number, z: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const f = this.flakes[this.slot];
      this.slot = (this.slot + 1) % FLAKES;
      const a = this.next() * Math.PI * 2;
      const out = 1.2 + 2.6 * this.next();
      Object.assign(f, { x, y: y + 0.1, z, vx: Math.cos(a) * out, vz: Math.sin(a) * out });
      f.vy = 1.6 + 2.6 * this.next();
      f.size = 0.12 + 0.16 * this.next();
      f.thick = 0.7;
      f.age = 0;
      f.lasts = 0.6 + 0.5 * this.next();
    }
  }

  private blow(ride: Ride, eye: Vector3, dt: number): void {
    const speed = ride.speed;
    const fast = this.calm ? 0 : Math.min(1, Math.max(0, (speed - 6.5) / 6));
    this.wind.visible = fast > 0.02 || this.winds.some((w) => w.on > 0.02);
    if (!this.wind.visible) return;
    const dx = ride.vx / (speed || 1);
    const dz = ride.vz / (speed || 1);
    this.winds.forEach((w, i) => {
      const ahead = (w.x - eye.x) * dx + (w.z - eye.z) * dz;
      if (ahead < 1 || ahead > 30 || w.on <= 0) {
        // A fresh one, some way ahead, beside the line of sight and never across it
        const a = this.next() * Math.PI * 2;
        const off = 3.2 + 5 * this.next();
        const far = 12 + 15 * this.next();
        w.x = eye.x + dx * far - dz * Math.cos(a) * off;
        w.z = eye.z + dz * far + dx * Math.cos(a) * off;
        w.y = eye.y + ride.vy * (far / (speed || 1)) + Math.sin(a) * off * 0.6 + 0.9;
        if (i < WINDS * LOW) w.y = ride.mountain.height(w.x, w.z) + 0.12 + 0.3 * this.next();
        w.on = 0.01;
      }
      w.on = Math.min(fast, w.on + dt * 2.5);
      const long = 0.7 + speed * 0.13;
      this.from.setXYZW(i, w.x, w.y, w.z, w.on);
      this.way.setXYZ(i, -dx * long, (-ride.vy / (speed || 1)) * long, -dz * long);
    });
    this.from.needsUpdate = true;
    this.way.needsUpdate = true;
  }
}

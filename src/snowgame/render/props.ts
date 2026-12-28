/** Where the things beside the pistes stand: flags, signs, nets, the lift, the huts. */
import { BufferAttribute, BufferGeometry, DoubleSide, GLSL3, Mesh, RawShaderMaterial } from "three";
import type { ModelPack } from "@/models/load";
import { HUTS, LIFT } from "../sim/map";
import type { Item } from "../sim/course";
import type { Rope } from "../sim/lift";
import type { Mountain } from "../sim/mountain";
import { polesOf } from "../sim/poles";
import type { Bend, Pole } from "../sim/poles";
import { panels, signs } from "../sim/solids";
import { helmet, log, mug } from "./gadgets";
import { STROKES } from "./strokes";
import type { Shared } from "./strokes";
import { Stock, thingsMaterial } from "./things";
import { WOOD, glsl } from "./tones";

/** Metres between two chairs */
const CHAIRS = 17;
const NAMES = {
  flag: 190,
  arrow: 12,
  net: 36,
  "lift-tower": 24,
  "lift-chair": 170,
  "lift-station": 2,
  hut: HUTS.length,
  chapel: 1,
  coin: 560,
  pack: 6,
  cocoa: 1,
  helmet: 1,
  log: 18,
} as const;
type Name = keyof typeof NAMES;
/** Metres down the hill in which small things are seen, and a little up it; and chairs on the rope */
const SIGHT = { ahead: 280, behind: 60, chairs: 420 } as const;
/** So many metres on, what lies there is looked up anew */
export const ANEW = 30;
const NONE: number[] = [];
const UPRIGHT: Bend = { x: 0, z: 0, seen: 0 };

export class Props {
  readonly stocks: Record<Name, Stock>;
  readonly meshes: Mesh[];
  readonly shadows: Mesh[];
  /** x, z, room, width, height, depth of every hut, in the order they are planted in */
  readonly huts = HUTS;
  /** Both ropes of the lift */
  readonly rope: Mesh;
  /** The flags, in the order they are planted in */
  readonly poles: readonly Pole[];
  /** Those that something happened to in the last picture */
  private leaning = new Set<number>();
  private readonly bar: Stock;
  private readonly lie = { y: 0, gx: 0, gz: 0 };

  constructor(
    shared: Shared,
    pack: ModelPack,
    private readonly mountain: Mountain,
    rope: Rope,
  ) {
    const material = thingsMaterial(shared);
    const depth = thingsMaterial(shared, "depth");
    const yields: Partial<Record<Name, RawShaderMaterial>> = {
      net: thingsMaterial(shared, 9),
      flag: thingsMaterial(shared, 3.4, true),
      log: thingsMaterial(shared, undefined, true),
    };
    const geometry = (name: string, part?: string): BufferGeometry => {
      const model = pack.get(name);
      const found = part ? model?.parts.get(part)?.geometry : model?.geometry;
      if (!found) throw new Error(`the pack has no "${name}" ${part ?? ""}`);
      return found;
    };
    const own: Partial<Record<Name, () => BufferGeometry>> = { cocoa: mug, helmet, log };
    const stock = (name: Name): Stock =>
      new Stock(own[name]?.() ?? geometry(name), yields[name] ?? material, NAMES[name]);
    this.stocks = Object.fromEntries(
      (Object.keys(NAMES) as Name[]).map((name) => [name, stock(name)]),
    ) as Record<Name, Stock>;
    this.bar = new Stock(geometry("lift-chair", "bar"), material, NAMES["lift-chair"]);
    this.poles = polesOf(mountain);
    this.plant(rope);
    const all = [...Object.values(this.stocks), this.bar];
    for (const one of all) one.done();
    this.rope = ropes(shared, rope);
    this.meshes = [...all.map((s) => s.mesh), this.rope];
    this.shadows = (["flag", "arrow", "net", "lift-tower", "lift-station", "hut", "log"] as const).map(
      (name) => this.stocks[name].twin(name === "flag" || name === "log" ? thingsMaterial(shared, "depth", true) : depth),
    );
  }

  private plant(rope: Rope): void {
    const { mountain: m, stocks } = this;
    for (const { x, y, z, yaw, other } of this.poles) {
      stocks.flag.put(x, y, z, yaw, 1, other ? WOOD.flagAlt : WOOD.flag);
    }
    for (const { x, z, yaw, left } of signs(m)) {
      const tint = left ? WOOD.arrow : WOOD.arrowAlt;
      stocks.arrow.put(x, m.height(x, z), z, left ? Math.PI - yaw + 0.25 : -yaw - 0.25, 1, tint);
    }
    for (const { x, z, yaw } of panels(m)) stocks.net.put(x, m.height(x, z), z, yaw);
    for (const t of rope.towers) stocks["lift-tower"].put(t.x, t.y, t.z);
    const [ax, az] = LIFT.bottom;
    const [bx, bz] = LIFT.top;
    stocks["lift-station"].put(ax, m.height(ax, az - 1), az - 6.4, Math.PI);
    stocks["lift-station"].put(bx, m.height(bx, bz), bz + 6.4);
    for (const [x, z, , w] of HUTS) stocks.hut.put(x, m.height(x, z) - 0.2, z, 0, w / 12);
    stocks.chapel.put(88, m.height(88, -1344) - 0.5, -1344, 0.4, 1.15);
  }

  /** The flags as they lean now; says which of them lean otherwise than in the last picture */
  bend(bent: ReadonlyMap<number, Bend>): number[] {
    if (bent.size === 0 && this.leaning.size === 0) return NONE;
    const moved = [...new Set([...this.leaning, ...bent.keys()])].filter((i) => {
      const { x, z, seen } = bent.get(i) ?? UPRIGHT;
      return this.stocks.flag.bend(i, x, z, seen);
    });
    this.leaning = new Set(bent.keys());
    return moved;
  }

  /** Coins, packs and other things that nobody has taken yet, as far as one sees them from a place;
   *  logs all of them, as they throw shadows that are drawn only once */
  lay(items: readonly Item[], z = 0): void {
    const { coin, pack, cocoa, helmet: hard, log: trunk } = this.stocks;
    const laid = [coin, pack, cocoa, hard, trunk];
    for (const one of laid) one.clear();
    items.forEach((item, i) => {
      if (item.taken || (item.kind !== "log" && (item.z > z + SIGHT.behind || item.z < z - SIGHT.ahead))) return;
      if (item.kind === "coin") coin.put(item.x, item.y, item.z, i * 0.35, 0.8, "#ffffff", true);
      if (item.kind === "pack") pack.put(item.x, item.y, item.z, 0, 1.35, "#ffffff", true);
      if (item.kind === "cocoa") cocoa.put(item.x, item.y, item.z, 0, 1.1, "#ffffff", true);
      if (item.kind === "log") {
        // As the snow lies there, or one end would hang in the air
        const { y, gx, gz } = this.mountain.ground(item.x, item.z, this.lie);
        const steep = Math.hypot(gx, gz);
        const by = steep > 0 ? Math.atan(steep) / steep : 0;
        trunk.put(item.x, y, item.z, -item.yaw);
        trunk.bend(trunk.count - 1, -gx * by, -gz * by, 0);
      }
      if (item.kind === "helmet") hard.put(item.x, item.y, item.z, 0, 1.05, "#ffffff", true);
    });
    for (const one of laid) one.done();
  }

  /** All of them, for what moves them all */
  get all(): readonly Stock[] {
    return [...Object.values(this.stocks), this.bar];
  }

  /** The chairs, a little further round; `own`: metres the rider's own chair has come */
  chairs(rope: Rope, time: number, own: number | null, eye: { z: number }): void {
    const chairs = this.stocks["lift-chair"];
    chairs.clear();
    this.bar.clear();
    const count = Math.floor(rope.length / CHAIRS);
    const apart = rope.length / count;
    const metres = own ?? time * 2.4;
    for (let i = 0; i < count; i++) {
      for (const side of [1, -1] as const) {
        const mine = own !== null && side > 0 && i === 0;
        const at = i * apart + side * metres;
        const u = (((at / rope.length) % 1) + 1) % 1;
        const grip = rope.at(mine ? Math.max(0, at / rope.length) : u, side);
        // Out of the station it comes from behind, level, before the rope begins to climb
        const z = grip.z + (mine ? Math.min(0, at) : 0);
        if (!mine && Math.abs(z - eye.z) > SIGHT.chairs) continue;
        const yaw = side > 0 ? Math.PI : 0;
        chairs.put(grip.x, grip.y, z, yaw);
        if (mine) this.bar.put(grip.x, grip.y, z, yaw);
      }
    }
    chairs.done();
    this.bar.done();
  }
}

/** Both ropes as thin tubes */
function ropes(shared: Shared, rope: Rope): Mesh {
  const position: number[] = [];
  const index: number[] = [];
  const cuts = 90;
  for (const side of [-1, 1] as const) {
    for (let i = 0; i <= cuts; i++) {
      const { x, y, z } = rope.at(i / cuts, side);
      const k = position.length / 3;
      for (const [dx, dy] of [
        [0, 0.035],
        [0.03, -0.018],
        [-0.03, -0.018],
      ]) {
        position.push(x + dx, y + dy, z);
      }
      if (i === cuts) continue;
      for (let j = 0; j < 3; j++) {
        const [a, b] = [k + j, k + ((j + 1) % 3)];
        index.push(a, b, a + 3, b, b + 3, a + 3);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
  geometry.setIndex(index);
  const material = new RawShaderMaterial({
    glslVersion: GLSL3,
    vertexShader: /* glsl */ `
precision highp float;
in vec3 position;
uniform mat4 viewMatrix, projectionMatrix;
out vec3 vP;
void main() {
  vP = position;
  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
}`,
    fragmentShader: /* glsl */ `
${STROKES}
in vec3 vP;
out vec4 colour;
void main() {
  vec3 c = airy(${glsl(WOOD.rope)}, distance(uEye, vP));
  colour = vec4(c, 1.0);
}`,
    uniforms: shared,
    side: DoubleSide,
  });
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.matrixAutoUpdate = false;
  return mesh;
}

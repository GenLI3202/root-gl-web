/** What stands on the hill: the trees, and the posts and gates of the course */
import { BufferGeometry, Group, InstancedMesh, Object3D, Vector3 } from "three";
import type { Material, Mesh } from "three";
import type { Inks } from "../ink";
import { Kit, oval, roundRect, smooth, withRim } from "../kit";
import type { P2, P3 } from "../kit";
import { lay } from "./ground";
import { DECK, dragLine, LIFT_X } from "./land";
import type { Land } from "./land";

/** a number that looks picked at random and is the same every time */
const pick = (i: number): number => {
  const v = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};

interface Tier {
  low: number;
  top: number;
  wide: number;
  turn: number;
}

/**
 * a spruce about 5 m high: skirts with a scalloped hem, each with snow lying on its shoulders. `bare` is the same tree
 * without the snow, closed underneath, for the line round it
 */
function spruce(inks: Inks, tiers: readonly Tier[], round: number, bare: boolean): BufferGeometry {
  const kit = new Kit(inks);
  kit.pen = "";
  kit.pipe([0, -0.6, 0], 0.17, 1.6, "trunk", 6);
  const wave = (a: number, turn: number): number => Math.abs(Math.sin(a * 3.5 + turn));
  /* a cone from the top down to `share` of the way to the hem */
  const cone = ({ low, top, wide, turn }: Tier, share: (a: number) => number, ink: string, out: number): void => {
    const points: P3[] = [];
    const normals: P3[] = [];
    for (let i = 0; i <= round; i += 1) {
      const a = (i / round) * Math.PI * 2 + turn;
      const k = share(a);
      const r = wide * (0.84 + 0.18 * wave(a, turn));
      const fall = top - low + 0.17 * wave(a, turn);
      const [c, s] = [Math.cos(a), Math.sin(a)];
      points.push([0, top + out * 1.6, 0], [c * (r * k + out), top - fall * k + out * 0.4, s * (r * k + out)]);
      /* the light follows the cone, not its waves: one clean edge between light and shade */
      const lean = wide / (top - low);
      const l = Math.hypot(1, lean);
      normals.push([c / l, lean / l, s / l], [c / l, lean / l, s / l]);
    }
    const tris: number[] = [];
    for (let i = 0; i < round; i += 1) tris.push(i * 2, i * 2 + 3, i * 2 + 1);
    kit.mesh(points, normals, tris, ink);
    if (!bare) return;
    const hem = points.filter((_, i) => i % 2 === 1);
    const down = hem.map((): P3 => [0, -1, 0]);
    kit.mesh([[0, low + 0.25, 0], ...hem], [[0, -1, 0], ...down], hem.slice(1).flatMap((_, i) => [0, i + 1, i + 2]), ink);
  };
  for (const tier of tiers) {
    cone(tier, () => 1, "tree", 0);
    if (!bare) snowOn(kit, tier, round);
  }
  return kit.surfaceGeometry();
}

/** snow lying thick on one tier: it hangs down in lobes of uneven length, with an edge one can see the depth of */
function snowOn(kit: Kit, { low, top, wide, turn }: Tier, round: number): void {
  const lean = wide / (top - low);
  const l = Math.hypot(1, lean);
  const out = 0.075;
  const roof: P3[] = [];
  const lip: P3[] = [];
  const slope: P3[] = [];
  const under: P3[] = [];
  for (let i = 0; i <= round; i += 1) {
    const a = (i / round) * Math.PI * 2;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const k = Math.min(0.96, 0.76 + 0.15 * Math.sin(a * 4 + turn * 3) + 0.09 * Math.sin(a * 7 + turn));
    const r = wide * 0.93 * k;
    const y = top - (top - low) * k;
    const n: P3 = [c / l, lean / l, s / l];
    roof.push([0, top + out * 1.8, 0], [c * (r + out), y + out, s * (r + out)]);
    slope.push(n, n);
    /* the edge turns in under itself, always in the shade */
    lip.push([c * (r + out), y + out, s * (r + out)], [c * (r - 0.02), y - 0.05, s * (r - 0.02)]);
    under.push([0, -1, 0], [0, -1, 0]);
  }
  const strip = Array.from({ length: round }, (_, i) => [i * 2, i * 2 + 3, i * 2 + 1]).flat();
  const band = Array.from({ length: round }, (_, i) => [i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3]).flat();
  kit.mesh(roof, slope, strip, "snow");
  kit.mesh(lip, under, band, ["snow", 2]);
}

const TREES: readonly (readonly Tier[])[] = [
  [
    { low: 0.75, top: 2.7, wide: 1.55, turn: 0.4 },
    { low: 1.75, top: 3.7, wide: 1.25, turn: 1.9 },
    { low: 2.75, top: 4.5, wide: 0.95, turn: 3.1 },
    { low: 3.65, top: 5.3, wide: 0.62, turn: 0.9 },
  ],
  [
    { low: 0.6, top: 2.5, wide: 1.4, turn: 2.2 },
    { low: 1.6, top: 3.4, wide: 1.08, turn: 0.2 },
    { low: 2.6, top: 4.4, wide: 0.72, turn: 1.4 },
  ],
];

/** a tree in the groves: two skirts are enough from there */
const GROVE: readonly Tier[] = [
  { low: 0.5, top: 3.1, wide: 1.5, turn: 0.7 },
  { low: 2.2, top: 5, wide: 1.02, turn: 2.4 },
];

interface Spot {
  x: number;
  y: number;
  z: number;
  size: number;
  turn: number;
}

/** how much room a tree leaves to a line of sight that passes it, metres; less than nothing when it stands in it */
function roomTo(s: Spot, [eye, to]: readonly [Vector3, Vector3]): number {
  const [dx, dz] = [to.x - eye.x, to.z - eye.z];
  const t = Math.min(1, Math.max(0, ((s.x - eye.x) * dx + (s.z - eye.z) * dz) / (dx * dx + dz * dz)));
  const high = eye.y + (to.y - eye.y) * t;
  if (high > s.y + 5.4 * s.size) return 1;
  return Math.hypot(eye.x + dx * t - s.x, eye.z + dz * t - s.z) - 1.55 * s.size - 1.5;
}

/** metres from a point to the line between two others, on the map */
function fromLine(x: number, z: number, [ax, az]: P2, [bx, bz]: P2): number {
  const [dx, dz] = [bx - ax, bz - az];
  const t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(ax + dx * t - x, az + dz * t - z);
}

/** the lifts' lines are kept clear, with more room round the station halfway down */
function liftsOf(land: Land): (x: number, z: number) => boolean {
  const station = (land.places.find((p) => p.id === "chairlift")?.z ?? 0) - 8;
  const drag = dragLine(land);
  return (x, z) =>
    (Math.abs(x - LIFT_X) < (Math.abs(z - station) < 9 ? 6.5 : 3.8) && z < 6) ||
    (!!drag && fromLine(x, z, drag.top, drag.foot) < 3.2);
}

/** open snow round the valley hut */
const byTheHut = (land: Land, x: number, z: number): boolean =>
  z < land.end + 34 && z > land.end - 13 && Math.abs(x - land.path(z) - 3) < 16;

/** What a tree must leave free */
export interface Views {
  /** from one point to another, as seen on the way down */
  sights: readonly (readonly [Vector3, Vector3])[];
  /** whether a tree this big would stand in front of the run in the look down from above the hut */
  hides: (x: number, y: number, z: number, size: number) => boolean;
}

function treeSpots(land: Land, { sights, hides }: Views): Spot[] {
  const spots: Spot[] = [];
  let n = 0;
  const lifts = liftsOf(land);
  for (let z = 14; z > land.end - 55; z -= 2.6) {
    for (const side of [-1, 1] as const) {
      const many = 4;
      for (let k = 0; k < many; k += 1) {
        n += 1;
        const at = z - pick(n * 3) * 2.6;
        const near = at > DECK - 3 ? 3.6 : 2.4;
        const size = 0.72 + pick(n * 11) * 0.62;
        const at0 = (off: number): number => land.middle(at) + side * (land.half(at) + off);
        let off = near + (k + pick(n * 5)) ** 1.75 * (k === 0 ? 5 : 6.2);
        /* a tree in front of the run steps aside, away from it */
        for (let i = 0; i < 8 && hides(at0(off), land.height(at0(off), at), at, size); i += 1) off += 2.1;
        const x = at0(off);
        if (lifts(x, at) || (at > -13 && Math.abs(x) < 7.5) || pick(n * 7) < 0.22 || byTheHut(land, x, at)) continue;
        spots.push({ x, y: land.height(x, at), z: at, size, turn: pick(n * 13) * 6.3 });
      }
    }
  }
  /* two that frame the front door */
  for (const [x, z, size] of [[-6.6, -1.6, 1.25], [6.9, -2.2, 1.3], [-8.6, 0.8, 1.1], [9.2, 0.4, 1]] as const)
    spots.push({ x, y: land.height(x, z), z, size, turn: x });
  return spots.filter((s) => sights.every((line) => roomTo(s, line) > 0) && !hides(s.x, s.y, s.z, s.size));
}

/** the woods farther off: whole groves of small trees with clearings between them, never near enough to need care */
function groveSpots(land: Land, { sights, hides }: Views): Spot[] {
  const spots: Spot[] = [];
  const lifts = liftsOf(land);
  const [first, last, step] = [21, 120, 3.6];
  /* where trees like to stand together */
  const wood = (x: number, z: number): number =>
    Math.sin(x * 0.061 + z * 0.043) + Math.sin(x * 0.034 - z * 0.057 + 2.1) * 0.9 + Math.sin(x * 0.11 + z * 0.09 + 4.4) * 0.45;
  let n = 5000;
  /* open snow below the hut, where one would come too near to them */
  for (let z = -46; z > land.end - 60; z -= step)
    for (const side of [-1, 1] as const)
      for (let off = first; off < last; off += step * (1 + off / 160)) {
        n += 1;
        const at = z + (pick(n * 3) - 0.5) * step;
        const x = land.middle(at) + side * (land.half(at) + off + (pick(n * 5) - 0.5) * step);
        const thick = wood(x, at);
        if (thick < -0.1 || pick(n * 7) > 0.5 + thick * 0.45) continue;
        if (lifts(x, at) || byTheHut(land, x, at)) continue;
        spots.push({ x, y: land.height(x, at), z: at, size: 0.8 + pick(n * 11) * 0.75, turn: pick(n * 13) * 6.3 });
      }
  return spots.filter((s) => sights.every((line) => roomTo(s, line) > 0) && !hides(s.x, s.y, s.z, s.size));
}

/** trees in lengths of the run, so those behind the eye cost nothing; the far ones do without their line */
export interface Forest {
  group: Group;
  see(z: number): void;
}

export function makeForest(inks: Inks, land: Land, views: Views): Forest {
  const group = new Group();
  const spots = treeSpots(land, views);
  const rim = inks.rim("line", 0.055, 2.4);
  const holder = new Object3D();
  /** a length of the run with its trees: drawn with care near the eye, simply far away */
  const lengths: { z: number; near: InstancedMesh[]; far: InstancedMesh | null }[] = [];
  const LENGTH = 44;
  const make = (list: readonly Spot[], g: BufferGeometry, m: Material): InstancedMesh => {
    const mesh = new InstancedMesh(g, m, list.length);
    list.forEach((s, i) => {
      holder.position.set(s.x, s.y - 0.12, s.z);
      holder.rotation.set(0, s.turn, 0);
      holder.scale.set(s.size, s.size, s.size);
      holder.updateMatrix();
      mesh.setMatrixAt(i, holder.matrix);
    });
    mesh.computeBoundingSphere();
    group.add(mesh);
    return mesh;
  };
  const binned = (list: readonly Spot[]): [number, Spot[]][] => {
    const bins = new Map<number, Spot[]>();
    for (const s of list) {
      const bin = Math.floor(-s.z / LENGTH);
      bins.set(bin, [...(bins.get(bin) ?? []), s]);
    }
    return [...bins];
  };
  TREES.forEach((tiers, kind) => {
    const body = spruce(inks, tiers, 28, false);
    const plain = spruce(inks, tiers, 14, false);
    const shell = withRim(spruce(inks, tiers, 14, true), rim).geometry;
    for (const [bin, list] of binned(spots.filter((_, i) => i % TREES.length === kind)))
      lengths.push({ near: [make(list, body, inks.surface), make(list, shell, rim)], far: make(list, plain, inks.surface), z: -(bin + 0.5) * LENGTH });
  });
  const small = spruce(inks, GROVE, 9, false);
  for (const [bin, list] of binned(groveSpots(land, views)))
    lengths.push({ near: [make(list, small, inks.surface)], far: null, z: -(bin + 0.5) * LENGTH });
  /* their shadows, short and to one side */
  const shade = new Kit(inks);
  for (const s of spots) {
    if (Math.abs(s.x - land.middle(s.z)) > 26) continue;
    const [cx, cz] = [s.x + 0.9 * s.size, s.z + 0.75 * s.size];
    lay(shade, land, oval(0, 0, 1.75 * s.size, 0.8 * s.size, 12).map(([x, z]): P2 => [cx + x * 0.8 - z * 0.6, cz + x * 0.6 + z * 0.8]), "shadow", 0.05);
  }
  group.add(shade.build(inks.lying));
  return {
    group,
    see(z) {
      for (const l of lengths) {
        const ahead = l.z < z + 40;
        const close = ahead && (!l.far || l.z > z - 130);
        for (const mesh of l.near) mesh.visible = close;
        if (l.far) l.far.visible = ahead && !close;
      }
    },
  };
}

/* ── the course's own things ── */

/** turns a shape drawn as if the run went straight down to the way it goes at z */
const along = (land: Land, x: number, z: number) => ([u, v]: P2): P2 => land.beside(x, z, u, v);
const shadowOf = (land: Land, x: number, z: number, long: number): P2[] =>
  roundRect(-0.1, -0.13, long, 0.13, 0.12).map(([u, v]): P2 => along(land, x, z)([u * 0.94 - v * 0.34, u * 0.34 + v * 0.94]));

/** the post under a stop's number */
export const SIGN = 1.72;
export function post(kit: Kit, flat: Kit, land: Land, x: number, z: number, round: boolean): void {
  const y = land.height(x, z);
  kit.at([x, y, z], () => {
    kit.box([-0.07, -0.3, -0.05], [0.07, SIGN - 0.36, 0.05], { all: "wood" });
    if (round) kit.at([0, SIGN, 0.09], () => kit.cut(oval(0, 0, 0.35, 0.35), 0.06, ["paper", 0], ["paper", 0]), [0, -20, 0]);
  }, [land.heading(z), 0, 0]);
  lay(flat, land, shadowOf(land, x, z, 1.7), "shadow", 0.04);
}

/** the round of packed snow a stop stands on */
export function pad(kit: Kit, land: Land, x: number, z: number, ice: boolean): void {
  const round = smooth(Array.from({ length: 14 }, (_, i): P2 => {
    const a = (i / 14) * Math.PI * 2;
    const r = 1 + 0.05 * Math.sin(i * 2.4 + x);
    return [x + Math.cos(a) * 2.3 * r, z + Math.sin(a) * 1.75 * r];
  }), true, 3);
  if (!ice) {
    lay(kit, land, round, ["piste", 1], 0.012);
    return;
  }
  lay(kit, land, round.map(([u, v]): P2 => [x + (u - x) * 1.25, z + (v - z) * 1.5]), ["ice", 0], 0.014, "soft");
  for (const [u, v, l] of [[-1.7, -0.9, 0.9], [0.7, 0.9, 1.2], [0.9, -1.5, 0.7]] as const)
    lay(kit, land, [[x + u, z + v], [x + u + l, z + v - 0.5], [x + u + l + 0.16, z + v - 0.5], [x + u + 0.16, z + v]], "glint", 0.03);
}

export const GATE = { half: 2.6, low: 0.75, high: 2.35 } as const;
/** a cloth across the run between three posts, leaning back a little so it can be read from above */
export function gate(kit: Kit, flat: Kit, land: Land, z: number): void {
  const y = land.run(z);
  const mid = land.middle(z);
  kit.at([mid, y, z], () => {
    const { half, low, high } = GATE;
    const sag = (x: number): number => 0.09 * (1 - (x / half) ** 2);
    const xs = Array.from({ length: 13 }, (_, i) => -half + (i / 12) * half * 2);
    const cloth: P2[] = [...xs.map((x): P2 => [x, low - sag(x)]), ...[...xs].reverse().map((x): P2 => [x, high - sag(x)])];
    kit.at([0, 0, 0], () => kit.cut(cloth, 0.04, ["cloth", 0], ["cloth", 2]), [0, GATE_LEAN, 0]);
    for (const x of [-half - 0.1, half + 0.1]) {
      kit.pipe([x, -0.3, -0.12], 0.09, 2.95, "wood", 8);
      kit.pipe([x, 2.62, -0.12], 0.13, 0.12, "wood", 8);
    }
  }, [land.heading(z), 0, 0]);
  for (const x of [-GATE.half, GATE.half]) lay(flat, land, shadowOf(land, ...land.beside(mid, z, x, 0), 2), "shadow", 0.04);
  lay(flat, land, roundRect(-GATE.half, -0.2, GATE.half, 0.2, 0.2).map(([u, v]) => along(land, mid, z)([u + 0.8, v + 0.45])), "shadow", 0.035);
}
export const GATE_LEAN = -12;

export function disposeAll(group: Object3D): void {
  group.traverse((o) => (o as Mesh).geometry?.dispose());
}

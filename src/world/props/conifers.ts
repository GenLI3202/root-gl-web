/**
 * The larches and spruces of the alpine bank: models of `tools/models`, full ones where a camera
 * comes close and thinned ones beyond, gathered in stands that leave the road in sight.
 */
import type { BufferGeometry, InstancedMesh, Material } from "three";
import type { ModelPack } from "../../models/load";
import { shapeOf } from "../models";
import { fbm, rng } from "../noise";
import { unpaced } from "../pace";
import type { Pace } from "../pace";
import type { RGB } from "../palette";
import { VIEWPOINT, lakeSdf, roadPath, terrainHeight, terrainNormal } from "../terrain";
import { clumpShape } from "./meadow";
import type { Clump } from "./meadow";
import { byTheStore, clearOfThings, crowd } from "./planting";
import type { Height, Spot } from "./planting";

export type TreeKind = "larch" | "spruce";

export interface TreeSpot extends Spot {
  kind: TreeKind;
}

/**
 * Trees that frame the wide view: beside the cabin, and along the road's first bend; their boughs
 * end short of the road, where the bike goes by
 */
const FRAMING: readonly TreeSpot[] = [
  { kind: "larch", x: -43.4, z: -17.5, scale: 1.3 },
  { kind: "spruce", x: -40.2, z: -20.5, scale: 1.12 },
  { kind: "spruce", x: -49.5, z: -22, scale: 0.86 },
  { kind: "spruce", x: -47.2, z: -25, scale: 0.92 },
  { kind: "larch", x: -37.4, z: -25.5, scale: 0.82 },
  { kind: "larch", x: -34.8, z: -28, scale: 0.9 },
  { kind: "larch", x: -30.95, z: -25.3, scale: 0.65 },
  { kind: "spruce", x: -30.6, z: -27, scale: 0.66 },
  { kind: "spruce", x: -27.56, z: -24.4, scale: 0.55 },
  { kind: "spruce", x: -27.5, z: -33.5, scale: 0.77 },
  { kind: "larch", x: -24.4, z: -20.4, scale: 0.6 },
  { kind: "larch", x: -22.7, z: -21.4, scale: 0.68 },
  { kind: "spruce", x: -21.2, z: -20.8, scale: 0.42 },
  { kind: "spruce", x: -19.95, z: -19.8, scale: 0.44 },
  { kind: "spruce", x: -18.9, z: -18.7, scale: 0.34 },
  { kind: "larch", x: -11.4, z: -30, scale: 0.42 },
  { kind: "larch", x: -9.8, z: -32, scale: 0.46 },
  { kind: "spruce", x: -12.8, z: -30.6, scale: 0.36 },
  { kind: "spruce", x: -8.4, z: -30.8, scale: 0.34 },
];

/** The road as the wide view sees it: across, up and depth of points along it */
function roadInView(): readonly (readonly [number, number, number])[] {
  return roadPath().map(({ x, y, z }) => {
    const depth = VIEWPOINT.z - z;
    return [(x - VIEWPOINT.x) / depth, (y - VIEWPOINT.y) / depth, depth] as const;
  });
}

/** Whether a tree of this height would stand before the road in the wide view */
function hidesRoad(
  road: readonly (readonly [number, number, number])[],
  x: number,
  y: number,
  z: number,
  height: number
): boolean {
  const depth = VIEWPOINT.z - z;
  const across = (x - VIEWPOINT.x) / depth;
  const half = (height * 0.17) / depth;
  const foot = (y - VIEWPOINT.y) / depth;
  const top = foot + height / depth;
  return road.some(([rx, ry, rd]) =>
    rd > depth && Math.abs(rx - across) < half && ry > foot - 0.002 && ry < top);
}

/** Where every conifer stands. `thin` keeps the framing trees and every second far one */
export async function treeSpots(thin = false, pace: Pace = unpaced): Promise<TreeSpot[]> {
  const random = rng(77);
  const spots: TreeSpot[] = [...FRAMING];
  const road = roadInView();
  let placed = 0;
  for (let attempt = 0; attempt < 9000 && placed < 420; attempt += 1) {
    if (attempt % 40 === 0) await pace();
    const x = -150 + random() * 160;
    const z = -200 + random() * 212;
    const depth = VIEWPOINT.z - z;
    const across = (x - VIEWPOINT.x) / depth;
    if (across > 0.085) continue;
    // The bank between the cabin and the seam belongs to the framing trees
    if (z > -36 && across > -0.36) continue;
    if (lakeSdf(x, z) < 3.5) continue;
    const y = terrainHeight(x, z);
    if (y > 46 || terrainNormal(x, z)[1] < 0.8) continue;
    // Trees gather in stands and leave meadows between them
    const stand = fbm(x / 26 + 5.5, z / 26 + 1.3, 3);
    if (stand < (x < -60 ? 0.42 : 0.5)) continue;
    if (!clearOfThings(x, z, 2)) continue;
    const small = 0.3 + random() * 0.28 + (x < -56 ? 0.3 : 0);
    if (hidesRoad(road, x, y, z, small * 10)) continue;
    placed += 1;
    if (thin && placed % 2 === 0) continue;
    const golden = fbm(x / 20 + 90.1, z / 20 + 33.3, 2) + (random() - 0.5) * 0.3 > 0.53;
    spots.push({ kind: golden ? "larch" : "spruce", x, z, scale: small });
  }
  // The store and the court before the hoop came later: what stood there has been felled
  return spots.filter(({ x, z, scale }) => !byTheStore(x, z, 1 + scale * 2.5));
}

/** From this scale on a tree is tall */
const TALL = 0.78;

/** Metres a tree of scale 1 stands high, whichever of its kind's shapes it has */
const HEIGHTS: Readonly<Record<TreeKind, number>> = { larch: 9, spruce: 11 };

/**
 * Metres from the wide view's eye within which trees are drawn in full, and within which they
 * are at least whole trees; beyond, a tree is a few crossed drawings of one
 */
const REACH = { full: 57, whole: 116 } as const;
const REACH_SMALL = { full: 0, whole: 74 } as const;

/** A drawing has no shaded side of its own: hold it back to the tone of the modelled trees */
const DRAWN_DIM = 0.62;

/** The drawings a far tree is made of */
const DRAWN: Readonly<Record<TreeKind, Clump>> = {
  larch: { cards: ["top-1", "top-2", "top-1"], height: 9, spread: 0 },
  spruce: { cards: ["top-3", "top-4", "top-3"], height: 11, spread: 0 },
};

export interface Conifers {
  /** For the picture itself */
  seen: InstancedMesh[];
  /** Simpler ones in the same places, for the reflection; those in both are only in `both` */
  mirrored: InstancedMesh[];
  both: InstancedMesh[];
}

/** Shapes of each kind of tree; which one a tree takes follows from where it stands in the list */
const SHAPES: Readonly<Record<TreeKind, readonly string[]>> = {
  larch: ["larch", "larch-2"],
  spruce: ["spruce", "spruce-2"],
};

/** A wood of given trees: whole ones thinned out, the rest a few crossed drawings of one */
export function conifers(
  models: ModelPack,
  material: Material,
  trees: readonly (TreeSpot & { whole: boolean })[],
  height: Height
): InstancedMesh[] {
  return (["larch", "spruce"] as const).flatMap((kind) => [true, false].flatMap((whole) => {
    const own = trees.filter((tree) => tree.kind === kind && tree.whole === whole);
    if (own.length === 0) return [];
    const shape = whole ? shapeOf(models, `${kind}-far`) : clumpShape(DRAWN[kind], 9);
    shape.computeBoundingBox();
    const fit = HEIGHTS[kind] / (shape.boundingBox?.max.y ?? HEIGHTS[kind]);
    const sized = own.map((spot) => ({ ...spot, scale: spot.scale * fit }));
    const name = `wood-${kind}${whole ? "" : "-drawn"}`;
    const tone = toneOf(kind, whole ? 1.45 : DRAWN_DIM);
    return [crowd(name, shape, material, sized, height, tone, 0.12)];
  }));
}

/** No two trees in quite the same tone; `dim` for drawings, which have no shaded side */
const toneOf = (kind: TreeKind, dim: number) => (index: number): RGB => {
  const k = (0.92 + ((index * 0.618) % 1) * 0.2) * dim;
  return kind === "larch" ? [k * 1.2, k * 1.1, k * 0.86] : [k * 1.16, k * 1.2, k * 1.04];
};

/** Plants the valley's west bank */
export async function buildConifers(
  models: ModelPack,
  material: Material,
  small: boolean,
  pace: Pace,
  height: Height
): Promise<Conifers> {
  const spots = await treeSpots(small, pace);
  const reach = small ? REACH_SMALL : REACH;
  const out: Conifers = { seen: [], mirrored: [], both: [] };
  const away = (spot: TreeSpot): number =>
    Math.hypot(spot.x - VIEWPOINT.x, spot.z - VIEWPOINT.z);
  for (const kind of ["larch", "spruce"] as const) {
    const own = spots.filter((spot) => spot.kind === kind);
    // The thinned tree is for small ones: a tall one beside the cabin would show its bare top
    const tall = (spot: TreeSpot): boolean => spot.scale >= TALL && away(spot) < reach.whole;
    const near = own.filter((spot) => !small && (away(spot) < reach.full || tall(spot)));
    const rest = own.filter((spot) => !near.includes(spot));
    const middle = rest.filter((spot) => away(spot) < reach.whole && !tall(spot));
    const far = rest.filter((spot) => away(spot) >= reach.whole || tall(spot));
    const plant = (
      name: string,
      shape: BufferGeometry,
      list: readonly TreeSpot[],
      dim = 1
    ): InstancedMesh[] => {
      if (list.length === 0) return [];
      shape.computeBoundingBox();
      const fit = HEIGHTS[kind] / (shape.boundingBox?.max.y ?? HEIGHTS[kind]);
      const sized = list.map((spot) => ({ ...spot, scale: spot.scale * fit }));
      return [crowd(name, shape, material, sized, height, toneOf(kind, dim), 0.12)];
    };
    const simple = shapeOf(models, `${kind}-far`);
    const shapes = SHAPES[kind];
    shapes.forEach((name, i) => {
      const list = near.filter((_, index) => index % shapes.length === i);
      if (list.length > 0) out.seen.push(...plant(name, shapeOf(models, name), list));
    });
    out.mirrored.push(...plant(`${kind}-mirrored`, simple, near));
    out.seen.push(...plant(`${kind}-middle`, simple, middle));
    const drawn = clumpShape(DRAWN[kind], 5);
    out.mirrored.push(...plant(`${kind}-middle-drawn`, drawn, middle, DRAWN_DIM));
    out.both.push(...plant(`${kind}-drawn`, clumpShape(DRAWN[kind], 3), far, DRAWN_DIM));
    await pace();
  }
  return out;
}

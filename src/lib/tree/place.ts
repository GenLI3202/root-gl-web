import type { Place, SkillTree } from "@/data/tree/types";
import type { TrainingText } from "@/data/training-sessions";
import { sizeOf } from "./names";
import type { Point } from "./geometry";

/**
 * Where everything of a tree lies in its picture. There are two pictures: a tall one that grows
 * downward, for every window up to `WIDE_FROM`, and a wide one that grows to the right. Both come
 * from the one grid in the data.
 */
export type ShapeKind = "tall" | "wide";

export interface Shape {
  kind: ShapeKind;
  W: number;
  H: number;
  /** the narrowest the picture is shown, in pixels, with nothing on it touching: signs keep their size there and take more of it */
  least: number;
  /** how much of the ground is drawn beyond both sides, for windows wider than the picture */
  bleed: number;
  at(place: Place): Point;
}

/** Something that lines and trees keep off: a disc, or a box */
export type Solid = { owner: string } & ({ x: number; y: number; r: number } | { x0: number; y0: number; x1: number; y1: number; plate?: boolean });

export interface Spot {
  id: string;
  branch: string;
  x: number;
  y: number;
}

export interface TreeMap {
  shape: Shape;
  spots: Map<string, Spot>;
  labels: Spot[];
  solids: Solid[];
}

/** a sign, in pixels: SkillTree.astro draws it so. The disc lies on its spot, the name hangs below */
export const SIGN = { r: 23, type: 12, top: 19, line: 15, pad: 5, padX: 3 } as const;

/** the plate a name needs, in pixels */
export function plateOf(name: TrainingText): { width: number; height: number; lines: number } {
  const { width, lines } = sizeOf(name);
  return { width: width * SIGN.type + 2 * SIGN.padX, height: lines * SIGN.line + SIGN.pad, lines };
}

export function placeTree(tree: SkillTree, shape: Shape): TreeMap {
  /* one pixel, where the picture is smallest, in its own units */
  const px = shape.W / shape.least;
  const map: TreeMap = { shape, spots: new Map(), labels: [], solids: [] };
  for (const s of tree.skills) {
    const [x, y] = shape.at(s.at);
    const plate = plateOf(s.name);
    const half = (plate.width / 2) * px;
    const top = y + SIGN.top * px;
    map.spots.set(s.id, { id: s.id, branch: s.branch, x, y });
    map.solids.push({ owner: s.id, x, y, r: SIGN.r * px });
    map.solids.push({ owner: s.id, plate: true, x0: x - half, x1: x + half, y0: top, y1: top + plate.height * px });
  }
  for (const b of tree.branches) {
    if (!b.label) continue;
    const [x, y] = shape.at(b.label[shape.kind]);
    const half = (sizeOf(b.name, Infinity).width * 15 * px) / 2 + 2;
    map.labels.push({ id: b.id, branch: b.id, x, y });
    map.solids.push({ owner: `label-${b.id}`, x0: x - half, x1: x + half, y0: y - 18 * px, y1: y + 18 * px });
  }
  return map;
}

/** How far a point is from something solid; less than nothing inside it */
export function away(s: Solid, x: number, y: number): number {
  if ("r" in s) return Math.hypot(x - s.x, y - s.y) - s.r;
  const dx = Math.max(s.x0 - x, x - s.x1);
  const dy = Math.max(s.y0 - y, y - s.y1);
  return dx > 0 && dy > 0 ? Math.hypot(dx, dy) : Math.max(dx, dy);
}

import type { SkillTree } from "@/data/tree/types";
import { clamp, f, type Point } from "./geometry";
import type { TreeMap } from "./place";

/**
 * The branches' pieces of a wall: like `layFields`, every spot belongs to the signs closest to it,
 * but the edges are straight cuts, as if each piece were painted on boards. Neighbours share their
 * edge to the point, so there is neither a gap nor an overlap.
 */
export interface Panels {
  panels: { branch: string; d: string }[];
  /** the edges between two pieces, each once */
  seams: string;
  branchAt(x: number, y: number): string;
}

const GRID = 8;
/** how far a straight cut may pass from the true edge */
const CUT = 12;

export const polyline = (pts: readonly Point[]): string => `M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join("L")}`;
export const polygon = (pts: readonly Point[]): string => `${polyline(pts)}Z`;

/** The corners of a line that matter: what is left out lies within `tolerance` of the rest */
export function corners(pts: readonly Point[], tolerance: number): Point[] {
  if (pts.length < 3) return [...pts];
  const a = pts[0];
  const b = pts[pts.length - 1];
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  let far = 0;
  let at = 0;
  pts.slice(1, -1).forEach(([x, y], i) => {
    const d = length < 1e-6 ? Math.hypot(x - a[0], y - a[1]) : Math.abs((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) / length;
    if (d > far) [far, at] = [d, i + 1];
  });
  if (far <= tolerance) return [a, b];
  return [...corners(pts.slice(0, at + 1), tolerance).slice(0, -1), ...corners(pts.slice(at), tolerance)];
}

export function layPanels(tree: SkillTree, map: TreeMap): Panels {
  const { W, H, bleed, kind } = map.shape;
  /* two cells more on every side: the outer edge is never in the picture */
  const cols = Math.ceil((W + 2 * bleed) / GRID) + 4;
  const rows = Math.ceil(H / GRID) + 4;
  const seeds = [...map.spots.values(), ...map.labels];
  const spread = 2 * (kind === "wide" ? 46 : 36) ** 2;
  const owner = Array.from({ length: cols * rows }, (_, k) => {
    const x = ((k % cols) - 1.5) * GRID - bleed;
    const y = (Math.floor(k / cols) - 1.5) * GRID;
    const sum = new Map<string, number>();
    for (const s of seeds) {
      const d = (s.x - x) ** 2 + (s.y - y) ** 2;
      sum.set(s.branch, (sum.get(s.branch) ?? 0) + Math.exp(-d / spread) + 1e-3 / (d + 1));
    }
    return [...sum].reduce((a, b) => (b[1] > a[1] ? b : a))[0];
  });
  const at = (i: number, j: number): string => (i < 0 || j < 0 || i >= cols || j >= rows ? "" : owner[j * cols + i]);

  /* the corners of the cells, by number, and the edges between cells of different branches */
  const wide = cols + 1;
  const key = (i: number, j: number): number => j * wide + i;
  const point = (k: number): Point => [((k % wide) - 2) * GRID - bleed, (Math.floor(k / wide) - 2) * GRID];
  const net = new Map<number, number[]>();
  const tie = (a: number, b: number): void => {
    net.set(a, [...(net.get(a) ?? []), b]);
    net.set(b, [...(net.get(b) ?? []), a]);
  };
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      if (i < cols && at(i, j - 1) !== at(i, j)) tie(key(i, j), key(i + 1, j));
      if (j < rows && at(i - 1, j) !== at(i, j)) tie(key(i, j), key(i, j + 1));
    }

  /* every edge from one meeting of three pieces to the next is cut straight once, for both sides */
  const outer = new Set([key(0, 0), key(cols, 0), key(0, rows), key(cols, rows)]);
  const meets = (k: number): boolean => net.get(k)!.length !== 2 || outer.has(k);
  const kept = new Set<number>();
  const walked = new Set<string>();
  let seams = "";
  const walk = (from: number, to: number): void => {
    const path = [from, to];
    const pass = (a: number, b: number): void => void walked.add(`${a},${b}`).add(`${b},${a}`);
    pass(from, to);
    for (let here = to; !meets(here) && here !== from; ) {
      const next = net.get(here)!.find((k) => k !== path[path.length - 2])!;
      pass(here, next);
      path.push(next);
      here = next;
    }
    const byPoint = new Map(path.map((k) => [point(k).join(), k]));
    const pts = path.map(point);
    const half = pts.length >> 1;
    const cut = path[0] === path[path.length - 1] ? [...corners(pts.slice(0, half + 1), CUT), ...corners(pts.slice(half), CUT).slice(1)] : corners(pts, CUT);
    for (const p of cut) kept.add(byPoint.get(p.join())!);
    const rim = (k: number): boolean => k % wide === 0 || k % wide === cols || k < wide || k >= rows * wide;
    if (!(rim(path[0]) && rim(path[1]))) seams += polyline(cut);
  };
  for (const pass of [meets, () => true])
    for (const [k, list] of net) if (pass(k)) for (const n of list) if (!walked.has(`${k},${n}`)) walk(k, n);

  const panels = tree.branches.slice(1).map(({ id }) => {
    const next = new Map<number, number[]>();
    const add = (a: number, b: number): void => void next.set(a, [...(next.get(a) ?? []), b]);
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        if (at(i, j) !== id) continue;
        if (at(i, j - 1) !== id) add(key(i, j), key(i + 1, j));
        if (at(i + 1, j) !== id) add(key(i + 1, j), key(i + 1, j + 1));
        if (at(i, j + 1) !== id) add(key(i + 1, j + 1), key(i, j + 1));
        if (at(i - 1, j) !== id) add(key(i, j + 1), key(i, j));
      }
    let d = "";
    while (next.size) {
      let k = [...next.keys()][0];
      const pts: Point[] = [];
      for (let ways; (ways = next.get(k)); ) {
        if (kept.has(k)) pts.push(point(k));
        const to = ways.shift()!;
        if (!ways.length) next.delete(k);
        k = to;
      }
      if (pts.length > 2) d += polygon(pts);
    }
    return { branch: id, d };
  });
  const cell = (v: number, from: number, most: number): number => clamp(Math.floor((v - from) / GRID) + 2, 0, most - 1);
  return { panels, seams, branchAt: (x, y) => at(cell(x, -bleed, cols), cell(y, 0, rows)) };
}

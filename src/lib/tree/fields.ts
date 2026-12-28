import type { SkillTree } from "@/data/tree/types";
import { curve, type Point } from "./geometry";
import type { TreeMap } from "./place";

/**
 * The branches' own pieces of ground: every spot belongs to the signs closest to it, and the edges
 * are drawn soft. The trunk's is what is left.
 */
export interface Field {
  branch: string;
  d: string;
}

const GRID = 8;

/** `beyond` are more places that belong to a branch, where it has no sign */
export function layFields(tree: SkillTree, map: TreeMap, beyond: readonly { branch: string; x: number; y: number }[] = []): Field[] {
  const { W, H, bleed, kind } = map.shape;
  const cols = Math.ceil((W + 2 * bleed) / GRID) + 2;
  const rows = Math.ceil(H / GRID) + 2;
  const seeds = [...map.spots.values(), ...map.labels, ...beyond];
  const spread = 2 * (kind === "wide" ? 44 : 34) ** 2;
  const owner = Array.from({ length: cols * rows }, (_, k) => {
    const i = k % cols;
    const j = Math.floor(k / cols);
    const x = (i - 1) * GRID - bleed + Math.sin(j * 0.31) * 5;
    const y = (j - 1) * GRID + Math.sin(i * 0.37) * 6;
    const sum = new Map<string, number>();
    for (const s of seeds) {
      const d = (s.x - x) ** 2 + (s.y - y) ** 2;
      sum.set(s.branch, (sum.get(s.branch) ?? 0) + Math.exp(-d / spread) + 1e-3 / (d + 1));
    }
    return [...sum].reduce((a, b) => (b[1] > a[1] ? b : a))[0];
  });
  const at = (i: number, j: number): string | null => (i < 0 || j < 0 || i >= cols || j >= rows ? null : owner[j * cols + i]);

  return tree.branches.slice(1).map(({ id }) => {
    /* the edges of its cells, each leading on to the next one round it */
    const next = new Map<string, Point[]>();
    const add = (x0: number, y0: number, x1: number, y1: number): void => {
      next.set(`${x0},${y0}`, [...(next.get(`${x0},${y0}`) ?? []), [x1, y1]]);
    };
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        if (at(i, j) !== id) continue;
        if (at(i, j - 1) !== id) add(i, j, i + 1, j);
        if (at(i + 1, j) !== id) add(i + 1, j, i + 1, j + 1);
        if (at(i, j + 1) !== id) add(i + 1, j + 1, i, j + 1);
        if (at(i - 1, j) !== id) add(i, j + 1, i, j);
      }
    let d = "";
    while (next.size) {
      let [x, y] = [...next.keys()][0].split(",").map(Number);
      let p: Point[] = [];
      for (let ways; (ways = next.get(`${x},${y}`)); ) {
        p.push([(x - 1.5) * GRID - bleed, (y - 1.5) * GRID]);
        const to = ways.shift()!;
        if (!ways.length) next.delete(`${x},${y}`);
        [x, y] = to;
      }
      /* a speck of a few cells is no field */
      if (p.length < 14) continue;
      const soft = (q: Point, i: number, k: 0 | 1): number => (p[(i + p.length - 1) % p.length][k] + q[k] * 2 + p[(i + 1) % p.length][k]) / 4;
      for (let n = 0; n < 7; n++) p = p.map((q, i): Point => [soft(q, i, 0), soft(q, i, 1)]);
      p = p.filter((_, i) => i % 4 === 0);
      d += `${curve([...p, p[0]])}Z`;
    }
    return { branch: id, d };
  });
}

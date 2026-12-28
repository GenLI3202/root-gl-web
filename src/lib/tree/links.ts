import type { SkillTree } from "@/data/tree/types";
import { clamp, evenly, shift, type Point } from "./geometry";
import { away, type Solid, type TreeMap } from "./place";
import { wayId } from "./state";

/**
 * The lines from what comes first to what it opens. Each finds its own way round every sign and
 * name: the shortest path on a fine grid, then pulled smooth.
 */
export interface Link {
  id: string;
  from: string;
  to: string;
  /** the branch it leads into */
  branch: string;
  /** the way one usually comes: broader than the others */
  main: boolean;
  width: number;
  pts: Point[];
}

/** the lines' widths, and how far a relaxed line swings from side to side */
export interface LinkStyle {
  main: number;
  side: number;
  sway: number;
}

const GRID = 6;
const STEP = 9;

export function layLinks(tree: SkillTree, map: TreeMap, style: LinkStyle): Link[] {
  const { W, H } = map.shape;
  const cols = Math.ceil(W / GRID);
  const rows = Math.ceil(H / GRID);
  const used = new Float32Array(cols * rows);
  const near = Array.from({ length: cols * rows }, (_, k) =>
    map.solids.flatMap((s): [number, Solid][] => {
      const d = away(s, (k % cols) * GRID, Math.floor(k / cols) * GRID);
      return d < 24 ? [[d, s]] : [];
    }),
  );
  const spot = (id: string) => map.spots.get(id)!;
  const reach = (l: { from: string; to: string }): number => Math.hypot(spot(l.from).x - spot(l.to).x, spot(l.from).y - spot(l.to).y);
  const wanted = tree.skills
    .flatMap((s) => s.needs.map((from, i) => ({ id: wayId(from, s.id), from, to: s.id, branch: s.branch, main: i === 0, told: s.told?.includes(from) })))
    .filter((l) => !l.told)
    .sort((a, b) => Number(b.main) - Number(a.main) || reach(a) - reach(b));

  return wanted.map(({ id, from, to, branch, main }) => {
    const a = spot(from);
    const b = spot(to);
    const width = main ? style.main : style.side;
    const mine = (s: Solid): boolean => s.owner === from || s.owner === to;
    const cost = (k: number): number => {
      let c = 1 + used[k];
      for (const [d, s] of near[k]) {
        if (mine(s)) {
          if ("plate" in s && d < 2) c += 0.8;
          continue;
        }
        const gap = d - width / 2 - 1.5;
        if (gap < 0) c += 60 - gap * 12;
        else if (gap < 9) c += (9 - gap) * 0.12;
      }
      return c;
    };
    const cell = (p: { x: number; y: number }): number =>
      clamp(Math.round(p.y / GRID), 0, rows - 1) * cols + clamp(Math.round(p.x / GRID), 0, cols - 1);
    const path = search(cell(a), cell(b), cols, rows, cost, width / 2 + 2);
    for (const k of path)
      for (let dj = -1; dj <= 1; dj++)
        for (let di = -1; di <= 1; di++) {
          const q = k + dj * cols + di;
          if (q >= 0 && q < used.length) used[q] = Math.min(3, used[q] + 0.35);
        }
    let pts = path.map((k): Point => [(k % cols) * GRID, Math.floor(k / cols) * GRID]);
    pts[0] = [a.x, a.y];
    pts[pts.length - 1] = [b.x, b.y];
    const others = map.solids.filter((s) => !mine(s));
    pts = relax(evenly(pts, STEP), others, W, width, 60);
    pts = relax(sway(pts, main ? style.sway : style.sway * 0.7), others, W, width, 5);
    return { id, from, to, branch, main, width, pts: evenly(pts, STEP) };
  });
}

/** A* over the grid's cells, with a small heap; returns the cells from one end to the other */
function search(from: number, to: number, cols: number, rows: number, cost: (k: number) => number, margin: number): number[] {
  const best = new Float64Array(cols * rows).fill(Infinity);
  const back = new Int32Array(cols * rows).fill(-1);
  const heap: [number, number][] = [];
  const tx = to % cols;
  const ty = Math.floor(to / cols);
  const guess = (k: number): number => Math.hypot((k % cols) - tx, Math.floor(k / cols) - ty);
  const push = (p: number, k: number): void => {
    let i = heap.push([p, k]) - 1;
    while (i > 0) {
      const u = (i - 1) >> 1;
      if (heap[u][0] <= heap[i][0]) break;
      [heap[u], heap[i]] = [heap[i], heap[u]];
      i = u;
    }
  };
  const pop = (): number => {
    const top = heap[0][1];
    const end = heap.pop()!;
    if (!heap.length) return top;
    heap[0] = end;
    for (let i = 0; ; ) {
      let c = i * 2 + 1;
      if (c >= heap.length) break;
      if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++;
      if (heap[i][0] <= heap[c][0]) break;
      [heap[c], heap[i]] = [heap[i], heap[c]];
      i = c;
    }
    return top;
  };
  best[from] = 0;
  push(guess(from), from);
  while (heap.length) {
    const k = pop();
    if (k === to) break;
    const i = k % cols;
    const j = Math.floor(k / cols);
    for (let dj = -1; dj <= 1; dj++)
      for (let di = -1; di <= 1; di++) {
        const x = i + di;
        const y = j + dj;
        if ((!di && !dj) || x * GRID < margin || y * GRID < margin || x * GRID > (cols - 1) * GRID - margin || y >= rows) continue;
        const q = y * cols + x;
        const c = best[k] + cost(q) * (di && dj ? 1.414 : 1);
        if (c < best[q] - 1e-9) {
          best[q] = c;
          back[q] = k;
          push(c + guess(q), q);
        }
      }
  }
  const path: number[] = [];
  for (let k = to; k !== -1; k = back[k]) path.push(k);
  return path.reverse();
}

/** Pulls a line taut like a rubber band, keeping it off everything it must not touch */
function relax(pts: readonly Point[], others: readonly Solid[], W: number, width: number, times: number): Point[] {
  const need = width / 2 + 3;
  const push = (x: number, y: number): Point => {
    for (const s of others) {
      const d = away(s, x, y);
      if (d >= need) continue;
      x += (away(s, x + 0.5, y) - away(s, x - 0.5, y)) * (need - d);
      y += (away(s, x, y + 0.5) - away(s, x, y - 0.5)) * (need - d);
    }
    return [clamp(x, width / 2 + 2, W - width / 2 - 2), y];
  };
  let p: Point[] = pts.map(([x, y]) => [x, y]);
  const pull = (i: number, k: 0 | 1): number => p[i][k] + ((p[i - 1][k] + p[i + 1][k]) / 2 - p[i][k]) * 0.6;
  for (let n = 0; n < times; n++) p = p.map((q, i) => (i === 0 || i === p.length - 1 ? q : push(pull(i, 0), pull(i, 1))));
  return p;
}

/** A line swings a little from side to side */
function sway(pts: readonly Point[], by: number): Point[] {
  const n = pts.length - 1;
  const swings = Math.max(1, Math.round(n / 9));
  return shift(pts, (i) => Math.sin((i / n) * Math.PI * swings + (swings % 2 ? 0 : 0.4)) * Math.sin((i / n) * Math.PI) * by);
}

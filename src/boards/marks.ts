/**
 * How a line is marked, on the flat picture and on the standing wall alike: a light round every
 * hold (its colour and its shape both say what it is for), numbers in the order the hands come to
 * them, and one arrow from the hand or foot that goes to where it goes.
 */
import type { Grid } from "@/data/boards/geometry";
import type { Place, Role } from "@/data/boards/types";
import type { Climb } from "./climb";

export type Dot = readonly [number, number];

/** centimetres from the middle of a hold: the hold itself stays free. The start has two thin rings in the room of one */
export const LIGHT = { inner: 11, outer: 15.5, start: [[10.8, 12.6], [14, 15.8]] } as const;
/** the ring round where it goes now */
export const GOAL = 19.5;

const DIRS: readonly Dot[] = [[-0.75, 0.66], [0.75, 0.66], [-1, 0], [1, 0], [-0.94, 0.34], [0.94, 0.34], [-0.75, -0.66], [0.75, -0.66], [-0.94, -0.34], [0.94, -0.34], [0, 1], [0, -1]];
/** from the middle of the hold to the middle of its number, centimetres */
const ASIDE = 25;

/** which way off its hold each number stands: where it is farthest from every other light, and on the board */
export function numberSides({ grid, problem, order }: Pick<Climb, "grid" | "problem" | "order">): Map<Place, Dot> {
  const lights = Object.keys(problem.holds).map((p) => [p, at(grid, p)] as const);
  /* the hands' way from hold to hold: an arrow will lie there */
  const line = [...order.keys()].map((p) => at(grid, p));
  const way = line.slice(1).flatMap(([x, y], i) => [0.25, 0.5, 0.75].map((k): Dot => [line[i][0] + (x - line[i][0]) * k, line[i][1] + (y - line[i][1]) * k]));
  const taken: Dot[] = [];
  return new Map(
    [...order.keys()].map((place) => {
      const [u, v] = at(grid, place);
      const room = (dir: Dot, i: number): number => {
        const [x, y] = [u + dir[0] * ASIDE, v + dir[1] * ASIDE];
        if (Math.abs(x) > grid.half - 7 || y > grid.kick + grid.long - 7) return -1;
        const far = ([a, b]: Dot): number => Math.hypot(a - x, b - y);
        /* two numbers on top of each other are worse than one that touches a light */
        return Math.min(44, ...lights.filter(([p]) => p !== place).map(([, q]) => far(q)), ...taken.map((q) => far(q) * 0.75), ...way.map(([a, b]) => Math.hypot(a - x, b - y) * 1.3)) - i * 0.4;
      };
      const best = DIRS.reduce((a, b, i) => (room(b, i) > room(a, DIRS.indexOf(a)) ? b : a), DIRS[0]);
      taken.push([u + best[0] * ASIDE, v + best[1] * ASIDE]);
      return [place, best] as const;
    }),
  );
}

export function at(grid: Grid, place: Place): Dot {
  const spot = grid.at(place);
  if (!spot) throw new Error(`No place ${place} on the board`);
  return spot;
}

/** a piece of the body in the picture: from one end to the other, so thick */
export interface Bar {
  a: Dot;
  b: Dot;
  r: number;
}
/** does the body cover a place, or touch what is so large there */
export const hidden = (bars: readonly Bar[], [x, y]: Dot, size: number): boolean =>
  bars.some(({ a, b, r }) => {
    const [u, v] = [b[0] - a[0], b[1] - a[1]];
    const k = Math.max(0, Math.min(1, ((x - a[0]) * u + (y - a[1]) * v) / (u * u + v * v || 1)));
    return Math.hypot(x - a[0] - u * k, y - a[1] - v * k) < r + size;
  });

const f = (n: number): string => n.toFixed(1);

/** a number on its white disc, `wide` across; pale once it is climbed past */
export const numberSvg = (n: number, [x, y]: Dot, wide: number, past: boolean): string =>
  `<g class="num${past ? " past" : ""}"><circle cx="${f(x)}" cy="${f(y)}" r="${f(wide / 2 - 0.9)}"/><text x="${f(x)}" y="${f(y + wide * 0.225)}" font-size="${f(wide * 0.64)}">${n}</text></g>`;

/** a light as the flat picture draws it, `k` units to a centimetre */
export function lightSvg(role: Role, [x, y]: Dot, k = 1): string {
  const r = ((LIGHT.inner + LIGHT.outer) / 2) * k;
  const wide = (LIGHT.outer - LIGHT.inner) * k;
  const open = (shape: string, width = wide): string => `<${shape} class="lit ${role}" stroke-width="${f(width)}"/>`;
  if (role === "finish") return open(`rect x="${f(x - r)}" y="${f(y - r)}" width="${f(2 * r)}" height="${f(2 * r)}"`);
  if (role === "foot") return open(`path d="M${f(x)} ${f(y - r)}L${f(x + r)} ${f(y + r * 0.72)}H${f(x - r)}Z"`, wide * 0.85);
  if (role !== "start") return open(`circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}"`);
  return LIGHT.start.map(([a, b]) => open(`circle cx="${f(x)}" cy="${f(y)}" r="${f(((a + b) / 2) * k)}"`, (b - a) * k)).join("");
}

/** the shortest arrow there is */
const SHORTEST = 24;

/**
 * The arrow, in the units of the picture it lies on: bowed a little outward, from where the hand or
 * foot is now to the ring round its goal. It begins in the hand or shoe itself, seen even through the
 * back that may hide it; where that is almost in the ring already, it begins behind it, as long as
 * the limb has not set out. Once it is on its `way` the arrow grows shorter and is gone at the ring.
 */
export function arrowSvg(limb: Dot, to: Dot, ring: number, { foot, way, k = 1 }: { foot: boolean; way: boolean; k?: number }): string {
  const far = Math.hypot(to[0] - limb[0], to[1] - limb[1]) || 1;
  const stop = ring + 2 * k;
  if (way && far - stop < 8 * k) return "";
  const l = way ? far : Math.max(far, stop + SHORTEST * k);
  const from: Dot = [to[0] + ((limb[0] - to[0]) * l) / far, to[1] + ((limb[1] - to[1]) * l) / far];
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  const free = l - stop;
  const bow = (dx >= 0 ? 1 : -1) * Math.min(34 * k, l * 0.2) * Math.min(1, free / (80 * k));
  const m: Dot = [from[0] + dx / 2 - (dy / l) * bow, from[1] + dy / 2 + (dx / l) * bow];
  const w = Math.hypot(to[0] - m[0], to[1] - m[1]) || 1;
  const [ux, uy] = [(to[0] - m[0]) / w, (to[1] - m[1]) / w];
  const tip: Dot = [to[0] - ux * stop, to[1] - uy * stop];
  const size = Math.min((foot ? 9.5 : 12) * k, free * 0.42);
  const wing = (s: number): string => `${f(tip[0] - ux * size + s * uy * size * 0.72)} ${f(tip[1] - uy * size - s * ux * size * 0.72)}`;
  const d = `M${f(from[0])} ${f(from[1])}Q${f(m[0])} ${f(m[1])} ${f(tip[0] - ux * 2 * k)} ${f(tip[1] - uy * 2 * k)}M${wing(1)}L${f(tip[0])} ${f(tip[1])}L${wing(-1)}`;
  const thick = (foot ? 3.4 : 5) * k;
  const end = `<circle class="limb ${foot ? "shoe" : "skin"}" cx="${f(limb[0])}" cy="${f(limb[1])}" r="${f((foot ? 5 : 6) * k)}" stroke-width="${f(1.8 * k)}"/>`;
  return `<path class="way-under" stroke-width="${f(thick + 4.4 * k)}" d="${d}"/><path class="way" stroke-width="${f(thick)}" d="${d}"/>${end}`;
}

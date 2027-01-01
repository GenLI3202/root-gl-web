/**
 * Makes a solid out of a maker's model (src/data/boards/models), one way for all of them, in the
 * terms of its outline (outline.ts). Nothing here draws or touches the page.
 */
import { ShapeUtils, Vector2 } from "three";
import type { HoldModel, Line } from "@/data/boards/models/types";
import { beyond, ellipse, heightAt, insideLines, inward, lerp, rounded, sideIn } from "./outline";
import type { P2, P3 } from "./outline";

const SOFT = 0.15;
/** half the sink round a bolt */
export const SINK = 0.95;
/** faces that meet at more than this (a cosine) keep their edge */
const CREASE = Math.cos((34 * Math.PI) / 180);

export interface Solid {
  points: P3[];
  normals: P3[];
  triangles: number[];
}

export interface Made {
  /** the whole hold, but for its smooth patches, and those */
  body: Solid;
  slick: Solid;
  /** its sides and its bottom again, as far as a line round it needs them */
  shell: Solid;
  /** what lies in its shade: the floors of its holes, and last the sink of its bolt */
  dark: P3[][];
  /** where its face begins, and the rims of its holes */
  edges: P3[][];
}

export function solidOf(model: HoldModel): Made {
  const { soft = SOFT, top, holes = [] } = model;
  const rim = rounded(model);
  const n = rim.length;
  const faces: P3[][] = [];
  const smooth = new Set<P3[]>();
  const ring = (k: number): P3[] =>
    rim.map(([x, y, high, slope = 0.4]) => {
      const a = (k * Math.PI) / 2;
      if (slope < 0) return [...inward([x, y], -slope * (1 - k)), high * k];
      return [...inward([x, y], slope * lerp(k, 1 - Math.cos(a), soft)), high * lerp(k, Math.sin(a), soft)];
    });
  const band = (low: readonly P3[], up: readonly P3[]): void =>
    low.forEach((p, i) => {
      const j = (i + 1) % low.length;
      faces.push([p, low[j], up[j]], [p, up[j], up[i]]);
    });
  const sides = (soft > 0.4 ? [0, 0.35, 0.68, 1] : [0, 1]).map(ring);
  sides.slice(1).forEach((up, i) => band(sides[i], up));
  /* two triangles to every place of the rim, band by band */
  faces.forEach((f, i) => (model.slick ?? []).some((patch) => sideIn(model, patch, Math.floor(i / 2) % n)) && smooth.add(f));
  /* closed below as well, or the line round it would show its inside where it meets the wood */
  sides[0].forEach((p, i) => faces.push([sides[0][(i + 1) % n], p, [0, 0, 0]]));
  const outside = new Set(faces);
  const face = sides.at(-1) as P3[];

  const sink = ellipse({ at: [0, 0], r: [SINK, SINK] }, 10).map((p): P3 => [...p, top]);
  const mouths = holes.map((h) => ellipse(h).map((p): P3 => [...p, heightAt(model, p)]));
  if (holes.length) {
    const flat = (r: readonly P3[]): Vector2[] => r.map(([x, y]) => new Vector2(x, y));
    const all = [...face, ...mouths.flat(), ...sink];
    for (const [a, b, c] of ShapeUtils.triangulateShape(flat(face), [...mouths, sink].map(flat))) faces.push([all[a], all[b], all[c]]);
  } else {
    /* halfway in, a little nearer to the top than a straight line: the face is never quite flat */
    const middle = face.map(([x, y, z]): P3 => {
      const l = Math.hypot(x, y);
      const k = lerp(SINK / l, 1, 0.5);
      return [x * k, y * k, lerp(z, top, 0.5 + 0.12 * soft)];
    });
    band(face, middle);
    /* down to the sink: both rings are walked round together, whichever has the nearer next place goes on */
    const round = (ring: readonly P3[]): { at: number[]; first: number } => {
      const angles = ring.map(([x, y]) => (Math.atan2(y, x) + 2 * Math.PI) % (2 * Math.PI));
      return { at: angles, first: angles.indexOf(Math.min(...angles)) };
    };
    const [outer, inner] = [round(middle), round(sink)];
    const angle = (ring: { at: number[]; first: number }, k: number): number => ring.at[(ring.first + k) % ring.at.length] + 2 * Math.PI * Math.floor(k / ring.at.length);
    const place = (ring: readonly P3[], { first }: { first: number }, k: number): P3 => ring[(first + k) % ring.length];
    for (let [i, j] = [0, 0]; i < n || j < sink.length; ) {
      const [p, q] = [place(middle, outer, i), place(sink, inner, j)];
      if (j >= sink.length || (i < n && angle(outer, i + 1) <= angle(inner, j + 1))) {
        faces.push([p, place(middle, outer, i + 1), q]);
        i += 1;
      } else {
        faces.push([p, place(sink, inner, j + 1), q]);
        j += 1;
      }
    }
  }
  /* the bottom of the sink, under its dark disc */
  sink.forEach((p, i) => faces.push([p, sink[(i + 1) % 10], [0, 0, top]]));
  const floors = holes.map((h, i) => {
    const floor = ellipse(h, 14, 0.82).map((p, j): P3 => [...p, h.deep === undefined ? 0.05 : Math.max(0.05, mouths[i][j][2] - h.deep)]);
    /* seen from inside: the other way round */
    band([...mouths[i]], floor);
    return floor;
  });
  const patches = model.slick ?? [];
  const all = patches.flatMap((patch) => ("within" in patch ? patch.within : [])).reduce<P3[][]>(
    (list, line) =>
      list.flatMap((f) => {
        const parts = parted(f, line);
        if (smooth.has(f)) parts.forEach((g) => smooth.add(g));
        return parts;
      }),
    faces,
  );
  for (const f of all) {
    const middle: P2 = [(f[0][0] + f[1][0] + f[2][0]) / 3, (f[0][1] + f[1][1] + f[2][1]) / 3];
    if (patches.some((patch) => insideLines(patch, middle))) smooth.add(f);
  }
  const [body, slick] = shaded(all, (f) => (smooth.has(f) ? 1 : 0), 2);
  const [, shell] = shaded(faces, (f) => (outside.has(f) ? 1 : 0), 2);
  return { body, slick, shell, dark: [...floors, sink.map(([x, y, z]): P3 => [x, y, z + 0.06])], edges: [face, ...mouths] };
}

/** a triangle cut by a line over the hold, seen from the front */
function parted(face: P3[], line: Line): P3[][] {
  const away = face.map(([x, y]) => beyond(line, [x, y]));
  if (away.every((d) => d <= 1e-6) || away.every((d) => d >= -1e-6)) return [face];
  return [-1, 1].flatMap((sign) => {
    const shape = face.flatMap((p, i): P3[] => {
      const j = (i + 1) % face.length;
      const k = away[i] / (away[i] - away[j]);
      const cross: P3[] = away[i] * away[j] < 0 ? [[lerp(p[0], face[j][0], k), lerp(p[1], face[j][1], k), lerp(p[2], face[j][2], k)]] : [];
      return away[i] * sign >= 0 ? [p, ...cross] : cross;
    });
    return shape.slice(2).map((p, i) => [shape[0], shape[i + 1], p]);
  });
}

/** every face with its own three corners, put into so many solids; a corner leans the way of all faces round it that turn only a little */
function shaded(faces: readonly P3[][], into: (face: P3[]) => number, many: number): Solid[] {
  const key = (p: P3): string => p.map((v) => Math.round(v * 200)).join();
  const way = faces.map(([a, b, c]): P3 => {
    const [u, v] = [b, c].map((p) => p.map((x, i) => x - a[i]));
    return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  });
  const round = new Map<string, number[]>();
  faces.forEach((f, i) => f.forEach((p) => round.set(key(p), [...(round.get(key(p)) ?? []), i])));
  const solids = Array.from({ length: many }, (): Solid => ({ points: [], normals: [], triangles: [] }));
  faces.forEach((f, i) => {
    const solid = solids[into(f)];
    const own = Math.hypot(...way[i]);
    if (own < 1e-6) return;
    for (const p of f) {
      const sum = [0, 0, 0];
      for (const j of round.get(key(p)) ?? []) {
        const l = Math.hypot(...way[j]);
        if (l < 1e-6 || way[j].reduce((s, v, k) => s + v * way[i][k], 0) / l / own < CREASE) continue;
        way[j].forEach((v, k) => (sum[k] += v));
      }
      const l = Math.hypot(...sum) || 1;
      solid.triangles.push(solid.points.length);
      solid.points.push(p);
      solid.normals.push([sum[0] / l, sum[1] / l, sum[2] / l]);
    }
  });
  return solids;
}

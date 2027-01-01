/**
 * The outline of a maker's hold (src/data/boards/models) and how high its face is, without anything
 * that builds solids: the flat picture, which is there first, needs no more. Centimetres, the bolt at
 * the middle, x to the right, y up, z off the wood.
 */
import type { Corner, Hole, HoldModel, Line, Patch } from "../data/boards/models/types";

export type P2 = readonly [number, number];
export type P3 = readonly [number, number, number];

const ROUND = 0.9;
export const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
const mix = (a: Corner, b: Corner, k: number): Corner => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3] ?? 0.4, b[3] ?? 0.4, k)];

/** how many places a corner's rounding has, less one: many corners make a round hold by themselves */
const stepsOf = ({ rim, round = ROUND }: Pick<HoldModel, "rim" | "round">): number => (round > 1.4 && rim.length < 8 ? 4 : round > 0.3 ? 2 : 1);

/** the corners with their roundings */
export function rounded({ rim, round = ROUND }: Pick<HoldModel, "rim" | "round">): Corner[] {
  return rim.flatMap((p, i) => {
    const [a, b] = [rim[(i + rim.length - 1) % rim.length], rim[(i + 1) % rim.length]];
    const cut = (q: Corner): number => {
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      return Math.min(round / l, 0.46);
    };
    const [from, to] = [mix(p, a, cut(a)), mix(p, b, cut(b))];
    const steps = stepsOf({ rim, round });
    return Array.from({ length: steps + 1 }, (_, j) => mix(mix(from, p, j / steps), mix(p, to, j / steps), j / steps));
  });
}

/** a place moved toward the bolt by so many centimetres */
export const inward = ([x, y]: P2, by: number): P2 => {
  const l = Math.hypot(x, y) || 1;
  const k = Math.max(0.12, 1 - by / l);
  return [x * k, y * k];
};

/** how high the face is over a place: from its own rim to the bolt */
export function heightAt(model: HoldModel, [x, y]: P2): number {
  const face = rounded(model).map((c): P3 => [...inward([c[0], c[1]], Math.max(0, c[3] ?? 0.4)), c[2]]);
  for (let i = 0; i < face.length; i += 1) {
    const [a, b] = [face[i], face[(i + 1) % face.length]];
    const d = a[0] * b[1] - a[1] * b[0];
    const [s, t] = [(x * b[1] - y * b[0]) / d, (a[0] * y - a[1] * x) / d];
    if (s >= -1e-9 && t >= -1e-9) return lerp(model.top, (a[2] * s + b[2] * t) / (s + t || 1), Math.min(1, s + t));
  }
  return model.top;
}

export const ellipse = ({ at, r, turn = 0 }: Hole, n = 14, grow = 1): P2[] => {
  const t = (turn * Math.PI) / 180;
  return Array.from({ length: n }, (_, i) => (i / n) * Math.PI * 2).map((a) => {
    const [u, v] = [Math.cos(a) * r[0] * grow, Math.sin(a) * r[1] * grow];
    return [at[0] + u * Math.cos(t) - v * Math.sin(t), at[1] + u * Math.sin(t) + v * Math.cos(t)];
  });
};

/** does the side between this place of the rounded rim and the next belong to the patch */
export function sideIn(model: HoldModel, patch: Patch, i: number): boolean {
  if (!("sides" in patch)) return false;
  const each = stepsOf(model) + 1;
  const n = model.rim.length;
  const [from, to] = patch.sides;
  const within = (corner: number): boolean => (corner - from + n) % n <= (to - from + n) % n;
  const a = Math.floor(i / each) % n;
  const b = Math.floor(((i + 1) % (n * each)) / each);
  return within(a) && within(b) && (a === b || (b - from + n) % n > (a - from + n) % n);
}

/** above 0 to the left of a patch's line, centimetres */
export const beyond = ([[a, b], [c, d]]: Line, [x, y]: P2): number => ((c - a) * (y - b) - (d - b) * (x - a)) / (Math.hypot(c - a, d - b) || 1);

/** is a place seen from the front in a patch that lines bound */
export const insideLines = (patch: Patch, p: P2, least = 0): boolean => "within" in patch && patch.within.every((line) => beyond(line, p) > least);

/** the part of a shape to the left of a line */
function leftOf(shape: readonly P2[], line: Line): P2[] {
  return shape.flatMap((p, i) => {
    const q = shape[(i + 1) % shape.length];
    const [s, t] = [beyond(line, p), beyond(line, q)];
    const cross: P2[] = s * t < 0 ? [[lerp(p[0], q[0], s / (s - t)), lerp(p[1], q[1], s / (s - t))]] : [];
    return s >= 0 ? [p, ...cross] : cross;
  });
}

/** is a place inside a shape */
export const inside = (shape: readonly P2[], [x, y]: P2): boolean =>
  shape.reduce((odd, [a, b], i) => {
    const [c, d] = shape[(i + 1) % shape.length];
    return b > y !== d > y && x < a + ((c - a) * (y - b)) / (d - b) ? !odd : odd;
  }, false);

/** the smooth patches from the front */
export function slickShapes(model: HoldModel): P2[][] {
  const rim = rounded(model);
  return (model.slick ?? []).flatMap((patch) => {
    if ("within" in patch) {
      const shape = patch.within.reduce<P2[]>(leftOf, rim.map(([x, y]) => [x, y]));
      return shape.length < 3 ? [] : [shape];
    }
    const run = rim.flatMap((_, i) => (sideIn(model, patch, i) ? [i] : []));
    /* the first one after a gap begins it */
    const first = run.find((i) => !run.includes((i + rim.length - 1) % rim.length)) ?? run[0];
    if (first === undefined) return [];
    const places = Array.from({ length: run.length + 1 }, (_, k) => rim[(first + k) % rim.length]);
    return [[...places.map(([x, y]): P2 => [x, y]), ...places.map(([x, y, , slope = 0.4]): P2 => inward([x, y], Math.max(0.5, slope))).reverse()]];
  });
}

/** a line of light: how it leans once the hold hangs, degrees; how long at most and at least; how far from a bolt or a screw */
const SHINE = { lean: 62, long: [4.5, 3.2, 2.2, 1.4, 0.8], clear: 1.2 } as const;

/** one line of light on a hold's smooth parts, on the hold, as it hangs turned by so much: where they have room for it, rather up and to the left */
export function shineOf(model: HoldModel, turn: number): P3[] | null {
  const to = ((SHINE.lean - turn) * Math.PI) / 180;
  const [c, s] = [Math.cos(to), Math.sin(to)];
  const up = ((120 - turn) * Math.PI) / 180;
  const fixed: P2[] = [[0, 0], ...(model.screws ?? [])];
  const shapes = slickShapes(model);
  for (const long of SHINE.long) {
    let best: { at: P2; worth: number } | null = null;
    for (const shape of shapes)
      for (let x = -12; x <= 12; x += 0.5)
        for (let y = -12; y <= 12; y += 0.5) {
          const along = [-0.5, -0.25, 0, 0.25, 0.5].map((k): P2 => [x + c * long * k, y + s * long * k]);
          /* a short one may come closer to everything */
          const [beside, clear] = [Math.min(0.7, long * 0.3), Math.min(SHINE.clear, 0.55 + long * 0.4)];
          const room = along.every(([u, v]) => [-beside, beside].every((w) => inside(shape, [u - s * w, v + c * w])) && fixed.every(([p, q]) => Math.hypot(u - p, v - q) > clear));
          const worth = x * Math.cos(up) + y * Math.sin(up);
          if (room && (!best || worth > best.worth)) best = { at: [x, y], worth };
        }
    if (best) return [-0.5, 0, 0.5].map((k): P3 => {
      const at: P2 = [best.at[0] + c * long * k, best.at[1] + s * long * k];
      return [...at, heightAt(model, at) + 0.15];
    });
  }
  return null;
}

/** is the hold smooth there: on its rim the side counts, farther in the face */
export function slickAt(model: HoldModel, p: P2): boolean {
  const rim = rounded(model);
  const far = (i: number): number => {
    const [[a, b], [c, d]] = [rim[i], rim[(i + 1) % rim.length]];
    const k = Math.max(0, Math.min(1, ((p[0] - a) * (c - a) + (p[1] - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2 || 1)));
    return Math.hypot(p[0] - lerp(a, c, k), p[1] - lerp(b, d, k));
  };
  const near = rim.reduce((best, _, i) => (far(i) < far(best) ? i : best), 0);
  return (model.slick ?? []).some((patch) => ("within" in patch ? insideLines(patch, p) : far(near) < 1.2 && sideIn(model, patch, near)));
}

/** the outline from the front, where it meets the wood, where its face begins, and its holes */
export function outlineOf(model: HoldModel): { rim: P2[]; foot: P2[]; face: P2[]; holes: P2[][] } {
  const rim = rounded(model);
  return {
    rim: rim.map(([x, y]) => [x, y]),
    foot: rim.map(([x, y, , slope = 0.4]) => inward([x, y], Math.max(0, -slope))),
    face: rim.map(([x, y, , slope = 0.4]) => inward([x, y], Math.max(0, slope))),
    holes: (model.holes ?? []).map((h) => ellipse(h)),
  };
}

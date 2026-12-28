import { dice, type Point } from "./geometry";
import type { Link } from "./links";
import { corners, polygon, polyline } from "./panels";

/**
 * A line as climbers mark a boulder problem: strips of coloured tape, each torn off and stuck over
 * the end of the one before.
 */
/** a strip shorter than this is not worth tearing off */
const SHORTEST = 24;

/** the few straight pieces a line is made of */
export function bends({ pts }: Pick<Link, "pts">): Point[] {
  let out = corners(pts, 3.5);
  const gap = (a: Point, b: Point): number => Math.hypot(b[0] - a[0], b[1] - a[1]);
  for (let i = 1; i < out.length - 1; )
    if (Math.min(gap(out[i], out[i - 1]), gap(out[i], out[i + 1])) < SHORTEST) out = out.filter((_, k) => k !== i);
    else i++;
  return out;
}

/** the strips, from the first to the last; the same line is torn alike in every build */
export function strips(link: Pick<Link, "id" | "pts" | "width">): string[] {
  const roll = dice([...link.id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) | 0, 7));
  const pts = bends(link);
  const w = link.width;
  return pts.slice(1).map((b, i) => {
    const a = pts[i];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [ux, uy] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
    const on = (along: number, side: number): Point => [a[0] + ux * along - uy * side, a[1] + uy * along + ux * side];
    const from = i ? -w * 0.6 : 0;
    const to = length + (i < pts.length - 2 ? w * 0.6 : 0);
    /* small teeth across the end, never twice the same */
    const torn = (at: number, out: 1 | -1): Point[] =>
      [-0.5, -0.25, 0, 0.25, 0.5].map((side, k) => on(at + out * (k % 2 ? 1.6 : -0.6) * (0.6 + roll() * 0.8), side * w * out));
    return polygon([...torn(to, 1), ...torn(from, -1)]);
  });
}

/** where tape will go once the lesson is there: its two edges */
export function outline(link: Pick<Link, "pts" | "width">): string {
  const pts = bends(link);
  const way = (a: Point, b: Point): Point => {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  };
  const edge = (side: 1 | -1): string =>
    polyline(
      pts.map((p, i): Point => {
        const u = i ? way(pts[i - 1], p) : way(p, pts[1]);
        const v = i < pts.length - 1 ? way(p, pts[i + 1]) : u;
        const n: Point = [-(u[1] + v[1]), u[0] + v[0]];
        const d = Math.hypot(...n) || 1;
        const by = (Math.min(1.8, 2 / d) * side * link.width) / 2;
        return [p[0] + (n[0] / d) * by, p[1] + (n[1] / d) * by];
      }),
    );
  return edge(1) + edge(-1);
}

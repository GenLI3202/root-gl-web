/** Lines and numbers for the pictures of the trees */
export type Point = [x: number, y: number];

export const f = (n: number): string => n.toFixed(1);
export const clamp = (n: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, n));

/** The same throws every time for the same seed: a picture comes out alike in every build */
export function dice(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The same line with a point every so many units */
export function evenly(pts: readonly Point[], gap: number): Point[] {
  const out: Point[] = [pts[0]];
  let left = gap;
  let [px, py] = pts[0];
  for (const [x, y] of pts.slice(1)) {
    let d = Math.hypot(x - px, y - py);
    while (d >= left && d > 0) {
      const t = left / d;
      px += (x - px) * t;
      py += (y - py) * t;
      out.push([px, py]);
      d -= left;
      left = gap;
    }
    left -= d;
    px = x;
    py = y;
  }
  const end = pts[pts.length - 1];
  const last = out[out.length - 1];
  if (out.length > 1 && Math.hypot(end[0] - last[0], end[1] - last[1]) < gap * 0.6) out.pop();
  out.push(end);
  return out;
}

/** Moves every point of a line sideways, by as much as `by` says for it */
export const shift = (pts: readonly Point[], by: (i: number) => number): Point[] =>
  pts.map(([x, y], i) => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [x - ((b[1] - a[1]) / d) * by(i), y + ((b[0] - a[0]) / d) * by(i)];
  });

const tenths = (n: number): number => Math.round(n * 10);
/** numbers of a path as short as they can be written, given in tenths */
const short = (list: readonly number[]): string =>
  list.map((n, i) => (i > 0 && n >= 0 ? " " : "") + String(n / 10).replace(/^(-?)0\./, "$1.")).join("");

/** A soft line through all the points, as the `d` of a path: steps from point to point, since they are shorter to write */
export function curve(pts: readonly Point[]): string {
  const [x0, y0] = pts[0].map(tenths);
  const steps: string[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i - 1] ?? pts[i];
    const b = pts[i];
    const c = pts[i + 1];
    const e = pts[i + 2] ?? c;
    /* from where the last step ended, so that what is rounded off does not add up */
    const step = ([x, y]: Point): number[] => [tenths(x) - tenths(b[0]), tenths(y) - tenths(b[1])];
    steps.push(short([
      ...step([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6]),
      ...step([c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6]),
      ...step(c),
    ]));
  }
  return `M${short([x0, y0])}c${steps.join(" ")}`;
}

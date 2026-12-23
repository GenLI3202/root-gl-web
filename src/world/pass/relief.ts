/**
 * Noise for mountains: slopes instead of values at the lattice's points, so that no square of the
 * lattice shows, and layers that keep off steep ground, so that ridges stay sharp and valleys fill
 * up, as water leaves them. Pure functions.
 */

function hash(ix: number, iy: number): number {
  let h = Math.imul(ix, 374761393) ^ Math.imul(iy, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}

/** Directions a lattice point may slope to */
const WAYS = Array.from({ length: 32 }, (_, i) => {
  const a = ((i + 0.37) / 32) * Math.PI * 2;
  return [Math.cos(a), Math.sin(a)] as const;
});

/** The last value and its slope, so that nothing is allocated */
const out = { v: 0, dx: 0, dy: 0 };

/** Smooth noise about 0, within -1..1, with its slope in `out` */
function slopes(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
  const v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const du = 30 * fx * fx * (fx * (fx - 2) + 1);
  const dv = 30 * fy * fy * (fy * (fy - 2) + 1);
  const [ax, ay] = WAYS[hash(ix, iy) & 31];
  const [bx, by] = WAYS[hash(ix + 1, iy) & 31];
  const [cx, cy] = WAYS[hash(ix, iy + 1) & 31];
  const [dx, dy] = WAYS[hash(ix + 1, iy + 1) & 31];
  const a = ax * fx + ay * fy;
  const b = bx * (fx - 1) + by * fy;
  const c = cx * fx + cy * (fy - 1);
  const d = dx * (fx - 1) + dy * (fy - 1);
  const k = a - b - c + d;
  out.v = 1.4 * (a + u * (b - a) + v * (c - a) + u * v * k);
  out.dx = 1.4 * (ax + u * (bx - ax) + v * (cx - ax) + u * v * (ax - bx - cx + dx) +
    du * (b - a + v * k));
  out.dy = 1.4 * (ay + u * (by - ay) + v * (cy - ay) + u * v * (ay - by - cy + dy) +
    dv * (c - a + u * k));
  return out.v;
}

/** Smooth noise about 0 in layers, roughly within -1..1 */
export function swell(x: number, y: number, layers = 3): number {
  let sum = 0;
  let size = 1;
  let norm = 0;
  for (let i = 0; i < layers; i += 1) {
    sum += size * slopes(x, y);
    norm += size;
    // Each layer is turned against the one before
    [x, y] = [x * 1.62 - y * 1.21 + 7.3, x * 1.21 + y * 1.62 + 3.1];
    size *= 0.5;
  }
  return sum / norm;
}

/** Worn mountains about 0, roughly within -1..1: finer layers fade where it is already steep */
export function worn(x: number, y: number, layers = 5): number {
  let sum = 0;
  let size = 1;
  let gx = 0;
  let gy = 0;
  let norm = 0;
  for (let i = 0; i < layers; i += 1) {
    const v = slopes(x, y);
    gx += out.dx;
    gy += out.dy;
    sum += (size * v) / (1 + 0.55 * (gx * gx + gy * gy));
    norm += size;
    [x, y] = [x * 1.62 - y * 1.21 + 7.3, x * 1.21 + y * 1.62 + 3.1];
    size *= 0.52;
  }
  return (1.9 * sum) / norm;
}

/** Sharp crests over rounded hollows, 0..1 */
export function crests(x: number, y: number, layers = 4): number {
  let sum = 0;
  let size = 1;
  let norm = 0;
  let last = 1;
  for (let i = 0; i < layers; i += 1) {
    const edge = 1 - Math.min(1, Math.abs(slopes(x, y)) * 1.7);
    // Small crests grow on the large ones, not in the hollows
    sum += size * edge * edge * last;
    norm += size;
    last = Math.min(1, edge * 1.4);
    [x, y] = [x * 1.62 - y * 1.21 + 7.3, x * 1.21 + y * 1.62 + 3.1];
    size *= 0.5;
  }
  return sum / norm;
}

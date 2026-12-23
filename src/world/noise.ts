/**
 * Deterministic value noise for terrain, placement and geometry jitter. Pure functions, no
 * dependencies, so the same world is built on every visit and in the unit tests.
 */

function hash2(ix: number, iy: number): number {
  let h = Math.imul(ix, 374761393) ^ Math.imul(iy, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function fade(t: number): number {
  return t * t * (3 - 2 * t);
}

/** Smooth value noise in 0..1 */
export function noise2(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = fade(x - ix);
  const fy = fade(y - iy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}

/** Fractal noise in 0..1 */
export function fbm(x: number, y: number, octaves = 4): number {
  let sum = 0;
  let amplitude = 0.5;
  let norm = 0;
  for (let i = 0; i < octaves; i += 1) {
    sum += amplitude * noise2(x, y);
    norm += amplitude;
    x = x * 2.03 + 17.1;
    y = y * 2.03 + 31.7;
    amplitude *= 0.5;
  }
  return sum / norm;
}

/** Ridged fractal noise in 0..1, sharp crests for mountain ridges */
export function ridged(x: number, y: number, octaves = 4): number {
  let sum = 0;
  let amplitude = 0.5;
  let norm = 0;
  for (let i = 0; i < octaves; i += 1) {
    const n = 1 - Math.abs(2 * noise2(x, y) - 1);
    sum += amplitude * n * n;
    norm += amplitude;
    x = x * 2.11 + 9.2;
    y = y * 2.11 + 4.7;
    amplitude *= 0.5;
  }
  return sum / norm;
}

/** Three decorrelated noise values in -1..1 for a point in space */
export function noise3v(x: number, y: number, z: number): [number, number, number] {
  return [
    2 * noise2(x + z * 0.71 + 3.3, y - z * 0.53 + 1.7) - 1,
    2 * noise2(y + x * 0.67 + 11.9, z - x * 0.41 + 7.3) - 1,
    2 * noise2(z + y * 0.59 + 23.1, x - y * 0.47 + 13.7) - 1,
  ];
}

/** Small seeded generator (mulberry32) for placement */
export function rng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export function clamp(x: number, low: number, high: number): number {
  return Math.min(high, Math.max(low, x));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

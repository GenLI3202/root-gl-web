/**
 * The footpaths of the valley, as lines over the ground. The grass leaves them free, and
 * `props/paths.ts` lays them. No three.js here.
 */
import { clamp } from "./noise";

export interface Path {
  /** Corners of the line, [x, z]; it runs smoothly through them */
  line: readonly (readonly [number, number])[];
  /** Half its width, in metres */
  half: number;
  /** Trodden earth, gravel, or flat stones laid in the grass */
  kind: "trodden" | "gravel" | "slabs";
}

export const PATHS = {
  /** From where the bike waits to the beginning of the road */
  toRoad: {
    line: [[-29.6, -1.7], [-27.5, -2.1], [-25.9, -2.9], [-24.7, -4.1], [-23.6, -5.6]],
    half: 0.72,
    kind: "trodden",
  },
  /** From the pavilion's rock past the old pine to the brook, and on to the lake's east end */
  east: {
    line: [
      [10.6, -31.4], [15.5, -30.2], [21.5, -30.4], [27.4, -29.4], [33, -26.2], [37, -20.6], [40.2, -14.6],
      [45.2, -11.4], [49.6, -5.6], [53.6, 1], [59.4, 7], [64.6, 12.4],
    ],
    half: 0.62,
    kind: "slabs",
  },
  /** Round the lake's end, and west along the near bank to the great stone */
  south: {
    line: [
      [64.6, 12.4], [67.4, 18.2], [65, 24.4], [56, 27.8], [46, 29.6], [35, 30.6], [24, 30.2], [14, 30.8],
      [5, 30.6], [-4, 32.2], [-13, 33.8], [-21, 32.6], [-27.4, 28.6],
    ],
    half: 0.95,
    kind: "gravel",
  },
} as const satisfies Record<string, Path>;

/** The paths that lead round the lake, by the banks that are laid out when somebody sets out */
export const SHORE_PATHS: readonly Path[] = [PATHS.east, PATHS.south];

export interface PathSpot {
  x: number;
  z: number;
  /** Metres along the path, and its direction as a unit vector */
  s: number;
  dirX: number;
  dirZ: number;
}

/** Points along a path, about `step` metres apart, on a smooth line through its corners */
export function alongPath({ line }: Path, step = 0.5): PathSpot[] {
  const spots: PathSpot[] = [];
  const last = line.length - 1;
  let s = 0;
  for (let i = 0; i < last; i += 1) {
    const [p0, p1, p2, p3] = [line[Math.max(0, i - 1)], line[i], line[i + 1], line[Math.min(last, i + 2)]];
    const count = Math.max(1, Math.round(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let n = i === 0 ? 0 : 1; n <= count; n += 1) {
      const t = n / count;
      const on = (k: 0 | 1): number => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t +
        (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t);
      const [x, z] = [on(0), on(1)];
      const before = spots[spots.length - 1];
      if (before) s += Math.hypot(x - before.x, z - before.z);
      spots.push({ x, z, s, dirX: 0, dirZ: 0 });
    }
  }
  return spots.map((spot, i) => {
    const a = spots[Math.max(0, i - 1)];
    const b = spots[Math.min(spots.length - 1, i + 1)];
    const length = Math.hypot(b.x - a.x, b.z - a.z) || 1;
    return { ...spot, dirX: (b.x - a.x) / length, dirZ: (b.z - a.z) / length };
  });
}

interface Reach {
  half: number;
  spots: readonly PathSpot[];
  box: readonly [number, number, number, number];
}

/** How far off a path is still told from farther off, when nothing else is asked for */
const FAR = 3;
const cache = new Map<Path, Reach>();

function reachOf(path: Path): Reach {
  const known = cache.get(path);
  if (known) return known;
  const spots = alongPath(path, 1);
  const xs = spots.map(({ x }) => x);
  const zs = spots.map(({ z }) => z);
  const box = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)] as const;
  const made: Reach = { half: path.half, spots, box };
  cache.set(path, made);
  return made;
}

/** Metres from the edge of the nearest path, below 0 on it; at most `far` */
export function offPath(
  x: number,
  z: number,
  far = FAR,
  paths: readonly Path[] = Object.values(PATHS)
): number {
  let best = far;
  for (const path of paths) {
    const { half, spots, box } = reachOf(path);
    const more = best + half;
    if (x < box[0] - more || x > box[1] + more || z < box[2] - more || z > box[3] + more) continue;
    for (let i = 1; i < spots.length; i += 1) {
      const [a, b] = [spots[i - 1], spots[i]];
      const [dx, dz] = [b.x - a.x, b.z - a.z];
      const t = clamp(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1), 0, 1);
      best = Math.min(best, Math.hypot(x - a.x - dx * t, z - a.z - dz * t) - half);
    }
  }
  return best;
}

/**
 * A way through the world that can be asked where it is: the nearest point of it to a place, and
 * the place so far along it. `roadPath()` in `terrain.ts` answers the same for the valley's road;
 * this does it for any line of samples.
 */
import type { RoadHit, RoadPoint } from "../terrain";
import { clamp, lerp } from "../noise";

/** A place on the way, and which way it runs there, as a unit vector over the ground */
export interface TrackSpot extends RoadPoint {
  dirX: number;
  dirZ: number;
}

/** Pieces of the way that are looked through together */
const RUN = 8;

interface Run {
  first: number;
  end: number;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export class Track {
  readonly length: number;
  private readonly runs: Run[] = [];

  constructor(readonly points: readonly RoadPoint[]) {
    this.length = points[points.length - 1].s;
    for (let first = 0; first < points.length - 1; first += RUN) {
      const end = Math.min(first + RUN, points.length - 1);
      const part = points.slice(first, end + 1);
      this.runs.push({
        first,
        end,
        minX: Math.min(...part.map(({ x }) => x)),
        maxX: Math.max(...part.map(({ x }) => x)),
        minZ: Math.min(...part.map(({ z }) => z)),
        maxZ: Math.max(...part.map(({ z }) => z)),
      });
    }
  }

  /** The nearest point of the way to a place on the ground */
  nearest(x: number, z: number): RoadHit {
    const { points } = this;
    let distance = Infinity;
    let y = 0;
    let s = 0;
    const search = (run: Run): void => {
      for (let i = run.first; i < run.end; i += 1) {
        const a = points[i];
        const b = points[i + 1];
        const abx = b.x - a.x;
        const abz = b.z - a.z;
        const t = clamp(((x - a.x) * abx + (z - a.z) * abz) / (abx * abx + abz * abz), 0, 1);
        const d = Math.hypot(x - a.x - abx * t, z - a.z - abz * t);
        if (d >= distance) continue;
        distance = d;
        y = lerp(a.y, b.y, t);
        s = lerp(a.s, b.s, t);
      }
    };
    const gap = ({ minX, maxX, minZ, maxZ }: Run): number =>
      Math.hypot(Math.max(minX - x, 0, x - maxX), Math.max(minZ - z, 0, z - maxZ));
    let closest = this.runs[0];
    let least = Infinity;
    for (const run of this.runs) {
      const g = gap(run);
      if (g < least) [closest, least] = [run, g];
    }
    search(closest);
    for (const run of this.runs) if (run !== closest && gap(run) < distance) search(run);
    return { distance, y, s };
  }

  /** The place `s` metres along the way */
  at(s: number): TrackSpot {
    const { points } = this;
    const target = clamp(s, 0, this.length);
    let low = 0;
    let high = points.length - 2;
    while (low < high) {
      const middle = (low + high + 1) >> 1;
      if (points[middle].s <= target) low = middle;
      else high = middle - 1;
    }
    const a = points[low];
    const b = points[low + 1];
    const t = (target - a.s) / (b.s - a.s);
    const length = Math.hypot(b.x - a.x, b.z - a.z);
    return {
      x: lerp(a.x, b.x, t),
      y: lerp(a.y, b.y, t),
      z: lerp(a.z, b.z, t),
      s: target,
      dirX: (b.x - a.x) / length,
      dirZ: (b.z - a.z) / length,
    };
  }
}

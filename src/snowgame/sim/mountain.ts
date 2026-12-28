/**
 * The ground of the mountain: heights and slopes on a grid, worked out once from the plan in
 * `map.ts`, and where a point lies on the pistes. Across a piste the snow is level with its sides
 * lifted a little; beyond the edge the untouched snow rises into the wood.
 */
import type { Sheet } from "./ice";
import { DRIFTS, FIELD, HUTS, PISTES, SHEETS } from "./map";
import type { PisteId, PisteSpec, Snow } from "./map";
import { wander } from "./noise";

/** A piste's middle line cut into short pieces */
interface Line {
  spec: PisteSpec;
  n: number;
  x: Float32Array;
  z: Float32Array;
  half: Float32Array;
  high: Float32Array;
  /** Metres from the top of this piste */
  s: Float32Array;
  /** Metres from the summit, by the way of this piste */
  start: number;
  length: number;
}

const STEP = 1.5;

interface OnLine {
  i: number;
  u: number;
  d: number;
  over: number;
}

/** A smooth curve through the points; t runs from 0 to the number of stretches */
function through(points: readonly (readonly number[])[], axis: number, t: number): number {
  const i = Math.min(points.length - 2, Math.floor(t));
  const u = t - i;
  const at = (k: number): number => {
    if (k < 0) return 2 * points[0][axis] - points[1][axis];
    if (k >= points.length) {
      return 2 * points[points.length - 1][axis] - points[points.length - 2][axis];
    }
    return points[k][axis];
  };
  const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
  return (
    0.5 *
    (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3)
  );
}

/** Between equally spaced values, smoothly */
function between(values: readonly number[], share: number): number {
  const t = Math.min(1, Math.max(0, share)) * (values.length - 1);
  const i = Math.min(values.length - 2, Math.floor(t));
  const u = t - i;
  return values[i] + (values[i + 1] - values[i]) * u * u * (3 - 2 * u);
}

function cut(spec: PisteSpec, start: number): Line {
  const dense = 400;
  const span = spec.line.length - 1;
  const px: number[] = [];
  const pz: number[] = [];
  const ps: number[] = [0];
  for (let i = 0; i <= dense; i++) {
    px.push(through(spec.line, 0, (i / dense) * span));
    pz.push(through(spec.line, 1, (i / dense) * span));
    if (i) ps.push(ps[i - 1] + Math.hypot(px[i] - px[i - 1], pz[i] - pz[i - 1]));
  }
  const length = ps[dense];
  const n = Math.max(2, Math.round(length / STEP)) + 1;
  const line: Line = {
    spec,
    n,
    x: new Float32Array(n),
    z: new Float32Array(n),
    half: new Float32Array(n),
    high: new Float32Array(n),
    s: new Float32Array(n),
    start,
    length,
  };
  const drop: number[] = [0];
  let k = 0;
  for (let i = 0; i < n; i++) {
    const s = (length * i) / (n - 1);
    while (k < dense - 1 && ps[k + 1] < s) k++;
    const u = (s - ps[k]) / (ps[k + 1] - ps[k] || 1);
    line.s[i] = s;
    line.x[i] = px[k] + (px[k + 1] - px[k]) * u;
    line.z[i] = pz[k] + (pz[k + 1] - pz[k]) * u;
    line.half[i] = through(spec.line, 2, ((k + u) / dense) * span);
    if (i) drop.push(drop[i - 1] + between(spec.steepness, (i - 0.5) / (n - 1)));
  }
  for (let i = 0; i < n; i++) {
    line.high[i] = spec.from + ((spec.to - spec.from) * drop[i]) / drop[n - 1];
    const share = i / (n - 1);
    if (spec.rolls && share > spec.rolls.from && share < spec.rolls.to) {
      const inside = (share - spec.rolls.from) / (spec.rolls.to - spec.rolls.from);
      const swell = Math.min(1, 6 * inside, 6 * (1 - inside));
      const wave = Math.cos((2 * Math.PI * (line.s[i] - line.s[0])) / spec.rolls.every);
      line.high[i] += spec.rolls.high * swell * wave;
    }
  }
  return line;
}

/** Where a point lies on the nearest piste */
export interface OnPiste {
  id: PisteId;
  snow: Snow;
  /** Metres down this piste, and from the summit by this way */
  s: number;
  run: number;
  /** Metres to the right of the middle line, and half the width here */
  d: number;
  half: number;
  /** The way the piste runs: a yaw, 0 toward -z, positive to the right */
  yaw: number;
}

export interface Ground {
  y: number;
  /** How the height changes per metre along x and z */
  gx: number;
  gz: number;
}

/** How much the sides of a piste are lifted at a place; walls grow out of the snow and into it again */
function liftOf({ spec, length }: Line, s: number): number {
  const level = 0.32;
  if (!spec.walls) return level;
  const u = Math.min(1, Math.max(0, (Math.min(s, length - s) - 28) / 55));
  return level + (spec.walls - level) * u * u * (3 - 2 * u);
}

/** How high the untouched snow lies over the piste, so many metres beyond its edge */
const shoulderAt = (past: number): number =>
  2.3 * (1 - Math.exp(-past / 6)) + 0.08 * past + (past / 62) ** 2 * 10;

const NX = (FIELD.east - FIELD.west) / FIELD.cell + 1;
const NZ = (FIELD.south - FIELD.north) / FIELD.cell + 1;

export class Mountain {
  readonly nx = NX;
  readonly nz = NZ;
  readonly high = new Float32Array(NX * NZ);
  private readonly slopeX = new Float32Array(NX * NZ);
  private readonly slopeZ = new Float32Array(NX * NZ);
  /** Per grid point: metres down the nearest piste, right of its middle, beyond its edge */
  readonly along = new Float32Array(NX * NZ);
  readonly across = new Float32Array(NX * NZ);
  readonly beyond = new Float32Array(NX * NZ);
  readonly icy = new Float32Array(NX * NZ);
  /** Deep snow that no machine has pressed */
  readonly fresh = new Float32Array(NX * NZ);
  readonly lines: readonly Line[];
  /** Sheets of ice across the hard piste */
  readonly sheets: readonly Sheet[];
  /** Metres from the summit to the lodge by the wide pistes */
  readonly length: number;

  constructor() {
    const lines: Line[] = [];
    const start: Partial<Record<PisteId, number>> = {};
    const ends = (id: PisteId): number => {
      const line = lines.find((l) => l.spec.id === id);
      return line ? line.start + line.length : 0;
    };
    const after: Record<PisteId, PisteId | null> = {
      top: null,
      wide: "top",
      trees: "top",
      glade: null,
      mid: "wide",
      ice: "mid",
      kickers: "mid",
      saddle: "kickers",
      bowl: "saddle",
      gully: "saddle",
      last: "bowl",
      home: "last",
    };
    for (const spec of PISTES) {
      const before = after[spec.id];
      start[spec.id] = spec.leaves ?? (before ? ends(before) : 0);
      lines.push(cut(spec, start[spec.id] ?? 0));
    }
    this.lines = lines;
    this.length = ends("home");
    this.raise();
    this.level();
    this.blow();
    this.lean();
    this.sheets = SHEETS.map(({ piste, s, long, wide }) => ({ ...this.place(piste, s), long, wide }));
  }

  /**
   * Where on this line the point lies: the nearest place between two of its cuts, and how many
   * metres beyond its end (or, less than 0, before its beginning) the point is
   */
  private static on(line: Line, x: number, z: number): OnLine | null {
    // The lines run down the hill, so only cuts of about the same z can be near
    const span = line.z[0] - line.z[line.n - 1];
    const guess = Math.round(((line.z[0] - z) / span) * (line.n - 1));
    const lo = Math.max(0, guess - 26);
    const hi = Math.min(line.n - 1, guess + 26);
    if (lo > hi) return null;
    let best = -1;
    let least = Infinity;
    for (let i = lo; i <= hi; i++) {
      const dx = x - line.x[i];
      const dz = z - line.z[i];
      const far = dx * dx + dz * dz;
      if (far < least) {
        least = far;
        best = i;
      }
    }
    const i = Math.min(line.n - 2, Math.max(0, best));
    let found: OnLine = { i, u: 0, d: 0, over: 0 };
    let near = Infinity;
    for (const k of [i - 1, i]) {
      if (k < 0) continue;
      const ax = line.x[k];
      const az = line.z[k];
      const bx = line.x[k + 1] - ax;
      const bz = line.z[k + 1] - az;
      const raw = ((x - ax) * bx + (z - az) * bz) / (bx * bx + bz * bz);
      const u = Math.min(1, Math.max(0, raw));
      const ox = x - ax - bx * u;
      const oz = z - az - bz * u;
      const far = Math.hypot(ox, oz);
      if (far < near) {
        near = far;
        // To the right of the way down: (bx, bz) turned a quarter to the right is (-bz, bx)
        const over = (raw - u) * Math.hypot(bx, bz);
        found = { i: k, u, d: Math.sign(ox * -bz + oz * bx || 1) * far, over };
      }
    }
    return found;
  }

  /** Round the way that begins and ends beside the others the hills climb slowly: metres beyond a
   *  piste that count at most */
  private brow(x: number, z: number): number {
    let near = Infinity;
    for (const { spec } of this.lines) {
      if (spec.leaves === undefined) continue;
      for (const [px, pz] of spec.line) near = Math.min(near, Math.hypot(x - px, z - pz));
    }
    return 46 + 0.3 * near;
  }

  private raise(): void {
    const { cell, west, south } = FIELD;
    for (let iz = 0; iz < NZ; iz++) {
      const z = south - iz * cell;
      const rows = this.lines.filter((l) => z < l.z[0] + 45 && z > l.z[l.n - 1] - 45);
      for (let ix = 0; ix < NX; ix++) {
        const x = west + ix * cell;
        const at = iz * NX + ix;
        let sum = 0;
        let weight = 0;
        let out = Infinity;
        let nearest = Infinity;
        let icy = 0;
        let fresh = 0;
        for (const line of rows) {
          const p = Mountain.on(line, x, z);
          if (!p) continue;
          const mix = (a: Float32Array): number => a[p.i] + (a[p.i + 1] - a[p.i]) * p.u;
          const half = mix(line.half);
          const past = Math.abs(p.d) - half;
          const away = Math.max(0, past) / 3.5;
          // A way that begins beside another piste has nothing to say far beyond its own ends
          const apart = line.spec.leaves !== undefined;
          const far = Math.min(1, Math.abs(p.over) / 40);
          const says = apart ? 1 - far * far * (3 - 2 * far) : 1;
          const w = (1 / (1 + away * away) ** 2 + 1e-6) * says;
          const lifted = liftOf(line, mix(line.s));
          const dish = Math.min(Math.max(1.4, lifted * 1.3), (Math.abs(p.d) / half) ** 2 * lifted);
          // Beyond its end a piste goes on falling, or it would hold up a level spot there
          const fall = (line.high[p.i + 1] - line.high[p.i]) / (line.s[p.i + 1] - line.s[p.i]);
          sum += w * (mix(line.high) + fall * p.over + dish);
          icy += w * (line.spec.snow === "ice" ? 1 : 0);
          fresh += w * (line.spec.snow === "fresh" ? 1 : 0);
          weight += w;
          // Where one piste ends another has begun: its own ridges count there
          const ended = past + Math.abs(p.over) * 1.5;
          if (ended < nearest) {
            nearest = ended;
            out = apart ? ended : past;
            this.along[at] = line.start + mix(line.s);
            this.across[at] = p.d;
          }
        }
        if (weight === 0) {
          // Beyond the last piste the ground goes on as it was in the row before
          for (const grid of [this.high, this.beyond, this.along, this.across]) grid[at] = grid[at - NX];
          continue;
        }
        const past = Math.max(0, out);
        // The wood stands on a shoulder over the piste, with humps, and climbs to the sides
        const shoulder = shoulderAt(Math.min(past, this.brow(x, z)));
        const humps =
          Math.min(1, past / 14) *
          (1.5 * wander(x * 0.055, z * 0.055) + 0.5 * wander(x * 0.17 + 9, z * 0.17));
        this.high[at] = sum / weight + shoulder + humps;
        this.beyond[at] = out;
        this.icy[at] = icy / weight;
        this.fresh[at] = fresh / weight;
      }
    }
    // Behind the summit, before the first row that a piste reaches, the ground is as it is there
    for (const grid of [this.high, this.beyond, this.along, this.across]) {
      let first = 0;
      while (first < grid.length && Number.isNaN(grid[first])) first += NX;
      for (let at = first - 1; at >= 0; at--) grid[at] = grid[at + NX];
    }
  }

  /**
   * A small terrace under every hut, off the pistes. It lies hardly higher than the piste beside
   * it, and runs out into the slope on all sides without a step
   */
  private level(): void {
    const { cell, west, south } = FIELD;
    const floors = HUTS.map(([x, z]) => {
      const past = Math.max(0, this.past(x, z));
      return this.height(x, z) - Math.max(0, shoulderAt(past) - 0.35 - 0.09 * past);
    });
    HUTS.forEach(([hx, hz, , width], i) => {
      const [flat, end] = [width * 0.62, width * 1.7];
      const reach = Math.ceil(end / cell);
      const mx = Math.round((hx - west) / cell);
      const mz = Math.round((south - hz) / cell);
      for (let iz = Math.max(0, mz - reach); iz <= Math.min(NZ - 1, mz + reach); iz++) {
        for (let ix = Math.max(0, mx - reach); ix <= Math.min(NX - 1, mx + reach); ix++) {
          const at = iz * NX + ix;
          const far = Math.hypot(west + ix * cell - hx, south - iz * cell - hz);
          const u = Math.min(1, Math.max(0, (end - far) / (end - flat)));
          const free = Math.min(1, Math.max(0, this.beyond[at] / 4));
          const share = u * u * (3 - 2 * u) * free * free * (3 - 2 * free);
          this.high[at] += (floors[i] - this.high[at]) * share;
        }
      }
    });
  }

  /** The wind has laid soft heaps on the pistes: no ridges there, and a little higher */
  private blow(): void {
    const { cell, west, south } = FIELD;
    for (const { piste, s, d, long, wide } of DRIFTS) {
      const at = this.place(piste, s, d);
      const [sin, cos] = [Math.sin(at.yaw), Math.cos(at.yaw)];
      const reach = Math.ceil(long * 1.3);
      const mx = Math.round((at.x - west) / cell);
      const mz = Math.round((south - at.z) / cell);
      for (let iz = Math.max(0, mz - reach); iz <= Math.min(NZ - 1, mz + reach); iz++) {
        for (let ix = Math.max(0, mx - reach); ix <= Math.min(NX - 1, mx + reach); ix++) {
          const [dx, dz] = [west + ix * cell - at.x, south - iz * cell - at.z];
          const along = (dx * sin - dz * cos) / long;
          const aside = (dx * cos + dz * sin) / wide;
          const ragged = 0.22 * wander((at.x + dx) * 0.23, (at.z + dz) * 0.23);
          const u = Math.min(1, Math.max(0, (1.08 - Math.hypot(along, aside) + ragged) / 0.38));
          const share = u * u * (3 - 2 * u);
          const i = iz * NX + ix;
          this.fresh[i] = Math.max(this.fresh[i], share);
          this.high[i] += share * (0.1 + 0.05 * wander((at.x + dx) * 0.31 + 7, (at.z + dz) * 0.31));
        }
      }
    }
  }

  private lean(): void {
    const { cell } = FIELD;
    for (let iz = 0; iz < NZ; iz++) {
      const up = Math.max(0, iz - 1);
      const down = Math.min(NZ - 1, iz + 1);
      for (let ix = 0; ix < NX; ix++) {
        const left = Math.max(0, ix - 1);
        const right = Math.min(NX - 1, ix + 1);
        const at = iz * NX + ix;
        const rise = this.high[iz * NX + right] - this.high[iz * NX + left];
        this.slopeX[at] = rise / ((right - left) * cell);
        // Rows run toward -z
        this.slopeZ[at] =
          (this.high[up * NX + ix] - this.high[down * NX + ix]) / ((down - up) * cell);
      }
    }
  }

  private sample(from: Float32Array, x: number, z: number): number {
    const { cell, west, south } = FIELD;
    const fx = Math.min(NX - 1.001, Math.max(0, (x - west) / cell));
    const fz = Math.min(NZ - 1.001, Math.max(0, (south - z) / cell));
    const ix = Math.floor(fx);
    const iz = Math.floor(fz);
    const u = fx - ix;
    const v = fz - iz;
    const at = iz * NX + ix;
    const near = from[at] + (from[at + 1] - from[at]) * u;
    const far = from[at + NX] + (from[at + NX + 1] - from[at + NX]) * u;
    return near + (far - near) * v;
  }

  height(x: number, z: number): number {
    return this.sample(this.high, x, z);
  }

  ground(x: number, z: number, out: Ground): Ground {
    out.y = this.sample(this.high, x, z);
    out.gx = this.sample(this.slopeX, x, z);
    out.gz = this.sample(this.slopeZ, x, z);
    return out;
  }

  /** Metres beyond the edge of the groomed snow; less than nothing on it */
  past(x: number, z: number): number {
    return this.sample(this.beyond, x, z);
  }

  ice(x: number, z: number): number {
    return this.sample(this.icy, x, z);
  }

  /** How deep and untouched the snow is, 0 … 1 */
  soft(x: number, z: number): number {
    return this.sample(this.fresh, x, z);
  }

  /** The piste nearest to a point */
  piste(x: number, z: number): OnPiste {
    let best: OnPiste | null = null;
    let least = Infinity;
    for (const line of this.lines) {
      if (z > line.z[0] + 45 || z < line.z[line.n - 1] - 45) continue;
      const p = Mountain.on(line, x, z);
      if (!p) continue;
      const mix = (a: Float32Array): number => a[p.i] + (a[p.i + 1] - a[p.i]) * p.u;
      const half = mix(line.half);
      const past = Math.abs(p.d) - half;
      if (past >= least) continue;
      least = past;
      const s = mix(line.s);
      const bx = line.x[p.i + 1] - line.x[p.i];
      const bz = line.z[p.i + 1] - line.z[p.i];
      best = {
        id: line.spec.id,
        snow: line.spec.snow,
        s,
        run: line.start + s,
        d: p.d,
        half,
        yaw: Math.atan2(bx, -bz),
      };
    }
    if (best) return best;
    const end = z > 0 ? this.lines[0] : this.lines[this.lines.length - 1];
    return { id: end.spec.id, snow: "fresh", s: 0, run: end.start, d: 99, half: 1, yaw: 0 };
  }

  /** Metres right of the middle of one certain piste, and how wide half of it is there */
  beside(id: PisteId, x: number, z: number): { d: number; half: number; over: number } | null {
    const line = this.lines.find((l) => l.spec.id === id);
    const p = line ? Mountain.on(line, x, z) : null;
    if (!line || !p) return null;
    const half = line.half[p.i] + (line.half[p.i + 1] - line.half[p.i]) * p.u;
    return { d: p.d, half, over: p.over };
  }

  /** The point `s` metres down a piste, `d` metres to the right of its middle */
  place(id: PisteId, s: number, d = 0): { x: number; z: number; yaw: number } {
    const line = this.lines.find((l) => l.spec.id === id) ?? this.lines[0];
    const f = Math.min(line.n - 1.001, Math.max(0, (s / line.length) * (line.n - 1)));
    const i = Math.floor(f);
    const u = f - i;
    const bx = line.x[i + 1] - line.x[i];
    const bz = line.z[i + 1] - line.z[i];
    const l = Math.hypot(bx, bz);
    return {
      x: line.x[i] + bx * u + (-bz / l) * d,
      z: line.z[i] + bz * u + (bx / l) * d,
      yaw: Math.atan2(bx, -bz),
    };
  }
}

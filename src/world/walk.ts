/**
 * Where one can walk in the valley, as pure functions over a grid: no three.js here. The grid is
 * filled with samples of whatever stands in the scene; a flood from a few starting places then
 * finds the ground that can be reached on foot, one height to a cell. It is kept in blocks, so
 * that a piece of the world fetched later can be laid on to it wherever it lies.
 */
import type { Vec3 } from "./camera";
import { lerp } from "./noise";

export interface WalkBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface Step {
  x: number;
  z: number;
}

/** A triangle for the grid, as its three corners */
export type Triangle = readonly [Vec3, Vec3, Vec3];

/** Sides of a cell, and the height one layer of the grid stands for, in metres */
export const CELL = 0.3;
const LAYER = 0.25;
const LAYERS = 64;
const WORDS = LAYERS / 32;
/** Cells along the side of a block, and how far the lattice reaches either way */
const SIDE = 32;
const REACH = 1 << 14;
/** What one steps up or down between two cells */
const RISE = 0.36;
/** What stands between these heights over the ground is in the way */
const SHIN = 0.5;
const CROWN = 1.8;
/** Ground this low is under water or at its very edge */
const DRY = 0.16;
/** More than this from one cell to the next is a step, which no bike goes up */
const KERB = 0.17;
/** So many layers right below a road are its bed, and no floor */
const BEDDED = 6;

/** So many cells are costed in one step of `costsTo`: about a millisecond on a slow machine */
const COSTED_A_STEP = 16;

/** A round place on the ground that somebody takes up, with room for whoever stands beside them */
export interface Round extends Step {
  r: number;
}

/** Whether a place stays shut, whatever stands there */
export type Closed = (x: number, z: number, y: number) => boolean;

/** What it costs to go on from each cell to the best of some goals, and to cross a metre of it */
export interface Costs {
  readonly left: ReadonlyMap<number, number>;
  readonly goals: ReadonlySet<number>;
  readonly toll: (cell: number) => number;
}

/** Neighbours of a cell: along the axes first, then across */
const AROUND = [
  [1, 0, 1],
  [-1, 0, 1],
  [0, 1, 1],
  [0, -1, 1],
  [1, 1, Math.SQRT2],
  [1, -1, Math.SQRT2],
  [-1, 1, Math.SQRT2],
  [-1, -1, Math.SQRT2],
] as const;

/**
 * What samples are for: a cell's lowest thing, what lies over that, what hangs over everybody's
 * head, and what lies under a road
 */
type Pass = "lowest" | "above" | "overhead" | "bed";

interface Block {
  /** Lowest thing seen in each cell: its layers are counted from there */
  base: Float32Array;
  /** Layers of each cell in which something is, and in which one could stand */
  solid: Uint32Array;
  floor: Uint32Array;
  /** Layers with something in them that is in nobody's way but the camera's; null where none is */
  overhead: Uint32Array | null;
  /** How high in its layer each floor lies, in 255ths */
  levels: Uint8Array;
  /** Height of the ground one walks on, NaN where nobody gets to */
  ground: Float32Array;
}

const AREA = SIDE * SIDE;
const newBlock = (): Block => ({
  base: new Float32Array(AREA).fill(Infinity),
  solid: new Uint32Array(AREA * WORDS),
  floor: new Uint32Array(AREA * WORDS),
  overhead: null,
  levels: new Uint8Array(AREA * LAYERS),
  ground: new Float32Array(AREA).fill(Number.NaN),
});

/** A cell by its place in the lattice */
const keyOf = (i: number, j: number): number => (j + REACH) * REACH * 2 + (i + REACH);
const columnOf = (key: number): number => (key % (REACH * 2)) - REACH;
const rowOf = (key: number): number => Math.floor(key / (REACH * 2)) - REACH;
const lattice = (v: number): number => Math.floor(v / CELL);
const middleOf = (i: number): number => (i + 0.5) * CELL;
const middle = (cell: number): Step => ({ x: middleOf(columnOf(cell)), z: middleOf(rowOf(cell)) });

export class WalkGrid {
  private readonly blocks = new Map<number, Block>();
  private lastKey = Number.NaN;
  private lastBlock: Block | undefined;
  /** Position of the cell asked for last within its block */
  private spot = 0;
  /** Everything reached so far, for laying on further ground */
  private reached: number[] = [];
  private wanted: ((x: number, z: number) => boolean) | undefined;
  private rounds: readonly Round[] = [];
  /** Blocks already asked about while ground is taken in */
  private readonly asked = new Map<number, boolean>();

  private needed(i: number, j: number): boolean {
    if (!this.wanted) return true;
    const key = keyOf(i >> 5, j >> 5);
    let answer = this.asked.get(key);
    if (answer === undefined) {
      answer = this.wanted(((i >> 5) + 0.5) * SIDE * CELL, ((j >> 5) + 0.5) * SIDE * CELL);
      this.asked.set(key, answer);
    }
    return answer;
  }

  private block(i: number, j: number, make = false): Block | undefined {
    const bi = i >> 5;
    const bj = j >> 5;
    this.spot = (j - bj * SIDE) * SIDE + (i - bi * SIDE);
    const key = keyOf(bi, bj);
    if (key === this.lastKey && (this.lastBlock || !make)) return this.lastBlock;
    let block = this.blocks.get(key);
    if (!block && make) {
      block = newBlock();
      this.blocks.set(key, block);
    }
    this.lastKey = key;
    this.lastBlock = block;
    return block;
  }

  /**
   * Take in the triangles that lie within `bounds`. They are gone through twice: first for the
   * lowest thing in every cell, then for what lies above it. `wanted` says of the middle of a
   * block whether its ground is needed at all. What is `overhead` nobody walks into, but it is in
   * the camera's way. Call `flood` or `spread` afterwards.
   */
  *take(
    triangles: () => Iterable<Triangle>,
    bounds: WalkBounds,
    wanted?: (x: number, z: number) => boolean,
    overhead: () => Iterable<Triangle> = () => []
  ): Generator<void> {
    this.wanted = wanted;
    this.asked.clear();
    for (const pass of ["lowest", "above", "overhead"] as const) {
      let since = 0;
      for (const [a, b, c] of pass === "overhead" ? overhead() : triangles()) {
        this.sample(a, b, c, bounds, pass);
        since += 1;
        if (since % 80 === 0) yield;
      }
    }
  }

  /** The same without giving way, for a handful of triangles */
  add(triangles: readonly Triangle[], bounds: WalkBounds = EVERYWHERE): void {
    for (const _ of this.take(() => triangles, bounds)) void _;
  }

  /**
   * Say of triangles that were taken in that they are a road: in every cell they reach into, what
   * lies close below them is no floor any more. Call it before `flood`
   */
  *pave(triangles: () => Iterable<Triangle>, bounds: WalkBounds): Generator<void> {
    let since = 0;
    for (const [a, b, c] of triangles()) {
      this.sample(a, b, c, bounds, "bed");
      since += 1;
      if (since % 80 === 0) yield;
    }
  }

  /** One triangle, sampled finely enough to leave no gap between cells */
  private sample(a: Vec3, b: Vec3, c: Vec3, bounds: WalkBounds, pass: Pass): void {
    const { minX, maxX, minZ, maxZ } = bounds;
    if (Math.max(a[0], b[0], c[0]) < minX || Math.min(a[0], b[0], c[0]) > maxX) return;
    if (Math.max(a[2], b[2], c[2]) < minZ || Math.min(a[2], b[2], c[2]) > maxZ) return;
    const [ux, uy, uz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const [vx, vy, vz] = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const ny = uz * vx - ux * vz;
    const size = Math.hypot(uy * vz - uz * vy, ny, ux * vy - uy * vx);
    if (size === 0) return;
    // Drawn from both sides: what counts is how level it lies, not which way it was wound
    const level = Math.abs(ny) / size > 0.72;
    const longest = Math.max(Math.hypot(ux, uy, uz), Math.hypot(vx, vy, vz), Math.hypot(vx - ux, vy - uy, vz - uz));
    const steps = Math.ceil(longest / (CELL * 0.6));
    for (let n = 0; n <= steps; n += 1) {
      const s = n / steps;
      for (let m = 0; m <= steps - n; m += 1) {
        const t = m / steps;
        const x = a[0] + ux * s + vx * t;
        const z = a[2] + uz * s + vz * t;
        if (x < minX || x > maxX || z < minZ || z > maxZ) continue;
        this.mark(x, a[1] + uy * s + vy * t, z, level, pass);
      }
    }
  }

  private mark(x: number, y: number, z: number, level: boolean, pass: Pass): void {
    if (!this.needed(lattice(x), lattice(z))) return;
    const block = this.block(lattice(x), lattice(z), true);
    if (!block) return;
    const { spot } = this;
    if (pass === "lowest") {
      if (y < block.base[spot]) {
        // Once layers are counted from a base it stays: later ground meets it at the seam only
        const counted = block.solid[spot * WORDS] !== 0 || block.solid[spot * WORDS + 1] !== 0;
        if (!counted) block.base[spot] = y;
      }
      return;
    }
    const layer = Math.floor((y - block.base[spot]) / LAYER + 1e-4);
    if (layer < 0 || layer >= LAYERS) return;
    if (pass === "bed") {
      if (!level) return;
      for (let under = Math.max(0, layer - BEDDED); under < layer; under += 1) {
        block.floor[spot * WORDS + (under >> 5)] &= ~(1 << (under & 31));
      }
      return;
    }
    const word = spot * WORDS + (layer >> 5);
    const bit = 1 << (layer & 31);
    if (pass === "overhead") {
      block.overhead ??= new Uint32Array(AREA * WORDS);
      block.overhead[word] |= bit;
      return;
    }
    block.solid[word] |= bit;
    if (!level) return;
    const at = spot * LAYERS + layer;
    const high = Math.round(Math.min(1, Math.max(0, (y - block.base[spot]) / LAYER - layer)) * 255);
    if (!(block.floor[word] & bit) || high > block.levels[at]) block.levels[at] = high;
    block.floor[word] |= bit;
  }

  /** Whether anything lies between two heights in a cell */
  private filled(i: number, j: number, low: number, high: number): boolean {
    const block = this.block(i, j);
    if (!block) return false;
    const { spot } = this;
    const base = block.base[spot];
    const from = Math.max(0, Math.ceil((low - base) / LAYER));
    const to = Math.min(LAYERS - 1, Math.floor((high - base) / LAYER));
    for (let layer = from; layer <= to; layer += 1) {
      if (block.solid[spot * WORDS + (layer >> 5)] & (1 << (layer & 31))) return true;
    }
    return false;
  }

  /** Whether anything stands in the way of someone whose feet are at this height */
  private blocked(i: number, j: number, feet: number): boolean {
    return this.filled(i, j, feet + SHIN, feet + CROWN);
  }

  /** The floor of a cell one gets to from a neighbour at `from`, NaN if there is none */
  private floorNear(i: number, j: number, from: number): number {
    const block = this.block(i, j);
    if (!block) return Number.NaN;
    const { spot } = this;
    const base = block.base[spot];
    const low = Math.max(0, Math.floor((from - RISE - base) / LAYER));
    const high = Math.min(LAYERS - 1, Math.floor((from + RISE - base) / LAYER));
    for (let layer = high; layer >= low; layer -= 1) {
      if (!(block.floor[spot * WORDS + (layer >> 5)] & (1 << (layer & 31)))) continue;
      const y = base + (layer + block.levels[spot * LAYERS + layer] / 255) * LAYER;
      if (Math.abs(y - from) <= RISE) return y;
    }
    return Number.NaN;
  }

  private groundOf(i: number, j: number): number {
    const block = this.block(i, j);
    return block ? block.ground[this.spot] : Number.NaN;
  }

  /**
   * Find all the ground that can be reached on foot from `starts`. `closed` keeps places shut
   * whatever stands there. Returns how many cells were reached.
   */
  flood(starts: readonly Vec3[], closed: Closed): number {
    for (const _ of this.flooding(starts, closed)) void _;
    return this.reached.length;
  }

  /** Go on from the ground reached so far: for ground that was taken in after the flood */
  spread(closed: Closed): number {
    for (const _ of this.spreading(closed)) void _;
    return this.reached.length;
  }

  /** The flood in small runs, for giving way to the page between them */
  *flooding(starts: readonly Vec3[], closed: Closed): Generator<void> {
    for (const block of this.blocks.values()) block.ground.fill(Number.NaN);
    this.reached = [];
    for (const [x, y, z] of starts) this.reach(lattice(x), lattice(z), y, closed, this.reached);
    yield* this.spreading(closed);
  }

  *spreading(closed: Closed): Generator<void> {
    const queue = this.reached;
    for (let head = 0; head < queue.length; head += 1) {
      if (head % 250 === 249) yield;
      const i = columnOf(queue[head]);
      const j = rowOf(queue[head]);
      const y = this.groundOf(i, j);
      for (let k = 0; k < 4; k += 1) this.reach(i + AROUND[k][0], j + AROUND[k][1], y, closed, queue);
    }
  }

  private reach(
    i: number,
    j: number,
    from: number,
    closed: Closed,
    queue: number[]
  ): void {
    if (!Number.isNaN(this.groundOf(i, j))) return;
    const y = this.floorNear(i, j, from);
    if (Number.isNaN(y) || y < DRY || this.blocked(i, j, y)) return;
    if (closed(middleOf(i), middleOf(j), y)) return;
    // Room for the shoulders: nothing in the way in the cells beside this one either, seen from
    // their own floor where they have one, so that steps and slopes are no obstacle. A cell beside
    // which it falls away is the very rim of a deck: nobody stands on that
    for (let k = 0; k < 4; k += 1) {
      const ni = i + AROUND[k][0];
      const nj = j + AROUND[k][1];
      if (!this.block(ni, nj)) return;
      const floor = this.floorNear(ni, nj, y);
      if (Number.isNaN(floor) || this.blocked(ni, nj, Math.max(y, floor))) return;
    }
    const block = this.block(i, j);
    if (!block) return;
    block.ground[this.spot] = y;
    queue.push(keyOf(i, j));
  }

  /**
   * Places that people take up at the moment: nobody else can stand there, and one goes round them.
   * The ground read off the scene stays as it is
   */
  occupy(rounds: readonly Round[]): void {
    this.rounds = rounds;
  }

  /** Whether somebody stands in the way at a place */
  taken(x: number, z: number): boolean {
    for (const round of this.rounds) {
      if ((x - round.x) ** 2 + (z - round.z) ** 2 < round.r * round.r) return true;
    }
    return false;
  }

  /** Whether nobody stands in the straight way between two places */
  clearOfPeople(from: Step, to: Step): boolean {
    const [dx, dz] = [to.x - from.x, to.z - from.z];
    const long = dx * dx + dz * dz || 1;
    return this.rounds.every(({ x, z, r }) => {
      const t = Math.min(1, Math.max(0, ((x - from.x) * dx + (z - from.z) * dz) / long));
      return (from.x + dx * t - x) ** 2 + (from.z + dz * t - z) ** 2 >= r * r;
    });
  }

  canStand(x: number, z: number): boolean {
    return !Number.isNaN(this.groundOf(lattice(x), lattice(z))) && !this.taken(x, z);
  }

  /** The same for a whole cell, by its middle */
  private open(i: number, j: number): boolean {
    return !Number.isNaN(this.groundOf(i, j)) && !this.taken(middleOf(i), middleOf(j));
  }

  /** Whether a bike can roll here: one can stand, and there is no step to the cells beside it */
  canRoll(x: number, z: number): boolean {
    const i = lattice(x);
    const j = lattice(z);
    const y = this.groundOf(i, j);
    if (Number.isNaN(y) || this.taken(x, z)) return false;
    for (let k = 0; k < 4; k += 1) {
      const beside = this.groundOf(i + AROUND[k][0], j + AROUND[k][1]);
      if (!Number.isNaN(beside) && Math.abs(beside - y) > KERB) return false;
    }
    return true;
  }

  /**
   * Whether something is at this very place that a camera should not be in; the ground itself counts,
   * and so does what hangs too high for anybody to walk into
   */
  solidAt(x: number, y: number, z: number): boolean {
    const block = this.block(lattice(x), lattice(z));
    if (!block) return false;
    const { spot } = this;
    const layer = Math.floor((y - block.base[spot]) / LAYER);
    if (layer < 0 || layer >= LAYERS) return false;
    const word = spot * WORDS + (layer >> 5);
    const filled = block.solid[word] | (block.overhead ? block.overhead[word] : 0);
    return (filled & (1 << (layer & 31))) !== 0;
  }

  /** Height of the ground at a place one can stand, smooth from cell to cell; NaN elsewhere */
  heightAt(x: number, z: number): number {
    const own = this.groundOf(lattice(x), lattice(z));
    if (Number.isNaN(own)) return Number.NaN;
    const fx = x / CELL - 0.5;
    const fz = z / CELL - 0.5;
    const i = Math.floor(fx);
    const j = Math.floor(fz);
    const at = (ci: number, cj: number): number => {
      const y = this.groundOf(ci, cj);
      return Number.isNaN(y) ? own : y;
    };
    return lerp(lerp(at(i, j), at(i + 1, j), fx - i), lerp(at(i, j + 1), at(i + 1, j + 1), fx - i), fz - j);
  }

  /** The nearest place one can stand within `reach` metres, or null */
  nearest(x: number, z: number, reach = 12): Step | null {
    if (this.canStand(x, z)) return { x, z };
    const span = Math.ceil(reach / CELL);
    const ci = lattice(x);
    const cj = lattice(z);
    let best: Step | null = null;
    let bestAway = reach * reach;
    for (let j = cj - span; j <= cj + span; j += 1) {
      for (let i = ci - span; i <= ci + span; i += 1) {
        if (!this.open(i, j)) continue;
        const away = (middleOf(i) - x) ** 2 + (middleOf(j) - z) ** 2;
        if (away >= bestAway) continue;
        bestAway = away;
        best = { x: middleOf(i), z: middleOf(j) };
      }
    }
    return best;
  }

  /** One step from a place, sliding along what is in the way */
  move(from: Step, dx: number, dz: number, open = (x: number, z: number): boolean => this.canStand(x, z)): Step {
    const parts = Math.max(1, Math.ceil(Math.hypot(dx, dz) / (CELL * 0.5)));
    let { x, z } = from;
    for (let n = 0; n < parts; n += 1) {
      const nx = x + dx / parts;
      const nz = z + dz / parts;
      if (open(nx, nz)) {
        x = nx;
        z = nz;
      } else if (open(nx, z)) {
        x = nx;
      } else if (open(x, nz)) {
        z = nz;
      } else {
        break;
      }
    }
    return { x, z };
  }

  /** Whether the straight way between two places can be walked */
  clear(from: Step, to: Step): boolean {
    const steps = Math.ceil(Math.hypot(to.x - from.x, to.z - from.z) / (CELL * 0.4));
    for (let n = 1; n <= steps; n += 1) {
      const t = n / steps;
      if (!this.canStand(lerp(from.x, to.x, t), lerp(from.z, to.z, t))) return false;
    }
    return true;
  }

  /**
   * Where a leap from `from` along (dx, dz) comes down behind something low, a fence or a stone:
   * the first place to stand beyond it, if it is no higher than `over` and no more than `far`
   * metres off. Null where nothing is in the way, or too much.
   */
  beyond(from: Step, dx: number, dz: number, over: number, far: number): Step | null {
    const size = Math.hypot(dx, dz);
    const ground = this.heightAt(from.x, from.z);
    if (size === 0 || Number.isNaN(ground)) return null;
    let met = false;
    for (let along = CELL * 0.5; along <= far; along += CELL * 0.5) {
      const x = from.x + (dx / size) * along;
      const z = from.z + (dz / size) * along;
      if (this.canStand(x, z)) {
        if (met) return Math.abs(this.heightAt(x, z) - ground) < over ? { x, z } : null;
        continue;
      }
      // Nobody leaps over somebody
      if (this.taken(x, z)) return null;
      met = true;
      if (this.filled(lattice(x), lattice(z), ground + over, ground + over + CROWN)) return null;
    }
    return null;
  }

  /** The way on foot from one place to another, as few straight stretches; null if there is none */
  path(from: Step, to: Step, most = 60_000): Step[] | null {
    if (!this.canStand(from.x, from.z) || !this.canStand(to.x, to.z)) return null;
    if (this.clear(from, to)) return [to];
    const start = keyOf(lattice(from.x), lattice(from.z));
    const goal = keyOf(lattice(to.x), lattice(to.z));
    const [gi, gj] = [columnOf(goal), rowOf(goal)];
    const left = (i: number, j: number): number => Math.hypot(i - gi, j - gj);
    const cost = new Map<number, number>([[start, 0]]);
    const before = new Map<number, number>();
    const done = new Set<number>();
    const heap = new Heap();
    heap.push(left(columnOf(start), rowOf(start)), start);
    for (let cell = heap.pop(); cell !== undefined && cell !== goal; cell = heap.pop()) {
      if (done.has(cell)) continue;
      done.add(cell);
      if (done.size > most) return null;
      const i = columnOf(cell);
      const j = rowOf(cell);
      const so = cost.get(cell) ?? 0;
      for (const [di, dj, length] of AROUND) {
        if (!this.open(i + di, j + dj)) continue;
        // Not across the corner of something
        if (di !== 0 && dj !== 0) {
          if (!this.open(i + di, j) || !this.open(i, j + dj)) continue;
        }
        const next = keyOf(i + di, j + dj);
        if (so + length >= (cost.get(next) ?? Infinity)) continue;
        cost.set(next, so + length);
        before.set(next, cell);
        heap.push(so + length + left(i + di, j + dj), next);
      }
    }
    if (!before.has(goal)) return null;
    return this.tighten(from, [...wayBack(before, start, before.get(goal)), to]);
  }

  /**
   * The way on foot to the best of all places within `reach` metres' walk: that for which the walk
   * and what `price` asks for the place, in metres, come to least; Infinity is no such place. Only
   * over ground that is `open`, or toward it from ground that is not. Null if there is none
   */
  wayTo(
    from: Step,
    price: (place: Step) => number,
    open: (x: number, z: number) => boolean,
    reach: number
  ): Step[] | null {
    if (!this.canStand(from.x, from.z)) return null;
    const start = keyOf(lattice(from.x), lattice(from.z));
    const cost = new Map<number, number>([[start, 0]]);
    const before = new Map<number, number>();
    const done = new Set<number>();
    const heap = new Heap();
    let [best, least] = [-1, Infinity];
    heap.push(0, start);
    for (let cell = heap.pop(); cell !== undefined; cell = heap.pop()) {
      if (done.has(cell)) continue;
      done.add(cell);
      const [i, j] = [columnOf(cell), rowOf(cell)];
      const [x, z] = [middleOf(i), middleOf(j)];
      const so = cost.get(cell) ?? 0;
      if (so * CELL > Math.min(reach, least)) break;
      // Every other place either way is near enough to any
      if (cell !== start && (i & 1) === 0 && (j & 1) === 0) {
        const all = so * CELL + price({ x, z });
        if (all < least) [best, least] = [cell, all];
      }
      const own = open(x, z);
      for (const [di, dj, length] of AROUND) {
        if (!this.open(i + di, j + dj)) continue;
        if (di !== 0 && dj !== 0) {
          if (!this.open(i + di, j) || !this.open(i, j + dj)) continue;
        }
        const next = keyOf(i + di, j + dj);
        if (so + length >= (cost.get(next) ?? Infinity)) continue;
        if (own && !open(middleOf(i + di), middleOf(j + dj))) continue;
        cost.set(next, so + length);
        before.set(next, cell);
        heap.push(so + length, next);
      }
    }
    return best < 0 ? null : wayBack(before, start, best);
  }

  /**
   * What the way costs from every place about to the best of `goals`, each with a cost of its own.
   * A metre costs what `toll` says for its place, Infinity where nobody goes. Who takes up a place
   * for the moment is not counted. Done in steps, so that the page can draw meanwhile
   */
  *costsTo(
    goals: Iterable<readonly [Step, number]>,
    toll: (x: number, z: number) => number,
    reach: number
  ): Generator<void, Costs> {
    const known = new Map<number, number>();
    const tolls = (cell: number): number => {
      let answer = known.get(cell);
      if (answer !== undefined) return answer;
      const { rounds } = this;
      this.rounds = [];
      answer = toll(middleOf(columnOf(cell)), middleOf(rowOf(cell)));
      this.rounds = rounds;
      known.set(cell, answer);
      return answer;
    };
    const left = new Map<number, number>();
    const own = new Map<number, number>();
    const done = new Set<number>();
    const heap = new Heap();
    let asked = 0;
    for (const [{ x, z }, cost] of goals) {
      // Every goal's place is asked about for the first time: that takes as long as cells do
      asked += 1;
      if (asked % COSTED_A_STEP === 0) yield;
      const cell = keyOf(lattice(x), lattice(z));
      if (tolls(cell) === Infinity || cost >= (own.get(cell) ?? Infinity)) continue;
      own.set(cell, cost);
      left.set(cell, cost);
      heap.push(cost, cell);
    }
    for (let cell = heap.pop(); cell !== undefined; cell = heap.pop()) {
      if (done.has(cell)) continue;
      done.add(cell);
      if (done.size % COSTED_A_STEP === 0) yield;
      const so = left.get(cell) ?? 0;
      if (so > reach) break;
      for (const [next, metres] of this.beside(cell, tolls)) {
        const all = so + (metres * (tolls(cell) + tolls(next))) / 2;
        if (all >= (left.get(next) ?? Infinity)) continue;
        left.set(next, all);
        heap.push(all, next);
      }
    }
    const ends = [...own].filter(([cell, cost]) => left.get(cell) === cost).map(([cell]) => cell);
    return { left, goals: new Set(ends), toll: tolls };
  }

  /** The cells next to one that are not shut, and how far off each is; not across a shut corner */
  private *beside(cell: number, toll: (cell: number) => number): Generator<[number, number]> {
    const [i, j] = [columnOf(cell), rowOf(cell)];
    for (const [di, dj, length] of AROUND) {
      const next = keyOf(i + di, j + dj);
      if (toll(next) === Infinity) continue;
      if (di !== 0 && dj !== 0) {
        if (toll(keyOf(i + di, j)) === Infinity || toll(keyOf(i, j + dj)) === Infinity) continue;
      }
      yield [next, length * CELL];
    }
  }

  /**
   * The way from a place down to the goal those costs were found for, round whoever stands in it at
   * the moment, as few straight stretches; null if there is none
   */
  wayDown(from: Step, costs: Costs, most = 6000): Step[] | null {
    const { left, goals, toll } = costs;
    const [fi, fj] = [lattice(from.x), lattice(from.z)];
    let start = keyOf(fi, fj);
    if (!left.has(start)) {
      // At the very edge of where one goes, whose cell has its middle beyond: from the next one
      const beside = AROUND.map(([di, dj]) => keyOf(fi + di, fj + dj)).filter((cell) => left.has(cell));
      if (beside.length === 0) return null;
      start = beside.reduce((a, b) => ((left.get(b) ?? 0) < (left.get(a) ?? 0) ? b : a));
    }
    const cost = new Map<number, number>([[start, 0]]);
    const before = new Map<number, number>();
    const done = new Set<number>();
    const heap = new Heap();
    heap.push(0, start);
    for (let cell = heap.pop(); cell !== undefined && done.size < most; cell = heap.pop()) {
      if (done.has(cell)) continue;
      done.add(cell);
      if (goals.has(cell)) return this.straighten(from, [middle(start), ...wayBack(before, start, cell)], costs);
      const so = cost.get(cell) ?? 0;
      for (const [next, metres] of this.beside(cell, toll)) {
        const on = left.get(next);
        if (on === undefined) continue;
        const all = so + (metres * (toll(cell) + toll(next))) / 2;
        if (all >= (cost.get(next) ?? Infinity)) continue;
        if (this.taken(middleOf(columnOf(next)), middleOf(rowOf(next)))) continue;
        cost.set(next, all);
        before.set(next, cell);
        heap.push(all + on, next);
      }
    }
    return null;
  }

  /** From each corner straight on to the farthest place to which that costs no more than the way */
  private straighten(from: Step, way: readonly Step[], { toll }: Costs): Step[] {
    const cellAt = ({ x, z }: Step): number => keyOf(lattice(x), lattice(z));
    const price = (a: Step, b: Step): number => {
      const far = Math.hypot(b.x - a.x, b.z - a.z);
      const steps = Math.max(1, Math.ceil(far / (CELL * 0.2)));
      let sum = 0;
      for (let n = 1; n <= steps; n += 1) {
        const [x, z] = [lerp(a.x, b.x, n / steps), lerp(a.z, b.z, n / steps)];
        if (this.taken(x, z)) return Infinity;
        sum += toll(cellAt({ x, z }));
      }
      return (sum / steps) * far;
    };
    // What the way itself costs up to each cell, as it was found: from middle to middle
    const so = [0];
    way.forEach((step, n) => {
      const last = n === 0 ? from : way[n - 1];
      const own = toll(cellAt(step));
      const mean = n === 0 ? own : (own + toll(cellAt(last))) / 2;
      so.push(so[n] + mean * Math.hypot(step.x - last.x, step.z - last.z));
    });
    const out: Step[] = [];
    let here = from;
    for (let at = 0; at < way.length; ) {
      let far = way.length - 1;
      while (far > at && price(here, way[far]) > (so[far + 1] - so[at]) * 1.02) far -= 1;
      here = way[far];
      out.push(here);
      at = far + 1;
    }
    return out;
  }

  /** Pull the string tight: from each corner straight on to the farthest place in plain reach */
  private tighten(from: Step, way: readonly Step[]): Step[] {
    const out: Step[] = [];
    let here = from;
    for (let at = 0; at < way.length; ) {
      let far = at;
      for (let n = Math.min(way.length - 1, at + 60); n > at; n -= 1) {
        if (this.clear(here, way[n])) {
          far = n;
          break;
        }
      }
      here = way[far];
      out.push(here);
      at = far + 1;
    }
    return out;
  }

  /**
   * Where a look from `origin` meets the ground one can walk on, as the nearest place to stand;
   * `heightOf` is the bare ground elsewhere, which hides what lies behind it
   */
  lookedAt(origin: Vec3, direction: Vec3, heightOf: (x: number, z: number) => number, far = 90): Step | null {
    for (let along = 0.6; along < far; along += 0.12 + along * 0.004) {
      const x = origin[0] + direction[0] * along;
      const y = origin[1] + direction[1] * along;
      const z = origin[2] + direction[2] * along;
      const own = this.heightAt(x, z);
      if (y > (Number.isNaN(own) ? heightOf(x, z) : own)) continue;
      return this.nearest(x, z, 2.4);
    }
    return null;
  }
}

/** The middles of the cells from the one after `start` to `last`, by which came `before` which */
function wayBack(before: ReadonlyMap<number, number>, start: number, last?: number): Step[] {
  const way: Step[] = [];
  for (let cell = last; cell !== undefined && cell !== start; cell = before.get(cell)) {
    way.push({ x: middleOf(columnOf(cell)), z: middleOf(rowOf(cell)) });
  }
  return way.reverse();
}

const EVERYWHERE: WalkBounds = { minX: -Infinity, maxX: Infinity, minZ: -Infinity, maxZ: Infinity };

/** Cells in the order of what they promise to cost */
class Heap {
  private readonly items: [number, number][] = [];

  push(key: number, cell: number): void {
    const { items } = this;
    let at = items.push([key, cell]) - 1;
    while (at > 0) {
      const up = (at - 1) >> 1;
      if (items[up][0] <= items[at][0]) break;
      [items[up], items[at]] = [items[at], items[up]];
      at = up;
    }
  }

  pop(): number | undefined {
    const { items } = this;
    if (items.length === 0) return undefined;
    const top = items[0][1];
    const last = items.pop();
    if (last && items.length > 0) {
      items[0] = last;
      for (let at = 0; ; ) {
        const kid = at * 2 + 1;
        if (kid >= items.length) break;
        const low = kid + 1 < items.length && items[kid + 1][0] < items[kid][0] ? kid + 1 : kid;
        if (items[at][0] <= items[low][0]) break;
        [items[low], items[at]] = [items[at], items[low]];
        at = low;
      }
    }
    return top;
  }
}

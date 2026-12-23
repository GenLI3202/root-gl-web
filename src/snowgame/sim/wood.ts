/** Where the spruces stand: seeded, thick beside the pistes, none on them. */
import { FIELD, GAPS, HUTS, LIFT } from "./map";
import type { Mountain } from "./mountain";
import { random, wander } from "./noise";
import type { Tree } from "./ride";

export interface Spruce extends Tree {
  y: number;
  /** Size (1 is about ten metres) and turn */
  size: number;
  turn: number;
}

const CELL = 8;
const NONE: readonly Spruce[] = [];

export class Wood {
  readonly trees: Spruce[] = [];
  private readonly cells = new Map<number, Spruce[]>();

  constructor(mountain: Mountain, seed = 7, most = 2300) {
    const next = random(seed);
    const spacing = 3.9;
    const [bx, bz, wide] = GAPS.bank;
    const [s, d, free] = GAPS.lookout;
    const gaps = [
      { x: bx, z: bz, room: wide },
      { ...mountain.place("glade", s, d), room: free },
    ];
    const spots: { x: number; z: number; rank: number; heart: number }[] = [];
    for (let z = FIELD.south - 6; z > FIELD.north + 20; z -= spacing) {
      for (let x = FIELD.west + 12; x < FIELD.east - 12; x += spacing) {
        const px = x + (next() - 0.5) * spacing * 0.9;
        const pz = z + (next() - 0.5) * spacing * 0.9;
        const past = mountain.past(px, pz);
        const roll = next();
        if (past < 3.2 || Wood.kept(px, pz)) continue;
        if (gaps.some((gap) => Math.hypot(px - gap.x, pz - gap.z) < gap.room)) continue;
        // Groves that stand close together, open snow between them, a few single trees
        const grove = wander(px * 0.021 + 4, pz * 0.021) + 0.45 * wander(px * 0.055, pz * 0.055 + 9);
        // The way that nobody shows has the wood close on both sides
        const hidden = past < 13 && mountain.piste(px, pz).snow === "fresh" ? 0.5 : 0.012;
        const thick = grove > 0.12 ? Math.min(0.92, 0.45 + 1.5 * (grove - 0.12)) : hidden;
        if (roll > thick) continue;
        spots.push({ x: px, z: pz, rank: past + next() * 40, heart: Math.max(0, grove - 0.12) });
      }
    }
    spots.sort((a, b) => a.rank - b.rank);
    for (const { x, z, heart } of spots.slice(0, most)) {
      // The old trees stand in the heart of a grove, the young ones at its rim
      const size = Math.min(1.15, 0.42 + 1.1 * heart + 0.42 * next());
      const tree: Spruce = {
        x,
        z,
        y: mountain.height(x, z) - 0.25,
        r: 0.28 + 0.3 * size,
        size,
        turn: next() * Math.PI * 2,
      };
      this.trees.push(tree);
      this.enter(Wood.key(x, z), tree);
    }
  }

  private enter(key: number, tree: Spruce): void {
    const cell = this.cells.get(key);
    if (cell) cell.push(tree);
    else this.cells.set(key, [tree]);
  }

  /** Something else one runs into like a tree: a tower of the lift, a hut */
  block(x: number, z: number, r: number): void {
    const post: Spruce = { x, z, r, y: 0, size: 0, turn: 0 };
    const keys = new Set<number>();
    for (let dx = -r - CELL; dx <= r + CELL; dx += CELL / 2) {
      for (let dz = -r - CELL; dz <= r + CELL; dz += CELL / 2) keys.add(Wood.key(x + dx, z + dz));
    }
    for (const key of keys) this.enter(key, post);
  }

  /** Room for the lift and the huts */
  private static kept(x: number, z: number): boolean {
    const u = (z - LIFT.top[1]) / (LIFT.bottom[1] - LIFT.top[1]);
    const lane = LIFT.top[0] + (LIFT.bottom[0] - LIFT.top[0]) * u;
    // On the side of the chairs that go up there is room for the eye as well
    if (u > -0.03 && u < 1.03 && x > lane - 6 && x < lane + 11) return true;
    return HUTS.some(([hx, hz, room]) => Math.hypot(x - hx, z - hz) < room);
  }

  private static key(x: number, z: number): number {
    return Math.floor((x + 1000) / CELL) * 4096 + Math.floor((z + 2000) / CELL);
  }

  /** Every tree a rider at this place could touch */
  readonly near = (x: number, z: number): readonly Spruce[] => {
    let found: Spruce[] | null = null;
    for (const dx of [-1, 1]) {
      for (const dz of [-1, 1]) {
        const cell = this.cells.get(Wood.key(x + dx * 1.2, z + dz * 1.2));
        if (cell && !found?.includes(cell[0])) found = found ? [...found, ...cell] : cell;
      }
    }
    return found ?? NONE;
  };
}

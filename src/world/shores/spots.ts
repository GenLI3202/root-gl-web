/**
 * What stands on the two banks that are laid out when somebody sets out on foot: the east one, in
 * the blue-green manner, from the pavilion's rock to the lake's end, and the near one in the
 * south, from which one looks back over all of it. Places only; no three.js here.
 *
 * Nothing of it is in the wide view: the east lies past its right edge, and in the south all
 * keeps clear of what its eye sees before its feet.
 */
import type { Vec3 } from "../camera";
import { PLACE, toWorld } from "../layout";
import { rng } from "../noise";
import { PATHS, alongPath, offPath } from "../paths";
import { lakeSdf, seenFrom, terrainHeight } from "../terrain";

export interface Spot {
  model: string;
  x: number;
  z: number;
  scale: number;
  yaw: number;
  /** How deep it is set into the ground, in metres */
  sink?: number;
}

/** The old pine's group: tall blue-green rocks, two pines, and a peach tree by the table */
const PINE_GROUP: readonly Spot[] = [
  { model: "ink-pine-3", x: 31.4, z: -34, scale: 0.94, yaw: 2.3, sink: 0.15 },
  { model: "ink-pine-1", x: 40.2, z: -31.4, scale: 0.84, yaw: 5.2, sink: 0.15 },
  { model: "ink-rock-1", x: 35.6, z: -31.2, scale: 1.85, yaw: 0.5, sink: 0.5 },
  { model: "ink-rock-2", x: 38, z: -28.6, scale: 1.5, yaw: 2.2, sink: 0.4 },
  { model: "ink-rock-3", x: 33.6, z: -31.6, scale: 1.7, yaw: 4, sink: 0.4 },
  { model: "peach-3", x: 23.2, z: -34.4, scale: 0.95, yaw: 1.4 },
];

/** Where the path goes over the brook, and on to the lake's end */
const BROOK_GROUP: readonly Spot[] = [
  { model: "ink-rock-2", x: 40.6, z: -18.4, scale: 0.95, yaw: 1.1, sink: 0.3 },
  { model: "ink-rock-3", x: 49.2, z: -17.2, scale: 1.25, yaw: 3, sink: 0.3 },
  { model: "ink-rock-3", x: 40.2, z: -9.4, scale: 0.9, yaw: 5.4, sink: 0.25 },
  { model: "ink-rock-2", x: 46.4, z: -6.4, scale: 0.8, yaw: 0.2, sink: 0.25 },
  { model: "ink-rock-1", x: 52.6, z: -12.6, scale: 1.25, yaw: 2.6, sink: 0.4 },
  { model: "peach-1", x: 50.4, z: -14.6, scale: 0.98, yaw: 0.6 },
  { model: "peach-2", x: 54.8, z: -6.4, scale: 1.02, yaw: 3.4 },
  { model: "peach-3", x: 47.2, z: -1.4, scale: 0.8, yaw: 5 },
  { model: "ink-pine-2", x: 69.4, z: 8.4, scale: 0.95, yaw: 1.2, sink: 0.15 },
  { model: "ink-rock-2", x: 71, z: 11.8, scale: 1.6, yaw: 0.9, sink: 0.5 },
  { model: "ink-rock-3", x: 67.6, z: 5.6, scale: 1.2, yaw: 2.9, sink: 0.35 },
];

/** Group by group: what is out of sight is then not drawn */
export const EAST: readonly (readonly Spot[])[] = [PINE_GROUP, BROOK_GROUP];

/** The trees that stand by the near bank's path; its eye must not find one before it */
export const SOUTH: readonly Spot[] = [
  { model: "larch", x: 23, z: 35.4, scale: 0.82, yaw: 0.4 },
  { model: "spruce-far", x: 27.4, z: 37.2, scale: 0.78, yaw: 2 },
  { model: "spruce-2", x: 39.4, z: 34.8, scale: 0.86, yaw: 4.1 },
  { model: "larch-far", x: 44.2, z: 36.2, scale: 0.74, yaw: 1 },
  { model: "larch-far", x: 60.4, z: 31.6, scale: 0.8, yaw: 3.3 },
];

/**
 * What stands across the water from the study's round window, for whoever looks out of it: an old
 * pine on rocks that leans out toward the lake's middle, and golden larches at either side. The
 * middle stays free. West is to the right there.
 */
export const ACROSS: readonly Spot[] = [
  { model: "ink-pine-2", x: -38.2, z: 22.9, scale: 0.74, yaw: 4.61, sink: 0.1 },
  { model: "ink-rock-2", x: -37.7, z: 22.75, scale: 0.72, yaw: 0.3, sink: 0.3 },
  { model: "ink-rock-3", x: -39.4, z: 22.95, scale: 0.95, yaw: 2.6, sink: 0.25 },
  { model: "larch", x: -40.8, z: 31.5, scale: 0.6, yaw: 0.8 },
  { model: "larch", x: -31.2, z: 32.2, scale: 0.56, yaw: 2.9 },
  { model: "larch", x: -29.6, z: 35, scale: 0.42, yaw: 4.4 },
  { model: "spruce-2", x: -43.4, z: 35.4, scale: 0.5, yaw: 1.2 },
];

/**
 * The old pagoda at the foot of the southern hills, over the water from the study's window: so low
 * there that all of it stands in the ring, its finial under the sky, for whoever comes in
 */
export const PAGODA = { x: -38.8, z: 48.4, yaw: 2.98, scale: 0.85 } as const;
/** Two of its storeys are lit after dark; the light's middle */
export const PAGODA_LIGHT: Vec3 = [PAGODA.x, terrainHeight(PAGODA.x, PAGODA.z) + 3.4, PAGODA.z];

/** From where the study is seen on coming in, in the cabin's own frame: the camera behind the walker */
const COME_IN: Vec3 = [0.5, 2.1, -1.8];
const EYE = toWorld(PLACE.cabin, COME_IN);
const degrees = (radians: number): number => (radians * 180) / Math.PI;

/** Where a point lies for them: degrees to the left of the window's middle, and over the horizon */
export function fromStudy([x, y, z]: Vec3): { left: number; up: number } {
  const [across, out] = seenFrom(PLACE.cabin, x, z);
  return {
    left: degrees(Math.atan2(across - COME_IN[0], out - COME_IN[2])),
    up: degrees(Math.atan2(y - EYE[1], Math.hypot(x - EYE[0], z - EYE[2]))),
  };
}

/** The table with its board, and which way one sees the Buddha from it */
export const TABLE = { x: 27.4, z: -33.2, yaw: 0.36 } as const;
/** The stone lantern at the lake's east end */
export const LANTERN = { x: 59.4, z: 3.8, yaw: -0.9 } as const;
/** Where its flame is */
export const FLAME: Vec3 = [LANTERN.x, terrainHeight(LANTERN.x, LANTERN.z) + 1.46, LANTERN.z];
/** The bench under the apple tree, looking north over the lake */
export const BENCH = { x: 3.4, z: 27.7, yaw: Math.PI + 0.12 } as const;
export const APPLE = { x: 9, z: 27.4, yaw: 2.2, scale: 0.92 } as const;

/** Where the dry-stone wall runs, along the far side of the path */
const WALL: readonly (readonly [number, number])[] = [[19.4, 33], [12, 33.6], [4, 33.3], [-1.6, 34.4]];
export const WALL_PIECE = 2.02;

export interface WallPiece {
  x: number;
  z: number;
  yaw: number;
}

export function wallPieces(): WallPiece[] {
  const spots = alongPath({ line: WALL, half: 0, kind: "gravel" }, 0.1);
  const pieces: WallPiece[] = [];
  let next = WALL_PIECE / 2;
  for (const { x, z, s, dirX, dirZ } of spots) {
    if (s < next) continue;
    pieces.push({ x, z, yaw: Math.atan2(-dirZ, dirX) });
    next += WALL_PIECE;
  }
  return pieces;
}

/** Flat stones where the east path meets the brook: [x, z, half] */
export function brookStones(): [number, number, number][] {
  const wet = alongPath(PATHS.east, 0.1).filter(({ x, z, s }) => s < 60 && lakeSdf(x, z) < 0.62);
  const stones: [number, number, number][] = [];
  let next = -Infinity;
  for (const { x, z, s } of wet) {
    if (s < next) continue;
    stones.push([x, z, 0.62 + 0.1 * ((stones.length * 0.618) % 1)]);
    next = s + 0.98;
  }
  return stones;
}

/** Stones strewn beside the near bank's path: [x, z, half length] */
export const SOUTH_STONES: readonly (readonly [number, number, number])[] = [
  [14.4, 26.4, 0.7], [15.3, 27, 0.32], [13.4, 25.7, 0.26], [0.2, 25.4, 0.5], [-0.7, 26, 0.24],
  [30.6, 26.8, 0.95], [32, 27.4, 0.36], [29.2, 27.3, 0.3], [49.8, 25.4, 0.8], [51, 24.8, 0.3], [59.6, 21.8, 0.6],
];

/** Pines and peaches far off on the eastern hills, seen as clumps of colour */
export function hillTrees(): Spot[] {
  const random = rng(907);
  const trees: Spot[] = [];
  for (let attempt = 0; attempt < 900 && trees.length < 28; attempt += 1) {
    const x = 64 + random() * 62;
    const z = -92 + random() * 128;
    const y = terrainHeight(x, z);
    const [scale, yaw, kind] = [0.8 + random() * 0.7, random() * 6.28, random()];
    if (y < 2.4 || y > 17 || lakeSdf(x, z) < 4 || offPath(x, z, 4) < 4) continue;
    if (trees.some((tree) => Math.hypot(tree.x - x, tree.z - z) < 5)) continue;
    trees.push({ model: kind < 0.72 ? "ink-pine-far" : "peach-far", x, z, scale, yaw, sink: 0.2 });
  }
  return trees;
}

export interface ForestTree {
  kind: "larch" | "spruce";
  x: number;
  z: number;
  scale: number;
  /** Near enough to be a whole tree and no drawing of one */
  whole: boolean;
}

/** One goes up to the pagoda from the path: the trees about it are seen from near */
const byPagoda = (x: number, z: number): boolean => Math.hypot(x - PAGODA.x, z - PAGODA.z) < 17;

/** The autumn wood on the hills in the south, in stands with meadows between them */
export function southWood(noise: (x: number, z: number) => number, thin: boolean): ForestTree[] {
  const random = rng(4111);
  const trees: ForestTree[] = [];
  for (let attempt = 0; attempt < 3600 && trees.length < 430; attempt += 1) {
    const x = -112 + random() * 214;
    const z = 41 + random() ** 1.3 * 60;
    const [scale, hue] = [0.42 + random() * 0.4, random()];
    if (noise(x / 24 + 2.7, z / 24 + 6.1) < 0.44) continue;
    // Behind the wide view's own eye the meadow stays open
    if (Math.hypot(x + 17, z - 37) < 13 || offPath(x, z, 4) < 3) continue;
    if (thin && trees.length % 2 === 1 && hue < 0.5) continue;
    const golden = noise(x / 17 + 40, z / 17 + 9) + (hue - 0.5) * 0.3 > 0.5;
    trees.push({ kind: golden ? "larch" : "spruce", x, z, scale, whole: !thin && (z < 43 || byPagoda(x, z)) });
  }
  return trees.filter(leavesTheView);
}

/**
 * What the wood keeps free before the study's window, in degrees: to either side, and how high it may
 * stand; beside the pagoda, behind it and before it; and metres of meadow about its foot
 */
const VIEW = { half: 9, trees: 6.4, byPagoda: 2.6, behind: 3.4, before: 0.2, about: 6 } as const;
/** Metres a tree of scale 1 stands high */
const TREE_HIGH = { larch: 9.5, spruce: 11.5 } as const;

/** Before the window the wood stays low under the sky, and it leaves the pagoda to itself */
function leavesTheView({ kind, x, z, scale }: ForestTree): boolean {
  const { left, up } = fromStudy([x, terrainHeight(x, z) + TREE_HIGH[kind] * scale, z]);
  if (Math.abs(left) > VIEW.half) return true;
  const beside = Math.abs(left - fromStudy([PAGODA.x, 0, PAGODA.z]).left);
  if (beside >= VIEW.byPagoda) return up < VIEW.trees;
  return Math.hypot(x - PAGODA.x, z - PAGODA.z) > VIEW.about && up < (z < PAGODA.z ? VIEW.before : VIEW.behind);
}

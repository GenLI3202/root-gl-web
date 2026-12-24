/**
 * Reads the ground one can walk on off the things that stand in the valley: every solid thing's
 * triangles go into a `WalkGrid`, which is then flooded from the road before the cabin. A piece
 * of the world that is fetched later is laid on to it with `layOn`.
 */
import { InstancedMesh, Matrix4, Mesh, Vector3 } from "three";
import type { BufferGeometry, Object3D } from "three";
import type { Vec3 } from "./camera";
import { DOORS } from "./doors";
import { PLACE, toWorld } from "./layout";
import type { Pace } from "./pace";
import { SHORE_PATHS, offPath } from "./paths";
import type { Beyond, Road, Stage } from "./stage";
import { STATION_IDS } from "./stations";
import { CLIFF, JETTY, PADS, nearestRoad, roadAt, roadPath, seenFrom, terrainHeight } from "./terrain";
import { WalkGrid } from "./walk";
import type { Closed, Triangle, WalkBounds } from "./walk";

/** The part of the valley that is open besides the paths round the lake: from the cabin to the cliff */
export const OPEN_GROUND: WalkBounds = { minX: -48, maxX: 25, minZ: -74, maxZ: 7 };
/** Beyond it one keeps to the road: so far to either side of it, in metres */
const ROADSIDE = 9;
/** Metres around an instance within which it may still reach into the open ground */
const MARGIN = 4;
/** Half the diagonal of a block of the grid, for asking whether the road comes near it */
const BLOCK_HALF = 6.8;

/** Before the cliff one may walk along the water and stand by the bench, and no nearer */
const CLIFF_HALF = 22;
const CLIFF_KEEP = 7;
const CLIFF_LEDGE = 1.7;

/** On the road before the cabin: from here everything else is reached */
const START = { x: -20.6, z: -8.6 } as const;

/** Where the bike waits before the cabin: by the porch's corner, pointing to the road */
export const BIKE_AT = toWorld(PLACE.cabin, [5.2, 0, 6.35]);
export const BIKE_HEADING = 1.2;

const inValley = (x: number, z: number, more = 0): boolean =>
  x > OPEN_GROUND.minX - more && x < OPEN_GROUND.maxX + more &&
  z > OPEN_GROUND.minZ - more && z < OPEN_GROUND.maxZ + more;

/** Round the lake one keeps to the paths: so far to either side of them */
const BESIDE_PATH = 11;
const onShores = (x: number, z: number, more = 0): boolean =>
  offPath(x, z, BESIDE_PATH + more + 1, SHORE_PATHS) < BESIDE_PATH + more;

/** On the jetty one keeps to its boards: off the mooring posts and ropes, and short of its end */
const BOARDS = { from: 1.2, end: 10.05, aside: 1.9, half: 0.56, top: 0.8 } as const;
const offBoards = (x: number, z: number, y: number): boolean => {
  const [aside, out] = seenFrom(JETTY, x, z);
  if (out < BOARDS.from || out > 13 || Math.abs(aside) > BOARDS.aside) return false;
  return Math.abs(aside) > BOARDS.half || y > BOARDS.top || out > BOARDS.end;
};

/** Whether a place stays shut: off the open ground and the road, and the cliff with its niches */
export function shutTo(x: number, z: number, y: number): boolean {
  if (!inValley(x, z) && !onShores(x, z) && nearestRoad(x, z).distance > ROADSIDE) return true;
  if (offBoards(x, z, y)) return true;
  const [across, before] = seenFrom(CLIFF, x, z);
  if (Math.abs(across) > CLIFF_HALF || before > 16 || before < -14) return false;
  return before < CLIFF_KEEP || y > CLIFF_LEDGE;
}

/**
 * Whether bikes are let in: not on the jetty, not on the porch, and not on the grass before the
 * Buddha, where one goes on foot
 */
export function letsBikesIn(x: number, z: number): boolean {
  const [across, before] = seenFrom(CLIFF, x, z);
  if (Math.abs(across) < CLIFF_HALF && before > -14 && before < 14.2) return false;
  const [aside, out] = seenFrom(JETTY, x, z);
  if (Math.abs(aside) < 1.6 && out > -2.2) return false;
  const [cx, cz] = seenFrom(PLACE.cabin, x, z);
  return !(cx > -5 && cx < 6.4 && Math.abs(cz) < 5.3);
}

const a = new Vector3();
const b = new Vector3();
const c = new Vector3();
const at = (v: Vector3): Vec3 => [v.x, v.y, v.z];

/**
 * The rough copy of a tree, that a phone has everywhere, has fewer boughs, and they hang lower and
 * wider than the tree's own, out over the road. From so many metres up nobody runs into them
 */
const ROUGH = /-far$/;
const BOUGHS = 1.5;

/** A shape's triangles as they stand in the world, without what lies above `most`, or only that */
function* trianglesOf(
  geometry: BufferGeometry,
  matrix: Matrix4,
  most = Infinity,
  above = false
): Generator<Triangle> {
  const place = geometry.getAttribute("position");
  const { index } = geometry;
  // Of the valley's ground, what finer squares lie in place of is left out
  const count = Math.min(index ? index.count : place.count, Number(geometry.userData.walkedTo ?? Infinity));
  const corner = (n: number): number => (index ? index.getX(n) : n);
  for (let n = 0; n + 2 < count; n += 3) {
    a.fromBufferAttribute(place, corner(n)).applyMatrix4(matrix);
    b.fromBufferAttribute(place, corner(n + 1)).applyMatrix4(matrix);
    c.fromBufferAttribute(place, corner(n + 2)).applyMatrix4(matrix);
    if (Math.min(a.y, b.y, c.y) > most !== above) continue;
    yield [at(a), at(b), at(c)];
  }
}

/**
 * The triangles of everything in `solids`, leaving out instances for which `near` says no, and the
 * boughs over one's head; with `boughs` it is those alone
 */
function* everyTriangle(
  solids: readonly Object3D[],
  near: (x: number, z: number) => boolean,
  boughs = false
): Generator<Triangle> {
  const one = new Matrix4();
  for (const thing of solids) {
    if (!(thing instanceof Mesh)) continue;
    const geometry = thing.geometry as BufferGeometry;
    if (boughs && !ROUGH.test(thing.name)) continue;
    if (thing instanceof InstancedMesh) {
      // What stands on the knolls is told as it stands there, laid or not
      const walkedAt = thing.userData.walkedAt as ReadonlyMap<number, Matrix4> | undefined;
      for (let n = 0; n < thing.count; n += 1) {
        const there = walkedAt?.get(n);
        if (there) one.copy(there);
        else thing.getMatrixAt(n, one);
        const [x, z] = [one.elements[12], one.elements[14]];
        const most = ROUGH.test(thing.name) ? terrainHeight(x, z) + BOUGHS : Infinity;
        if (near(x, z)) yield* trianglesOf(geometry, one, most, boughs);
      }
    } else {
      yield* trianglesOf(geometry, thing.matrix);
    }
  }
}

const EVERYWHERE: WalkBounds = { minX: -4000, maxX: 4000, minZ: -4000, maxZ: 4000 };
const byTheRoad = (x: number, z: number, more: number): boolean => nearestRoad(x, z).distance < ROADSIDE + more;

/** The ground among `solids`, in slices that give way to the page */
export async function readGround(solids: readonly Object3D[], pace: Pace): Promise<WalkGrid> {
  const grid = new WalkGrid();
  const near = (x: number, z: number): boolean => inValley(x, z, MARGIN) || onShores(x, z, MARGIN) || byTheRoad(x, z, MARGIN);
  const wanted = (x: number, z: number): boolean =>
    inValley(x, z, BLOCK_HALF) || onShores(x, z, BLOCK_HALF) || byTheRoad(x, z, BLOCK_HALF);
  const [bodies, boughs] = [false, true].map((only) => () => everyTriangle(solids, near, only));
  for (const _ of grid.take(bodies, EVERYWHERE, wanted, boughs)) await pace();
  const y = terrainHeight(START.x, START.z);
  const porch: Vec3 = [PADS.cabin.x + 5, PADS.cabin.height + 0.5, PADS.cabin.z];
  for (const _ of grid.flooding([[START.x, y, START.z], porch], shutTo)) await pace();
  return grid;
}

/**
 * Lay a piece of the world fetched later on to the ground: its solid things, and what of it stays
 * shut. It has to meet the ground known so far; the road's end is such a place.
 */
export async function layOn(
  grid: WalkGrid,
  solids: readonly Object3D[],
  bounds: WalkBounds,
  shut: Closed,
  pace: Pace
): Promise<void> {
  for (const _ of grid.take(() => everyTriangle(solids, () => true), bounds)) await pace();
  const { minX, maxX, minZ, maxZ } = bounds;
  const both: Closed = (x, z, y) => (x > minX && x < maxX && z > minZ && z < maxZ ? shut(x, z, y) : shutTo(x, z, y));
  for (const _ of grid.spreading(both)) await pace();
}

/** The road up to the pass, as the valley has it by itself */
const VALLEY_ROAD: Road = {
  nearestRoad,
  roadAt,
  roadLength: () => {
    const path = roadPath();
    return path[path.length - 1].s;
  },
};

/** The valley as a stage; what lies beyond it brings its gate and the road that leads there */
export function valleyStage(grid: WalkGrid, beyond?: Beyond): Stage {
  const stage: Stage = {
    name: "valley",
    grid,
    heightOf: terrainHeight,
    rideable: letsBikesIn,
    ...(beyond?.road ?? VALLEY_ROAD),
    doors: Object.values(DOORS),
    stations: STATION_IDS,
    gates: beyond ? [beyond.gate] : [],
  };
  beyond?.from?.(stage);
  return stage;
}

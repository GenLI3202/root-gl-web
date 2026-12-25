/**
 * Reads the ground one can walk on off the things that stand in the valley: every solid thing's
 * triangles go into a `WalkGrid`, which is then flooded from the road before the cabin. A piece
 * of the world that is fetched later is laid on to it with `layOn`.
 */
import { InstancedMesh, Matrix4, Mesh, Vector3 } from "three";
import type { BufferGeometry, Object3D } from "three";
import { CABIN_ANCHORS, STORE_FOOTPRINT } from "./anchors";
import type { Vec3 } from "./camera";
import { WALL as CABIN_WALL, underRoof } from "./cabin/plan";
import { DOORS } from "./doors";
import { PLACE, toWorld } from "./layout";
import type { Pace } from "./pace";
import { SHORE_PATHS, offPath } from "./paths";
import type { Beyond, Road, Stage } from "./stage";
import { STATION_IDS } from "./stations";
import { CLIFF, JETTY, PADS, nearestRoad, roadAt, roadPath, seenFrom, terrainHeight } from "./terrain";
import { kindAt } from "./underfoot";
import { WalkGrid } from "./walk";
import type { Closed, Costs, Passage, Step, Triangle, WalkBounds } from "./walk";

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

/**
 * Through the cabin's door, from the porch's boards to well inside: as long as something shuts the
 * opening it leads nowhere. The valley's own ground is shut under the cabin's roof (`shutTo`), so
 * it ends in the doorway; the room behind it has ground of its own (`cabin/ground.ts`)
 */
const CABIN_DOORWAY: Passage = (() => {
  const [, , z] = CABIN_ANCHORS.door;
  const [out, , outZ] = toWorld(PLACE.cabin, [5, 0, z]);
  const [into, , intoZ] = toWorld(PLACE.cabin, [2.6, 0, z]);
  return { from: { x: out, z: outZ }, to: { x: into, z: intoZ }, half: 0.24 };
})();

/** On the road before the cabin: from here everything else is reached */
const START = { x: -20.6, z: -8.6 } as const;

/**
 * Where the bike waits before the house: at the beginning of the path, pointing to the road, clear
 * of the stepping stones and of the way up to the moon gate
 */
export const BIKE_AT = toWorld(PLACE.cabin, [3.7, 0, 6.8]);
export const BIKE_HEADING = 1.2;
/** From a stone on the bank one looks at it from the side, the house behind it, and only the lake is at one's back */
const BIKE_FROM = toWorld(PLACE.cabin, [3, 0, 8.7]);
/** Where somebody at `from` comes up to the bike from; elsewhere than here that is the nearest way */
export const towardBike = ({ at }: { at: Step }, from: Step): Step =>
  Math.hypot(at.x - BIKE_AT[0], at.z - BIKE_AT[2]) < 1 ? { x: BIKE_FROM[0], z: BIKE_FROM[2] } : from;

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
  // The cabin's room has ground of its own (`cabin/ground.ts`): the valley's ends at its walls
  if (underRoof(x, z, CABIN_WALL)) return true;
  if (offBoards(x, z, y)) return true;
  const [across, before] = seenFrom(CLIFF, x, z);
  if (Math.abs(across) > CLIFF_HALF || before > 16 || before < -14) return false;
  return before < CLIFF_KEEP || y > CLIFF_LEDGE;
}

/** The house with its veranda, a step beyond the deck's edge; and the store with its doorway */
const UNDER_ROOF = { minX: -5, maxX: 6.4, minZ: -5.3, maxZ: 5.3 } as const;
const AT_STORE = {
  minX: STORE_FOOTPRINT.minX - 0.3, maxX: STORE_FOOTPRINT.maxX + 0.3,
  minZ: STORE_FOOTPRINT.minZ - 0.3, maxZ: STORE_FOOTPRINT.maxZ + 0.5,
} as const;
const within = (x: number, z: number, box: { minX: number; maxX: number; minZ: number; maxZ: number }): boolean =>
  x > box.minX && x < box.maxX && z > box.minZ && z < box.maxZ;

/**
 * Whether bikes are let in: not on the jetty, not under the house's roof or into the store, and
 * not on the grass before the Buddha, where one goes on foot
 */
export function letsBikesIn(x: number, z: number): boolean {
  const [across, before] = seenFrom(CLIFF, x, z);
  if (Math.abs(across) < CLIFF_HALF && before > -14 && before < 14.2) return false;
  const [aside, out] = seenFrom(JETTY, x, z);
  if (Math.abs(aside) < 1.6 && out > -2.2) return false;
  const [cx, cz] = seenFrom(PLACE.cabin, x, z);
  return !within(cx, cz, UNDER_ROOF) && !within(cx, cz, AT_STORE);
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
  name: string,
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
    const [p, q, r] = [at(a), at(b), at(c)];
    yield [p, q, r, kindAt(name, p, q, r)];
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
        if (near(x, z)) yield* trianglesOf(geometry, one, thing.name, most, boughs);
      }
    } else {
      yield* trianglesOf(geometry, thing.matrix, thing.name);
    }
  }
}

const EVERYWHERE: WalkBounds = { minX: -4000, maxX: 4000, minZ: -4000, maxZ: 4000 };
const byTheRoad = (x: number, z: number, more: number): boolean => nearestRoad(x, z).distance < ROADSIDE + more;

/**
 * The ground among `solids`, in slices that give way to the page. The ways to the road beside the
 * cabin are not looked for yet: nobody waits for them to walk (`findWaysMeanwhile`, `findWays`)
 */
export async function readGround(solids: readonly Object3D[], pace: Pace): Promise<WalkGrid> {
  const grid = new WalkGrid();
  const near = (x: number, z: number): boolean => inValley(x, z, MARGIN) || onShores(x, z, MARGIN) || byTheRoad(x, z, MARGIN);
  const wanted = (x: number, z: number): boolean =>
    inValley(x, z, BLOCK_HALF) || onShores(x, z, BLOCK_HALF) || byTheRoad(x, z, BLOCK_HALF);
  const [bodies, boughs] = [false, true].map((only) => () => everyTriangle(solids, near, only));
  for (const _ of grid.take(bodies, EVERYWHERE, wanted, boughs)) await pace();
  const y = terrainHeight(START.x, START.z);
  const porch: Vec3 = [PADS.cabin.x + 5, PADS.cabin.height + 0.5, PADS.cabin.z];
  grid.leadThrough([CABIN_DOORWAY]);
  for (const _ of grid.flooding([[START.x, y, START.z], porch], shutTo)) await pace();
  WAYS.set(grid, { search: searchWays(grid), costs: null, awaited: false, hurry: null });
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

/** So far about the cabin the pedals alone bring a bike on to the road */
const ABOUT_CABIN = 18;
/**
 * The stretch of road it is brought on to, in metres along it. Below `up` a metre up the road is
 * `worth` so much of one beside it: the more, the more slantwise one comes on. Then so far on up it
 */
const BRINGS_TO = { from: 1.5, to: 60, up: 24, worth: 0.4, on: 7 } as const;
/** How far, in metres, a way is looked for; and what a metre costs over kerbs, where the bike is
 *  pushed, hard by something that is in the way, and near it */
const WAY_REACH = 62;
const TOLLS = { rough: 12, hardBy: 2.2, near: 1.3 } as const;

/** The looking for what the way on to the road costs from everywhere about the cabin */
interface Ways {
  readonly search: Generator<void, Costs>;
  /** Null until the search is through */
  costs: Costs | null;
  /** Whether somebody pedals beside the cabin meanwhile, and who to tell of the first time */
  awaited: boolean;
  hurry: (() => void) | null;
}

/** One for each ground read */
const WAYS = new WeakMap<WalkGrid, Ways>();
/** Finds those costs, in small steps; nothing is done before the first of them is asked for */
function* searchWays(grid: WalkGrid): Generator<void, Costs> {
  const rolls = (x: number, z: number): boolean => grid.canRoll(x, z) && letsBikesIn(x, z);
  const roomy = (x: number, z: number, room: number): boolean => {
    for (let k = 0; k < 8; k += 1) {
      const turn = (k * Math.PI) / 4;
      if (!rolls(x + Math.sin(turn) * room, z + Math.cos(turn) * room)) return false;
    }
    return true;
  };
  const toll = (x: number, z: number): number => {
    if (!grid.canStand(x, z) || !letsBikesIn(x, z)) return Infinity;
    if (!rolls(x, z)) return TOLLS.rough;
    if (!roomy(x, z, 0.6)) return TOLLS.hardBy;
    return roomy(x, z, 1) ? 1 : TOLLS.near;
  };
  const goals: [Step, number][] = [];
  for (let s: number = BRINGS_TO.from; s <= BRINGS_TO.to; s += 0.3) {
    goals.push([roadAt(s), Math.max(0, BRINGS_TO.up - s) * BRINGS_TO.worth]);
  }
  return yield* grid.costsTo(goals, toll, WAY_REACH);
}

/**
 * Looks on for the ways, a step and then as many as `more` allows. True once there is nothing
 * left to look for
 */
export function lookForWays(grid: WalkGrid, more: () => boolean = () => true): boolean {
  const ways = WAYS.get(grid);
  if (!ways) return true;
  while (!ways.costs) {
    const found = ways.search.next();
    if (found.done) ways.costs = found.value;
    else if (!more()) return false;
  }
  return true;
}

/** All of the ways, for who cannot do without them: tests, and scripts that ride */
export async function findWays(grid: WalkGrid, pace: Pace): Promise<void> {
  while (!lookForWays(grid, () => false)) await pace();
}

/** What the looking runs on; replaceable so that tests need no browser and no clock */
export interface Spare {
  requestIdleCallback?: (turn: (deadline: { timeRemaining(): number }) => void) => number;
  cancelIdleCallback?: (handle: number) => void;
  requestAnimationFrame(turn: (began: number) => void): number;
  cancelAnimationFrame(handle: number): void;
  setTimeout(turn: () => void, ms: number): unknown;
  clearTimeout(handle: never): void;
  performance: { now(): number };
}

/** No idle time is filled closer to its end than this, which one step may take on a slow machine */
const IDLE_LEFT_MS = 2;
/** So long is a turn that does not go by the idle time, and a step more */
const TURN_MS = 2.5;
/** A picture at sixty a second, for judging what time one has left over */
const FRAME_MS = 16;

/**
 * Looks for the ways while one already walks, in the page's idle time and only while it is `calm`.
 * A browser that tells of no idle time gets one short turn after each picture that leaves time for
 * it. Once somebody waits for the ways on the bike the turns come one after another. Returns how to
 * stop it
 */
export function findWaysMeanwhile(
  grid: WalkGrid,
  calm: () => boolean,
  spare: Spare = window
): () => void {
  const ways = WAYS.get(grid);
  let idle: number | null = null;
  let frame: number | null = null;
  let timer: unknown = null;
  const drop = (): void => {
    if (idle !== null) spare.cancelIdleCallback?.(idle);
    if (frame !== null) spare.cancelAnimationFrame(frame);
    if (timer !== null) spare.clearTimeout(timer as never);
    idle = frame = timer = null;
  };
  const soon = (deadline = Infinity): void => {
    timer = spare.setTimeout(() => inTurn(deadline), 0);
  };
  const afterPicture = (): void => {
    frame = spare.requestAnimationFrame((began) => {
      frame = null;
      soon(ways?.awaited ? Infinity : began + FRAME_MS);
    });
  };
  const next = (): void => {
    if (ways?.awaited) soon();
    else if (spare.requestIdleCallback) idle = spare.requestIdleCallback(inIdle);
    else afterPicture();
  };
  const inIdle = (deadline: { timeRemaining(): number }): void => {
    idle = null;
    const left = (): boolean => deadline.timeRemaining() > IDLE_LEFT_MS;
    if (!calm() || !left() || !lookForWays(grid, left)) next();
  };
  const inTurn = (deadline: number): void => {
    timer = null;
    if (!calm()) return afterPicture();
    const now = spare.performance.now();
    const until = Math.min(now + TURN_MS, deadline - IDLE_LEFT_MS);
    if (until <= now || !lookForWays(grid, () => spare.performance.now() < until)) next();
  };
  if (ways && !ways.costs) {
    ways.hurry = () => {
      drop();
      next();
    };
    next();
  }
  return () => {
    drop();
    if (ways) ways.hurry = null;
  };
}

/**
 * How the pedals bring a bike from a place about the cabin on to the road. An empty way while the
 * ways are still being looked for, and from then on somebody is waiting for them
 */
function wayToRoad(grid: WalkGrid, at: Step): Step[] | null {
  const ways = WAYS.get(grid);
  if (!ways || Math.hypot(at.x - PLACE.cabin.x, at.z - PLACE.cabin.z) > ABOUT_CABIN) return null;
  const { costs } = ways;
  if (!costs) {
    if (!ways.awaited) {
      ways.awaited = true;
      ways.hurry?.();
    }
    return [];
  }
  const way = grid.wayDown(at, costs);
  const end = way?.[way.length - 1];
  // And a little way up it, so that one does not come on to it only to ride back down
  return way && end ? [...way, roadAt(nearestRoad(end.x, end.z).s + BRINGS_TO.on)] : null;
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

/**
 * The valley as a stage; what lies beyond it brings its gate and the road that leads there, and
 * what one walks into from it (`indoors`) its own gate
 */
export function valleyStage(grid: WalkGrid, beyond?: Beyond, indoors?: Pick<Beyond, "gate" | "from">): Stage {
  const stage: Stage = {
    name: "valley",
    grid,
    heightOf: terrainHeight,
    rideable: letsBikesIn,
    wayToRoad: (at) => wayToRoad(grid, at),
    ...(beyond?.road ?? VALLEY_ROAD),
    doors: Object.values(DOORS),
    stations: STATION_IDS,
    gates: [...(beyond ? [beyond.gate] : []), ...(indoors ? [indoors.gate] : [])],
  };
  beyond?.from?.(stage);
  indoors?.from?.(stage);
  return stage;
}

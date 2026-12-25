/**
 * The ground of the cabin's room, and of the porch before its door: a grid of its own, so that the
 * valley's stays as it is and nobody who lives there walks in. The porch is read off the same
 * things as the valley's ground, and so lies the same way; the house itself is taken from the
 * room's plan, with the doorway open. No three.js here beyond what reads the triangles.
 */
import { Mesh, Sphere, Vector3 } from "three";
import type { Object3D } from "three";
import type { Vec3 } from "../camera";
import { PLACE } from "../layout";
import type { Pace } from "../pace";
import { gatherAbout } from "../pass/solids";
import { CELL, WalkGrid } from "../walk";
import type { Kind, Step, Triangle, WalkBounds } from "../walk";
import { DOOR, EAST_FACE, ROOM, SOLIDS, THRESHOLD, WALL, fromDoor, inCabin, inValley, roofUnder, underRoof } from "./plan";

/** Metres about the cabin's middle whose things are read */
const ABOUT = 11;
/** The valley's own names for the two models the cabin is made of */
const HOUSE = "cabin-house";
const PORCH = "cabin-porch";
/**
 * What of the veranda stands in the entrance, in the cabin's frame: its threshold and whatever is
 * fixed to the ring. Nobody runs into that: the way through is as wide as the room's own walls
 * leave it
 */
const IN_DOORWAY = {
  x0: ROOM.halfX - 0.3, x1: EAST_FACE + 0.3, z0: DOOR.from - 0.14, z1: DOOR.to + 0.14,
  y0: ROOM.floor + 0.12, y1: DOOR.top - 0.05,
} as const;
/**
 * The entrance is round: at the floor it is at its narrowest, and that is how wide the way through
 * is told all the way up. Beside it the walls stand back by a finger's breadth, on the room's
 * ground only. The body keeps to the middle of what is seen all the same (`RoomGrid.move`)
 */
const BESIDE = 0.02;
/**
 * The entrance's ring stands out of the wall by so much, and reaches so far past the opening to
 * either side: nobody stands hard against it, on either ground
 */
const RING = { out: 0.08, wide: 0.62 } as const;
/**
 * What stands in the room counts as at least so high above the floor: a leap clears a fence, and
 * nobody is to be offered one over a chair
 */
const STANDS = 1.35;
const LOW = Object.values(SOLIDS).filter(([, , , , top]) => top < ROOM.floor + STANDS);
/** Nor a step up on to it: shelves, hearth, table and chairs are in the way and no more */
const STOOD_ON_BY_NOBODY: Kind = "soft";
/** How far before and behind the wall a step is drawn toward the middle of the doorway */
const DRAWS = { from: 1.3, throat: 0.5, aside: 0.95, share: 1.1 } as const;

/**
 * The room's ground. A door is narrow for a grid of this size: one cell leads through it. Whoever
 * walks at the door a little beside its middle is led into it, as a hand on the frame would
 */
export class RoomGrid extends WalkGrid {
  /** The wall's outer face and the middle of the way through, in the valley's own coordinates */
  private readonly wallX = inValley(DOOR.mouth)[0];
  private readonly middleZ: number;

  constructor() {
    super();
    const [, , z] = inValley([ROOM.halfX + WALL / 2, 0, (DOOR.from + DOOR.to) / 2]);
    this.middleZ = (Math.floor(z / CELL) + 0.5) * CELL;
  }

  /** The middle of the way through the door, on the porch side and in the room */
  get way(): { outside: Step; inside: Step } {
    return {
      outside: { x: this.wallX + 0.75, z: this.middleZ },
      inside: { x: this.wallX - WALL - 0.75, z: this.middleZ },
    };
  }

  /** What stands in the room is told higher to whoever walks than it is: the camera looks over it */
  override solidAt(x: number, y: number, z: number): boolean {
    if (!super.solidAt(x, y, z)) return false;
    const [cx, cz] = inCabin(x, z);
    const up = y - PLACE.cabin.y;
    if (up > ROOM.floor + STANDS + 0.3 || Math.abs(cx) > ROOM.halfX - 0.1 || Math.abs(cz) > ROOM.halfZ - 0.1) return true;
    return !LOW.some(([x0, z0, x1, z1, top]) => up > top + 0.05 && cx > x0 - 0.2 && cx < x1 + 0.2 && cz > z0 - 0.2 && cz < z1 + 0.2);
  }

  override move(from: Step, dx: number, dz: number, open?: (x: number, z: number) => boolean): Step {
    const off = this.middleZ - from.z;
    // Measured from the middle of the wall: the same before it and behind it
    const before = from.x - (this.wallX - WALL / 2);
    const toward = before * dx < 0;
    const near = Math.abs(before) < DRAWS.throat || (toward && Math.abs(before) < DRAWS.from);
    if (!near || Math.abs(off) > DRAWS.aside || Math.abs(off) < 0.02 || dx === 0) {
      return super.move(from, dx, dz, open);
    }
    const pull = Math.sign(off) * Math.min(Math.abs(off), Math.abs(dx) * DRAWS.share);
    return super.move(from, dx, dz + pull, open);
  }
}

/**
 * The six sides of a box given in the cabin's frame, as triangles in the valley. Of no `kind` its
 * top is a floor; walls and what stands in the room are in the way and carry nobody
 */
function* boxed(
  x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, kind?: Kind
): Generator<Triangle> {
  const at = (x: number, y: number, z: number): Vec3 => inValley([x, y, z]);
  const quad = (a: Vec3, b: Vec3, c: Vec3, d: Vec3): Triangle[] => [[a, b, c, kind], [a, c, d, kind]];
  yield* quad(at(x0, y0, z0), at(x1, y0, z0), at(x1, y0, z1), at(x0, y0, z1));
  yield* quad(at(x0, y1, z0), at(x1, y1, z0), at(x1, y1, z1), at(x0, y1, z1));
  yield* quad(at(x0, y0, z0), at(x1, y0, z0), at(x1, y1, z0), at(x0, y1, z0));
  yield* quad(at(x0, y0, z1), at(x1, y0, z1), at(x1, y1, z1), at(x0, y1, z1));
  yield* quad(at(x0, y0, z0), at(x0, y0, z1), at(x0, y1, z1), at(x0, y1, z0));
  yield* quad(at(x1, y0, z0), at(x1, y0, z1), at(x1, y1, z1), at(x1, y1, z0));
}

/** The house as the room's plan has it: floor, walls with the doorway, roof, and what stands inside */
export function* houseTriangles(): Generator<Triangle> {
  const { floor, halfX, halfZ, plate, beams } = ROOM;
  const [outX, outZ] = [halfX + WALL, halfZ + WALL];
  // The floor, a hand thick, so that nothing below it is taken for one
  yield* boxed(-halfX, floor - 0.1, -halfZ, halfX, floor, halfZ);
  yield* boxed(-outX, 0, -outZ, -halfX, plate, outZ, STOOD_ON_BY_NOBODY);
  yield* boxed(-outX, 0, -outZ, outX, plate, -halfZ, STOOD_ON_BY_NOBODY);
  yield* boxed(-outX, 0, halfZ, outX, plate, outZ, STOOD_ON_BY_NOBODY);
  // The east wall on either side of the entrance, and over it; under it its top is the threshold
  yield* boxed(halfX, 0, -outZ, outX, plate, DOOR.from - BESIDE, STOOD_ON_BY_NOBODY);
  yield* boxed(halfX, 0, DOOR.to + BESIDE, outX, plate, outZ, STOOD_ON_BY_NOBODY);
  yield* boxed(halfX, DOOR.top, DOOR.from - BESIDE, outX, plate, DOOR.to + BESIDE, STOOD_ON_BY_NOBODY);
  yield* boxed(halfX, 0, DOOR.from - BESIDE, outX, floor, DOOR.to + BESIDE);
  yield* boxed(outX, 0, DOOR.from - RING.wide, outX + RING.out, plate, DOOR.from - BESIDE, STOOD_ON_BY_NOBODY);
  yield* boxed(outX, 0, DOOR.to + BESIDE, outX + RING.out, plate, DOOR.to + RING.wide, STOOD_ON_BY_NOBODY);
  // The roof's two sides along their curve, and the gables under them
  const at = (x: number, y: number, z: number): Vec3 => inValley([x, y, z]);
  const aside = [0, halfX * 0.25, halfX * 0.5, halfX * 0.75, halfX, outX];
  const eave = roofUnder(outX);
  for (const side of [-1, 1]) {
    for (let i = 0; i + 1 < aside.length; i += 1) {
      const [x0, x1] = [side * aside[i], side * aside[i + 1]];
      const [y0, y1] = [roofUnder(x0), roofUnder(x1)];
      yield [at(x0, y0, -outZ), at(x0, y0, outZ), at(x1, y1, outZ), STOOD_ON_BY_NOBODY];
      yield [at(x0, y0, -outZ), at(x1, y1, outZ), at(x1, y1, -outZ), STOOD_ON_BY_NOBODY];
      for (const z of [-halfZ, halfZ]) {
        yield [at(x0, eave, z), at(x1, eave, z), at(x1, y1, z), STOOD_ON_BY_NOBODY];
        yield [at(x0, eave, z), at(x1, y1, z), at(x0, y0, z), STOOD_ON_BY_NOBODY];
      }
    }
  }
  for (const z of beams) yield* boxed(-halfX, plate, z - 0.11, halfX, plate + 0.22, z + 0.11, STOOD_ON_BY_NOBODY);
  for (const [x0, z0, x1, z1, top] of Object.values(SOLIDS)) {
    yield* boxed(x0, floor, z0, x1, Math.max(top, floor + STANDS), z1, STOOD_ON_BY_NOBODY);
  }
}

/** Whether a triangle of the veranda stands in the entrance */
function inDoorway([a, b, c]: Triangle): boolean {
  const { x0, x1, z0, z1, y0, y1 } = IN_DOORWAY;
  const points = [a, b, c].map(([x, y, z]) => [...inCabin(x, z), y - PLACE.cabin.y] as const);
  const [lowX, highX] = [Math.min(...points.map((p) => p[0])), Math.max(...points.map((p) => p[0]))];
  const [lowZ, highZ] = [Math.min(...points.map((p) => p[1])), Math.max(...points.map((p) => p[1]))];
  const [lowY, highY] = [Math.min(...points.map((p) => p[2])), Math.max(...points.map((p) => p[2]))];
  return highX > x0 && lowX < x1 && highZ > z0 && lowZ < z1 && highY > y0 && lowY < y1;
}

/** Whether a place stays shut on the room's ground: all of the valley but the porch before the door */
export function shutInRoom(x: number, z: number): boolean {
  return !underRoof(x, z, WALL) && fromDoor({ x, z }) > THRESHOLD.reach;
}

/**
 * The room's ground, read off what stands in the valley (`solids`, the valley's own) and off the
 * room's plan, in slices that give way to the page
 */
export async function readRoom(solids: readonly Object3D[], pace: Pace): Promise<RoomGrid> {
  const grid = new RoomGrid();
  const middle = new Vector3(PLACE.cabin.x, PLACE.cabin.y, PLACE.cabin.z);
  const near = (x: number, z: number, more: number): boolean =>
    Math.hypot(x - middle.x, z - middle.z) < ABOUT + more;
  const chosen = { wanted: near, about: new Sphere(middle, ABOUT + 4) };
  const named = (name: string): Object3D[] => solids.filter((thing) => thing instanceof Mesh && thing.name === name);
  const others = solids.filter((thing) => thing.name !== HOUSE && thing.name !== PORCH);
  const [about, porch] = [await gatherAbout(others, chosen, pace), await gatherAbout(named(PORCH), chosen, pace)];
  const house = [...houseTriangles()];
  const all = function* (): Generator<Triangle> {
    yield* about();
    for (const triangle of porch()) if (!inDoorway(triangle)) yield triangle;
    yield* house;
  };
  const bounds: WalkBounds = {
    minX: middle.x - ABOUT, maxX: middle.x + ABOUT, minZ: middle.z - ABOUT, maxZ: middle.z + ABOUT,
  };
  for (const _ of grid.take(all, bounds)) await pace();
  const start = inValley([0, ROOM.floor, 0]);
  for (const _ of grid.flooding([start], (x, z) => shutInRoom(x, z))) await pace();
  return grid;
}

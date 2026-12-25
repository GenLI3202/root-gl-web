/**
 * The study's bookcases as plain numbers, read from the plan the house is built by
 * (`tools/models/lib/cabin-study.json`): where each stands, its boards, and the stretches on them
 * where the real books stand. A place in a case is told as somebody before it sees it: `u` metres
 * to the right of its middle, `y` over the floor, `d` out from its back. No three.js here.
 */
import plan from "../../../../tools/models/lib/cabin-study.json" with { type: "json" };
import type { Vec3 } from "../../camera";
import { PLACE, toWorld } from "../../layout";
import { seenFrom } from "../../terrain";
import { CASE_IDS } from "./library";
import type { CaseId } from "./library";

/** Books stand on the board whose top is `shelf` over the floor, `from` one place `to` another */
export interface Stretch {
  shelf: number;
  from: number;
  to: number;
  /** Free height over that board */
  clear: number;
}

export interface BookCase {
  id: CaseId;
  /** The foot of the middle of its back, in the cabin's frame, and the ways right and out over the floor */
  back: readonly [x: number, z: number];
  right: readonly [x: number, z: number];
  out: readonly [x: number, z: number];
  wide: number;
  high: number;
  /** Where somebody stands before it, in the cabin's frame */
  stand: readonly [x: number, z: number];
  stretches: readonly Stretch[];
}

export const FLOOR = plan.floor;
export const DEEP = plan.cases.deep;
const { board } = plan.cases;

interface Planned {
  back: number[];
  faces: number[];
  wide: number;
  high: number;
  stand: number[];
  shelves: number[];
  books: { shelf: number; from: number; to: number }[];
}

function caseOf(id: CaseId): BookCase {
  const { back, faces, wide, high, stand, shelves, books }: Planned = plan.cases[id];
  const long = Math.hypot(faces[0], faces[1]);
  const [fx, fz] = [faces[0] / long, faces[1] / long];
  const over = (shelf: number): number => Math.min(high, ...shelves.filter((other) => other > shelf + 0.01));
  return {
    id, wide, high,
    back: [back[0], back[1]],
    out: [fx, fz],
    right: [fz, -fx],
    stand: [stand[0], stand[1]],
    stretches: books.map(({ shelf, from, to }) => ({ shelf, from, to, clear: over(shelf) - board - shelf })),
  };
}

export const CASES = Object.fromEntries(CASE_IDS.map((id) => [id, caseOf(id)])) as Readonly<Record<CaseId, BookCase>>;

/** A place in a case, in the cabin's frame and in the valley */
export function inCase({ back, right, out }: BookCase, u: number, y: number, d: number): Vec3 {
  return [back[0] + right[0] * u + out[0] * d, FLOOR + y, back[1] + right[1] * u + out[1] * d];
}
export const caseInValley = (one: BookCase, u: number, y: number, d: number): Vec3 =>
  toWorld(PLACE.cabin, inCase(one, u, y, d));

/** A place of the valley as somebody before the case tells it */
export function seenInCase({ back, right, out }: BookCase, [x, y, z]: Vec3): { u: number; y: number; d: number } {
  const [cx, cz] = seenFrom(PLACE.cabin, x, z);
  const [dx, dz] = [cx - back[0], cz - back[1]];
  return { u: dx * right[0] + dz * right[1], y: y - PLACE.cabin.y - FLOOR, d: dx * out[0] + dz * out[1] };
}

/** The heading of whoever stands square before a case */
export function headingTo(one: BookCase): number {
  const [a, b] = [caseInValley(one, 0, 0, 1), caseInValley(one, 0, 0, 0)];
  return Math.atan2(b[0] - a[0], a[2] - b[2]);
}

/** The case whose front, a hand's breadth more on every side, a ray meets first; null where it meets none */
export function pickCase(origin: Vec3, direction: Vec3): CaseId | null {
  let best: CaseId | null = null;
  let nearest = Infinity;
  for (const id of CASE_IDS) {
    const one = CASES[id];
    const from = seenInCase(one, origin);
    const ahead = seenInCase(one, [origin[0] + direction[0], origin[1] + direction[1], origin[2] + direction[2]]);
    const falls = from.d - ahead.d;
    // From behind or along the front nobody sees into it
    if (falls <= 1e-4) continue;
    const t = (from.d - DEEP) / falls;
    if (t <= 0 || t >= nearest) continue;
    const u = from.u + (ahead.u - from.u) * t;
    const y = from.y + (ahead.y - from.y) * t;
    if (Math.abs(u) > one.wide / 2 + 0.05 || y < -0.05 || y > one.high + 0.1) continue;
    best = id;
    nearest = t;
  }
  return best;
}

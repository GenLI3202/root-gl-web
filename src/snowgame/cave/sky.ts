/** Coins in the air, for whoever has brought light legs back: rows that rise and fall like a hop. */
import type { Item } from "../sim/course";
import type { PisteId } from "../sim/map";
import type { Mountain } from "../sim/mountain";

/** Metres down the pistes where a row begins: on every way, a little after each cave */
const ROWS: readonly (readonly [PisteId, number])[] = [
  ["wide", 60],
  ["wide", 180],
  ["trees", 70],
  ["trees", 170],
  ["ice", 42],
  ["ice", 130],
  ["kickers", 42],
  ["kickers", 130],
];
/** Metres along a row and over the snow; the first says where to go up */
const ARC = [
  [0, 0.8],
  [5, 3.7],
  [9.5, 4.9],
  [14, 5.5],
  [18.5, 5.7],
  [23, 5],
] as const;

/** The rows that still lie ahead of somebody at `z` */
export function skyCoins(mountain: Mountain, z: number): Item[] {
  return ROWS.flatMap(([piste, from]) => {
    if (mountain.place(piste, from).z > z - 12) return [];
    return ARC.map(([along, up]): Item => {
      const p = mountain.place(piste, from + along);
      return { kind: "coin", x: p.x, y: mountain.height(p.x, p.z) + up, z: p.z, yaw: 0, taken: false, high: up > 2 };
    });
  });
}

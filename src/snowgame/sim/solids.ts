/**
 * What stands beside the pistes besides the trees, and stops whoever rides into it: the towers of
 * the lift, the huts, the signs and nets where two pistes part. The pictures of them are planted
 * from the same places, so nothing stops one where nothing is to be seen.
 */
import { HUTS, LIFT, NOSES, SIGNS } from "./map";
import type { Mountain } from "./mountain";
import type { Tree } from "./riding";

/** The snow thrown up round a tower's foot: its middle beside the pole, and how far it reaches */
const FOOT = { x: 0.15, z: -0.15, r: 1.4 } as const;
/** A net: half its length, how high it is, and how far those on both sides turn away, radians */
const NET = { half: 2.03, high: 1.35, turn: 0.5 } as const;
/** The drift against a hut's walls reaches this share of its width from the middle */
const DRIFT = 0.62;

export interface Panel {
  x: number;
  z: number;
  /** Turned round its middle, radians */
  yaw: number;
}

/** Nets where two pistes part, before the first trees: one across the hill, and on both sides two
 *  that go on from its ends, down along the pistes */
export function panels(mountain: Mountain): Panel[] {
  return NOSES.flatMap(([x0, z0]) =>
    ([-2, -1, 0, 1, 2] as const).flatMap((i) => {
      // From the middle of the first one: half of it, then whole ones, then half of its own
      const far = i === 0 ? 0 : 2 * Math.abs(i) - 1;
      const x = x0 + Math.sign(i) * (NET.half * Math.min(1, far) + NET.half * far * Math.cos(NET.turn));
      const z = z0 - NET.half * far * Math.sin(NET.turn);
      return mountain.past(x, z) < 0.4 ? [] : [{ x, z, yaw: Math.sign(i) * NET.turn }];
    }),
  );
}

/** Signs before the pistes part; `left`: which way they point */
export function signs(mountain: Mountain): { x: number; z: number; yaw: number; left: boolean }[] {
  return SIGNS.map(({ piste, s, d, left }) => ({ ...mountain.place(piste, s, d), left }));
}

/** The nets as the ride meets them */
export const nets = (mountain: Mountain): Tree[] =>
  panels(mountain).map(({ x, z, yaw }) => {
    const along = { x: Math.cos(yaw) * NET.half, z: -Math.sin(yaw) * NET.half };
    const top = mountain.height(x, z) + NET.high;
    return { x, z, r: 0.06, what: "net", along, top };
  });

/** All of them, as the ride meets them */
export function solids(mountain: Mountain, towers: readonly { x: number; z: number }[]): Tree[] {
  const top = (x: number, z: number, high: number): number => mountain.height(x, z) + high;
  return [
    ...towers.map(({ x, z }): Tree => {
      const at = { x: x + FOOT.x, z: z + FOOT.z };
      return { ...at, r: FOOT.r, what: "tower", top: top(x, z, LIFT.high) };
    }),
    ...HUTS.map(([x, z, , wide, high]): Tree => {
      return { x, z, r: wide * DRIFT, what: "hut", top: top(x, z, high) };
    }),
    ...signs(mountain).map(({ x, z }): Tree => {
      return { x, z, r: 0.1, soft: true, what: "sign", top: top(x, z, 2) };
    }),
    ...nets(mountain),
  ];
}

/** The place on a thing's middle that is nearest to somebody: of a net somewhere along it */
export function nearest(thing: Tree, x: number, z: number): { x: number; z: number } {
  const { along } = thing;
  if (!along) return thing;
  const share = ((x - thing.x) * along.x + (z - thing.z) * along.z) / (along.x ** 2 + along.z ** 2);
  const u = Math.min(1, Math.max(-1, share));
  return { x: thing.x + along.x * u, z: thing.z + along.z * u };
}

/** Metres from a place to the outside of a thing */
export function away(thing: Tree, x: number, z: number): number {
  const at = nearest(thing, x, z);
  return Math.hypot(x - at.x, z - at.z) - thing.r;
}

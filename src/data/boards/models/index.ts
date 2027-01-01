/** Which hold sits at a place of a board, and where hands and feet find it */
import type { BoardId, Place } from "../types";
import { KILTER_SET } from "./kilter";
import { MOON_SET } from "./moon";
import { TENSION_SET } from "./tension";
import { wayOf } from "./types";
import type { Grip, HoldModel, HoldSet } from "./types";

export type { Grip, HoldModel, HoldSet } from "./types";

export const SETS: Readonly<Record<BoardId, HoldSet>> = { kilter: KILTER_SET, moon: MOON_SET, tension: TENSION_SET };

export interface Placed {
  name: string;
  model: HoldModel;
  /** how far the model is turned from the way it is written down, degrees against the clock */
  turn: number;
}

/** null: no problem of ours uses this place */
export function placedAt(board: BoardId, place: Place): Placed | null {
  const set = SETS[board];
  const mount = set.mounts[place];
  if (!mount) return null;
  const model = set.models[mount[0]];
  if (!model) throw new Error(`${board}: no shape for ${mount[0]} at ${place}`);
  return { name: mount[0], model, turn: wayOf(mount[1]) - wayOf(model.drawn ?? "N") };
}

const turned = ([x, y]: readonly [number, number], degrees: number): [number, number] => {
  const a = (degrees * Math.PI) / 180;
  return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
};

/** the grip as it hangs on the board: centimetres from the bolt, degrees on the wall */
export function gripOf({ model, turn }: Placed): Grip {
  const { at, to, ...rest } = model.grip;
  return { ...rest, at: turned(at, turn), to: (((to + turn) % 360) + 360) % 360 };
}

/** its corners as it hangs on the board */
export const cornersOf = ({ model, turn }: Placed): [number, number][] => model.rim.map(([x, y]) => turned([x, y], turn));

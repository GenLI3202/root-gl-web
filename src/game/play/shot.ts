import { Vector3 } from "three";
import type { ShowKind } from "../show/plan";
import { DT } from "../sim/system";
import type { Vec3 } from "../sim/types";
import type { Place } from "./places";

/** One throw: its predicted path and what became of it. */
export interface Shot {
  releaseStep: number;
  points: Float32Array;
  count: number;
  stride: number;
  scored: boolean;
  /** The hoop the throw is for when it is not the world's own: one of those judged from the path. */
  place: Place | null;
  /** True when the throw is worth three where it goes in. */
  three: boolean;
  kind: ShowKind;
  /** Step at which the scoring show has to start; meaningless for a miss. */
  showStep: number;
  crossStep: number;
  crossAt: Vector3;
  shown: boolean;
  counted: boolean;
  echoed: boolean;
  /** Where the player's own echo caught this ball and sent it at the hoop; null for a plain throw. */
  oopAt: Vector3 | null;
  /** The picture of this basket on the page of the round, once it is printed. */
  panel?: HTMLCanvasElement;
  /** True when that picture is on a page that was kept: the throw is not printed onto another. */
  kept?: boolean;
  /** For a throw the solver made after showing its work: the miss of each step shown. */
  solver: number[] | null;
}

/** When and where a throw meets the plane of its hoop, and when a show `lead` seconds long begins. */
export function meetingOf(
  cross: { step: number; time: number; pos: Vec3 } | null,
  lead: number,
): Pick<Shot, "showStep" | "crossStep" | "crossAt"> {
  if (!cross) return { showStep: 0, crossStep: 0, crossAt: new Vector3() };
  const { x, y, z } = cross.pos;
  return { showStep: Math.floor((cross.time - lead) / DT), crossStep: cross.step, crossAt: new Vector3(x, y, z) };
}

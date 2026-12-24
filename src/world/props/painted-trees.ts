/**
 * The trees of the painted bank's shore: pines with level pads of needles, and peach trees in
 * flower by the bridge and the pavilion. The pines on the peaks are part of the peaks.
 */
import type { InstancedMesh, Material, Matrix4 } from "three";
import type { ModelPack } from "../../models/load";
import { composeMatrix } from "../kit";
import type { Vec3 } from "../kit";
import { many, shapeOf } from "../models";
import { terrainHeight } from "../terrain";
import type { Height } from "./planting";

interface Stand {
  model: string;
  x: number;
  z: number;
  scale: number;
  yaw: number;
  /** How deep the roots go into the rock it stands on */
  sink?: number;
}

const SHORE: readonly Stand[] = [
  // The two that hold the picture: one before the peaks, one reaching over the pavilion
  { model: "ink-pine-3", x: -8, z: -21.2, scale: 0.68, yaw: 0.4 },
  { model: "ink-pine-3", x: 12.2, z: -23.4, scale: 0.86, yaw: 2.6 },
  { model: "ink-pine-2", x: -4.4, z: -19.4, scale: 0.56, yaw: 1.9 },
  { model: "ink-pine-1", x: 17.6, z: -18.6, scale: 0.7, yaw: 0.8 },
  { model: "peach-1", x: -10.8, z: -17.2, scale: 0.86, yaw: 0.6 },
  { model: "peach-2", x: -6.4, z: -29.6, scale: 0.9, yaw: 2.2 },
  { model: "peach-3", x: 8.4, z: -29.2, scale: 0.84, yaw: 4 },
  { model: "peach-2", x: 9.8, z: -16.6, scale: 0.74, yaw: 5.1 },
  { model: "peach-1", x: 20.6, z: -21, scale: 0.9, yaw: 1.2 },
];

/** Where their trunks come out of the ground, in the world */
export const roots = (): Vec3[] => SHORE.map(({ x, z, sink = 0.1 }) => [x, terrainHeight(x, z) - sink, z]);

/** Metres from the root to the top of each model */
const HEIGHTS: Readonly<Record<string, number>> = {
  "ink-pine-1": 7.1,
  "ink-pine-2": 5.4,
  "ink-pine-3": 9.4,
  "ink-pine-far": 5.5,
  "peach-1": 4.3,
  "peach-2": 3.3,
  "peach-3": 4.7,
  "peach-far": 3.8,
};

/** Which of a model's stand-ins is planted when a rough one will do */
const roughly = (model: string): string => `${model.replace(/-\d$/, "")}-far`;

/**
 * The painted bank's trees, in full or, for the reflection and for small devices, `rough`.
 */
export function paintedTrees(
  models: ModelPack,
  material: Material,
  height: Height,
  { rough = false } = {}
): InstancedMesh[] {
  const sets = new Map<string, Matrix4[]>();
  const plant = (model: string, at: Vec3, yaw: number, scale: number): void => {
    const matrix = composeMatrix({ at, rot: [0, yaw, 0], scale });
    sets.set(model, [...(sets.get(model) ?? []), matrix]);
  };
  for (const { model, x, z, scale, yaw, sink = 0.1 } of SHORE) {
    const name = rough ? roughly(model) : model;
    // The stand-in is another tree of its kind: make it as tall
    const fit = rough ? HEIGHTS[model] / HEIGHTS[name] : 1;
    plant(name, [x, height(x, z) - sink, z], yaw, scale * fit);
  }
  return [...sets].map(([model, matrices]) =>
    many(model, shapeOf(models, model), material, matrices)
  );
}

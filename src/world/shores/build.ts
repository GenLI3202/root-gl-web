/**
 * Lays out the east and the near bank when somebody sets out on foot: rocks, trees, the footpaths,
 * grass, and the few things made by hand. Its code and its one pack of models are fetched then, so
 * that whoever only looks at the valley pays nothing for them.
 */
import { Color, Matrix4, Mesh } from "three";
import type { BufferGeometry, InstancedMesh, Material, Object3D } from "three";
import { loadPack } from "../../models/load";
import type { ModelPack } from "../../models/load";
import { Geo, MAT, composeMatrix } from "../kit";
import type { Vec3 } from "../kit";
import { many, shapeOf, stone } from "../models";
import { fbm, rng } from "../noise";
import type { Pace } from "../pace";
import { C, mix } from "../palette";
import type { RGB } from "../palette";
import { SHORE_PATHS } from "../paths";
import { conifers } from "../props/conifers";
import { buildMeadow } from "../props/meadow";
import type { MeadowStrip } from "../props/meadow";
import { buildPaths } from "../props/paths";
import type { GBufferMaterials } from "../render/gbuffer";
import { ACROSS, APPLE, BENCH, EAST, LANTERN, PAGODA, SOUTH, SOUTH_STONES, TABLE, brookStones, hillTrees,
  southWood, wallPieces } from "./spots";
import type { Spot } from "./spots";
import { buildBench, buildLantern, buildPagoda, buildTable } from "./things";

const base = import.meta.env.BASE_URL.replace(/\/$/, "");

/** Strips of grass: [min x, max x, min z, max z, tries, size of what grows there] */
const EAST_GRASS: readonly MeadowStrip[] = [
  [12, 44, -46, -9, 2300, 0.8],
  [40, 72, -40, 14, 2400, 0.85],
  [66, 104, -70, 40, 420, 1.9],
];
const SOUTH_GRASS: readonly MeadowStrip[] = [
  [8, 40, 20, 33, 1400, 0.85],
  [40, 72, 14, 33, 1500, 0.85],
  [-46, 10, 31, 46, 1200, 1],
  [10, 66, 31, 46, 1200, 1],
  [-80, 0, 44, 78, 600, 1.9],
  [0, 80, 44, 78, 600, 1.9],
];

export interface ShoresMade {
  /** What one meets when walking */
  solids: readonly Object3D[];
  /** Trees too far off to walk to */
  soft: readonly Object3D[];
  /** Those of all of them that the lake shows as well: what the study's window looks at */
  mirrored: readonly Object3D[];
  /** Grass, strip by strip: from afar it is not worth its drawing */
  grass: readonly GrassStrip[];
  geometries: readonly BufferGeometry[];
}

export interface GrassStrip {
  meshes: readonly Object3D[];
  /** The ground it grows on: [min x, max x, min z, max z] */
  box: readonly [number, number, number, number];
}

export interface ShoresKit {
  /** The valley's own models, its trees and rocks among them */
  models: ModelPack;
  materials: GBufferMaterials;
  small: boolean;
  /** Height of the ground as it is drawn */
  height: (x: number, z: number) => number;
  pace: Pace;
}

/** On a small device a tree is its kind's rough one: by name, and how much taller the fine one is */
const ROUGH: Readonly<Record<string, readonly [string, number]>> = {
  "ink-pine-1": ["ink-pine-far", 1.29],
  "ink-pine-2": ["ink-pine-far", 0.98],
  "ink-pine-3": ["ink-pine-far", 1.71],
  "peach-1": ["peach-far", 1.05],
  "peach-2": ["peach-far", 0.9],
  "peach-3": ["peach-far", 1.18],
  larch: ["larch-far", 1],
  "larch-2": ["larch-far", 1],
  spruce: ["spruce-far", 1],
  "spruce-2": ["spruce-far", 1],
};

type Seat = (x: number, z: number, sink?: number) => Vec3;

function planted(
  spots: readonly Spot[],
  models: ModelPack,
  material: Material,
  small: boolean,
  onGround: Seat
): InstancedMesh[] {
  const sets = new Map<string, Matrix4[]>();
  for (const { model, x, z, scale, yaw, sink = 0.1 } of spots) {
    const [name, fit] = (small && ROUGH[model]) || [model, 1];
    const matrix = composeMatrix({ at: onGround(x, z, sink), rot: [0, yaw, 0], scale: scale * fit });
    sets.set(name, [...(sets.get(name) ?? []), matrix]);
  }
  return [...sets].map(([name, matrices]) => many(`shore-${name}`, shapeOf(models, name), material, matrices));
}

const AGAINST_LIGHT: RGB = [1.5, 1.46, 1.3];
/** Of what the study looks at, the larches are to be as golden as the wood, and the rocks no hole in it */
const ACROSS_THE_LAKE = (name: string): RGB =>
  /larch/.test(name) ? [3.8, 1.65, 0.8] : /rock/.test(name) ? [2.6, 1.95, 1.25] : AGAINST_LIGHT;

/** The same things in a lighter paint */
function lighter(mesh: InstancedMesh, [r, g, b]: RGB): InstancedMesh {
  const paint = new Color().setRGB(r, g, b);
  for (let n = 0; n < mesh.count; n += 1) mesh.setColorAt(n, paint);
  return mesh;
}

/** Stepping stones over the brook, broad enough for a stride */
function crossing(): Geo {
  const geo = new Geo();
  brookStones().forEach(([x, z, half], n) => {
    geo.cyl(half, half * 1.12, 0.62, {
      at: [x, 0.27 - 0.31, z], rot: [0, n * 1.9, 0], color: mix(C.rockWarm, C.snow, 0.2 + 0.12 * (n % 2)),
      mat: MAT.rock, seg: 9, jitter: 0.06, jitterFreq: 1.4,
    });
  });
  return geo;
}

export async function buildShores({ models, materials, small, height, pace }: ShoresKit): Promise<ShoresMade> {
  // Without the apple tree and the wall there is still a bank to walk along
  const own = await loadPack(`${base}/models/world-shores.glb`).catch((error: unknown) => {
    console.warn("The apple tree and its wall did not come.", error);
    return null;
  });
  const onGround: Seat = (x, z, sink = 0) => [x, height(x, z) - sink, z];
  const solids: Object3D[] = [];
  const soft: Object3D[] = [];
  const geometries: BufferGeometry[] = [...(own?.values() ?? [])].map(({ geometry }) => geometry);
  const single = (geometry: BufferGeometry, name: string, matrix = new Matrix4()): void => {
    geometry.computeBoundingSphere();
    const mesh = new Mesh(geometry, materials.plain);
    mesh.name = name;
    mesh.matrixAutoUpdate = false;
    mesh.matrix.copy(matrix);
    geometries.push(geometry);
    solids.push(mesh);
  };
  const standing = ({ x, z, yaw, scale = 1 }: { x: number; z: number; yaw: number; scale?: number }, sink = 0.02): Matrix4 =>
    composeMatrix({ at: onGround(x, z, sink), rot: [0, yaw, 0], scale });

  single(buildPaths(height, SHORE_PATHS).build(), "shore-paths");
  await pace();
  single(crossing().build(), "brook-stones");
  single(buildTable().build(), "table", standing(TABLE));
  single(buildLantern().build(), "lantern", standing(LANTERN));
  single(buildBench().build(), "bench", standing(BENCH));
  single(buildPagoda().build(), "pagoda", standing(PAGODA, 0.35));
  await pace();
  const plant = (spots: readonly Spot[], rough: boolean): InstancedMesh[] =>
    planted(spots, models, materials.crowd, rough, onGround);
  for (const group of EAST) solids.push(...plant(group, small));
  // Seen from over the lake they stand against the light: held up to the drawn wood behind them
  solids.push(...plant(SOUTH, small).map((mesh) => lighter(mesh, AGAINST_LIGHT)));
  const across = plant(ACROSS, small).map((mesh) => lighter(mesh, ACROSS_THE_LAKE(mesh.name)));
  solids.push(...across);
  await pace();
  if (own) {
    single(shapeOf(own, "apple"), "apple", standing(APPLE, 0.05));
    const pieces = wallPieces();
    for (const [n, name] of (["pass-wall-a", "pass-wall-b"] as const).entries()) {
      const turned = pieces.filter((_, i) => i % 2 === n).map(({ x, z, yaw }, i) =>
        composeMatrix({ at: onGround(x, z, -0.12), rot: [0, yaw + (i % 2) * Math.PI, 0] }));
      solids.push(lighter(many(name, shapeOf(own, name), materials.crowd, turned), [1.42, 1.36, 1.2]));
    }
  }
  const turn = rng(77);
  for (const kind of [0, 1]) {
    const lying = SOUTH_STONES.filter((_, n) => n % 2 === kind).map(([x, z, half]) =>
      composeMatrix({ at: onGround(x, z), rot: [0, turn() * 6.28, 0], scale: half }));
    solids.push(many(`shore-stone-${kind}`, stone(kind, small ? 1 : 2), materials.crowd, lying));
  }
  await pace();
  const hills = hillTrees().filter((_, n) => !small || n % 2 === 0);
  soft.push(...plant(hills, true).map((mesh) => Object.assign(mesh, { name: `hill-${mesh.name}` })));
  soft.push(...conifers(models, materials.crowd, southWood((x, z) => fbm(x, z, 3), small), height));
  await pace();
  const grass: GrassStrip[] = [];
  for (const [n, strip] of [...EAST_GRASS, ...SOUTH_GRASS].entries()) {
    const [minX, maxX, minZ, maxZ] = strip;
    const meshes = await buildMeadow(materials.crowd, small, pace, height, [strip], 611 + 53 * n);
    grass.push({ meshes, box: [minX, maxX, minZ, maxZ] });
  }
  const mirrored = [...across, ...solids.filter(({ name }) => name === "pagoda")];
  return { solids, soft, mirrored, grass, geometries };
}

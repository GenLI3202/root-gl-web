/**
 * Raises the mountain: everything that stands on the stage beyond the tunnel, made of the packs and
 * of what is built here. Its code is fetched together with its models, when somebody rides up to
 * the pass.
 */
import { InstancedMesh, Matrix4, Mesh, Vector3 } from "three";
import type { BufferGeometry, Object3D } from "three";
import type { ModelPack } from "../../models/load";
import { composeMatrix } from "../kit";
import { many } from "../models";
import type { Pace } from "../pace";
import type { GBufferMaterials } from "../render/gbuffer";
import type { Signs } from "../render/signboard";
import { LAYER_MIRROR_ONLY } from "../render/pipeline";
import { FRAME, PIECES, RANGE_PLACE, placeOf } from "./below";
import { buildFarLand, buildLake, buildLand, buildSnowPatches } from "./ground";
import { buildHutSigns } from "./hut-signs";
import { buildIcefall } from "./icefall";
import { casting, placed, seen, standing } from "./placing";
import {
  buildFigures,
  buildRacks,
  buildRoadway,
  buildSnowWalls,
  buildStakes,
  milestones,
  wallPieces,
} from "./roadside";
import { strewRocks } from "./rocks";
import { buildRun, liftChairs, liftTowers } from "./run";
import { atHut } from "./stage";
import { buildStandIns } from "./stand-ins";
import { HUT } from "./way";
import { plantGrass, plantWoods } from "./woods";

export { mountainStage, readMountain } from "./mountain";
export { mouthStage, readMouth } from "./mouth";

export interface AscentOptions {
  materials: GBufferMaterials;
  small: boolean;
  /** The valley's own models, rough and as finely as the device has them */
  rough: ModelPack;
  full: ModelPack;
  /** The mountain's own; what has not come is stood in for by plain shapes */
  models: ModelPack;
  /** What is painted over the hut's door, and beside the boards on its wall */
  hut?: Signs;
  pace: Pace;
}

export interface Ascent {
  /** In the order in which they are handed to the graphics card */
  things: (Mesh | InstancedMesh)[];
  /** What can be stood on or walked into */
  solids: Object3D[];
  /** The geometries made for the mountain alone: whoever takes it down gives them back */
  geometries: BufferGeometry[];
}

/** Things in the valley below whose rough copies do at that distance */
const FAR_ENOUGH = new Set(["cabin-porch", "pavilion"]);
const STOOD_IN_FOR = [
  "pass-wall-a", "pass-wall-b", "pass-stone", "pass-hut", "pass-board-a", "pass-board-b",
] as const;

/** Slanted along its own x, with everything upright left upright */
const risen = (rise: number): Matrix4 =>
  new Matrix4().set(1, 0, 0, 0, rise, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1);

export async function raiseMountain(options: AscentOptions): Promise<Ascent> {
  const { materials, small, rough, full, models, pace } = options;
  const geometries: BufferGeometry[] = [];
  const own = (geometry: BufferGeometry): BufferGeometry => {
    geometries.push(geometry);
    return geometry;
  };
  // The phone's pack holds plainer copies under names of their own
  const came = [...models].map(([name, model]) => [name.replace(/-lite$/, ""), model] as const);
  const here = new Set(came.map(([name]) => name));
  const missing = STOOD_IN_FOR.filter((name) => !here.has(name));
  const known: ModelPack = new Map([...buildStandIns(missing), ...came]);
  for (const { geometry } of known.values()) own(geometry);

  const place = (geometry: BufferGeometry, name: string, matrix: Matrix4 = FRAME): Mesh =>
    placed(geometry, name, matrix, materials.plain);
  const single = (name: string, matrix: Matrix4): Mesh[] => {
    const model = known.get(name);
    return model ? [casting(seen(place(model.geometry, name, matrix)))] : [];
  };

  const land = casting(seen(place(own(await buildLand({ small, pace })), "pass-land")));
  const hills = seen(place(own(await buildFarLand({ small, pace })), "pass-hills"));
  const peaks = known.get("pass-range");
  const range = peaks ? [seen(place(peaks.geometry, "pass-range", RANGE_PLACE))] : [];
  const patches = casting(seen(place(own(await buildSnowPatches({ small, pace })), "pass-snow")));
  const lake = seen(place(own(buildLake()), "pass-lake"));
  await pace();
  const road = casting(seen(place(own(buildRoadway(small)), "pass-road")));
  await pace();
  const banks = casting(seen(place(own(buildSnowWalls(small)), "pass-snow-walls")));
  await pace();
  const stakes = casting(seen(place(own(buildStakes().build()), "pass-stakes")));
  const racks = casting(seen(place(own(buildRacks().build()), "pass-racks")));
  const figures = seen(place(own(buildFigures().build()), "pass-figures"));
  await pace();
  const ice = casting(seen(place(own(buildIcefall(small)), "pass-ice")));
  await pace();
  const run = seen(place(own(buildRun(small)), "pass-run"));
  await pace();
  const lift = ([["lift-tower", liftTowers()], ["lift-chair", liftChairs()]] as const).flatMap(([name, matrices]) => {
    const model = known.get(name);
    return model ? [seen(many(name, model.geometry, materials.crowd, matrices))] : [];
  });
  await pace();

  const pieces = wallPieces();
  const walls = (["pass-wall-a", "pass-wall-b"] as const).flatMap((name, i): InstancedMesh[] => {
    const model = known.get(name);
    if (!model) return [];
    const matrices = pieces
      .filter((_, n) => n % 2 === i)
      .map(({ at, yaw, scale, rise = 0 }) =>
        FRAME.clone()
          .multiply(composeMatrix({ at, rot: [0, yaw, 0] }))
          .multiply(risen(rise))
          .scale(new Vector3(...scale))
      );
    return [casting(seen(many(name, model.geometry, materials.crowd, matrices)))];
  });
  const kerbs = milestones().flatMap(({ at, yaw }) =>
    single("pass-stone", FRAME.clone().multiply(composeMatrix({ at, rot: [0, yaw, 0] })))
  );
  const hut = single("pass-hut", standing(HUT));
  const boards = [
    ...single("pass-board-a", standing({ at: atHut([3.42, 0.02, 0.42]), heading: HUT.heading + 0.06 })),
    ...single("pass-board-b", standing({ at: atHut([4.02, 0.02, 0.4]), heading: HUT.heading - 0.08 })),
  ];
  const words = await buildHutSigns(options.hut);
  const signs = seen(place(own(words), "pass-hut-signs", standing(HUT)));
  // The valley's things as finely as this device has them; in the lake their rough copies do
  const below = PIECES.flatMap((piece): Mesh[] => {
    // Without its rough copy a thing is still there, and stands in the lake as it is
    const plain = rough.get(piece.model) ?? full.get(piece.model);
    if (!plain) return [];
    // A phone has cliff and Buddha in one piece, made for this distance
    const whole = known.get("pass-cliff");
    if (whole && piece.model === "losana") return [];
    const cliff = piece.model === "longmen-cliff" ? whole : undefined;
    const finer = cliff ?? (FAR_ENOUGH.has(piece.model) ? undefined : full.get(piece.model));
    const at = placeOf(piece);
    const held = place(plain.geometry, `held-${piece.model}`, at);
    held.layers.set(LAYER_MIRROR_ONLY);
    return [casting(seen(place((finer ?? plain).geometry, `below-${piece.model}`, at))), held];
  });
  await pace();

  const woods = await plantWoods(full, known, materials.crowd, small, pace);
  const grass = await plantGrass(materials.crowd, small, pace);
  const rocks = await strewRocks(materials.crowd, small, pace);
  // The whole trees are the valley's own; drawings, grass and rocks were made here
  for (const { geometry } of [...woods.far, ...woods.hills, ...grass, ...rocks]) own(geometry);
  for (const mesh of [...woods.near, ...rocks]) casting(seen(mesh));
  for (const mesh of woods.far) casting(mesh);
  for (const mesh of [...woods.hills, ...grass]) seen(mesh);

  return {
    things: [
      land, hills, ...range, patches, lake, road, banks, stakes, racks, figures, ice, ...walls, ...kerbs, ...rocks, ...hut,
      ...boards, signs, run, ...lift, ...below, ...woods.near, ...woods.far,
      ...woods.hills, ...grass,
    ],
    solids: [land, road, banks, ice, ...walls, ...kerbs, ...rocks, ...hut, ...woods.near],
    geometries,
  };
}

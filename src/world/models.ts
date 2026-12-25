/**
 * The things that are modelled in `tools/models`, fetched in packs and set in their places.
 * Points on them that others need are in `anchors.ts`.
 */
import { Color, InstancedMesh, Mesh } from "three";
import type { BufferGeometry, Material, Matrix4 } from "three";
import { loadPack } from "../models/load";
import type { Model, ModelPack } from "../models/load";
import { takeAhead } from "./ahead";
import { BRIDGE_ANCHORS } from "./anchors";
import type { Vec3 } from "./camera";
import { Geo, MAT, composeMatrix } from "./kit";
import { BRIDGE, PLACE, POLES } from "./layout";
import type { Placement } from "./layout";
import { rng } from "./noise";
import { C } from "./palette";
import { offPath } from "./paths";
import type { Height } from "./props/planting";
import { EAST_FEET, ROAD_HALF_WIDTH, nearestRoad, terrainHeight } from "./terrain";

const WHITE = new Color(1, 1, 1);

const base = import.meta.env.BASE_URL.replace(/\/$/, "");

export interface ValleyModels {
  /** The models as they are looked at */
  full: ModelPack;
  /** Rough stand-ins of the same names, for the reflection and the distance */
  rough: ModelPack;
  /**
   * What the wide view does without, fetched when it is wanted and then in `full` and `rough` too;
   * resolves to what has come. A small device has buildings, bike and rocks as they are looked at
   * from near left out: they stand too far off to be drawn so. Any other has the rough cliff left
   * out, which only the mountain shows
   */
  bringRest(): Promise<ModelPack>;
}

/** Several packs as one; of two models of a name the later one is kept */
export const together = (packs: readonly ModelPack[]): Map<string, Model> =>
  new Map(packs.flatMap((pack) => [...pack]));

/** A fetch that is made once; when it has failed, whoever asks next tries again */
export function once<T>(job: () => Promise<T>): () => Promise<T> {
  let running: Promise<T> | null = null;
  return () => {
    running ??= job().catch((error: unknown) => {
      running = null;
      throw error;
    });
    return running;
  };
}

/**
 * Fetches the models the wide view shows; a `small` device takes the far things rough only.
 * Without them there is no valley to show: it rejects.
 */
export async function loadModels(small: boolean): Promise<ValleyModels> {
  const load = async (name: string): Promise<ModelPack> => {
    const url = `${base}/models/${name}.glb`;
    const file = await takeAhead(url);
    if (!file) return loadPack(url);
    const address = URL.createObjectURL(file);
    try {
      return await loadPack(address);
    } finally {
      URL.revokeObjectURL(address);
    }
  };
  const loadNear = async (name: string): Promise<ModelPack> => {
    const pack = await load(name);
    darkenDome(shapeOf(pack, "chapel"));
    return pack;
  };
  const [nearRough, boulder, peaksRough, things, plants, ...finer] = await Promise.all([
    loadNear("world-near-lite"),
    load("world-boulder-lite"),
    load("world-peaks-lite"),
    load("world-things"),
    load(small ? "world-plants-lite" : "world-plants"),
    // A small screen reads the cliff and the peaks by their outlines
    ...(small
      ? [load("world-longmen-lite")]
      : [loadNear("world-near"), load("world-longmen-far"), load("world-peaks")]),
  ]);
  const rough = together([nearRough, boulder, peaksRough, plants, ...(small ? finer : [])]);
  // Full only as far as the wide view needs it: the carved cliff is fetched by `loadLongmen`
  const full = small
    ? together([rough, things])
    : together([boulder, peaksRough, things, plants, ...finer]);
  const bringRest = once(async (): Promise<ModelPack> => {
    const rest = await (small ? loadNear("world-near") : load("world-longmen-lite"));
    for (const [name, model] of rest) (small ? full : rough).set(name, model);
    return rest;
  });
  return { full, rough, bringRest };
}

/** Where the chapel's copper dome begins, above its windows and its belfry */
const DOME_FROM = 9.7;

/** The dome shines a little of its own accord; on the pass at night it has to stay dark */
export function darkenDome(chapel: BufferGeometry): void {
  const place = chapel.getAttribute("position");
  // Kind, surface, ridge and glow of each corner
  const fx = chapel.getAttribute("_fx");
  if (!fx) return;
  for (let i = 0; i < place.count; i += 1) if (place.getY(i) > DOME_FROM) fx.setW(i, 0);
  fx.needsUpdate = true;
}

/** The geometry of a model that has to be there */
export function shapeOf(models: ModelPack, name: string): BufferGeometry {
  const model = models.get(name);
  if (!model) throw new Error(`The valley's packs hold no model "${name}"`);
  return model.geometry;
}

export interface Setting {
  model: string;
  at: Vec3;
  yaw: number;
  scale: number;
  /** Leaned back about its own x axis, in radians */
  tilt?: number;
}

const setting = (model: string, place: Placement): Setting => ({
  model,
  at: [place.x, place.y, place.z],
  yaw: place.yaw,
  scale: place.scale ?? 1,
});

const bridgeSpan = Math.hypot(BRIDGE.east[0] - BRIDGE.west[0], BRIDGE.east[2] - BRIDGE.west[2]);

/** The bridge spans its two abutments; the deck's ends lie at the lower one's height */
const bridge: Setting = {
  model: "bridge",
  at: [
    (BRIDGE.west[0] + BRIDGE.east[0]) / 2,
    Math.min(BRIDGE.west[1], BRIDGE.east[1]),
    (BRIDGE.west[2] + BRIDGE.east[2]) / 2,
  ],
  yaw: Math.atan2(-(BRIDGE.east[2] - BRIDGE.west[2]), BRIDGE.east[0] - BRIDGE.west[0]),
  scale: bridgeSpan / (BRIDGE_ANCHORS.east[0] - BRIDGE_ANCHORS.west[0]),
};

/** What was built in the valley */
export const BUILDINGS: readonly Setting[] = [
  setting("cabin-house", PLACE.cabin),
  setting("cabin-porch", PLACE.cabin),
  // The store, the garden wall and what grows and stands about the house: in the cabin's own frame
  setting("cabin-shed", PLACE.cabin),
  setting("pavilion", PLACE.pavilion),
  bridge,
  setting("jetty", PLACE.jetty),
  setting("chapel", PLACE.chapel),
];

/** Smaller things, hardly to be told in the water: they are left out of the reflection */
export const SIGNS: readonly Setting[] = [
  setting("signpost", PLACE.signpost),
  setting("mailbox", PLACE.mailbox),
  setting("milestone", PLACE.milestonePass),
  setting("milestone", PLACE.milestoneBend),
  ...POLES.map((pole) => setting("pole", pole)),
];

/** The cliff, the Buddha in it and the boulder at its foot, all in one frame */
export const LONGMEN: readonly Setting[] = [
  setting("longmen-cliff", PLACE.longmen),
  setting("losana", PLACE.longmen),
  setting("longmen-boulder", PLACE.longmen),
];

/** The carved models as they are looked at from near: fetched when someone goes there */
export function loadLongmen(): Promise<ModelPack> {
  return loadPack(`${base}/models/world-longmen.glb`);
}

/** The room inside the cabin, for whoever comes up to its door on foot */
export function loadCabin(small: boolean): Promise<ModelPack> {
  return loadPack(`${base}/models/world-cabin${small ? "-lite" : ""}.glb`);
}

/** The walker and the bike in its moving pieces, for whoever sets out on foot */
export function loadWanderer(small: boolean): Promise<ModelPack> {
  return loadPack(`${base}/models/world-wanderer${small ? "-lite" : ""}.glb`);
}

/** The range at the head of the valley; the model stands in the valley's own coordinates */
export const ALPS: Setting = { model: "alps", at: [0, 0, 0], yaw: 0, scale: 1 };

/**
 * The stone towers behind the painted bank, seen past both ends of the Longmen cliff
 */
export const PEAKS: readonly Setting[] = [
  { model: "ink-peak-3", at: [6.5, -3, -176], yaw: 0.3, scale: 0.84 },
  { model: "ink-peak-6", at: [17, -3, -206], yaw: -0.4, scale: 0.98 },
  { model: "ink-peak-2", at: [92, -2, -178], yaw: 0.2, scale: 1.02 },
];

/**
 * The same towers east of the lake, for whoever walks there: their feet are in the green hills.
 * The wide view ends before them
 */
export const EAST_PEAKS: readonly Setting[] = ([
  ["ink-peak-3", 0.4, 0.9],
  ["ink-peak-2", 1.2, 1.06],
  ["ink-peak-6", 2.2, 0.78],
  ["ink-peak-3", 3.6, 1.02],
  ["ink-peak-2", 4.4, 0.7],
] as const).map(([model, yaw, scale], n) => {
  const [x, z, , height] = EAST_FEET[n];
  return { model, at: [x, terrainHeight(x, z) - 0.42 * height - 3, z], yaw, scale };
});

/** Rocks of the painted bank's shore: [x, z, scale, yaw, sink], by model in turn */
const SHORE_ROCKS: readonly (readonly [number, number, number, number, number])[] = [
  [-10.6, -15.6, 1.35, 0.2, 0.3],
  [-7.6, -16.6, 1.7, 1.2, 0.5],
  [-9.4, -18.2, 0.85, 2.4, 0.5],
  [-3.6, -17.4, 1.2, 0.4, 0.3],
  [-5.4, -21.6, 1.8, 4.1, 0.6],
  [3.4, -16.2, 1.3, 0.3, 0.3],
  [5.4, -15.2, 1.5, 5.2, 0.4],
  [8.6, -15.4, 0.9, 1, 0.5],
  [11.6, -15.6, 1.4, 2.7, 0.4],
  [12.4, -19.4, 2.4, 0.6, 0.7],
  [15.8, -14.8, 1.6, 3.6, 0.4],
  [18.6, -17.2, 2.2, 5, 0.6],
  [23, -14.6, 1.1, 1.7, 0.5],
];

/**
 * Where plain stones lie on the alpine side, a few together about a big one:
 * [x, z, half length of the big one, stones about it]
 */
const STONE_GROUPS: readonly (readonly [number, number, number, number])[] = [
  [-41.6, 0.3, 1.05, 5],
  [-33.6, -0.3, 0.42, 2],
  [-29.8, 0.1, 0.78, 6],
  [-22.4, -1.4, 0.92, 4],
  [-19.6, -4.9, 0.36, 3],
  [-14.4, -9.2, 0.74, 5],
  [-24.8, -12.6, 0.5, 2],
  // Clear of the road, where the bike goes by
  [-12.3, -18.4, 0.66, 3],
  [-20.4, -31.4, 0.95, 4],
  [-35.4, -36, 1.2, 3],
  [-21.6, 25.4, 1.25, 5],
  [-18.4, 26.6, 0.34, 3],
  [-10, 26, 0.3, 3],
];

/** Every stone of the groups that does not lie on the road: [x, z, half length] */
export function stones(random: () => number): [number, number, number][] {
  const all = STONE_GROUPS.flatMap(([x, z, half, about]) => [
    [x, z, half] as [number, number, number],
    ...Array.from({ length: about }, (): [number, number, number] => {
      const turn = random() * Math.PI * 2;
      const away = half * (1.05 + random() * 1.5);
      return [
        x + Math.cos(turn) * away * 1.5,
        z + Math.sin(turn) * away * 0.7,
        half * (0.14 + 0.4 * random() ** 2),
      ];
    }),
  ]);
  return all.filter(([x, z, half]) =>
    nearestRoad(x, z).distance > ROAD_HALF_WIDTH + half && offPath(x, z) > half);
}

/** A weathered stone about the origin, one metre from the middle to its far end */
export function stone(seed: number, detail: number): BufferGeometry {
  return new Geo()
    .ball(1, {
      color: seed % 2 === 0 ? C.rockWarm : C.rock,
      mat: MAT.rock,
      detail,
      smooth: false,
      scale: [1, 0.62, 0.74],
      rot: [0, seed * 1.3, 0.08],
      jitter: 0.34,
      jitterFreq: 0.9 + seed * 0.13,
    })
    .build();
}

/** One draw call for many of the same thing */
export function many(
  name: string,
  geometry: BufferGeometry,
  material: Material,
  matrices: readonly Matrix4[]
): InstancedMesh {
  const mesh = new InstancedMesh(geometry, material, matrices.length);
  mesh.name = name;
  mesh.matrixAutoUpdate = false;
  matrices.forEach((matrix, index) => {
    mesh.setMatrixAt(index, matrix);
    mesh.setColorAt(index, WHITE);
  });
  mesh.computeBoundingSphere();
  return mesh;
}

/** One mesh for each thing that stands on its own */
export function placeSingles(
  models: ModelPack,
  material: Material,
  settings: readonly Setting[]
): Mesh[] {
  return settings.map(({ model, at, yaw, scale, tilt = 0 }) => {
    const mesh = new Mesh(shapeOf(models, model), material);
    mesh.name = model;
    mesh.matrixAutoUpdate = false;
    mesh.matrix.copy(composeMatrix({ at, rot: [tilt, yaw, 0], scale }));
    mesh.updateMatrixWorld();
    return mesh;
  });
}

/** The rocks of both shores */
export function placeRocks(
  models: ModelPack,
  material: Material,
  height: Height,
  { rough = false } = {}
): InstancedMesh[] {
  const kinds = ["ink-rock-1", "ink-rock-2", "ink-rock-3"] as const;
  const sets = new Map<string, Matrix4[]>(kinds.map((kind) => [kind, []]));
  const random = rng(515);
  SHORE_ROCKS.forEach(([x, z, scale, yaw, sink], index) => {
    // The upright rock is the rare one
    const kind = kinds[index % 5 === 2 ? 0 : 1 + (index % 2)];
    sets.get(kind)?.push(
      composeMatrix({ at: [x, height(x, z) - sink, z], rot: [0, yaw, 0], scale })
    );
  });
  const rocks = [...sets].map(([kind, matrices]) =>
    many(kind, shapeOf(models, kind), material, matrices)
  );
  const strewn = stones(random);
  const plain = [0, 1, 2].map((kind) =>
    many(
      `stone-${kind}`,
      stone(kind, rough ? 1 : 2),
      material,
      strewn.filter((_, index) => index % 3 === kind).map(([x, z, half]) =>
        composeMatrix({
          at: [x, height(x, z) + half * 0.02, z],
          rot: [0, random() * 6.28, 0],
          scale: half,
        })
      )
    )
  );
  return [...rocks, ...plain];
}

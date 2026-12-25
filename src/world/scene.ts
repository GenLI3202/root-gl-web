/**
 * Puts the valley together: ground, water, every prop in its place, and what lives under the
 * lake. Returns the scene and one `update` that moves what moves.
 */
import { Color, InstancedMesh, Matrix4, Mesh, Points, Scene, Vector3 } from "three";
import type { Vector4 } from "three";
import type { BufferGeometry, Object3D } from "three";
import type { Vec3 } from "./camera";
import { BIKE_ANCHORS, CABIN_ANCHORS, PAVILION_ANCHORS, POLE_ANCHORS } from "./anchors";
import { Geo, MAT, composeMatrix } from "./kit";
import { BIKE_PARKED, PLACE, POLES, toWorld } from "./layout";
import type { Placement } from "./layout";
import type { ModelPack } from "../models/load";
import { ALPS, BUILDINGS, EAST_PEAKS, LONGMEN, PEAKS, SIGNS, loadCabin, loadLongmen, loadWanderer,
  loadModels, many, once, placeRocks, placeSingles, shapeOf, together } from "./models";
import { createRoom } from "./cabin/room";
import type { CabinRoom } from "./cabin/room";
import type { BooksOptions } from "./cabin/books";
import type { Setting } from "./models";
import { unpaced } from "./pace";
import { createPass } from "./pass/scene";
import type { Pass } from "./pass/scene";
import type { Pace } from "./pace";
import {
  CLIMBER, READER, SHOOTER, SHOT_RANGE, SITTER, haveCome, neighbourAt, settledAt, waitsFor,
} from "./bystanders";
import { C, COSMOS } from "./palette";
import { PATHS } from "./paths";
import { buildDrifting } from "./props/drifting";
import { buildFlock } from "./props/flock";
import { KNOLLS, buildGround, buildKnolls, buildWater, drawnGround, knollGround } from "./props/ground";
import { buildPaths } from "./props/paths";
import {
  BALL_AT,
  BALL_RADIUS,
  CLIMB_FRAMES,
  SHOT_FRAMES,
  buildBall,
  buildClimber,
  buildReader,
  buildShooter,
  buildSitter,
} from "./props/pastimes";
import { buildConifers } from "./props/conifers";
import { buildMeadow } from "./props/meadow";
import { STRIDE, WALK_FRAMES, buildCyclist, buildStander, buildWalker } from "./props/people";
import { buildBikeSign } from "./props/bike-sign";
import { CREDITS_LANTERN, buildCreditsCorner } from "./props/credits-corner";
import { buildFences, withGates } from "./props/fence";
import { buildPavilionFoot } from "./props/pavilion-foot";
import { buildPeonies } from "./props/peonies";
import { reseat } from "./props/reseat";
import { buildRoad, guardRails } from "./props/road";
import { buildDiver, buildRower } from "./props/rower";
import { buildWire } from "./props/wires";
import { paintedTrees } from "./props/painted-trees";
import { RiddenBike } from "./props/ridden-bike";
import { Wanderer } from "./props/wanderer";
import type { GBufferMaterials } from "./render/gbuffer";
import type { Signs } from "./render/signboard";
import type { Lamp } from "./render/light";
import { LAYER_LAKE, LAYER_MAIN_ONLY, LAYER_MIRROR_ONLY } from "./render/pipeline";
import { LAYER_CAST, LAYER_CAST_MOVING } from "./render/shadows";
import type { GrassStrip } from "./shores/build";
import { FLAME, PAGODA_LIGHT } from "./shores/spots";
import { climbDrawing, rideAt, shotAt, walkAt } from "./residents";
import type { ShotPoints } from "./residents";
import type { Pastime } from "./residents";
import type { LakeStar } from "./shots";
import type { Beyond } from "./stage";
import type { Round, Step } from "./walk";
import { roadAt, seenFrom, terrainHeight } from "./terrain";

/** The things the app moves about itself */
export interface Actors {
  boat: Mesh;
  /** The figure at the oars, and the same figure stretched out for the dive */
  rower: Mesh;
  diver: Mesh;
  /** The star that can be picked over the pavilion */
  star: Mesh;
}

/** Where the pickable star hangs, over the pavilion's roof */
export const STAR_HOME: Vec3 = toWorld(PLACE.pavilion, [1.6, 7.6, 0.4]);

/** The two that go about the valley together */
export interface Company {
  body: Wanderer;
  wheels: RiddenBike;
}

/** Something as light as a petal, or a wing tip, has touched the lake at this place */
export type LakeTouch = (x: number, z: number) => void;

export interface Valley {
  scene: Scene;
  actors: Actors;
  /** The windows and lanterns that light their surroundings after dark */
  lamps: readonly Lamp[];
  /**
   * Move what moves to where it is at `time` seconds, telling `touch` whenever something lands
   * on the lake's surface. Returns whether anything looks different from the last time.
   */
  update(time: number, touch: LakeTouch): boolean;
  /** Where the eye is: what is far from it is drawn by its rough stand-in */
  lookFrom(eye: Vec3, carvedWithin?: number): void;
  /**
   * Fetch the carved cliff and Buddha for a look from near; resolves to whether they have just
   * come. Until then, and from afar, their stand-ins are seen.
   */
  bringLongmen(): Promise<boolean>;
  /** How far night has come, 0..1: the fireflies come out with it */
  setNight(night: number): void;
  /** Each firefly's place and, in w, how brightly it glows */
  glows: readonly Vector4[];
  /** How hard the wind blows along x, in metres per second: it carries the needles and petals */
  setWind(wind: number): void;
  /** Someone looks at the cliff from near: one climbs at its foot then, and one sits looking up */
  setAtCliff(near: boolean): void;
  /** What the neighbour is doing: indoors, walking, riding, climbing, shooting, reading */
  setNeighbour(pastime: Pastime): void;
  /** Where whoever walks or rides through the valley is, null while nobody does */
  meet(visitor: Step | null): void;
  /** The people they go round, where they are now */
  bystanders(): readonly Round[];
  /**
   * The stars plucked in the game, hung in the sky under the lake; the last `hidden` of them
   * stay out of sight until `showLakeStar` brings them in one by one.
   */
  setLakeStars(stars: readonly LakeStar[], hidden?: number): void;
  /** Bring in the next hidden star; returns where it hangs, or null when none is left */
  showLakeStar(): Vec3 | null;
  /**
   * Whoever walks through the valley, and the bike that can be ridden; fetched the first time
   * somebody sets out. They stay out of the picture until `setOut(true)`, and with them on the
   * way the parked bike is gone from the cabin
   */
  bringWanderer(): Promise<Company>;
  setOut(out: boolean): void;
  /**
   * Lay out the east and the near bank, once; they are part of `solids` from then on. Whoever
   * looks at the valley from its fixed places sees neither
   */
  bringShores(): Promise<void>;
  /**
   * On a small device: fetch buildings, bike and rocks as they are looked at from near; until then
   * their stand-ins are seen from there too. Resolves to whether they have just come, and rejects
   * when they do not; whoever asks next tries again. Elsewhere they are there from the beginning
   */
  bringNear(): Promise<boolean>;
  /** What lies beyond the valley, when there is something */
  beyond?: Beyond;
  /** What stands still and can be walked on or into: the ground, the buildings, trees, fences */
  solids: readonly Object3D[];
  /** The tunnel at the pass, and the mountain beyond it */
  pass: Pass;
  /** The cabin's door and the room behind it */
  cabin: CabinRoom;
  dispose(): void;
}

/** How far the bike's top leans toward the wall it rests on, in radians */
const BIKE_LEAN = 0.05;

/** The bike's place, in the cabin's frame, and its two hubs in the world */
const parkedAt = ([x, y, z]: Vec3): Vec3 => {
  const { at, scale } = BIKE_PARKED;
  return toWorld(PLACE.cabin, [at[0] + x * scale, at[1] + y * scale, at[2] + z * scale]);
};
/** Where the ball comes down, clear of the bike, in metres before the rim */
const SHOT_BOUNCE = 1.5;
export const BIKE_HUBS: readonly [Vec3, Vec3] = [
  parkedAt(BIKE_ANCHORS.frontAxle),
  parkedAt(BIKE_ANCHORS.rearAxle),
];

/** Half the width of the way through the guard rail at the jetty */
const GATE_HALF = 1.5;
/** Metres about the beginning of the road that no rail closes off */
const ROAD_MOUTH = 6;
/** Metres within which the cliff and the Buddha are drawn as carved */
const CARVED_WITHIN = 80;
/** 0..1, how much a wind along the lake (m/s) adds to the leaves in the air: a breeze nothing */
const gale = (wind: number): number => Math.min(1, Math.max(0, Math.abs(wind) - 2) / 3);

/** Buildings whose reflection a laptop draws with all they have */
const MIRRORED_IN_FULL: readonly string[] = ["cabin-house", "pavilion", "longmen-cliff", "losana"];
/** Metres within which the grass of the far banks is drawn */
const GRASS_WITHIN = 34;
/** The same for their rocks and the apple tree: farther off they are a few points each */
const STONES_WITHIN = 58;
/**
 * Metres from the knolls' middle at which they come to be drawn as one walks on them, and at which
 * they no longer are: apart, so that nobody on the line sees them change back and forth. The wide
 * views are farther off
 */
const KNOLLS_WITHIN = { in: 49, out: 56 } as const;
/** How clearly the lake holds the light in the pagoda on the southern hills, 0..1 */
const FAR_LIGHT = 0.5;
/** Metres within which a small device draws a building in full */
const CLOSE = 24;
/** The same with a walker or a rider in the picture, who cost something themselves */
const CLOSE_IN_COMPANY = 15;

const frame = (at: Placement): { at: Vec3; rot: Vec3; scale: number } => ({
  at: [at.x, at.y, at.z],
  rot: [0, at.yaw, 0],
  scale: at.scale ?? 1,
});

/** The line of a fence over the meadow west of the cabin, following the ground */
function pastureLine(): Vec3[] {
  const corners: readonly (readonly [number, number])[] = [
    [-45, -20],
    [-48, -12],
    [-50, -5],
    [-51, 0],
  ];
  const points: Vec3[] = [];
  for (let i = 0; i < corners.length - 1; i += 1) {
    const [ax, az] = corners[i];
    const [bx, bz] = corners[i + 1];
    const steps = Math.ceil(Math.hypot(bx - ax, bz - az));
    for (let s = i === 0 ? 0 : 1; s <= steps; s += 1) {
      const x = ax + ((bx - ax) * s) / steps;
      const z = az + ((bz - az) * s) / steps;
      points.push([x, terrainHeight(x, z), z]);
    }
  }
  return points;
}

/**
 * Where the guard rail leaves the way open: from the road to the jetty, and from the grass before
 * the cabin, where the bike waits, on to the beginning of the road
 */
function onWayOut([x, , z]: Vec3): boolean {
  const [across, along] = seenFrom(PLACE.jetty, x, z);
  if (Math.abs(across) < GATE_HALF && along < 0 && along > -9) return true;
  const start = roadAt(0);
  return Math.hypot(x - start.x, z - start.z) < ROAD_MOUTH;
}

/** The power line: poles out of the valley, three wires between each pair, one to the cabin */
function powerLine(): Geo {
  const geo = new Geo();
  const wires = Object.values(POLE_ANCHORS);
  for (let i = 0; i < POLES.length - 1; i += 1) {
    for (const point of wires) {
      geo.merge(buildWire(toWorld(POLES[i], point), toWorld(POLES[i + 1], point)));
    }
  }
  geo.merge(
    buildWire(toWorld(PLACE.cabin, CABIN_ANCHORS.wire), toWorld(POLES[0], POLE_ANCHORS.wireWest))
  );
  return geo;
}

/** Flat stones over the shallow water between the road's shore and the cliff's foot: [x, z, half] */
const STEPPING_STONES: readonly (readonly [number, number, number])[] = [
  [-6, -58.35, 0.72],
  [-5.5, -59.25, 0.78],
  [-5.2, -60.2, 0.8],
];
const STONE_TOP = 0.24;

function steppingStones(): Geo {
  const geo = new Geo();
  STEPPING_STONES.forEach(([x, z, half], index) => {
    geo.cyl(half, half * 1.15, 0.7, {
      at: [x, STONE_TOP - 0.35, z],
      rot: [0, index * 1.7, 0],
      color: index % 2 === 0 ? C.rockWarm : C.rock,
      mat: MAT.rock,
      seg: 9,
      jitter: 0.07,
      jitterFreq: 1.3,
    });
  });
  return geo;
}

/** What burns after dark: the study's moon window and veranda, the pavilion's lantern, the chapel */
const LAMPS: readonly Lamp[] = [
  {
    // Behind the window's ring, so that its light lies along the wall
    at: toWorld(PLACE.cabin, [
      CABIN_ANCHORS.moonWindow[0],
      CABIN_ANCHORS.moonWindow[1],
      CABIN_ANCHORS.moonWindow[2] - 0.35,
    ]),
    reach: 10.5,
    color: C.lampWarm,
    strength: 1.2,
    facing: toWorld({ x: 0, y: 0, z: 0, yaw: PLACE.cabin.yaw }, [0, 0, 1]),
    halo: 0.47,
  },
  {
    // It burns by day too: the long roof keeps the sun off the veranda
    at: toWorld(PLACE.cabin, CABIN_ANCHORS.lantern),
    reach: 6.5,
    color: C.lampWarm,
    strength: 0.75,
    halo: 2.3,
  },
  {
    at: toWorld(PLACE.pavilion, PAVILION_ANCHORS.lantern),
    reach: 10.5,
    color: C.lampGold,
    strength: 1.15,
    halo: 0.4,
  },
  {
    // A small lantern in the grass beside the boulder: its light climbs the near face and is spent
    // before the top
    at: toWorld(PLACE.longmen, [-7.2, 0.8, 11]),
    reach: 5.4,
    color: C.lampWarm,
    strength: 0.9,
    halo: 0.2,
  },
  // Two lanterns at the cliff's foot, on either side of the seat of the Buddha. They warm the hem
  // of the robe and the lowest layers of the rock and are spent well below the face
  ...([[-3.6, 1.7, 4.4], [3.9, 1.7, 4.4]] as const).map((at) => ({
    at: toWorld(PLACE.longmen, at),
    reach: 9,
    color: C.lampWarm,
    strength: 0.9,
    halo: 0.2,
  })),
  {
    // The house keeps the afternoon sun off the store and the garden wall: day thrown back at them
    // from the grass before the store's door, and in through it
    at: toWorld(PLACE.cabin, [CABIN_ANCHORS.storeDoor[0] + 0.9, 1.3, CABIN_ANCHORS.storeDoor[2] + 1.5]),
    reach: 6,
    color: C.boardGlow,
    strength: 0.7,
    halo: -1,
  },
  {
    at: toWorld(PLACE.chapel, [0, 2.4, 7]),
    reach: 8.5,
    color: C.lampWarm,
    strength: 0.7,
    halo: 0.25,
  },
  // Over the credits board behind the cabin, spent before the cabin's corner. No halo: it would show
  // through the cabin
  {
    at: toWorld(PLACE.creditsCorner, CREDITS_LANTERN),
    reach: 2.5,
    color: C.lampWarm,
    strength: 1.45,
    halo: 0,
  },
  {
    // By day the grass behind the cabin throws its light up at that wall, which the sun never sees
    at: toWorld(PLACE.creditsCorner, [0.35, 1.1, 1.5]),
    reach: 2.8,
    color: C.boardGlow,
    strength: 0.7,
    halo: -1,
  },
  // The stone lantern at the lake's east end: the last, it makes room for the tunnel's lamps
  { at: FLAME, reach: 8, color: C.lampGold, strength: 1, halo: 0.26 },
];

export interface ValleyOptions {
  /** A small device: fewer, larger squares of ground and thinner far stands of trees */
  lean?: boolean;
  /** Called between the parts, so that building can give way to the page */
  pace?: Pace;
  /** What is painted over the summit hut's door, and beside the boards on its wall */
  hut?: Signs;
  /** The page's part of the books in the cabin's room, and whether they may fly */
  books?: BooksOptions;
  motion?: boolean;
}

export async function buildValley(
  materials: GBufferMaterials,
  options: ValleyOptions = {}
): Promise<Valley> {
  const pace = options.pace ?? unpaced;
  const material = materials.plain;
  // Fetched while the rest is made
  const small = options.lean ?? false;
  const fetched = loadModels(small);
  fetched.catch(() => undefined);
  const scene = new Scene();
  const geometries: BufferGeometry[] = [];

  const add = (geometry: BufferGeometry, name: string): Mesh => {
    const mesh = new Mesh(geometry, material);
    mesh.name = name;
    mesh.matrixAutoUpdate = false;
    geometries.push(geometry);
    scene.add(mesh);
    return mesh;
  };

  /** Something that stands still and throws a shadow */
  const standing = (geometry: BufferGeometry, name: string): Mesh => {
    const mesh = add(geometry, name);
    mesh.layers.enable(LAYER_CAST);
    return mesh;
  };
  const crowds: InstancedMesh[] = [];
  const crowd = (mesh: InstancedMesh): void => {
    mesh.layers.enable(LAYER_CAST);
    crowds.push(mesh);
    scene.add(mesh);
  };

  /** The same things for the picture and for the reflection, where a rough one will do */
  const onlySeen = (meshes: readonly Object3D[]): void => {
    for (const mesh of meshes) {
      const casts = mesh.layers.isEnabled(LAYER_CAST);
      mesh.layers.set(LAYER_MAIN_ONLY);
      if (casts) mesh.layers.enable(LAYER_CAST);
    }
  };
  const onlyMirrored = (meshes: readonly Object3D[]): void => {
    for (const mesh of meshes) mesh.layers.set(LAYER_MIRROR_ONLY);
  };

  const solids: Object3D[] = [];
  /** Keep in mind what a walker meets */
  const solid = <T extends Object3D>(meshes: readonly T[]): readonly T[] => {
    solids.push(...meshes);
    return meshes;
  };

  const detail = small ? "coarse" : "fine";
  const ground = standing(await buildGround(detail, pace), "ground");
  // Whatever is set down stands on the ground as it is drawn
  const height = drawnGround(detail);
  solid([ground]);
  add(buildWater(small), "water").layers.set(LAYER_MAIN_ONLY);
  await pace();
  onlySeen([ground]);
  onlyMirrored([add(await buildGround(small ? "bare" : "coarse", pace), "ground-mirrored")]);
  const { full, rough, bringRest } = await fetched;
  for (const model of [...full.values(), ...rough.values()]) geometries.push(model.geometry);
  const single = (models: ModelPack, settings: readonly Setting[], casts = true): Mesh[] =>
    placeSingles(models, material, settings).map((mesh) => {
      if (casts) mesh.layers.enable(LAYER_CAST);
      scene.add(mesh);
      return mesh;
    });
  const buildings = single(full, BUILDINGS, !small);
  solid(buildings);
  solid([standing(buildPavilionFoot(height).build(), "pavilion-foot")]);
  // The still lake shows them as clearly as the picture does: what lies large in it has to be
  // the thing itself, not its rough stand-in
  const mirrored = small
    ? rough
    : new Map([...rough, ...[...full].filter(([name]) => MIRRORED_IN_FULL.includes(name))]);
  const stands = single(mirrored, BUILDINGS, small);
  onlySeen(buildings);
  onlyMirrored(stands);
  if (small) for (const mesh of stands) mesh.layers.enable(LAYER_CAST);
  // Longmen: rough at first, in the picture and in the water; the carved ones are fetched later
  const longmenFar = single(full, LONGMEN);
  solid(longmenFar);
  onlySeen(longmenFar);
  const longmenMirrored = single(mirrored, LONGMEN, false);
  onlyMirrored(longmenMirrored);
  let longmen: Mesh[] = [];
  let carving = false;
  let company: Promise<Company> | null = null;
  let companions: readonly Mesh[] = [];
  let out = false;
  let lastEye: Vec3 | null = null;
  /** The west bank's trees near the wide view with all their boughs, and their rough stand-ins */
  let fineTrees: readonly Mesh[] = [];
  let roughTrees: readonly Mesh[] = [];
  /** In the picture or not; what throws the shadow stays the same */
  const show = (mesh: Mesh, on: boolean): void => {
    if (on) mesh.layers.enable(LAYER_MAIN_ONLY);
    else mesh.layers.disable(LAYER_MAIN_ONLY);
  };
  // The range is too far off to throw a shadow on anything
  const heights = [...single(full, PEAKS), ...single(rough, EAST_PEAKS, false), ...single(full, [ALPS], false)];
  if (!small) {
    onlySeen(heights);
    // The other two stand behind the cliff, wherever one looks into the water from
    onlyMirrored([...single(rough, PEAKS.slice(0, 1), false), ...single(rough, [ALPS], false)]);
  }
  await pace();
  const planted = (meshes: readonly InstancedMesh[]): readonly InstancedMesh[] => {
    meshes.forEach(crowd);
    return meshes;
  };
  const rocks = planted(
    placeRocks(small ? rough : full, materials.crowd, height, { rough: small })
  );
  const painted = planted(paintedTrees(full, materials.crowd, height, { rough: small }));
  onlySeen(small ? rocks : [...rocks, ...painted]);
  if (!small) {
    onlyMirrored(planted(placeRocks(rough, materials.crowd, height, { rough: true })));
    onlyMirrored(planted(paintedTrees(full, materials.crowd, height, { rough: true })));
  }
  solid([...rocks, ...painted]);
  await pace();
  solid([standing((await buildRoad(pace)).build(), "road")]);
  await pace();
  const ford = standing(steppingStones().build(), "stepping-stones");
  solid([ford]);
  onlySeen([ford]);
  const paths = standing(buildPaths(height, [PATHS.toRoad]).build(), "paths");
  solid([paths]);
  onlySeen([paths]);
  const sign = standing(buildBikeSign().build(), "bike-sign");
  sign.matrix.copy(composeMatrix(frame(PLACE.bikeSign)));
  sign.updateMatrixWorld();
  onlySeen(solid([sign]));
  const corner = standing(buildCreditsCorner().build(), "credits-corner");
  corner.matrix.copy(composeMatrix(frame(PLACE.creditsCorner)));
  corner.updateMatrixWorld();
  onlySeen(solid([corner]));
  const details = add(powerLine().build(), "details");
  details.layers.set(LAYER_MAIN_ONLY);
  details.layers.enable(LAYER_CAST);
  onlySeen(solid(single(full, SIGNS)));
  onlySeen(
    solid(
      planted(
        buildFences(
          full,
          materials.crowd,
          [pastureLine(), ...withGates(guardRails(), onWayOut)],
          small
        )
      )
    )
  );
  await pace();

  const conifers = await buildConifers(full, materials.crowd, small, pace, height);
  solid([...conifers.seen, ...conifers.both]);
  onlySeen(planted(conifers.seen));
  onlyMirrored(planted(conifers.mirrored));
  if (!small) {
    fineTrees = conifers.seen.filter(({ name }) => !name.endsWith("-middle"));
    roughTrees = conifers.mirrored.filter(({ name }) => /^(larch|spruce)-mirrored$/.test(name));
  }
  planted(conifers.both);
  // Grass is too fine for the reflection, and too low to throw much of a shadow
  for (const mesh of await buildMeadow(materials.crowd, small, pace, height)) {
    crowd(mesh);
    mesh.layers.set(LAYER_MAIN_ONLY);
  }

  const bloom = new Color();
  const peonies = many("peonies", buildPeonies(height), materials.crowd, [new Matrix4()]);
  crowd(peonies);
  onlySeen([peonies]);

  // Golden needles from one bank, petals from the other
  const drifting = buildDrifting(materials.crowd);
  let night = 0;
  let wind = 0.6;
  for (const mesh of drifting.meshes) {
    mesh.layers.set(LAYER_MAIN_ONLY);
    crowds.push(mesh);
    scene.add(mesh);
  }

  const flock = buildFlock(full, material);
  // Too small and too high for a shadow anyone would see
  for (const mesh of flock.meshes) scene.add(mesh);
  if (small) onlySeen(flock.meshes);

  const boat = add(shapeOf(full, "boat"), "boat");
  // Its reflection goes where it goes
  const boatMirrored = new Mesh(shapeOf(rough, "boat"), material);
  boatMirrored.name = "boat-mirrored";
  boatMirrored.matrixAutoUpdate = false;
  boat.add(boatMirrored);
  onlySeen([boat]);
  onlyMirrored([boatMirrored]);
  await pace();
  const rower = add(buildRower().build(), "rower");
  const diver = add(buildDiver().build(), "diver");
  diver.visible = false;
  if (small) onlySeen([rower]);
  await pace();
  const star = add(
    new Geo().ball(0.2, { color: COSMOS.yellow, mat: MAT.glow, glow: 1, detail: 1 }).build(),
    "star"
  );
  star.position.set(...STAR_HOME);
  star.updateMatrix();

  // The bike leans on the cabin wall until the neighbour takes it up the road
  await pace();
  const bike = add(shapeOf(full, "bike"), "bike");
  bike.layers.set(LAYER_MAIN_ONLY);
  const bikeStand = add(shapeOf(rough, "bike"), "bike-mirrored");
  bikeStand.layers.set(LAYER_MIRROR_ONLY);
  await pace();
  const parked = composeMatrix(frame(PLACE.cabin)).multiply(
    composeMatrix({ at: BIKE_PARKED.at, rot: [-BIKE_LEAN, 0, 0], scale: BIKE_PARKED.scale })
  );
  bike.matrix.copy(parked);
  const cyclist = add(buildCyclist().build(), "cyclist");
  const stander = add(buildStander().build(), "stander");
  await pace();
  const walkers = Array.from({ length: WALK_FRAMES }, (_, index) =>
    add(buildWalker(index).build(), `walker-${index}`)
  );
  const reader = add(buildReader().build(), "reader");
  reader.matrix.copy(composeMatrix(frame(PLACE.cabin)));
  reader.updateMatrixWorld();
  const sitter = add(buildSitter().build(), "sitter");
  sitter.matrix.copy(composeMatrix(frame(PLACE.longmen)));
  sitter.updateMatrixWorld();
  const climbers = Array.from({ length: CLIMB_FRAMES }, (_, index) => {
    const climber = add(buildClimber(index).build(), `climber-${index}`);
    climber.matrix.copy(composeMatrix(frame(PLACE.longmen)));
    climber.updateMatrixWorld();
    return climber;
  });
  // The shooter stands before the gable, facing the hoop; all of it in the cabin's frame
  const court = composeMatrix(frame(PLACE.cabin));
  const [rimX, rimY, rimZ] = CABIN_ANCHORS.hoopRim;
  const stand: Vec3 = [rimX, 0, rimZ + SHOT_RANGE];
  const inHands = ([x, y, z]: Vec3): Vec3 => [stand[0] - x, stand[1] + y, stand[2] - z];
  const shot: ShotPoints = {
    held: inHands(BALL_AT[0]),
    release: inHands(BALL_AT[1]),
    rim: [rimX, rimY, rimZ],
    bounce: [rimX, BALL_RADIUS, rimZ + SHOT_BOUNCE],
  };
  const shooters = Array.from({ length: SHOT_FRAMES }, (_, index) => {
    const shooter = add(buildShooter(index).build(), `shooter-${index}`);
    shooter.matrix.copy(court).multiply(composeMatrix({ at: stand, rot: [0, Math.PI, 0] }));
    shooter.updateMatrixWorld();
    return shooter;
  });
  const ball = add(buildBall().build(), "ball");
  const ballAt = new Matrix4();
  await pace();
  for (const figure of [cyclist, stander, reader, sitter, ball, ...climbers, ...shooters, ...walkers]) {
    figure.layers.set(LAYER_MAIN_ONLY);
    figure.layers.enable(LAYER_CAST_MOVING);
    figure.visible = false;
  }
  for (const mover of [boat, rower, diver, bikeStand]) mover.layers.enable(LAYER_CAST_MOVING);
  let neighbour: Pastime = "home";
  let atCliff = false;
  let visitor: Step | null = null;
  /** Who is in their place now, of those that keep to one */
  let settled: readonly Round[] = [];
  /** Seconds the neighbour has stood waiting on their round until somebody was out of the way */
  let waited = 0;
  let before = 0;

  // Stars plucked in the game: a swish is a yellow star, a dunk a larger orange one in a ring
  let plucked: Mesh | null = null;
  let pluckedUpTo: number[] = [];
  let pluckedAt: readonly LakeStar[] = [];
  let pluckedShown = 0;
  const drawPlucked = (): void => {
    const triangles = pluckedShown > 0 ? pluckedUpTo[pluckedShown - 1] : 0;
    plucked?.geometry.setDrawRange(0, triangles * 3);
  };
  const rolling = new Matrix4();
  const heading = new Vector3();
  const scratch = new Vector3();
  const right = new Vector3();
  const top = new Vector3();

  /** The rest of the models, the scene's to dispose of once they are there */
  const rest = once(async (): Promise<ModelPack> => {
    const came = await bringRest();
    for (const { geometry } of came.values()) geometries.push(geometry);
    return came;
  });
  let nearCame = !small;
  const layNear = once(async (): Promise<void> => {
    const near = await rest();
    BUILDINGS.forEach(({ model }, index) => (buildings[index].geometry = shapeOf(near, model)));
    bike.geometry = shapeOf(near, "bike");
    cabin.refine(shapeOf(near, "cabin-door"), shapeOf(near, "cabin-within"));
  });
  const cabin = createRoom({
    scene, material, small, solids, pace, books: options.books, motion: options.motion ?? true,
    leaf: shapeOf(full, "cabin-door"),
    mirrored: shapeOf(rough, "cabin-door"),
    within: shapeOf(full, "cabin-within"),
    withinMirrored: shapeOf(rough, "cabin-within"),
    fetch: () => loadCabin(small),
  });

  const pass = createPass({
    scene, materials, small, rough, full, pace, bringRough: small ? undefined : rest,
    hut: options.hut,
    trees: [...conifers.seen, ...conifers.both],
    ground,
    valley: solids,
  });

  let shores: Promise<void> | null = null;
  let shoreGrass: readonly GrassStrip[] = [];
  let shoreStones: readonly Mesh[] = [];
  let knolls: Mesh | null = null;
  /** Sets what stands on the knolls on them, or back on the wide squares */
  let seatOnKnolls: (on: boolean) => void = () => undefined;
  const layShores = async (): Promise<void> => {
    // Their rocks are the valley's own, seen from near
    await valley.bringNear();
    const { buildShores } = await import("./shores/build");
    const laid = knollGround(detail);
    const made = await buildShores({
      models: small ? together([rough, full]) : full,
      materials, small, pace, height: laid,
    });
    const fine = await buildKnolls(detail, pace);
    // Those who walk do so on these and not on the wide squares they lie in place of
    ground.geometry.userData.walkedTo = ground.geometry.userData.beforeKnolls;
    knolls = standing(fine, "knolls");
    onlySeen(solid([knolls]));
    knolls.visible = false;
    // Petals drift, and in the water the wide squares are seen, whoever looks
    const seated = crowds.filter((mesh) =>
      !drifting.meshes.includes(mesh) && !mesh.layers.isEnabled(LAYER_MIRROR_ONLY));
    seatOnKnolls = reseat(seated, KNOLLS, height, laid);
    shoreGrass = made.grass;
    shoreStones = (made.solids as Mesh[]).filter(({ name }) => /rock|stone|apple/.test(name));
    const grown = made.grass.flatMap(({ meshes }) => meshes);
    for (const mesh of [...made.solids, ...made.soft, ...grown] as Mesh[]) {
      mesh.updateMatrixWorld();
      mesh.layers.set(LAYER_MAIN_ONLY);
      if (made.solids.includes(mesh)) mesh.layers.enable(LAYER_CAST);
      if (made.mirrored.includes(mesh)) mesh.layers.enable(LAYER_MIRROR_ONLY);
      scene.add(mesh);
      if (mesh instanceof InstancedMesh) crowds.push(mesh);
    }
    // Nobody walks through the trees of the south wood, and no camera stands in them
    solids.push(...made.solids, ...made.soft.filter(({ name }) => name.startsWith("wood-")));
    geometries.push(...made.geometries);
    materials.plain.uniforms.uFarLight.value.set(...PAGODA_LIGHT, FAR_LIGHT);
    // Their shadows are due
    scene.userData.standing = Number(scene.userData.standing ?? 0) + 1;
  };
  /** The knolls east of the pavilion as they are seen from near, or the wide squares in their place */
  const showKnolls = ([x, , z]: Vec3): void => {
    if (!knolls) return;
    const away = Math.hypot((KNOLLS.minX + KNOLLS.maxX) / 2 - x, (KNOLLS.minZ + KNOLLS.maxZ) / 2 - z);
    const near = away < (knolls.visible ? KNOLLS_WITHIN.out : KNOLLS_WITHIN.in);
    if (knolls.visible === near) return;
    knolls.visible = near;
    seatOnKnolls(near);
    ground.geometry.setDrawRange(0, near ? Number(ground.geometry.userData.beforeKnolls) : Infinity);
    scene.userData.standing = Number(scene.userData.standing ?? 0) + 1;
  };

  /** Where the people and the bike were when they were last drawn */
  let posed = "";
  const update: Valley["update"] = (time, touch) => {
    let moved = drifting.update(time, gale(wind), night, touch, lastEye);
    moved = pass.stirring() || moved;
    moved = flock.update(time, night, touch) || moved;

    const riding = neighbour === "ride";
    cyclist.visible = riding;
    if (riding) {
      // The bike's own frame: front along +x, right along +z
      const place = rideAt(time);
      heading.set(...place.heading);
      right.set(-heading.z, 0, heading.x).normalize();
      top.crossVectors(right, heading);
      rolling.makeBasis(heading, top, right).setPosition(...place.at);
      bike.matrix.copy(rolling);
      cyclist.matrix.copy(rolling);
      cyclist.updateMatrixWorld();
    } else {
      bike.matrix.copy(parked);
    }
    bikeStand.matrix.copy(bike.matrix);
    bike.updateMatrixWorld();
    bikeStand.updateMatrixWorld();

    settled = haveCome(settled, settledAt(neighbour, atCliff), visitor);
    reader.visible = settled.includes(READER);
    sitter.visible = settled.includes(SITTER);
    const shooting = settled.includes(SHOOTER);
    const throwing = shotAt(time, shot);
    shooters.forEach((figure, index) => {
      figure.visible = shooting && index === throwing.drawing;
    });
    ball.visible = shooting;
    if (shooting) {
      ball.matrix.copy(court).multiply(ballAt.makeTranslation(...throwing.ball));
      ball.updateMatrixWorld();
    }
    const hanging = climbDrawing(time);
    const climbing = settled.includes(CLIMBER);
    climbers.forEach((figure, index) => {
      figure.visible = climbing && index === hanging;
    });

    const walking = neighbour === "walk";
    const step = time - before;
    before = time;
    const waits = walking && visitor !== null && waitsFor(time - step - waited, visitor);
    if (waits) waited += Math.max(0, step);
    const walk = walkAt(time - waited);
    if (waits) walk.moving = false;
    const drawing = Math.floor((walk.walked / (STRIDE * 2)) * WALK_FRAMES) % WALK_FRAMES;
    stander.visible = walking && !walk.moving;
    walkers.forEach((figure, index) => {
      figure.visible = walking && walk.moving && index === drawing;
    });
    if (walking) {
      const figure = walk.moving ? walkers[drawing] : stander;
      figure.position.set(walk.x, height(walk.x, walk.z), walk.z);
      figure.rotation.y = walk.yaw;
      figure.updateMatrix();
      figure.updateMatrixWorld();
    }

    const pose = [
      neighbour,
      reader.visible,
      sitter.visible,
      riding && bike.matrix.elements.map((e) => e.toFixed(4)).join(),
      shooting && [throwing.drawing, ...throwing.ball.map((v) => v.toFixed(3))].join(),
      climbing && hanging,
      walking && [walk.x.toFixed(3), walk.z.toFixed(3), walk.yaw.toFixed(3), drawing].join(),
    ].join("|");
    if (pose !== posed) moved = true;
    posed = pose;
    return moved;
  };

  scene.updateMatrixWorld(true);
  update(0, () => undefined);
  const valley: Valley = {
    scene,
    actors: { boat, rower, diver, star },
    solids,
    pass,
    cabin,
    beyond: pass.beyond,
    lamps: LAMPS,
    glows: drifting.glows,
    bringWanderer(): Promise<Company> {
      company ??= loadWanderer(small).then(
        (pack) => {
          const [figure, pieces] = [pack.get("wanderer"), pack.get("bike-parts")];
          if (!figure || !pieces) throw new Error("The walker's pack is not whole");
          const body = new Wanderer(figure, material);
          const wheels = new RiddenBike(pieces, material);
          companions = [body.mesh, ...wheels.meshes];
          for (const mesh of companions) {
            if (small) mesh.layers.set(LAYER_MAIN_ONLY);
            mesh.layers.enable(LAYER_CAST_MOVING);
            mesh.visible = out;
            scene.add(mesh);
            geometries.push(mesh.geometry);
          }
          for (const { geometry } of figure.parts.values()) geometry.dispose();
          return { body, wheels };
        },
        (error: unknown) => {
          // The next one who sets out tries again
          company = null;
          throw error;
        }
      );
      return company;
    },
    setOut(next: boolean): void {
      out = next;
      for (const mesh of companions) mesh.visible = out;
      bike.visible = !out;
      bikeStand.visible = !out;
    },
    async bringNear(): Promise<boolean> {
      if (nearCame) return false;
      await layNear();
      if (nearCame) return false;
      nearCame = true;
      return true;
    },
    bringShores(): Promise<void> {
      shores ??= layShores().catch((error: unknown) => {
        // The next one who sets out tries again
        shores = null;
        throw error;
      });
      return shores;
    },
    async bringLongmen(): Promise<boolean> {
      if (carving) return false;
      carving = true;
      try {
        const carved = await loadLongmen();
        for (const model of carved.values()) geometries.push(model.geometry);
        longmen = single(carved, LONGMEN, false);
        onlySeen(longmen);
        if (lastEye) valley.lookFrom(lastEye);
        return true;
      } catch (error: unknown) {
        // The stand-ins stay, and the next visit tries again
        carving = false;
        if (import.meta.env.DEV) console.warn("The carved cliff did not load", error);
        return false;
      }
    },
    lookFrom(eye: Vec3, carvedWithin = CARVED_WITHIN): void {
      lastEye = eye;
      pass.lookFrom(eye);
      const [x, , z] = eye;
      const by = Math.hypot(PLACE.longmen.x - x, PLACE.longmen.z - z) < CARVED_WITHIN;
      const near = longmen.length > 0 && Math.hypot(PLACE.longmen.x - x, PLACE.longmen.z - z) < carvedWithin;
      showKnolls(eye);
      // The boulder lies low behind the painted bank: only from here does the water hold it
      longmenMirrored[LONGMEN.length - 1].visible = by;
      // Whoever walks on the banks beyond the lake sees that wood from sixty metres off
      const beyondLake = out && (z > 16 || x > 34);
      for (const { meshes, box: [minX, maxX, minZ, maxZ] } of shoreGrass) {
        const away = Math.hypot(Math.max(minX - x, 0, x - maxX), Math.max(minZ - z, 0, z - maxZ));
        for (const mesh of meshes) mesh.visible = away < GRASS_WITHIN;
      }
      for (const mesh of shoreStones) {
        const about = mesh instanceof InstancedMesh ? mesh.boundingSphere : mesh.geometry.boundingSphere;
        if (!about) continue;
        const { x: ax, z: az } = scratch.copy(about.center).applyMatrix4(mesh.matrixWorld);
        // Out of the picture only: the shadows are drawn once, and they stay
        show(mesh, Math.hypot(ax - x, az - z) - about.radius < STONES_WITHIN);
      }
      for (const mesh of fineTrees) show(mesh, !beyondLake);
      for (const mesh of roughTrees) show(mesh, beyondLake);
      for (const mesh of longmen) show(mesh, near);
      for (const mesh of longmenFar) show(mesh, !near);
      if (!small) return;
      const [bikeX, , bikeZ] = toWorld(PLACE.cabin, BIKE_PARKED.at);
      const within = out ? CLOSE_IN_COMPANY : CLOSE;
      const byBike = Math.hypot(bikeX - x, bikeZ - z) < within;
      show(bike, byBike);
      show(bikeStand, !byBike);
      BUILDINGS.forEach(({ at }, index) => {
        // The cabin is large: one stands before its wall while its middle is far off
        const close = Math.hypot(at[0] - x, at[2] - z) < within + (index === 0 ? 7 : 0);
        if (close) buildings[index].layers.enable(LAYER_MAIN_ONLY);
        else buildings[index].layers.disable(LAYER_MAIN_ONLY);
        if (close) stands[index].layers.disable(LAYER_MAIN_ONLY);
        else stands[index].layers.enable(LAYER_MAIN_ONLY);
      });
    },
    setNight(next: number): void {
      night = next;
      // By night the peonies keep to the dark of the bank
      peonies.setColorAt(0, bloom.setScalar(0.94 - 0.5 * next));
      if (peonies.instanceColor) peonies.instanceColor.needsUpdate = true;
    },
    update,
    setWind(next: number): void {
      wind = next;
    },
    setAtCliff(near: boolean): void {
      atCliff = near;
    },
    setNeighbour(pastime: Pastime): void {
      neighbour = pastime;
    },
    meet(next: Step | null): void {
      visitor = next;
    },
    bystanders: () => (neighbour === "walk" ? [...settled, neighbourAt(before - waited)] : settled),
    setLakeStars(stars: readonly LakeStar[], hidden = 0): void {
      if (plucked) {
        scene.remove(plucked);
        plucked.geometry.dispose();
        plucked = null;
      }
      pluckedAt = stars;
      pluckedUpTo = [];
      pluckedShown = Math.max(0, stars.length - hidden);
      if (stars.length === 0) return;
      const geo = new Geo();
      for (const star of stars) {
        const dunk = star.kind === "dunk";
        geo.ball(dunk ? 0.5 : 0.36, {
          at: star.at,
          color: dunk ? COSMOS.orange : COSMOS.yellow,
          mat: MAT.glow,
          glow: 1,
          detail: 0,
        });
        if (dunk) {
          geo.ring(0.95, 0.12, {
            at: star.at,
            rot: [0.5, 0, 0.3],
            color: COSMOS.yellow,
            mat: MAT.glow,
            glow: 1,
            seg: 12,
            radial: 4,
          });
        }
        pluckedUpTo.push(geo.triangles);
      }
      plucked = new Mesh(geo.build(), material);
      plucked.name = "plucked";
      plucked.matrixAutoUpdate = false;
      plucked.frustumCulled = false;
      plucked.layers.set(LAYER_LAKE);
      scene.add(plucked);
      drawPlucked();
    },
    showLakeStar(): Vec3 | null {
      if (pluckedShown >= pluckedAt.length) return null;
      pluckedShown += 1;
      drawPlucked();
      return pluckedAt[pluckedShown - 1].at;
    },
    dispose(): void {
      pass.dispose();
      cabin.dispose();
      plucked?.geometry.dispose();
      for (const geometry of geometries) geometry.dispose();
      for (const mesh of crowds) {
        mesh.geometry.dispose();
        mesh.dispose();
      }
    },
  };
  return valley;
}

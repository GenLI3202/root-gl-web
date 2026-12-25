/**
 * The cabin's room in the scene: the door's leaf, which swings open before whoever comes up to it,
 * and the room behind it, fetched when somebody on foot comes near and drawn only while the door
 * stands open or somebody is inside. The ground one walks on there is `ground.ts`, the stage
 * `stage.ts`; the model is `tools/models/src/world/cabin-room.mjs`.
 */
import { Matrix4, Mesh } from "three";
import type { BufferGeometry, Material, Object3D, Scene } from "three";
import type { ModelPack } from "../../models/load";
import type { Vec3 } from "../camera";
import type { DoorId } from "../door-names";
import { Geo, MAT, SURFACE, composeMatrix } from "../kit";
import { PLACE } from "../layout";
import { clamp, lerp, smoothstep } from "../noise";
import type { Pace } from "../pace";
import { C, mix } from "../palette";
import type { Lamp } from "../render/light";
import { LAYER_MAIN_ONLY, LAYER_MIRROR_ONLY } from "../render/pipeline";
import type { Gate, Landing, Stage } from "../stage";
import type { Step } from "../walk";
import { BIKE_AT, BIKE_HEADING } from "../walk-ground";
import { readRoom } from "./ground";
import { DOOR, EAST_FACE, FIRE_AT, LAMP_AT, ROOM, fromDoor, inValley, underRoof } from "./plan";
import { BOOKS_DOOR, gateIn, isRoomDoor, roomStage } from "./stage";

/** Metres from the cabin's middle at which the room is fetched for whoever is on foot */
const FETCHED_WITHIN = 16;
/** Metres from the door at which it opens, and at which it falls to again */
const OPENS = { at: 3.1, until: 3.9 } as const;
/**
 * Seconds the leaf takes to swing: open before somebody who runs at it has come up to it, and shut
 * at its ease
 */
const SWING = { open: 0.55, shut: 1.1 } as const;
/** Where the room's warmth comes from, for the lamps' sake: over its middle, and between fire and lamp */
const ROOM_LIGHT: Vec3 = [0, ROOM.floor + 2.1, 0.3];
const CORNER_LIGHT: Vec3 = [(FIRE_AT[0] + LAMP_AT[0]) / 2 + 0.4, 1.5, (FIRE_AT[2] + LAMP_AT[2]) / 2];
/**
 * Milliseconds of each picture that go to reading the room's ground while somebody walks up to the
 * cabin: they are still some way off, and their walk is not to stumble over it
 */
const READ_A_PICTURE_MS = 5;
/** Seconds before a room that did not come is asked for again */
const ASKED_AGAIN = 12;
/** The fire breathes: so often a second, and by so much */
const FIRE = { beat: 1.7, by: 0.1 } as const;

export interface RoomOptions {
  scene: Scene;
  material: Material;
  small: boolean;
  /** The door's leaf as it is looked at, and as the lake holds it */
  leaf: BufferGeometry;
  mirrored: BufferGeometry;
  /** What stands in the valley, for the ground before the door */
  solids: readonly Object3D[];
  /** Fetches the room's own models */
  fetch(): Promise<ModelPack>;
  pace: Pace;
}

/** Who is about: where, and on which stage */
export interface Visitor {
  at: Step;
  stage: string;
}

export interface CabinRoom {
  /** The way on to the room's ground, for the valley's stage; `from` tells it that stage */
  gate: Gate;
  from(stage: Stage): void;
  /** Where one stands again on coming back into the room from another page; null for other doors */
  arrive(door: DoorId): Promise<Landing | null>;
  /**
   * `dt` seconds on, at `time` of the valley's own: who walks where, and where the eye is. True
   * when the picture has changed by it
   */
  step(visitor: Visitor | null, eye: Vec3, time: number, dt: number): boolean;
  /** Whether the eye is in the room */
  indoors(): boolean;
  /** Whether the room is drawn at the moment */
  drawn(): boolean;
  /** How far the door stands open, 0 ajar as it is left to 1 wide */
  open(): number;
  /**
   * The valley's lamps as they burn now, with the room's own for whoever is in it; null when they
   * are as they were last told
   */
  lamps(valley: readonly Lamp[]): readonly Lamp[] | null;
  /** A finer leaf has come */
  refine(leaf: BufferGeometry): void;
  dispose(): void;
}

/** The cabin's own frame in the valley */
export const roomFrame = (): Matrix4 =>
  composeMatrix({ at: [PLACE.cabin.x, PLACE.cabin.y, PLACE.cabin.z], rot: [0, PLACE.cabin.yaw, 0] });

/**
 * What is seen in the gap of the door while the room is not there: lamplight behind the leaf, and
 * a line of it falling out along the leaf's free edge
 */
function gapLight(): BufferGeometry {
  const [low, high] = [mix(C.lampWarm, C.woodDark, 0.35), mix(C.glass, C.lampWarm, 0.3)];
  const x = EAST_FACE - 0.16;
  const [y0, y1] = [ROOM.floor, DOOR.top];
  return new Geo()
    .quad([x, y0, DOOR.to + 0.1], [x, y0, DOOR.from - 0.1], [x, y1, DOOR.from - 0.1], [x, y1, DOOR.to + 0.1], {
      mat: MAT.glow, surface: SURFACE.plain, glow: 0.7,
      tint: (at) => mix(low, high, smoothstep(y0, y1, at.y)),
    })
    .box(0.03, 1.94, 0.036, { at: [EAST_FACE + 0.05, 1.54, DOOR.from + 0.012], color: C.glass, mat: MAT.glow, glow: 1 })
    .build();
}

/**
 * A lamp of the valley as an eye in the room has it. The glow at the cabin's own windows is
 * what the valley sees of the room's light: from inside the eye stands in it, and the glow of the
 * air about it would lie over the whole view out. Its light on the grass before the window stays
 */
function fromWithin(lamp: Lamp): Lamp {
  const window = lamp.facing !== undefined && (lamp.halo ?? 0) > 0 && underRoof(lamp.at[0], lamp.at[2], 0.9);
  return window ? { ...lamp, halo: 0 } : lamp;
}

/** A pace that takes a little of every picture and no more; the given one where there are no pictures */
function besidePictures(otherwise: Pace): Pace {
  if (typeof requestAnimationFrame !== "function") return otherwise;
  let began = performance.now();
  return async (): Promise<void> => {
    if (performance.now() - began < READ_A_PICTURE_MS) return;
    await new Promise((next) => requestAnimationFrame(next));
    began = performance.now();
  };
}

export function createRoom(options: RoomOptions): CabinRoom {
  const { scene, material, pace } = options;
  const frame = roomFrame();
  const hinge = new Matrix4().makeTranslation(...DOOR.hinge);
  const turn = new Matrix4();
  const made: BufferGeometry[] = [];

  const hang = (geometry: BufferGeometry, name: string, layer: number): Mesh => {
    const mesh = new Mesh(geometry, material);
    mesh.name = name;
    mesh.matrixAutoUpdate = false;
    mesh.layers.set(layer);
    scene.add(mesh);
    return mesh;
  };
  const leaf = hang(options.leaf, "cabin-door", LAYER_MAIN_ONLY);
  const mirrored = hang(options.mirrored, "cabin-door-mirrored", LAYER_MIRROR_ONLY);
  const gap = hang(gapLight(), "cabin-door-light", LAYER_MAIN_ONLY);
  made.push(gap.geometry);
  gap.matrix.copy(frame);
  gap.updateMatrixWorld(true);

  /** How far the leaf stands open, 0 ajar to 1 wide, and where that is headed */
  let swing = 0;
  const setLeaf = (): void => {
    const degrees = lerp(DOOR.rest, DOOR.open, smoothstep(0, 1, swing));
    turn.makeRotationY(Math.PI / 2 + (degrees * Math.PI) / 180);
    leaf.matrix.copy(frame).multiply(hinge).multiply(turn);
    leaf.updateMatrixWorld(true);
    mirrored.matrix.copy(leaf.matrix);
    mirrored.updateMatrixWorld(true);
  };
  setLeaf();

  /** The room itself, once it has come: what is drawn of it, and its ground */
  let meshes: Mesh[] = [];
  let flames: Mesh | null = null;
  let grid: Awaited<ReturnType<typeof readRoom>> | null = null;
  let stage: Stage | null = null;
  let valley: Stage | null = null;
  let coming: Promise<void> | null = null;
  /** When it last failed to come, in ms; nobody asks again right away */
  let failed = -Infinity;
  /** The valley has been taken down: what is still on its way is let go */
  let gone = false;
  let shown = false;
  let inside = false;
  let eyeIn = false;
  let burning = 1;
  let told = "";

  const show = (on: boolean): void => {
    if (shown === on) return;
    shown = on;
    for (const mesh of meshes) mesh.visible = on;
    gap.visible = !on;
  };

  /** Fetches the room and reads its ground; `awaited` when somebody waits for it before they can walk */
  const bring = (awaited: boolean): Promise<void> => {
    coming ??= (async (): Promise<void> => {
      const reading = readRoom(options.solids, awaited ? pace : besidePictures(pace));
      const [pack, ground] = await Promise.all([options.fetch(), reading]);
      if (gone) return;
      const room = pack.get("cabin-room");
      if (!room) throw new Error("The cabin's pack holds no room");
      const fire = pack.get("cabin-fire");
      meshes = [hang(room.geometry, "cabin-room", LAYER_MAIN_ONLY)];
      if (fire) {
        flames = hang(fire.geometry, "cabin-fire", LAYER_MAIN_ONLY);
        meshes.push(flames);
      }
      for (const mesh of meshes) {
        made.push(mesh.geometry);
        mesh.matrix.copy(frame);
        mesh.updateMatrixWorld(true);
        mesh.visible = false;
      }
      grid = ground;
      if (valley) stage = roomStage(ground, valley);
    })().catch((error: unknown) => {
      // The door stays as it is, and whoever is still about a little later tries again
      coming = null;
      failed = performance.now();
      throw error;
    });
    return coming;
  };

  const lampsNow = (): Lamp[] =>
    inside || eyeIn
      ? [
          // Their light is laid into the room's own colours. For whoever walks in it there is the
          // warmth that fills the whole room, from far enough off to fall evenly, and what the fire
          // and the lamp add in their corner
          { at: inValley(ROOM_LIGHT), reach: 13, color: C.lampWarm, strength: 0.56, halo: 0 },
          { at: inValley(CORNER_LIGHT), reach: 5, color: C.lampGold, strength: 0.48 * burning, halo: 0 },
        ]
      : [];

  return {
    gate: gateIn(() => stage),
    from(next: Stage): void {
      valley = next;
      stage = grid ? roomStage(grid, next) : null;
    },
    async arrive(door: DoorId): Promise<Landing | null> {
      if (!isRoomDoor(door) || !valley) return null;
      await bring(true);
      // The bike waits where it always does, before the cabin
      const bike = { at: { x: BIKE_AT[0], z: BIKE_AT[2] }, heading: BIKE_HEADING };
      return stage ? { stage, door: BOOKS_DOOR, bike } : null;
    },
    step(visitor, eye, time, dt): boolean {
      const [ex, ey, ez] = eye;
      eyeIn = underRoof(ex, ez) && ey > PLACE.cabin.y && ey < PLACE.cabin.y + ROOM.ridge;
      const near = visitor !== null &&
        Math.hypot(visitor.at.x - PLACE.cabin.x, visitor.at.z - PLACE.cabin.z) < FETCHED_WITHIN;
      if ((near || eyeIn) && !coming && performance.now() - failed > ASKED_AGAIN * 1000) {
        void bring(false).catch((error: unknown) => {
          if (import.meta.env.DEV) console.warn("The cabin's room did not load", error);
        });
      }
      const ready = meshes.length > 0;
      inside = ready && visitor !== null && visitor.stage === "cabin" && underRoof(visitor.at.x, visitor.at.z, 0.3);
      const by = visitor !== null &&
        (visitor.stage === "cabin" || fromDoor(visitor.at) < (swing > 0 ? OPENS.until : OPENS.at));
      const wanted = ready && (by || eyeIn) ? 1 : 0;
      const before = swing;
      if (swing !== wanted) {
        swing = clamp(swing + (wanted > swing ? dt / SWING.open : -dt / SWING.shut), 0, 1);
        setLeaf();
      }
      show(ready && (swing > 0 || inside || eyeIn));
      if (shown && flames) {
        burning = 1 + FIRE.by * (Math.sin(time * FIRE.beat * 2 * Math.PI) * 0.6 + Math.sin(time * FIRE.beat * 5.1) * 0.4);
        // They grow and sink from their foot, on the logs
        const foot = ROOM.floor + 0.18;
        flames.matrix.copy(frame).multiply(turn.makeTranslation(0, foot, 0))
          .multiply(turn.makeScale(1, burning, 1)).multiply(turn.makeTranslation(0, -foot, 0));
        flames.updateMatrixWorld(true);
      }
      return swing !== before;
    },
    indoors: () => eyeIn,
    drawn: () => shown,
    open: () => swing,
    lamps(valley: readonly Lamp[]): readonly Lamp[] | null {
      const now = lampsNow();
      const key = `${eyeIn}${now.map(({ strength }) => strength.toFixed(3)).join()}`;
      if (key === told) return null;
      told = key;
      return [...(eyeIn ? valley.map(fromWithin) : valley), ...now];
    },
    refine(next: BufferGeometry): void {
      leaf.geometry = next;
    },
    dispose(): void {
      gone = true;
      for (const geometry of made) geometry.dispose();
    },
  };
}

/**
 * The cabin's room in the scene: the panel in its entrance, which slides aside before whoever comes
 * up to it (`door.ts`), and the room behind it, fetched when somebody on foot comes near and drawn
 * only while the entrance stands open or somebody is inside. The ground one walks on there is
 * `ground.ts`, the stage `stage.ts`; the model is `tools/models/src/world/cabin-room.mjs`.
 */
import { Matrix4, Mesh } from "three";
import type { BufferGeometry, Material, Object3D, Scene } from "three";
import type { ModelPack } from "../../models/load";
import type { Vec3 } from "../camera";
import type { DoorId } from "../door-names";
import { Geo, MAT, composeMatrix } from "../kit";
import { PLACE } from "../layout";
import { clamp, lerp } from "../noise";
import type { Pace } from "../pace";
import { C } from "../palette";
import type { Lamp } from "../render/light";
import { LAYER_MAIN_ONLY } from "../render/pipeline";
import { LAYER_CAST } from "../render/shadows";
import type { Gate, Landing, Stage } from "../stage";
import type { Step } from "../walk";
import { BIKE_AT, BIKE_HEADING } from "../walk-ground";
import type { Books, BooksOptions } from "./books";
import { createDoor } from "./door";
import { readRoom } from "./ground";
import { FIRE_AT, LAMP_AT, OPENINGS, ROOM, WALL, fromDoor, inValley, underRoof } from "./plan";
import { BOOKS_DOOR, gateIn, isRoomDoor, roomStage } from "./stage";

/** Metres from the cabin's middle at which the room is fetched for whoever is on foot */
const FETCHED_WITHIN = 16;
/** Metres from the entrance at which its panel slides open, and at which it closes again */
const OPENS = { at: 3.1, until: 3.9 } as const;
/**
 * Seconds the panel takes to slide: open before somebody who runs at it has come up to it, and shut
 * at its ease
 */
const SWING = { open: 0.55, shut: 1.1 } as const;
/**
 * Where the room's warmth comes from, for the lamps' sake: over its middle, between the paper lamp
 * and the lit cases, and from before the hearth
 */
const ROOM_LIGHT: Vec3 = [LAMP_AT[0] * 0.25, ROOM.floor + 2.2, LAMP_AT[2] * 0.6];
const HEARTH_LIGHT: Vec3 = [FIRE_AT[0] + 1.1, ROOM.floor + 0.9, FIRE_AT[2]];
/**
 * Milliseconds of each picture that go to reading the room's ground while somebody walks up to the
 * cabin: they are still some way off, and their walk is not to stumble over it
 */
const READ_A_PICTURE_MS = 5;
/** Seconds before a room that did not come is asked for again */
const ASKED_AGAIN = 12;
/** How strong the warmth that fills the room is, at night and by day */
const WARMTH = { night: 0.56, day: 0.84 } as const;
/**
 * The room's lamps come on once the night's share or the lamps' own has come so far; until then
 * the sun may lie in it
 */
const LAMPS_FROM = { night: 0.2, lamps: 0.4 } as const;
/** The fire breathes: so often a second, and by so much */
const FIRE = { beat: 1.7, by: 0.1 } as const;

export interface RoomOptions {
  scene: Scene;
  material: Material;
  small: boolean;
  /** The entrance's panel as it is looked at, and as the lake holds it */
  leaf: BufferGeometry;
  mirrored: BufferGeometry;
  /** The room as it is seen from outside while it is not drawn itself, in the picture and in the lake */
  within: BufferGeometry | null;
  withinMirrored: BufferGeometry | null;
  /** What stands in the valley, for the ground before the door */
  solids: readonly Object3D[];
  /** Fetches the room's own models */
  fetch(): Promise<ModelPack>;
  /** The page's part of the books on the shelves; without it they are not to be taken */
  books?: BooksOptions;
  motion?: boolean;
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
  /**
   * The hour's light (`night` and `lamps`, 0..1 each) and whether the weather is `fair`: by day
   * under a clear sky sunlight lies in the room, painted, with the bamboo's shadow in it; at dusk
   * the room's lamps come on, and plaster and roof change their skin for the one by lamplight.
   * True when the picture has changed by it
   */
  daylight(hour: { night: number; lamps: number }, fair: boolean): boolean;
  /** Whether the eye is in the room */
  indoors(): boolean;
  /** The books in its cases, once they are there */
  books(): Books | null;
  /** Whether the room is drawn at the moment */
  drawn(): boolean;
  /** How far the entrance stands open: 0 shut, 1 with its panel slid clear of it */
  open(): number;
  /**
   * The valley's lamps as they burn now, with the room's own for whoever is in it; null when they
   * are as they were last told
   */
  lamps(valley: readonly Lamp[]): readonly Lamp[] | null;
  /** A finer panel has come, and a finer view of the room from outside */
  refine(leaf: BufferGeometry, within: BufferGeometry | null): void;
  dispose(): void;
}

/** The cabin's own frame in the valley */
export const roomFrame = (): Matrix4 =>
  composeMatrix({ at: [PLACE.cabin.x, PLACE.cabin.y, PLACE.cabin.z], rot: [0, PLACE.cabin.yaw, 0] });

/**
 * A lamp of the valley as an eye in the room has it. The glow at the cabin's own windows is
 * what the valley sees of the room's light: from inside the eye stands in it, and the glow of the
 * air about it would lie over the whole view out. Its light on the grass before the window stays
 */
function fromWithin(lamp: Lamp): Lamp {
  const window = lamp.facing !== undefined && (lamp.halo ?? 0) > 0 && underRoof(lamp.at[0], lamp.at[2], 0.9);
  return window ? { ...lamp, halo: 0 } : lamp;
}

/**
 * What keeps the valley's own sun out of the room: a board in the depth of the wall behind the moon
 * window and one behind the west window, seen by nothing but the sun. Its shadows are a hand wide
 * at their edges, far too soft for a bamboo leaf; the room has its sunlight painted instead
 * (`cabin-sun`), and the two are not to lie over each other
 */
function blinds(): BufferGeometry {
  const { moon, west } = OPENINGS;
  const z = ROOM.halfZ + WALL / 2;
  const x = -ROOM.halfX - WALL / 2;
  const half = moon.radius + 0.06;
  const [y0, y1, z0, z1] = [west.y[0] - 0.06, west.y[1] + 0.06, west.z[0] - 0.06, west.z[1] + 0.06];
  return new Geo()
    .quad([moon.x - half, moon.y - half, z], [moon.x + half, moon.y - half, z], [moon.x + half, moon.y + half, z], [moon.x - half, moon.y + half, z], { mat: MAT.wood })
    .quad([x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0], { mat: MAT.wood })
    .build();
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
  const { leaf, mirrored, within, withinMirrored } = options;
  const door = createDoor({ scene, material, frame, leaf, mirrored, within, withinMirrored });

  const shade = hang(blinds(), "cabin-blinds", LAYER_CAST);
  made.push(shade.geometry);
  shade.matrix.copy(frame);
  shade.updateMatrixWorld(true);

  /** How far the panel has slid aside, 0 shut to 1 clear of the entrance, and where that is headed */
  let swing = 0;
  door.slide(swing);

  /** The room itself, once it has come: what is drawn of it, and its ground */
  let meshes: Object3D[] = [];
  let books: Books | null = null;
  let flames: Mesh | null = null;
  /** The painted sunlight, and whether the sun is out */
  let sun: Mesh | null = null;
  let sunlit = false;
  /** Plaster and the boards under the roof, as they are by day and by lamplight; and which it is */
  let skins: { day: Mesh | null; night: Mesh | null } = { day: null, night: null };
  let lampsOn = false;
  /** How much of the day is left, 0 at night to 1 */
  let byDay = 0;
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

  /** The skin that belongs to the hour, and the sunlight if the sun is out */
  const dress = (): void => {
    if (sun) sun.visible = shown && sunlit;
    if (skins.day) skins.day.visible = shown && !lampsOn;
    if (skins.night) skins.night.visible = shown && lampsOn;
  };

  const show = (on: boolean): void => {
    if (shown === on) return;
    shown = on;
    for (const mesh of meshes) mesh.visible = on;
    dress();
    door.giveWay(on);
  };

  /** The books come with the room. Without them it is a room all the same, and their sheet leads to the page */
  const bringBooks = async (): Promise<Books | null> => {
    if (!options.books) return null;
    try {
      const { createBooks } = await import("./books");
      return await createBooks(options.books, { small: options.small, motion: options.motion ?? true });
    } catch (error: unknown) {
      console.warn("The study's books did not come.", error);
      return null;
    }
  };

  /** Fetches the room and reads its ground; `awaited` when somebody waits for it before they can walk */
  const bring = (awaited: boolean): Promise<void> => {
    coming ??= (async (): Promise<void> => {
      const reading = readRoom(options.solids, awaited ? pace : besidePictures(pace));
      const [pack, ground, onShelves] = await Promise.all([options.fetch(), reading, bringBooks()]);
      if (gone) {
        onShelves?.dispose();
        return;
      }
      const room = pack.get("cabin-room");
      if (!room) throw new Error("The cabin's pack holds no room");
      const fire = pack.get("cabin-fire");
      const hung = [hang(room.geometry, "cabin-room", LAYER_MAIN_ONLY)];
      if (fire) {
        flames = hang(fire.geometry, "cabin-fire", LAYER_MAIN_ONLY);
        hung.push(flames);
      }
      const also = (name: string): Mesh | null => {
        const model = pack.get(name);
        return model ? hang(model.geometry, name, LAYER_MAIN_ONLY) : null;
      };
      sun = also("cabin-sun");
      skins = { day: also("cabin-day"), night: also("cabin-night") };
      for (const mesh of [...hung, sun, skins.day, skins.night]) {
        if (!mesh) continue;
        made.push(mesh.geometry);
        mesh.matrix.copy(frame);
        mesh.updateMatrixWorld(true);
        mesh.visible = false;
      }
      meshes = hung;
      if (onShelves) {
        books = onShelves;
        books.object.layers.set(LAYER_MAIN_ONLY);
        books.object.visible = false;
        scene.add(books.object);
        meshes.push(books.object);
      }
      grid = ground;
      if (valley) stage = roomStage(ground, valley, books?.nooks);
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
          // warmth that fills the whole room, from far enough off to fall evenly; it is there by day
          // as well (a halo of two), and stronger then: white plaster in the shade of the house
          // takes the colour of the shade, and that is grey. And what the fire adds before the hearth
          { at: inValley(ROOM_LIGHT), reach: 12, color: C.lampWarm, strength: lerp(WARMTH.night, WARMTH.day, byDay), halo: 2 },
          { at: inValley(HEARTH_LIGHT), reach: 5, color: C.lampGold, strength: 0.48 * burning, halo: 0 },
        ]
      : [];

  return {
    gate: gateIn(() => stage),
    from(next: Stage): void {
      valley = next;
      stage = grid ? roomStage(grid, next, books?.nooks) : null;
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
        door.slide(swing);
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
    daylight({ night, lamps }, fair): boolean {
      byDay = 1 - clamp(night, 0, 1);
      // At dusk the lamps take over
      const burning = night >= LAMPS_FROM.night || lamps >= LAMPS_FROM.lamps;
      const out = fair && !burning;
      if (sunlit === out && lampsOn === burning) return false;
      [sunlit, lampsOn] = [out, burning];
      dress();
      return shown && (sun !== null || skins.day !== null || skins.night !== null);
    },
    indoors: () => eyeIn,
    books: () => books,
    drawn: () => shown,
    open: () => swing,
    lamps(valley: readonly Lamp[]): readonly Lamp[] | null {
      const now = lampsNow();
      const key = `${eyeIn}${now.map(({ strength }) => strength.toFixed(3)).join()}`;
      if (key === told) return null;
      told = key;
      return [...(eyeIn ? valley.map(fromWithin) : valley), ...now];
    },
    refine(next: BufferGeometry, finer: BufferGeometry | null): void {
      door.refine(next, finer);
    },
    dispose(): void {
      gone = true;
      for (const geometry of made) geometry.dispose();
      books?.dispose();
    },
  };
}

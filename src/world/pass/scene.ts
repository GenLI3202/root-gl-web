/**
 * Puts the way over the pass into the valley's scene: the tunnel under its knoll, built when
 * somebody comes near, and beyond it the mountain, fetched and built while they ride up to it. The
 * mountain stands two kilometres off in the same scene, so the valley's pictures never hold it, nor
 * it the valley.
 */
import { InstancedMesh, Matrix4, Vector3 } from "three";
import type { BufferGeometry, Mesh, Object3D, Scene } from "three";
import { loadPack } from "../../models/load";
import type { ModelPack } from "../../models/load";
import type { Vec3 } from "../camera";
import type { Pace } from "../pace";
import type { GBufferMaterials } from "../render/gbuffer";
import type { Signs } from "../render/signboard";
import type { Beyond, Landing, Stage } from "../stage";
import { buildAfar } from "./afar";
import { buildBore, buildKnoll, knollAt, lanterns, meadowOver } from "./bore";
import { sideOf } from "./look";
import type { Side } from "./look";
import { casting, placed, seen, standing } from "./placing";
import { BIKE_REST, MEADOW_IN, SUMMIT_DOORS, VALLEY_ROAD, gateTo } from "./stage";
import { buildStandIns } from "./stand-ins";
import { FAR_MOUTH, MOUTH_AT, NEAR_MOUTH, OVER, VALLEY_WAY } from "./way";
import type { Post } from "./way";

export interface PassOptions {
  scene: Scene;
  materials: GBufferMaterials;
  small: boolean;
  /** The valley's own models, rough and as finely as the device has them: the mountain borrows them */
  rough: ModelPack;
  full: ModelPack;
  /** Fetches what is not yet in `rough` and is seen from the mountain only */
  bringRough?: () => Promise<unknown>;
  /** What is painted over the hut's door, and beside the boards on its wall */
  hut?: Signs;
  /** Trees of the valley: those that stand where the knoll lies are set on it while it is seen */
  trees: readonly InstancedMesh[];
  /** The valley's ground: it gives way to the bore while that is seen */
  ground: Mesh;
  /** Everything in the valley that can be stood on or walked into */
  valley: readonly Object3D[];
  pace: Pace;
}

export interface Pass {
  /** Where the eye is: the tunnel is shown when one comes near, the mountain fetched beside it */
  lookFrom(eye: Vec3): void;
  /** Fetch and build the mountain; resolves once it stands there. Asked again it does nothing */
  bring(): Promise<void>;
  /** Whether something has come or gone since this was last asked: the picture is due again */
  stirring(): boolean;
  /**
   * The way out of the valley, for whoever walks or rides: over the meadow to the pass, through the
   * tunnel, up the mountain, and back. The pass is made ready as soon as somebody sets out, the
   * mountain when they come round the last corner before the pass
   */
  readonly beyond: Beyond;
  dispose(): void;
}

const base = import.meta.env.BASE_URL.replace(/\/$/, "");
const pack = (name: string): Promise<ModelPack> => loadPack(`${base}/models/${name}.glb`);

/** How long a failed fetch rests before it is tried again, in milliseconds */
const REST = 8000;

/** The page's next picture */
const nextPicture = (): Promise<void> => new Promise((done) => requestAnimationFrame(() => done()));

/** While somebody rides on, the work done between two pictures, in milliseconds */
const BETWEEN = 5;
/** A page that is not looked at draws no pictures: then the work goes on after so many milliseconds */
const UNSEEN = 120;

/** Once the next picture has been drawn */
const afterPicture = (): Promise<void> =>
  new Promise((done) => {
    const late = setTimeout(done, UNSEEN);
    requestAnimationFrame(() => {
      clearTimeout(late);
      setTimeout(done);
    });
  });

const overMatrix = new Matrix4().makeTranslation(...OVER);

export function createPass({ scene, materials, small, rough, full, bringRough, hut, trees, ground, valley, pace }: PassOptions): Pass {
  const geometries: BufferGeometry[] = [];
  const crowds: InstancedMesh[] = [];
  const near: Mesh[] = [];
  const nearSolids: Object3D[] = [];
  const solids: Object3D[] = [];
  let side: Side = "valley";
  /** Geometries the graphics card has already */
  const sent = new Set<BufferGeometry>();
  let gone = false;
  let changed = false;

  /** Something that stands still has come or gone: its shadow and the picture are due */
  const stirred = (): void => {
    changed = true;
    scene.userData.standing = Number(scene.userData.standing ?? 0) + 1;
  };

  const own = (geometry: BufferGeometry): BufferGeometry => {
    geometries.push(geometry);
    return geometry;
  };
  const place = (geometry: BufferGeometry, name: string, matrix = new Matrix4()): Mesh =>
    placed(geometry, name, matrix, materials.plain);
  /** Somebody is on the way, and nothing has asked for haste: every picture counts */
  let ridden = false;
  let hurried = false;
  let since = 0;
  /**
   * Work goes on only as long as the scene is there. Giving way is not enough while somebody rides:
   * a page that is asked again and again draws ten pictures a second. A little is done after each
   */
  const step: Pace = async () => {
    if (gone) throw new Error("The scene has been taken down");
    if (!ridden || hurried) return pace();
    if (performance.now() - since < BETWEEN) return;
    await afterPicture();
    since = performance.now();
  };

  /**
   * Into the scene, one new thing to a picture, each with nothing drawn of it yet: so the graphics
   * card gets them one by one, and not all together in the first picture that shows them
   */
  const enter = async (things: readonly (Mesh | InstancedMesh)[]): Promise<void> => {
    for (const thing of things) {
      await step();
      const { geometry } = thing;
      const isNew = !sent.has(geometry);
      sent.add(geometry);
      if (thing instanceof InstancedMesh) crowds.push(thing);
      const { start, count } = geometry.drawRange;
      const culled = thing.frustumCulled;
      if (isNew) {
        geometry.setDrawRange(0, 0);
        thing.frustumCulled = false;
      }
      scene.add(thing);
      if (!isNew) continue;
      changed = true;
      await nextPicture();
      await nextPicture();
      geometry.setDrawRange(start, count);
      thing.frustumCulled = culled;
    }
    stirred();
  };

  // The line on the far range is seen from the valley from the first
  scene.add(seen(place(own(buildAfar(small)), "pass-afar")));

  let bore: BufferGeometry | null = null;
  let mouth: ModelPack = new Map();
  const mouthOf = (post: Post): Mesh[] => {
    const model = mouth.get("pass-gate");
    return model ? [casting(seen(place(model.geometry, "pass-gate", standing(post))))] : [];
  };
  const lanternsOf = (over: Matrix4): Mesh[] => {
    const model = mouth.get("pass-lantern");
    if (!model) return [];
    return lanterns().map((post) =>
      seen(place(model.geometry, "pass-lantern", over.clone().multiply(standing(post))))
    );
  };

  /** Each tree on the knoll's place, as it stands in the meadow and as it stands on the rock */
  const lifted: { mesh: InstancedMesh; index: number; low: Matrix4; high: Matrix4 }[] = [];
  const liftTrees = (): void => {
    for (const { mesh, index, low, high } of lifted) {
      mesh.setMatrixAt(index, side === "pass" ? high : low);
      mesh.instanceMatrix.needsUpdate = true;
    }
  };
  const findTrees = (): void => {
    for (const mesh of trees) {
      for (let index = 0; index < mesh.count; index += 1) {
        const low = new Matrix4();
        mesh.getMatrixAt(index, low);
        const [x, z] = [low.elements[12], low.elements[14]];
        const y = knollAt(x, z);
        if (y === null) continue;
        const { distance, s } = VALLEY_WAY.nearest(x, z);
        const high = low.clone();
        // Right before the mouth and close over the crown none can stand
        if (s < MOUTH_AT + 3 && distance < 7) high.scale(new Vector3(0, 0, 0));
        else high.elements[13] = y - 0.2;
        lifted.push({ mesh, index, low, high });
      }
    }
    liftTrees();
  };

  /** Corners of the meadow where the bore runs, with their height in the valley and before it */
  const sunk: { index: number; high: number; low: number }[] = [];
  const sunkTo = new Map<number, number>();
  const sinkMeadow = (): void => {
    const position = ground.geometry.getAttribute("position");
    for (const { index, high, low } of sunk) position.setY(index, side === "pass" ? low : high);
    position.needsUpdate = true;
  };
  const findMeadow = (): void => {
    const position = ground.geometry.getAttribute("position");
    for (let index = 0; index < position.count; index += 1) {
      const [x, y, z] = [position.getX(index), position.getY(index), position.getZ(index)];
      const [aside, before] = [Math.abs(x - NEAR_MOUTH.at[0]), z - NEAR_MOUTH.at[2]];
      if (before > 4 || before < -44 || aside > 50) continue;
      const low = meadowOver(x, z, small ? 5.6 : 2.8);
      if (low === null || low >= y) continue;
      sunk.push({ index, high: y, low });
      sunkTo.set(index, low);
    }
    sinkMeadow();
  };

  /** The tunnel's mouth at the pass, its bore and the rock over it */
  const buildGate = async (): Promise<void> => {
    mouth = await pack("world-pass-gate").catch(() => buildStandIns(["pass-gate", "pass-lantern"]));
    for (const { geometry } of mouth.values()) own(geometry);
    await step();
    bore = own(buildBore(small));
    await step();
    const tube = casting(seen(place(bore, "pass-bore")));
    const knoll = casting(seen(place(own(buildKnoll()), "pass-knoll")));
    const front = mouthOf(NEAR_MOUTH);
    near.push(tube, knoll, ...front, ...lanternsOf(new Matrix4()));
    nearSolids.push(tube, knoll, ...front);
    findTrees();
    findMeadow();
    for (const mesh of near) mesh.visible = side === "pass";
    await enter(near);
  };

  /** Everything beyond the tunnel; its code comes with its models */
  const buildMountain = async (): Promise<void> => {
    const [{ raiseMountain }, models] = await Promise.all([
      import("./ascent"),
      pack(small ? "world-pass-lite" : "world-pass").catch((): ModelPack => new Map()),
      bringGate(),
      // Without them the lake down there holds no cliff
      bringRough?.().catch(() => undefined),
    ]);
    if (!bore) return;
    await step();
    const raised = await raiseMountain({ materials, small, rough, full, models, hut, pace: step });
    raised.geometries.forEach(own);
    const tube = casting(seen(place(bore, "pass-bore", overMatrix)));
    const front = mouthOf(FAR_MOUTH);
    solids.push(tube, ...front, ...raised.solids);
    await enter([tube, ...front, ...lanternsOf(overMatrix), ...raised.things]);
    performance.mark("pass-ready");
  };

  /** Runs a job once; when it fails it may be tried again after a rest */
  const once = (job: () => Promise<void>): (() => Promise<void>) => {
    let running: Promise<void> | null = null;
    return () => {
      running ??= job().catch((error: unknown) => {
        if (!gone) setTimeout(() => (running = null), REST);
        throw error;
      });
      return running;
    };
  };
  const bringGate = once(buildGate);
  const bring = once(buildMountain);

  /** The three stages in their order: where one set out, the pass, the mountain */
  let below: Stage | null = null;
  let pass: Stage | null = null;
  let above: Stage | null = null;
  const readPass = once(async () => {
    const [{ mouthStage, readMouth }] = await Promise.all([import("./ascent"), bringGate()]);
    const grid = await readMouth({
      solids: [...valley, ...nearSolids],
      heightOf: (thing, corner) => (thing === ground ? sunkTo.get(corner) ?? null : null),
      placeOf: (thing, index) => lifted.find((one) => one.mesh === thing && one.index === index)?.high ?? null,
      pace: step,
    });
    pass = mouthStage(grid, () => below, () => {
      start(readMountainStage);
      return above;
    });
  });
  const readMountainStage = once(async () => {
    const [{ mountainStage, readMountain }] = await Promise.all([import("./ascent"), bring()]);
    above = mountainStage(await readMountain(solids, step), () => pass);
  });
  /** Set going by somebody who comes near; whether it fails is seen when it is needed */
  const start = (job: () => Promise<void>): void => {
    job().catch(() => undefined);
  };

  return {
    beyond: {
      road: VALLEY_ROAD,
      gate: gateTo(MEADOW_IN, () => {
        start(readPass);
        return pass;
      }),
      from(stage: Stage): void {
        below = stage;
        ridden = true;
        start(readPass);
      },
      async arrive(id): Promise<Landing | null> {
        const door = SUMMIT_DOORS.find((one) => one.id === id);
        if (!door) return null;
        // Whoever comes back to the summit waits for it before a still picture
        hurried = true;
        await Promise.all([readPass(), readMountainStage()]).finally(() => (hurried = false));
        const { at, heading } = BIKE_REST;
        return above && { stage: above, door, bike: { at: { x: at[0], z: at[2] }, heading } };
      },
    },
    lookFrom(eye: Vec3): void {
      const next = sideOf(eye);
      if (next !== "valley") start(bringGate);
      if (next === "beyond") start(bring);
      // Whoever rides comes round the corner to the pass: time to fetch what lies beyond it
      if (next === "pass" && below) start(readMountainStage);
      if (next === side) return;
      side = next;
      for (const mesh of near) mesh.visible = side === "pass";
      liftTrees();
      sinkMeadow();
    },
    stirring(): boolean {
      const had = changed;
      changed = false;
      return had;
    },
    bring,
    dispose(): void {
      gone = true;
      for (const geometry of geometries) geometry.dispose();
      for (const mesh of crowds) mesh.dispose();
    },
  };
}


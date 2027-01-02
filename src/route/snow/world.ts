/** The snow school's run as a world to scroll through: the hut on the summit, the slope, the valley */
import { Group, Scene, Vector3 } from "three";
import { RUN_RIDERS } from "@/data/snow/run";
import { foldPoint, planFold } from "../fold";
import { Inks } from "../ink";
import { Kit } from "../kit";
import type { P3 } from "../kit";
import { makeSky } from "../sky";
import { breathe } from "../page";
import { lookAt } from "../track";
import type { Key, Pose } from "../track";
import type { Frame, Pin, RouteWorld, Stop } from "../stage";
import { makeGround, makeMountains } from "./ground";
import { DECK, ramp } from "./land";
import type { Land, LevelStops, Place } from "./land";
import { makeLodge, PENNANT, PLAQUE, SPOTS } from "./lodge";
import { DAY, DAY_AIR, DAY_SKY, NIGHT, NIGHT_AIR, NIGHT_SKY, SUN } from "./palette";
import { makeRiders } from "./riders";
import { disposeAll, gate, GATE, makeForest, pad, post, SIGN } from "./scenery";
import { makeDragLift, makeLift } from "./lift";
import { makeValley } from "./valley";
import { DOOR_AT, EXIT_AT, makeWay, NOTICE_AT, OVER_AT, PENNANT_AT, ROOM_AT, RUN_AT, SKY_AT } from "./stops";

/** the page's own elements that stand in the world */
export interface SnowElements {
  plaque: HTMLElement | null;
  notice: HTMLElement | null;
  warmup: HTMLElement | null;
  stretch: HTMLElement | null;
  hut: HTMLElement | null;
  /** the way to the game, when it is there */
  game: HTMLElement | null;
  /** the way to the skill tree, where the course goes on */
  more: HTMLElement | null;
  /** by lesson */
  stops: ReadonlyMap<string, HTMLElement>;
  /** by level */
  gates: ReadonlyMap<string, HTMLElement>;
}

export interface SnowWorld extends RouteWorld {
  land: Land;
  dress(night: boolean): void;
  turn(goofy: boolean): void;
  mark(done: readonly string[]): void;
  /** where along the page each part of the course begins */
  parts: readonly number[];
  /** where nothing is written over the picture: at the notice, where the hill opens up, in the valley */
  hush: readonly (readonly [number, number])[];
}

/** the run has its full length again, and its signs come up */
const SIGNS_AT = RUN_AT - 0.2;
/** where the whole run shows, from the hut's roof at the foot of the picture to the hut in the valley */
export const OVER: Readonly<Record<"wide" | "tall", Pose>> = {
  wide: { x: 0, y: 60, z: 14, yaw: 0, pitch: -37.5, fov: 59 },
  tall: { x: 0, y: 60, z: 14, yaw: 0, pitch: -37.5, fov: 62 },
};
/** what is left of the run's length and of its fall, seen from there: any longer or steeper, and its own hill hides the far half */
export const OVER_FOLD = { length: 0.48, fall: 0.25 } as const;

export async function makeSnowWorld(levels: readonly LevelStops[], els: SnowElements, wake: () => void): Promise<SnowWorld> {
  const scene = new Scene();
  const inks = new Inks(DAY, DAY_AIR, SUN);
  const way = makeWay(levels);
  const { land, length } = way;
  /* from up there the run is drawn shorter than it is, or its far half would be a thread */
  planFold(inks.uniforms, { ...OVER_FOLD, from: DECK, to: land.end, height: (z) => land.run(z) - land.run(DECK) });
  /** where a point is drawn while the way is wholly folded */
  const drawnAt = (p: Vector3): Vector3 => {
    const before: number = inks.uniforms.uFold.value;
    inks.uniforms.uFold.value = 1;
    foldPoint(inks.uniforms, p);
    inks.uniforms.uFold.value = before;
    return p;
  };
  const foldAt = (at: number): number => ramp(SKY_AT + 0.25, OVER_AT[0], at) * (1 - ramp(OVER_AT[1], SIGNS_AT, at));
  const lodgeStops = levels.find((l) => l.id === "lodge")?.stops ?? [];

  /** what the eye looks at: between the rider and the sign, so both are in the picture; and where the eye stands */
  const viewOf = (p: Place, tall: boolean): { eye: P3; to: P3 } => {
    const y = land.run(p.z);
    const [high, back] = tall ? [5.5, 7.3] : [6.1, 9];
    const aside = p.kind === "gate" ? 0 : -p.side * (tall ? 1 : 1.35);
    /* the eye itself keeps nearer to the middle of the run */
    const inward = p.kind === "gate" ? 0 : -p.side * (tall ? 0.15 : 0.5);
    const [ex, ez] = land.beside(p.x, p.z, aside + inward, back + (p.kind === "gate" ? (tall ? 3 : 1) : 0));
    const [x, z] = land.beside(p.x, p.z, aside, 0);
    return { eye: [ex, y + high, ez], to: [x, y, z] };
  };
  /* from where each stop is looked at, and the one before it: no tree may stand in between */
  const sightLines = (): [Vector3, Vector3][] => [
    ...land.places.flatMap((p, i) =>
      land.places.slice(Math.max(0, i - 2), i + 1).map((q): [Vector3, Vector3] => [
        new Vector3(...viewOf(q, false).eye),
        new Vector3(p.x, land.run(p.z) + 1, p.z),
      ]),
    ),
    /* through both doors to the run on the far slope */
    ...[-6, -2, 2, 6].map((x): [Vector3, Vector3] => [new Vector3(0, 1.6, 7.6), new Vector3(x, -14, -160)]),
  ];
  /**
   * from above the hut, with the way folded: no tree may stand in front of the run. A tree is a cone, and what it
   * covers is worked out where both are drawn. The first bends lie open anyway
   */
  const runSeen = Array.from({ length: Math.floor((DECK - land.end) / 1.5) }, (_, i) => DECK - i * 1.5).flatMap((z) =>
    [-0.85, 0, 0.85].map((k) => drawnAt(new Vector3(land.middle(z) + k * land.half(z), land.run(z), z))),
  );
  const widest = Math.max(...runSeen.map((q) => Math.abs(q.x)));
  const hides = (x: number, y: number, z: number, size: number): boolean => {
    const foot = drawnAt(new Vector3(x, y, z));
    const tall = 5.4 * size;
    /* the run is never so far to a side: spares most of the woods the long way below */
    if (Math.abs(foot.x) > widest + 2 * size) return false;
    return [OVER.wide, OVER.tall].some((eye) =>
      runSeen.some((q) => {
        const t = (foot.z - eye.z) / (q.z - eye.z);
        /* only what lies behind the tree, and not far behind: the line of sight comes down steeply */
        if (t >= 1 || t < 0.5) return false;
        const high = eye.y + (q.y - eye.y) * t - foot.y;
        return high < tall && Math.abs(eye.x + (q.x - eye.x) * t - foot.x) < 1.7 * size * (1 - Math.max(0, high) / tall) + 0.35;
      }),
    );
  };
  const lodge = makeLodge(inks);
  await breathe();
  const ground = makeGround(inks, land);
  await breathe();
  const forest = makeForest(inks, land, { sights: sightLines(), hides });
  await breathe();
  const lift = makeLift(inks, land);
  const drag = makeDragLift(inks, land);
  const valley = makeValley(inks, land, !!els.game);
  const things = new Kit(inks);
  /** what lies on the snow */
  const flat = new Kit(inks);
  /** a sign stands on the inside of its bend, a little nearer than the rider */
  const signAt = (p: Place): [number, number] =>
    land.beside(p.x, p.z, -p.side * (p.kind === "stop" ? 2.15 : -0.4), 0.35);
  for (const p of land.places) {
    if (p.kind === "gate") gate(things, flat, land, p.z);
    else if (p.kind !== "stretch") {
      if (p.kind === "stop") pad(flat, land, p.x, p.z, RUN_RIDERS[p.id]?.snow === "ice");
      post(things, flat, land, ...signAt(p));
    }
  }
  /* the last signs stand elsewhere for an upright phone than for a wide window */
  const shapeOf = ({ tall }: Frame): "tall" | "wide" => (tall ? "tall" : "wide");
  const lastPosts = (["wide", "tall"] as const).map((shape) => {
    const [posts, shadows] = [new Kit(inks), new Kit(inks)];
    const { game, more, stretch } = valley.signs[shape];
    post(posts, shadows, land, ...stretch);
    if (els.more) post(posts, shadows, land, ...more);
    if (els.game) post(posts, shadows, land, ...game);
    const holder = new Group();
    holder.add(posts.build(), shadows.build(inks.lying));
    return { shape, holder };
  });
  await breathe();
  const riders = makeRiders(inks, land, way.stop, wake);
  const solid = new Group();
  solid.add(makeMountains(inks, land), ground.group, forest.group, lift.group, drag, valley.group, things.build(), flat.build(inks.lying), lodge.group, ...lastPosts.map((l) => l.holder));
  scene.add(solid, riders.group);

  const stops: Stop[] = [
    { id: "door", at: 0 },
    { id: "notice", at: NOTICE_AT },
    ...land.places.filter((p) => p.kind === "warmup").map((p): Stop => ({ id: p.id, at: way.place(p) })),
    ...levels.flatMap((l) => l.stops.map((id): Stop => ({ id, at: way.stop(id) }))),
    { id: "valley", at: length },
  ];

  function keys(frame: Frame): Key[] {
    const { tall } = frame;
    for (const { shape, holder } of lastPosts) holder.visible = shape === shapeOf(frame);
    const inside = tall ? 62 : 50;
    const see = (eye: readonly [number, number, number], to: readonly [number, number, number], fov = inside): Pose =>
      lookAt(eye, to, fov);
    const list: Key[] = [
      { at: DOOR_AT, pose: { x: 0, y: 1.62, z: 7.6, yaw: 0, pitch: tall ? 1 : 0.6, fov: tall ? 60 : 38.5 } },
      { at: 0.55, pose: { x: 0, y: 1.6, z: 2.4, yaw: 0, pitch: 0, fov: tall ? 62 : 48 } },
      { at: NOTICE_AT, pose: see([-0.75, 1.6, -0.75], [2.1, 1.62, -2.75]) },
      { at: ROOM_AT[0], pose: see([1.1, 1.6, -1], [-1.8, 0.92, tall ? -2.8 : -3.05]) },
      { at: ROOM_AT[1], pose: see([1.05, 1.6, -2.9], [-2.05, 1.5, tall ? -4.6 : -4.85]) },
      { at: ROOM_AT[2], pose: see([-0.85, 1.6, -3.4], [2.1, 1.5, -5.1]) },
      { at: ROOM_AT[3], pose: see([-0.45, 1.6, -4.5], [1.35, 1.35, -7.7]) },
      { at: PENNANT_AT, pose: see([0, 1.62, -3.6], [0, 1.72, -7.8]) },
      { at: EXIT_AT, pose: { x: 0, y: 1.7, z: -7.1, yaw: 0, pitch: -3, fov: tall ? 64 : 54 } },
      { at: SKY_AT, pose: { x: 0, y: 1.9, z: -7.7, yaw: 0, pitch: -5, fov: tall ? 64 : 54 } },
      { at: SKY_AT + 0.4, pose: { x: 0, y: 6.5, z: -11.2, yaw: 0, pitch: -11, fov: tall ? 63 : 52 } },
      ...OVER_AT.map((at) => ({ at, pose: OVER[tall ? "tall" : "wide"] })),
    ];
    const [down, fov] = tall ? [-17.5, 58] : [-25, 42];
    for (const p of land.places) {
      if (p.kind === "stretch") continue;
      const { eye, to } = viewOf(p, tall);
      list.push({ at: way.place(p), pose: { ...lookAt(eye, to, fov), pitch: down } });
    }
    /* the runout: the whole valley first, then up to the hut */
    const { end } = land;
    const y = land.run(end);
    const x = land.path(end);
    list.push(
      tall
        ? { at: length - 1, pose: lookAt([x, y + 11, end + 38], [x + 1.6, y + 1.5, end - 4], 58) }
        : { at: length - 1, pose: lookAt([x + 0.5, y + 8, end + 29], [x + 2.4, y + 1, end - 4], 44) },
      tall
        ? { at: length, pose: lookAt([x + 2.4, y + 8, end + 27], [x + 2.4, y + 3.6, end - 4], 58) }
        : { at: length, pose: lookAt([x + 2.6, y + 5, end + 17], [x + 3.6, y + 2.7, end - 4], 46) },
    );
    return list;
  }

  function pins(frame: Frame): Pin[] {
    const { tall } = frame;
    const last = valley.signs[shapeOf(frame)];
    const v = (p: readonly [number, number, number]): Vector3 => new Vector3(...p);
    const list: Pin[] = [];
    const add = (el: HTMLElement | null | undefined, pin: Omit<Pin, "el">): void => {
      if (el) list.push({ ...pin, el });
    };
    add(els.plaque, { spot: v(SPOTS.plaque), at: 0, show: [0, 0.62], kind: "sheet", wide: PLAQUE });
    add(els.notice, { spot: v(SPOTS.notice), at: NOTICE_AT, show: [0.72, 1.24], kind: "sheet" });
    lodgeStops.forEach((id, i) => {
      const spot = ([SPOTS.gear, SPOTS.protection, SPOTS.rules, SPOTS.emergency] as const)[i];
      const here = way.stop(id);
      add(els.stops.get(id), { spot: v(spot), at: here, show: [here - 0.42, here + 0.42], kind: "tag" });
    });
    add(els.gates.get("lodge"), { spot: v(SPOTS.gate), at: PENNANT_AT, show: [PENNANT_AT - 0.42, EXIT_AT - 0.1], kind: "sheet", wide: PENNANT - 0.12 });
    for (const p of land.places) {
      const here = way.place(p);
      const y = land.run(p.z);
      if (p.kind === "gate") {
        const { low, high, half } = GATE;
        const [x, z] = land.beside(p.x, p.z, 0, 0.12);
        add(els.gates.get(p.id), { spot: new Vector3(x, y + (low + high) / 2 - 0.05, z), at: here, show: [Math.max(SIGNS_AT, here - 3.1), here + 0.42], kind: "sheet", wall: true, wide: half * 2 - 0.3, high: (high - low) * 0.84 });
        continue;
      }
      const el = p.kind === "stop" ? els.stops.get(p.id) : p.kind === "warmup" ? els.warmup : els.stretch;
      /* a phone has room for the last two cards only between their posts */
      if (el) el.dataset.side = p.kind === "stretch" ? (tall ? "left" : "right") : p.side < 0 ? "left" : "right";
      if (p.kind === "stretch") {
        const [x, z] = last.stretch;
        add(el, { spot: new Vector3(x, land.height(x, z) + 1.35, z + 0.09), at: length, show: [length - 1.3, length + 1], kind: "tag" });
        continue;
      }
      const [x, z] = signAt(p);
      add(el, { spot: new Vector3(x, y + SIGN, z + 0.09), at: here, show: [Math.max(SIGNS_AT, here - 3.1), here + 0.62], kind: "tag" });
    }
    for (const [el, [sx, sz]] of [[els.game, last.game], [els.more, last.more]] as const)
      add(el, { spot: new Vector3(sx, land.height(sx, sz) + 1.35, sz + 0.09), at: length, show: [length - 1.3, length + 1], kind: "tag" });
    add(els.hut, { spot: valley.sign, at: length, show: [length - 1.8, length + 1], kind: "sheet", wide: valley.signWide });
    return list;
  }

  const sky = makeSky();
  sky.dress(...DAY_SKY);
  scene.add(sky.mesh);
  let rode = false;
  let haze = DAY_AIR.most;
  let folded = false;

  return {
    scene,
    stops,
    length,
    land,
    keys,
    pins,
    hush: [[0, NOTICE_AT + 0.35], [PENNANT_AT + 0.35, SIGNS_AT], [length - 0.75, length + 1]],
    parts: levels.map((l, i) => {
      if (i < 2) return i ? EXIT_AT + 0.2 : 0.45;
      const gateBefore = land.places.find((p) => p.kind === "gate" && p.id === levels[i - 1].id);
      return gateBefore ? way.place(gateBefore) + 0.3 : way.stop(l.stops[0]);
    }),
    step(view) {
      const { at: here, camera } = view;
      inks.uniforms.uSize.value.set(view.frame.width * dots(), view.frame.height * dots());
      inks.uniforms.uDot.value = dots();
      const fold = foldAt(here);
      inks.uniforms.uFold.value = fold;
      /* clear air for the look down */
      inks.uniforms.uAir.value.z = haze * (1 - 0.6 * fold);
      /* what lies elsewhere than it is drawn cannot be left out by where it lies */
      if (fold > 0 !== folded) {
        folded = fold > 0;
        solid.traverse((o) => (o.frustumCulled = !folded && !lift.moving.includes(o)));
      }
      lodge.open(Math.min(1, Math.max(0, (here - PENNANT_AT) / (EXIT_AT - PENNANT_AT))));
      lodge.group.visible = here < RUN_AT + 1.5;
      forest.see(camera.position.z);
      valley.see(camera.position);
      if (view.moving || !rode) lift.ride((here * 0.9) % 1);
      rode = true;
      return riders.step(view);
    },
    dress(dark) {
      const air = dark ? NIGHT_AIR : DAY_AIR;
      haze = air.most;
      inks.dress(dark ? NIGHT : DAY, air);
      const [top, low] = dark ? NIGHT_SKY : DAY_SKY;
      sky.dress(top, low);
    },
    turn: (goofy) => riders.mirror(goofy),
    mark(done) {
      levels
        .filter((l) => l.id !== "lodge")
        .flatMap((l) => l.stops)
        .forEach((id, i) => ground.mark(i, done.includes(id), i % 2 ? "toe" : "heel"));
    },
    dispose() {
      riders.dispose();
      disposeAll(solid);
      sky.mesh.geometry.dispose();
      inks.dispose();
    },
  };
}

const dots = (): number => Math.min(window.devicePixelRatio || 1, 2);

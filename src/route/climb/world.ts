/** The climbing course's wall as a world to scroll up: the mat, the wall over one's head, the platform on top */
import { Group, Scene, Vector3 } from "three";
import type { BufferGeometry, Material, Mesh } from "three";
import { Inks } from "../ink";
import { Kit } from "../kit";
import { breathe } from "../page";
import { makeSky } from "../sky";
import type { Frame, Pin, RouteWorld, Stop } from "../stage";
import { lookAt } from "../track";
import type { Key } from "../track";
import { FIRST_LOOK, makeClimbers } from "./climbers";
import { makeHall } from "./hall";
import type { Taken } from "./hall";
import { DAY, DAY_AIR, DAY_GLOW, DAY_SKY, NIGHT, NIGHT_AIR, NIGHT_GLOW, NIGHT_SKY, SUN } from "./palette";
import { actOf } from "./poses";
import { board, makeFeet } from "./props";
import type { Spans } from "./spans";
import { FIRST_AT, makeWay } from "./stops";
import type { LevelStops, Spot } from "./stops";
import { reachAt, spot, STRETCHES, TOP } from "./wall";
import type { P3 } from "./wall";

/** the page's own elements that stand in the world */
export interface ClimbElements {
  warmup: HTMLElement | null;
  after: HTMLElement | null;
  /** the way to the skill tree, where the course goes on */
  more: HTMLElement | null;
  /** by lesson */
  stops: ReadonlyMap<string, HTMLElement>;
  /** empty elements that keep other cards off the climber in front, by lesson */
  rooms: ReadonlyMap<string, HTMLElement>;
  /** by level */
  gates: ReadonlyMap<string, HTMLElement>;
}

export interface ClimbWorld extends RouteWorld {
  dress(night: boolean): void;
  /** where along the page each part of the course begins */
  parts: readonly number[];
}

/** where the line of a level's end runs along the wall, and where its words hang: x, v */
interface Gate {
  line?: number;
  at: readonly [number, number];
  /** on an upright phone, nearer to who climbs next */
  tall?: readonly [number, number];
  /** in a low window, where the words are large beside the wall: off the next climber's number */
  low?: readonly [number, number];
}
const GATES: Readonly<Record<string, Gate>> = {
  ground: { at: [-2.75, 3.35], low: [-3.2, 3.35] },
  feet: { line: 5.1, at: [-1.15, 5.5], tall: [0.05, 5.5] },
  holds: { line: 10.95, at: [1.75, 10.6], tall: [-0.35, 10.6] },
  balance: { line: 15.72, at: [-1.35, 15.4], tall: [0, 15.4] },
  steep: { line: 20.06, at: [0.75, 20.44] },
};
/** at a stop, through a wide window: the picture's upright angle, and how steeply the eye looks up */
const WIDE = 62;
const STEEP = (37 * Math.PI) / 180;
/** pixels: a window lower than this is a phone on its side */
const LOW = 500;
/** seen from the mat, these lie behind the large climber or are one */
const HIDDEN: ReadonlySet<string> = new Set([...Object.keys(FIRST_LOOK), "feet-arms", "feet-hips", "holds-route", "holds-shake"]);
const placeOf = (g: Gate, tall: boolean): [number, number] => [...((tall && g.tall) || g.at)] as [number, number];
/** on an upright phone the wall from here up is behind the page's own buttons at first */
const HIGH = STRETCHES[4].v;
/** in front of the first eye: how far the props are from it, and how far apart */
const FEET = {
  wide: { z: 6.3, apart: 0.98, tub: 0.9, shoes: 1 },
  tall: { z: 5.9, apart: 0.42, tub: 0.86, shoes: 0.8 },
} as const;
/** the thick mat they lie on */
const PAD = { wide: 0.5, tall: 0.62 } as const;
/** where the eye and the props are, to the side */
const FIRST_X = { wide: -1.25, tall: -1.95 } as const;

export async function makeClimbWorld(levels: readonly LevelStops[], els: ClimbElements, spans?: Readonly<Record<string, Spans>>): Promise<ClimbWorld> {
  const scene = new Scene();
  const inks = new Inks(DAY, DAY_AIR, SUN);
  const way = makeWay(levels);
  const ids = levels.flatMap((l) => l.stops);
  const spots = ids.map((id) => way.spots.get(id)!);
  const taken: Taken[] = [
    ...spots.filter((s) => s.on === "wall").map((s): Taken => [s.x, s.v, 0.75, 2.7]),
    /* the quiet side, where a wide window has its title */
    [-6.9, 0.4, 2.4, 9.6],
    /* two of the lessons on the mat have holds on the wall, and the jump has its boulders */
    ...["ground-map", "ground-down"].flatMap((id): Taken[] => (way.spots.has(id) ? [[way.spots.get(id)!.x, 0, 0.75, 3.1]] : [])),
    ...["top-dyno"].flatMap((id): Taken[] => (way.spots.has(id) ? [[way.spots.get(id)!.x, way.spots.get(id)!.v - 0.4, 2.4, 1.7]] : [])),
    ...Object.values(GATES).map(({ at: [x, v] }): Taken => [x, v - 0.4, 1.5, 0.8]),
  ];
  const hall = await makeHall(inks, taken, Object.values(GATES).flatMap((g) => g.line ?? []));
  await breathe();
  const people = await makeClimbers(inks, spots, way, spans);
  await breathe();
  const feet = { wide: makeFeet(inks, FEET.wide), tall: makeFeet(inks, FEET.tall) };
  for (const shape of ["wide", "tall"] as const) {
    const pad = new Kit(inks);
    pad.box([-7, -PAD[shape], -0.6], [7, 0, 0.5], { all: "mat", width: 0.02 });
    feet[shape].add(pad.build());
    feet[shape].position.set(FIRST_X[shape], PAD[shape], FEET[shape].z);
  }
  await breathe();
  const top = new Kit(inks);
  const hang = way.spots.get("top-fingerboard");
  const plank = actOf("top-fingerboard", 0);
  if (hang && plank) top.at(hang.at, () => board(top, plank.place(0, 2.22), plank.angle(2.22)));
  const solid = new Group();
  solid.add(hall.group, people.group, feet.wide, feet.tall, top.build());
  const sky = makeSky();
  await breathe();
  scene.add(sky.mesh, hall.glow, solid);

  /** the middle of a climber */
  const middle = (s: Spot): P3 =>
    s.on === "wall" ? spot(s.x, Math.min(TOP.v - 0.01, s.v + 1.35), 0.3) : [s.at[0], s.at[1] + (s.id === "top-recovery" ? 0.3 : 1.05), s.at[2] + (s.on === "mat" ? 0.7 : 0.3)];

  function viewOf(s: Spot, next: Spot | undefined, { tall, height }: Frame): Key["pose"] {
    /* on a short phone the sign takes more of the picture, so the eye leaves more room under the feet */
    const short = tall ? Math.min(0.34, Math.max(0, (800 - height) / 470)) : 0;
    const [x, y, z] = middle(s);
    const nx = next && next.on === s.on ? next.x : x;
    if (s.on === "mat") {
      const aside = (nx - x) * 0.22;
      return tall ? lookAt([x + aside + 0.1, 0.72, z + 3.5], [x + aside, 1.22 - short, z], 62) : lookAt([x + aside + 0.4, 0.7, z + 2.75], [x + aside, 1.32, z], 58);
    }
    if (s.on === "top") return tall ? lookAt([x + 0.5, y + 0.25, z + 4.4], [x, y + 0.35 - short, z], 60) : lookAt([x + 1, y + 0.3, z + 4], [x + 0.35, y + 0.4, z], 50);
    if (s.id === "top-dyno") return tall ? lookAt([x + 0.1, y - 2.5, z + 2.7], [x + 0.16, y + 0.5, z], 68) : lookAt([x + 0.05, y - 1.6, z + 1.6], [x + 0.12, y + 0.34, z], 66);
    const room = people.rooms.get(s.id);
    if (!tall && room) {
      /* near enough for the climber to take more than half of the picture; at the ends of their lesson a hand may just leave it */
      const far = Math.max(room.still / 0.68, room.whole / 1.18) / 2 / Math.tan((WIDE * Math.PI) / 360);
      const { x: mx, y: my, z: mz } = room.middle;
      const wish = my - far * Math.sin(STEEP);
      const low = Math.max(0.64, wish);
      const out = Math.max(mz + Math.sqrt(Math.max(0.6, far ** 2 - (my - low) ** 2)), reachAt(low) + 1.25);
      const aside = (nx - x) * 0.13;
      return lookAt([mx - aside, low, out], [mx + aside, my + 0.03, mz], WIDE);
    }
    const wish = y - 2.35;
    const low = Math.max(0.7, wish);
    /* over the mat the eye cannot go lower, so it looks up less: the feet and the sign stay in the picture */
    const less = (low - wish) * 0.42;
    return lookAt([x + (nx - x) * 0.1, low, Math.max(z, reachAt(low)) + 3.15], [x + (nx - x) * 0.2, y + 0.55 - less - short, z], 64);
  }

  const stops: Stop[] = [{ id: "foot", at: 0 }, ...ids.map((id): Stop => ({ id, at: way.stop(id) })), { id: "top", at: way.length }];

  function keys(frame: Frame): Key[] {
    const { tall } = frame;
    const list: Key[] = [
      tall
        ? { at: 0, pose: { x: FIRST_X.tall, y: 0.72, z: 7.55, yaw: 0, pitch: 39, fov: 95 } }
        : { at: 0, pose: { x: FIRST_X.wide, y: 0.72, z: 7.55, yaw: 0, pitch: 39, fov: 96 } },
      tall
        ? { at: 0.4, pose: { x: 0, y: 0.98, z: 6.9, yaw: 0, pitch: 31, fov: 82 } }
        : { at: 0.4, pose: { x: 0.6, y: 0.98, z: 6.9, yaw: 0, pitch: 34, fov: 84 } },
    ];
    spots.forEach((s, i) => list.push({ at: way.stop(s.id), pose: viewOf(s, spots[i + 1], frame) }));
    for (const { id } of levels) {
      const g = GATES[id];
      if (!g) continue;
      const [x, y, z] = spot(...placeOf(g, tall));
      const low = Math.max(0.9, y - 1.9);
      list.push({ at: way.gate(id), pose: lookAt([x * 0.9, low, Math.max(z, reachAt(low)) + (tall ? 4.4 : 4)], [x * (tall ? 1 : 0.85), y + 0.75, z], tall ? 62 : 56) });
    }
    /* the last look: the platform, and under its edge the whole way up */
    const { y, z } = TOP;
    list.push(
      { at: way.gate("top"), pose: tall ? lookAt([0.5, y + 1.6, z + 6.4], [0.3, y + 1.5, z - 2], 62) : lookAt([0.6, y + 1.5, z + 5.2], [0.4, y + 1.35, z - 2], 52) },
      { at: way.length, pose: tall ? lookAt([0.6, y + 5.4, z + 9.4], [0.3, y - 2.6, z - 1], 66) : lookAt([0.8, y + 4.8, z + 8.6], [0.3, y - 1.9, z - 1], 60) },
    );
    return list.sort((a, b) => a.at - b.at);
  }

  function pins({ tall, height }: Frame): Pin[] {
    const list: Pin[] = [];
    const v = (p: P3): Vector3 => new Vector3(...p);
    spots.forEach((s, i) => {
      const el = els.stops.get(s.id);
      if (!el) return;
      const at = way.stop(s.id);
      const next = spots[i + 1];
      /* the sign stands on the side one comes from, so it never lies over the next climber */
      const side = next && next.on === s.on ? Math.sign(s.x - next.x) || 1 : s.x > 0 ? 1 : -1;
      el.dataset.side = side < 0 ? "left" : "right";
      const [x, y, z] = middle(s);
      const from = s.on === "mat" ? 0.55 : s.on === "top" ? at - 1.25 : HIDDEN.has(s.id) || (tall && s.v >= HIGH) ? 0.8 : 0;
      const place: P3 = tall
        ? s.on === "wall" ? spot(s.x + side * 0.2, s.v + 0.12, 0.25) : [x + side * 0.1, s.at[1] - (s.id === "top-recovery" ? 0.66 : 0.02), z + 0.2]
        : s.on === "wall" ? spot(s.x + side * 0.8, s.v + 2, 0.1) : [x + side * 0.85, s.on === "mat" ? 2.05 : y + 0.25, z];
      list.push({ el, spot: v(place), at, show: [from, at + 0.55], kind: "tag" });
      /* room for the climber one looks at: no other sign's card lies over them */
      const own = els.rooms.get(s.id);
      const body: P3 = s.on === "wall" ? spot(s.x, s.v + 1.5, 0.3) : [x, y + 0.1, z];
      if (own) list.push({ el: own, spot: v(body), at, show: [at - 0.45, at + 0.45], kind: "sheet", wide: 0.95, high: tall ? 1.6 : 1.9 });
    });
    for (const [id, el] of els.gates) {
      const g = GATES[id];
      const at = way.gate(id);
      const low = !tall && height < LOW;
      const place: P3 = g ? spot(...((low && g.low) || placeOf(g, tall)), 0.12) : [low ? -1.1 : -0.4, TOP.y + 2.35, TOP.z - 2.4];
      /* the last one hangs farther off than the others: in a low window it is wider instead of higher */
      list.push({ el, spot: v(place), at, show: [at - (g ? 0.52 : 0.34), at + (g ? 0.31 : 0.5)], kind: "sheet", wide: tall ? 2.05 : low && !g ? 4.8 : 2.9 });
    }
    const warm = way.spots.get("ground-warmup");
    if (els.warmup && warm) {
      const at = way.gate("ground");
      const x = !tall && height < LOW ? -3.2 : -2.75;
      list.push({ el: els.warmup, spot: v(spot(x, tall ? 4.62 : 4.45, 0.1)), at, show: [at - 0.35, at + 0.35], kind: "sheet", over: els.gates.get("ground") });
    }
    if (els.after) list.push({ el: els.after, spot: v([0.3, TOP.y + (tall ? 3.3 : 2.9), TOP.z - 2]), at: way.length, show: [way.length - 0.42, way.length + 1], kind: "sheet" });
    if (els.more) list.push({ el: els.more, spot: v(tall ? spot(-1.7, 0.1, 1) : spot(-6.6, 5, 0.3)), at: way.length, show: [way.length - 0.42, way.length + 1], kind: "sheet" });
    return list;
  }

  const dots = (): number => Math.min(window.devicePixelRatio || 1, 2);
  return {
    scene,
    stops,
    length: way.length,
    keys,
    pins,
    parts: levels.map((_, i) => (i ? way.gate(levels[i - 1].id) + 0.3 : FIRST_AT - 0.45)),
    step(view) {
      inks.uniforms.uSize.value.set(view.frame.width * dots(), view.frame.height * dots());
      inks.uniforms.uDot.value = dots();
      hall.light(view.at > 3);
      /* what lies at one's feet stays behind on the mat, and is there again when one looks down from the top */
      const near = view.at < 2 || view.at > way.gate("top");
      feet.wide.visible = near && !view.frame.tall;
      feet.tall.visible = near && view.frame.tall;
      return people.step(view);
    },
    dress(night) {
      inks.dress(night ? NIGHT : DAY, night ? NIGHT_AIR : DAY_AIR);
      const [top, low] = night ? NIGHT_SKY : DAY_SKY;
      sky.dress(top, low);
      hall.shine(night ? NIGHT_GLOW : DAY_GLOW);
    },
    dispose() {
      people.dispose();
      hall.dispose();
      solid.traverse((o) => (o as Mesh<BufferGeometry, Material>).geometry?.dispose());
      sky.mesh.geometry.dispose();
      inks.dispose();
    },
  };
}

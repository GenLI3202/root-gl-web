/**
 * The three boards as solids, each leaning as far as it does, with the holds, lights and numbers of
 * one problem on it and somebody who climbs; and the hall they stand in.
 */
import { FrontSide, Group, Mesh, ShaderMaterial, Vector3 } from "three";
import type { BufferGeometry, Object3D } from "three";
import { GRIDS } from "@/data/boards/geometry";
import type { Grid } from "@/data/boards/geometry";
import type { BoardId, Limb, Role } from "@/data/boards/types";
import { LINKS } from "@/route/climb/climber-core.js";
import { makeBody } from "@/route/climb/body";
import { placedAt } from "@/data/boards/models";
import { hangHold } from "./hang";
import { DAY, NIGHT, SUN } from "@/route/climb/palette";
import type { Inks, Paint, Palette } from "@/route/ink";
import { Kit, oval, withRim } from "@/route/kit";
import type { P2, P3 } from "@/route/kit";
import { barsOf, endOf, restAt } from "./climb";
import type { Climb } from "./climb";
import { LIGHT, at as placeOf } from "./marks";

const flat = (c: string): Paint => ({ tones: [c, c, c] });
/** what the holds are made of: the side that faces up, the face, the side below. On a leaning board the face itself gets no light from above */
const stuff = (up: string, face: string, below: string): Paint => ({ tones: [up, face, below], steps: [0.25, -0.22] });
const DAY_MORE: Palette = {
  start: flat("#12894a"), hand: flat("#1f6fe0"), foot: flat("#c27c00"), finish: flat("#d81f45"),
  kilter: flat("#f3b27e"), tension: flat("#b9a4f4"), moon: flat("#8fc6ee"),
  back: flat("#fdf0dc"), glass: flat("#cfe9fc"),
  floor: { tones: ["#a48fee", "#9a86e2", "#7f69cc"], steps: [0.6, 0.3] },
  yellow: stuff("#ffe27a", "#f6c640", "#c98f1e"), white: stuff("#ffffff", "#f8f6fa", "#cdc8d5"), black: stuff("#75689a", "#473c66", "#2a2142"),
  birch: stuff("#fbdcab", "#ecc083", "#c8904d"), pale: stuff("#fdeadb", "#efd0b6", "#cfa283"), resin: stuff("#a9b4cc", "#8d99b6", "#65708f"), gloss: stuff("#4f5d7c", "#343e5b", "#20283f"), grip: stuff("#f4f2f8", "#d3d0dd", "#9d99ae"),
};
const NIGHT_MORE: Palette = {
  ...DAY_MORE,
  start: flat("#0fa45a"), hand: flat("#2a7cf2"), foot: flat("#d98a00"), finish: flat("#e8294f"),
  kilter: flat("#8a5a4c"), tension: flat("#5a4797"), moon: flat("#3b5c92"),
  back: flat("#3a2c66"), glass: flat("#23285e"),
  floor: { tones: ["#4c3c8a", "#3e3076", "#2a1f55"], steps: [0.6, 0.3] },
};
/** of the wall's own colours only as many as the paint box holds */
const USED = ["line", "seam", "dot", "wall", "shade", "plain", "skin", "hair", "coat", "leg", "shoe", "sole", "bag", "collar", "mouth", "belt", "chalk", "beam"];
const only = (all: Palette): Palette => Object.fromEntries(USED.map((name) => [name, all[name]]));
export const HALL_DAY: Palette = { ...only(DAY), ...DAY_MORE };
export const HALL_NIGHT: Palette = { ...only(NIGHT), ...NIGHT_MORE };
/** straight on, the shadow only sets the body off from the wood */
export const PALE = { day: { shade: flat("#f6e2c4") }, night: { shade: flat("#dac098") } } as const;

const PEN = 0.02;
const rad = (degrees: number): number => (degrees * Math.PI) / 180;

/** along a board, in metres in its own room: x right, y up, z out of the wall; from centimetres on the wood */
function placer(grid: Grid, angle: number): (u: number, v: number, off?: number) => P3 {
  const a = rad(angle);
  return (u, v, off = 0) => {
    if (v < grid.kick) return [u / 100, v / 100, off / 100];
    const d = v - grid.kick;
    return [u / 100, (grid.kick + Math.cos(a) * d - Math.sin(a) * off) / 100, (Math.sin(a) * d + Math.cos(a) * off) / 100];
  };
}

/** a flat band between two outlines of as many corners */
function band(kit: Kit, outer: readonly P2[], inner: readonly P2[], ink: string): void {
  outer.forEach((p, i) => {
    const j = (i + 1) % outer.length;
    kit.face([[...inner[i], 0], [...p, 0], [...outer[j], 0], [...inner[j], 0]], [ink, 3]);
  });
}
const round = (r: number): P2[] => oval(0, 0, r / 100, r / 100, 36);
const square = (r: number): P2[] => [[-r, -r], [r, -r], [r, r], [-r, r]].map(([x, y]): P2 => [x / 100, y / 100]);
const wedge = (r: number): P2[] => [[-r, -r * 0.72], [r, -r * 0.72], [0, r]].map(([x, y]): P2 => [x / 100, y / 100]);

function light(kit: Kit, role: Role): void {
  const { outer, inner } = LIGHT;
  if (role === "finish") return band(kit, square(outer), square(inner), role);
  if (role === "foot") return band(kit, wedge(outer * 1.12), wedge(inner * 0.72), role);
  if (role !== "start") return band(kit, round(outer), round(inner), role);
  for (const [a, b] of LIGHT.start) band(kit, round(b), round(a), role);
}

const free = (group: Object3D): void =>
  group.traverse((o) => {
    (o as Mesh).geometry?.dispose();
  });

export interface Board {
  id: BoardId;
  group: Group;
  climber: Group;
  /** metres: half its width, its height, how far its top hangs over */
  size: { half: number; high: number; deep: number };
  climb: Climb;
  lights: Object3D[];
  /** its closed sides: from straight on only their feet would stick out below */
  sides: Group;
  show(climb: Climb): void;
  pose(t: number): void;
  /** the shadow: straight behind the body for an eye straight in front, or as the hall's light throws it */
  shadow(straight: boolean): void;
  /** hangs about in the middle of it, so that one sees from afar how large it is */
  hang(): void;
  /** a place on the wood in the hall's room, `off` centimetres in front of it; moved aside along the wood by `du`, `dv` */
  spot(place: string, off?: number, du?: number, dv?: number): Vector3;
  /** where a hand or foot is in the posture last shown, in the hall's room */
  end(limb: Limb): Vector3;
  /** the body in the posture last shown, as bars in the hall's room, metres */
  body(): { a: Vector3; b: Vector3; r: number }[];
  /** the way out of the wood, in the hall's room */
  normal(): Vector3;
}

export function makeBoard(id: BoardId, inks: Inks, first: Climb): Board {
  const grid = GRIDS[id];
  const { angle } = first.problem;
  const put = placer(grid, angle);
  const a = rad(angle);
  const group = new Group();
  const [, high, deep] = put(0, grid.kick + grid.long);
  const { front, sides } = frame(id, inks, grid, angle);
  group.add(front, sides);

  const paint = { inks, rim: inks.rim("line", 0.013, 2.6), shade: "shade" };
  /* no wider than it has to be: the line lies outside the hold and makes it look larger */
  const holdRim = inks.rim("line", 0.006, 2);
  const out = new Vector3(0, -Math.sin(a), Math.cos(a));
  const kick = grid.kick / 100;
  const slanting = SUN.clone().addScaledVector(out, 0.7).normalize();
  const sun = slanting.clone();
  /* the shadow's plane goes through the foot of the leaning part; below it the shadow lies on the upright strip, and it ends where the board does */
  const within = (points: Float32Array): void => {
    const [wide, long] = [grid.half / 100 - 0.01, grid.long / 100 - 0.01];
    for (let i = 0; i < points.length; i += 3) {
      points[i] = Math.max(-wide, Math.min(wide, points[i]));
      const along = points[i + 1] * Math.cos(a) + points[i + 2] * Math.sin(a);
      if (along < 0) {
        points[i + 1] = Math.max(0.01 - kick, along);
        points[i + 2] = 0.012;
      } else if (along > long) {
        points[i + 1] -= (along - long) * Math.cos(a);
        points[i + 2] -= (along - long) * Math.sin(a);
      }
    }
  };
  const climber = makeBody(paint, { normal: out, sun, within });
  climber.group.position.y = kick;
  group.add(climber.group);
  const lowered = (bones: Float32Array): Float32Array => {
    const links = LINKS.length * 8;
    return bones.map((v, i) => (i < links ? (i % 8 === 1 || i % 8 === 4 ? v - kick : v) : i < links + 15 && (i - links) % 3 === 1 ? v - kick : v));
  };

  let hung = new Group();
  let bones = first.act.at(0).bones;
  const board: Board = {
    id,
    group,
    climber: climber.group,
    size: { half: grid.half / 100, high, deep },
    climb: first,
    lights: [],
    sides,
    show(climb) {
      group.remove(hung);
      free(hung);
      board.climb = climb;
      hung = new Group();
      const [shell, lumps, thin] = [new Kit(inks), new Kit(inks), new Kit(inks)];
      for (const place of Object.keys(climb.problem.holds)) {
        const [u, v] = placeOf(grid, place);
        const placed = placedAt(id, place);
        if (!placed) throw new Error(`${id}: no hold at ${place}`);
        const turn: P3 = [0, v < grid.kick ? 0 : angle, placed.turn];
        const make = (): void => hangHold(shell, lumps, thin, placed, climb.order.has(place));
        [shell, lumps, thin].reduce<() => void>((inner, kit) => () => kit.at(put(u, v), inner, turn), make)();
      }
      board.lights = Object.entries(climb.problem.holds)
        .map(([place, { role }]) => ({ role, at: placeOf(grid, place) }))
        .sort((p, q) => p.at[1] - q.at[1])
        .map(({ role, at: [u, v] }) => {
          const kit = new Kit(inks);
          light(kit, role);
          const one = kit.build();
          one.position.set(...put(u, v, 1));
          one.rotation.x = v < grid.kick ? 0 : a;
          return one;
        });
      const round: BufferGeometry = shell.surfaceGeometry();
      hung.add(new Mesh(lumps.surfaceGeometry(), inks.surface), withRim(round, holdRim), thin.build(), ...board.lights);
      round.dispose();
      group.add(hung);
      board.pose(restAt(climb, 0));
    },
    pose(t) {
      bones = board.climb.act.at(t).bones;
      climber.pose(lowered(bones));
    },
    shadow(straight) {
      sun.copy(straight ? out : slanting);
      climber.pose(lowered(bones));
    },
    hang: () => board.pose(restAt(board.climb, Math.min(3, board.climb.plan.steps.length))),
    spot(place, off = 2, du = 0, dv = 0) {
      const [u, v] = placeOf(grid, place);
      const low = v < grid.kick;
      const [x, y, z] = put(u, v, off);
      const p = new Vector3(x + du / 100, y + ((low ? 1 : Math.cos(a)) * dv) / 100, z + ((low ? 0 : Math.sin(a)) * dv) / 100);
      return group.localToWorld(p);
    },
    end: (limb) => group.localToWorld(new Vector3(...endOf(bones, limb))),
    body: () => barsOf(bones).map(({ a, b, r }) => ({ a: group.localToWorld(new Vector3(...a)), b: group.localToWorld(new Vector3(...b)), r })),
    normal: () => out.clone().transformDirection(group.matrixWorld),
  };
  board.show(first);
  return board;
}

/** the empty board, its sides closed so that one sees how far it leans */
function frame(id: BoardId, inks: Inks, grid: Grid, angle: number): { front: Group; sides: Group } {
  const kit = new Kit(inks);
  const closed = new Kit(inks);
  const put = placer(grid, angle);
  const top = grid.kick + grid.long;
  const h = grid.half;
  const back = -1.15;
  kit.face([put(-h, 0), put(h, 0), put(h, grid.kick - 0.01), put(-h, grid.kick - 0.01)], ["wall", 1]);
  kit.face([put(-h, grid.kick), put(h, grid.kick), put(h, top), put(-h, top)], ["wall", 0]);
  for (let v = grid.kick + 122; v < top - 8; v += 122) kit.line(put(-h, v, 0.3), put(h, v, 0.3), "seam", 0.01);
  for (const [u, v] of grid.dots) kit.at(put(u, v, 0.35), () => kit.cut(oval(0, 0, 0.011, 0.011, 6), 0, ["dot", 0], "dot", ""), [0, v < grid.kick ? 0 : angle, 0]);
  const [, ty, tz] = put(0, top);
  for (const s of [-1, 1]) {
    const side: P2[] = [[0, 0], [0, grid.kick / 100], [tz, ty], [tz - 0.06, ty + 0.05], [back, ty + 0.05], [back, 0]];
    closed.at([(s * h) / 100, 0, 0], () => closed.cut(side, 0, [id, 0], id, "line", PEN), [-90, 0, 0]);
  }
  kit.face([[-h / 100, ty + 0.05, tz - 0.06], [h / 100, ty + 0.05, tz - 0.06], [h / 100, ty + 0.05, back], [-h / 100, ty + 0.05, back]], [id, 0]);
  const edges: readonly (readonly [P3, P3])[] = [
    [put(-h, 0), put(h, 0)], [put(-h, grid.kick), put(h, grid.kick)], [put(-h, top), put(h, top)],
    ...[-h, h].flatMap((u): [P3, P3][] => [[put(u, 0), put(u, grid.kick)], [put(u, grid.kick), put(u, top)]]),
  ];
  for (const [p, q] of edges) kit.line(p, q, "line", PEN);
  return { front: kit.build(), sides: closed.build() };
}

/** the hall: its floor is there only from above, for an eye that looks straight at a leaning board is below it */
export function makeRoom(inks: Inks): { room: Group; joints: Group; dispose(): void } {
  const kit = new Kit(inks);
  const floor = new Kit(inks);
  const lines = new Kit(inks);
  const [x0, x1, z0, z1] = [-24, 24, -1.6, 22];
  floor.face([[x0, 0, z1], [x1, 0, z1], [x1, 0, z0], [x0, 0, z0]], ["floor", 1]);
  for (let z = 1.6; z < z1; z += 2.4) lines.line([x0, 0.004, z], [x1, 0.004, z], "line", PEN);
  for (let x = x0; x <= x1; x += 2.6) lines.line([x, 0.004, z0], [x, 0.004, z1], "line", PEN);
  kit.face([[x0, -9, z0], [x1, -9, z0], [x1, 14, z0], [x0, 14, z0]], ["back", 0]);
  for (let y = 1.22; y < 5.4; y += 1.22) kit.line([x0, y, z0 + 0.01], [x1, y, z0 + 0.01], "seam", 0.012);
  for (let x = x0 + 1.4; x < x1; x += 2.44) kit.line([x, 0, z0 + 0.01], [x, 5.2, z0 + 0.01], "seam", 0.012);
  kit.box([x0, 5.1, z0], [x1, 5.25, z0 + 0.12], { all: "beam", width: PEN });
  for (let x = x0 + 0.2; x < x1 - 1; x += 2.44) {
    kit.face([[x + 0.1, 5.25, z0 + 0.02], [x + 2.34, 5.25, z0 + 0.02], [x + 2.34, 12, z0 + 0.02], [x + 0.1, 12, z0 + 0.02]], ["glass", 3]);
    kit.box([x - 0.1, 5.2, z0], [x + 0.1, 12, z0 + 0.14], { all: "beam", width: PEN });
  }
  const above = new ShaderMaterial({ uniforms: inks.uniforms, vertexShader: inks.surface.vertexShader, fragmentShader: inks.surface.fragmentShader, side: FrontSide });
  const room = kit.build();
  const joints = lines.build();
  room.add(floor.build(above), joints);
  return { room, joints, dispose: () => above.dispose() };
}

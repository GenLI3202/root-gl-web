/** Plain shapes in the place of models that have not been baked or did not come */
import type { Model, ModelPack } from "../../models/load";
import { Geo, MAT, SURFACE } from "../kit";
import { C, rgb } from "../palette";
import { STONE } from "./bore";
import { BORE } from "./way";

const ORANGE = rgb("#e07a34");

function gate(): Geo {
  const geo = new Geo();
  const stone = { mat: MAT.rock, surface: SURFACE.granite, jitter: 0.04 } as const;
  for (let row = 0; row < 11; row += 1) {
    for (let n = -5; n <= 5; n += 1) {
      const x = (n + (row % 2) * 0.5) * 0.9;
      const y = row * 0.55 - 0.3;
      if (Math.abs(x) > 4.7 || Math.hypot(x, Math.max(0, y - BORE.upright)) < BORE.half + 0.5) continue;
      geo.box(0.86, 0.52, 0.7, {
        ...stone,
        at: [x, y, -0.4],
        color: (n + row) % 3 ? STONE.warm : STONE.grey,
      });
    }
  }
  for (let i = 0; i <= 12; i += 1) {
    const a = (i / 12) * Math.PI;
    const r = BORE.half + 0.3;
    geo.box(0.62, 0.6, 1.1, {
      ...stone,
      at: [Math.cos(a) * r, BORE.upright + Math.sin(a) * r, -0.35],
      rot: [0, 0, a],
      color: STONE.pale,
    });
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i += 1) {
      geo.box(0.6, 0.55, 1.1, {
        ...stone,
        at: [side * (BORE.half + 0.3), i * 0.55 - 0.1, -0.35],
        color: STONE.pale,
      });
    }
  }
  return geo;
}

function wall(seed: number): Geo {
  const geo = new Geo();
  for (let row = 0; row < 5; row += 1) {
    const many = row === 4 ? 3 : 4;
    for (let i = 0; i < many; i += 1) {
      const wide = 2.1 / many;
      geo.box(wide * 0.97, row === 4 ? 0.5 : 0.62, 0.5, {
        at: [-1.05 + wide * (i + 0.5), row * 0.62 - 2.1 + (row === 4 ? 0.02 : 0), 0.03 * Math.sin(i * 7 + seed)],
        color: [STONE.warm, STONE.grey, STONE.pale][(i + row + seed) % 3],
        mat: MAT.rock,
        surface: SURFACE.granite,
        jitter: 0.07,
        jitterFreq: 2 + seed,
      });
    }
  }
  return geo;
}

function hut(): Geo {
  const geo = new Geo();
  const board = { mat: MAT.wood, surface: SURFACE.plank, color: rgb("#a5713f") } as const;
  for (const side of [-1, 1]) {
    geo.box(2.8, 3, 0.2, { ...board, at: [side * 3.2, 1.5, -0.1] });
    geo.box(0.2, 3, 7.8, { ...board, at: [side * 4.5, 1.5, -3.9] });
    geo.box(3.6, 3, 0.2, { ...board, at: [side * 2.75, 1.5, -7.7] });
    geo.box(5.3, 0.6, 9.4, {
      at: [side * 2.4, 4.1, -3.6],
      rot: [0, 0, -side * 0.32],
      color: C.snow,
      mat: MAT.snow,
      surface: SURFACE.snow,
    });
    geo.box(0.14, 2.45, 0.24, {
      at: [side * 1.87, 1.22, 0],
      color: ORANGE,
      mat: MAT.wood,
      surface: SURFACE.plank,
    });
    geo.box(1.7, 2.4, 0.08, {
      at: [side * 2.5, 1.2, 0.75],
      rot: [0, -side * 1.1, 0],
      color: ORANGE,
      mat: MAT.wood,
      surface: SURFACE.plank,
    });
  }
  geo.box(9, 1.6, 0.2, { ...board, at: [0, 3.2, -0.1] });
  geo.box(9, 1.2, 0.2, { ...board, at: [0, 2.9, -7.7] });
  geo.box(9, 0.3, 7.8, { ...board, at: [0, -0.15, -3.9] });
  geo.box(3.9, 0.24, 0.3, { at: [0, 2.57, 0.02], color: ORANGE, mat: MAT.wood, surface: SURFACE.plank });
  return geo;
}

const BUILDERS: Readonly<Record<string, () => Geo>> = {
  "pass-gate": gate,
  "pass-lantern": () =>
    new Geo().box(0.18, 0.3, 0.18, { at: [0, 0, 0.25], color: C.glass, mat: MAT.glow, glow: 1 }),
  "pass-wall-a": () => wall(1),
  "pass-wall-b": () => wall(2),
  "pass-stone": () =>
    new Geo()
      .box(0.55, 0.9, 0.2, { at: [0, 0.15, 0], color: C.stoneLight, mat: MAT.rock, surface: SURFACE.granite })
      .cyl(0.275, 0.275, 0.2, {
        at: [0, 0.6, 0],
        rot: [Math.PI / 2, 0, 0],
        color: C.stoneLight,
        mat: MAT.rock,
        surface: SURFACE.granite,
        seg: 18,
      }),
  "pass-hut": hut,
  "pass-board-a": () => board(rgb("#efe4cd")),
  "pass-board-b": () => board(rgb("#d86a55")),
};

function board(color: readonly [number, number, number]): Geo {
  return new Geo().box(0.3, 1.55, 0.03, { at: [0, 0.78, -0.1], rot: [-0.14, 0, 0], color, mat: MAT.accent });
}

export function buildStandIns(names: readonly string[]): ModelPack {
  return new Map(
    names.map((name): [string, Model] => {
      const geometry = BUILDERS[name]().build();
      const part = { name, geometry, pivot: [0, 0, 0] as const };
      return [name, { name, geometry, parts: new Map([[name, part]]), anchors: {} }];
    })
  );
}

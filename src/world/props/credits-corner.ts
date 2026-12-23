/**
 * What hangs and stands about the credits board on the cabin's back wall: the two hands the valley
 * is drawn in, a pencil sheet and an ink sheet, a little mountain painted on the board between
 * them, and under it a shelf with the tools and a first model of the valley. A lantern over it
 * burns after dark. Its frame: the ground at the wall's face below the board's middle, +z out of
 * the wall, x to the right.
 */
import { Geo, MAT, SURFACE } from "../kit";
import type { PartOptions, Vec3 } from "../kit";
import { C, FIGURE, LAPIERRE, mix } from "../palette";
import type { RGB } from "../palette";

type Outline = readonly (readonly [number, number])[];

/** Height of the board's middle, and how far its face stands out from the wall */
const BOARD = { y: 1.62, face: 0.068 } as const;
const SHELF = { top: 1.27, half: 0.74, deep: 0.25 } as const;
/** Where the light over the board burns */
export const CREDITS_LANTERN: Vec3 = [0, 2.13, 0.36];

/** Flat colour laid on paper or wood: each coat stands a hair over the one before */
const COAT = 0.004;
const flat = (color: RGB): PartOptions => ({ color, mat: MAT.hard, flat: true });
const wood = (color: RGB): PartOptions => ({ color, mat: MAT.wood, surface: SURFACE.plank, flat: true });

const PENCILS: readonly RGB[] = [
  LAPIERRE, C.larch, C.spruce, C.azurite, C.holdViolet, C.hoopOrange, C.blossomDeep, C.book,
];

/** A mountain with its snow, painted over the lines burnt into the board */
function paintedBoard(geo: Geo): void {
  const paint = (outline: Outline, coat: number, color: RGB): void => {
    geo.prism(outline, COAT, { ...flat(color), at: [0, BOARD.y, BOARD.face + coat * COAT] });
  };
  paint([[-0.12, 0.05], [0.12, 0.05], [0.045, 0.148], [0.02, 0.116], [-0.02, 0.168]], 1, C.rockAlp);
  paint([[-0.058, 0.121], [-0.02, 0.168], [0.004, 0.137], [-0.012, 0.126], [-0.03, 0.134]], 2, C.snow);
  paint([[0.026, 0.123], [0.045, 0.148], [0.068, 0.118], [0.046, 0.124]], 2, C.snow);
  for (const [x, tall] of [[-0.15, 0.07], [-0.185, 0.052], [0.155, 0.062]] as const) {
    paint([[x - 0.02, 0.046], [x + 0.02, 0.046], [x, 0.046 + tall]], 1, C.spruce);
  }
  paint([[0.215, -0.16], [0.275, -0.158], [0.273, -0.1], [0.217, -0.098]], 1, C.pavilionWood);
  for (const x of [0.232, 0.246, 0.26]) {
    paint([[x - 0.004, -0.147], [x + 0.004, -0.147], [x + 0.004, -0.112], [x - 0.004, -0.112]], 2, C.white);
  }
}

type Lay = (outline: Outline, coat: number, color: RGB) => void;

/** A sheet of paper with a picture on it, held by two pins */
function sheet(geo: Geo, at: Vec3, turn: number, wide: number, tall: number, draw: (lay: Lay) => void): void {
  const lay: Lay = (outline, coat, color) => {
    geo.prism(outline, COAT, { ...flat(color), at: [0, 0, 0.004 + coat * COAT] });
  };
  geo.group({ at, rot: [0, 0, turn] }, () => {
    geo.box(wide, tall, 0.006, flat(C.white));
    draw(lay);
    for (const side of [-1, 1]) {
      geo.ball(0.011, { ...flat(LAPIERRE), at: [side * (wide / 2 - 0.03), tall / 2 - 0.022, 0.014], smooth: true });
    }
  });
}

/** The west bank in coloured pencil: sky, peaks, a hill in autumn, the lake */
function pencilSheet(geo: Geo): void {
  sheet(geo, [-0.67, 1.75, 0.062], 0.05, 0.5, 0.36, (lay) => {
    lay([[-0.22, -0.15], [0.22, -0.15], [0.22, 0.14], [-0.22, 0.14]], 1, mix(C.glassCold, C.white, 0.35));
    lay([[-0.22, 0], [0.2, 0], [0.09, 0.075], [0.03, 0.045], [-0.07, 0.118], [-0.15, 0.05], [-0.22, 0.075]], 2, C.rockAlp);
    lay([[-0.104, 0.09], [-0.07, 0.118], [-0.035, 0.085], [-0.06, 0.078], [-0.08, 0.088]], 3, C.snow);
    lay([[-0.22, -0.05], [0.22, -0.05], [0.22, 0.035], [0.12, 0.03], [0, -0.005], [-0.12, 0.012], [-0.22, 0.005]], 3, C.grassTip);
    lay([[-0.22, -0.15], [0.22, -0.15], [0.22, -0.045], [-0.02, -0.062], [-0.22, -0.045]], 4, C.azurite);
    for (const [x, y, tall, color] of [
      [-0.185, -0.03, 0.09, C.spruce], [-0.15, -0.035, 0.07, C.spruceDeep], [0.15, -0.012, 0.08, C.larch],
      [0.186, -0.02, 0.065, C.larchDeep], [0.112, -0.022, 0.055, C.spruce],
    ] as const) {
      lay([[x - 0.02, y], [x + 0.02, y], [x, y + tall]], 5, color);
    }
    // The cabin, with its light on
    lay([[-0.085, -0.035], [-0.015, -0.035], [-0.015, 0.008], [-0.05, 0.036], [-0.085, 0.008]], 5, C.log);
    lay([[-0.1, 0.002], [-0.05, 0.042], [0, 0.002], [0, 0.012], [-0.05, 0.054], [-0.1, 0.012]], 6, C.trunk);
    lay([[-0.058, -0.02], [-0.04, -0.02], [-0.04, 0], [-0.058, 0]], 6, C.glass);
  });
}

/** The east bank in ink: pillars of rock one behind the other, a pine, the sun and the red seal */
function inkSheet(geo: Geo): void {
  sheet(geo, [0.65, 1.7, 0.062], -0.035, 0.36, 0.48, (lay) => {
    const pillar = (x: number, low: number, high: number, half: number, coat: number, color: RGB): void =>
      lay([[x - half * 1.3, low], [x + half * 1.35, low], [x + half, high - 0.03], [x + half * 0.4, high], [x - half * 0.7, high - 0.012], [x - half, high - 0.06]], coat, color);
    pillar(-0.07, -0.05, 0.17, 0.03, 1, mix(C.slateLight, C.white, 0.6));
    pillar(0.03, -0.08, 0.13, 0.034, 2, mix(C.slateLight, C.white, 0.35));
    pillar(-0.03, -0.11, 0.07, 0.04, 3, C.slate);
    lay([[-0.15, -0.14], [0.15, -0.14], [0.14, -0.105], [0.02, -0.095], [-0.12, -0.11]], 4, mix(C.slateLight, C.white, 0.5));
    geo.cyl(0.024, 0.024, COAT, { ...flat(C.hoopOrange), at: [0.105, 0.165, 0.01], rot: [Math.PI / 2, 0, 0], seg: 18 });
    // The pine leans out over the water
    lay([[0.13, -0.1], [0.146, -0.1], [0.12, 0], [0.075, 0.045], [0.07, 0.036], [0.108, -0.006]], 5, FIGURE.ink);
    for (const [x, y, half] of [[0.066, 0.052, 0.045], [0.108, 0.018, 0.036], [0.034, 0.03, 0.028]] as const) {
      lay([[x - half, y - 0.007], [x + half, y - 0.009], [x + half * 0.6, y + 0.01], [x - half * 0.3, y + 0.016]], 6, C.pineDeep);
    }
    lay([[-0.145, -0.205], [-0.1, -0.205], [-0.1, -0.16], [-0.145, -0.16]], 2, C.pavilionWood);
    lay([[-0.13, -0.196], [-0.124, -0.196], [-0.124, -0.169], [-0.13, -0.169]], 3, C.white);
    lay([[-0.117, -0.196], [-0.111, -0.196], [-0.111, -0.169], [-0.117, -0.169]], 3, C.white);
  });
}

function shelf(geo: Geo): void {
  const { top, half, deep } = SHELF;
  geo.box(half * 2, 0.036, deep, { ...wood(mix(C.wood, C.woodLight, 0.6)), at: [0, top - 0.018, deep / 2] });
  for (const x of [-0.56, 0.56]) {
    geo.group({ at: [x, top - 0.036, 0], rot: [0, -Math.PI / 2, 0] }, () => {
      geo.prism([[0, 0], [deep * 0.8, 0], [0.03, -0.17], [0, -0.17]], 0.034, wood(C.woodDark));
    });
  }
}

/** Coloured pencils in an enamel mug, a box of paints, the ink stone with its brush */
function tools(geo: Geo): void {
  const y = SHELF.top;
  geo.group({ at: [-0.57, y, 0.13] }, () => {
    geo.cyl(0.056, 0.05, 0.11, { ...flat(C.white), flat: false, at: [0, 0.055, 0], seg: 18 });
    geo.ring(0.056, 0.005, { ...flat(C.book), flat: false, at: [0, 0.11, 0], seg: 18 });
    PENCILS.forEach((color, k) => {
      const turn = (k / PENCILS.length) * Math.PI * 2 + 0.3;
      const out = (r: number, high: number): Vec3 => [Math.cos(turn) * r, high, Math.sin(turn) * r * 0.8];
      const tall = 0.215 + 0.022 * Math.sin(k * 2.4);
      const tip = (more: number): Vec3 => out(0.03 + (tall + more) * 0.2, tall + more);
      geo.bar(out(0.03, 0.02), tip(0), 0.0085, { ...flat(color), seg: 6 });
      geo.bar(tip(0), tip(0.022), 0.0085, { ...flat(C.woodLight), rb: 0.003, seg: 6 });
      geo.bar(tip(0.02), tip(0.03), 0.0035, { ...flat(color), rb: 0.001, seg: 5 });
    });
  });
  geo.group({ at: [-0.33, y, 0.135], rot: [0, 0.12, 0] }, () => {
    geo.box(0.24, 0.018, 0.12, { ...flat(FIGURE.ink), at: [0, 0.009, 0] });
    geo.box(0.24, 0.1, 0.01, { ...flat(C.white), at: [0, 0.062, -0.066], rot: [-0.24, 0, 0] });
    [C.larch, C.hoopOrange, LAPIERRE, C.blossomDeep, C.holdViolet, C.azurite, C.spruce, C.pine].forEach((color, k) => {
      const at: Vec3 = [-0.084 + (k % 4) * 0.056, 0.02, k < 4 ? -0.026 : 0.028];
      geo.box(0.044, 0.01, 0.04, { ...flat(color), at });
    });
  });
  geo.group({ at: [0.53, y, 0.13], rot: [0, -0.15, 0] }, () => {
    geo.cyl(0.075, 0.08, 0.028, { ...flat(C.black), flat: false, at: [0, 0.014, 0], seg: 20, scale: [1, 1, 1.15] });
    geo.cyl(0.05, 0.05, 0.004, { ...flat(FIGURE.ink), at: [0.01, 0.029, 0], seg: 16 });
    geo.bar([0.17, 0.034, 0.072], [0, 0.043, -0.012], 0.0085, { ...flat(C.honey), seg: 8 });
    geo.bar([0, 0.043, -0.012], [-0.045, 0.036, -0.035], 0.0105, { ...flat(FIGURE.ink), rb: 0.002, seg: 8 });
  });
}

/** The valley as it began: a small board with a lake, a cabin, three trees and two peaks */
function model(geo: Geo): void {
  geo.group({ at: [0.1, SHELF.top, 0.13], rot: [0, 0.16, 0] }, () => {
    geo.box(0.42, 0.02, 0.2, { ...wood(C.wood), at: [0, 0.01, 0] });
    geo.box(0.4, 0.012, 0.18, { ...flat(C.moss), at: [0, 0.026, 0] });
    geo.cyl(0.085, 0.085, 0.004, { ...flat(C.azurite), at: [0.05, 0.034, 0.036], seg: 20, scale: [1.2, 1, 0.55] });
    geo.cone(0.055, 0.1, { ...flat(C.rockAlp), at: [0.02, 0.08, -0.05], seg: 6 });
    geo.cone(0.0225, 0.041, { ...flat(C.snow), at: [0.02, 0.111, -0.05], seg: 6, scale: 1.04 });
    geo.cone(0.045, 0.075, { ...flat(C.rockAlpWarm), at: [0.09, 0.068, -0.055], seg: 5 });
    geo.group({ at: [-0.115, 0.032, 0.01], rot: [0, 0.35, 0] }, () => {
      geo.prism([[-0.034, 0], [0.034, 0], [0.034, 0.034], [0, 0.064], [-0.034, 0.034]], 0.07, wood(C.log));
      for (const side of [-1, 1]) {
        geo.box(0.056, 0.006, 0.086, { ...wood(C.woodDark), at: [side * 0.021, 0.052, 0], rot: [0, 0, -side * 0.72] });
      }
      geo.box(0.014, 0.016, 0.002, { ...flat(C.glass), at: [0, 0.02, 0.036] });
    });
    for (const [x, z, tall, color] of [
      [-0.175, -0.04, 0.085, C.spruce], [-0.075, -0.06, 0.07, C.larch], [0.165, 0.01, 0.075, C.spruceDeep],
    ] as const) {
      geo.cone(tall * 0.32, tall, { ...flat(color), at: [x, 0.032 + tall / 2, z], seg: 7 });
    }
  });
}

/** A small iron lantern on an arm out of the wall */
function lantern(geo: Geo): void {
  const iron: PartOptions = { color: C.steel, mat: MAT.metal };
  const [x, y, z] = CREDITS_LANTERN;
  geo.box(0.07, 0.15, 0.02, { ...iron, at: [x, y + 0.17, 0.03] });
  geo.tube([[x, y + 0.2, 0.04], [x, y + 0.25, 0.16], [x, y + 0.24, z - 0.05], [x, y + 0.115, z]], 0.009, { ...iron, seg: 14 });
  geo.cone(0.085, 0.055, { ...iron, at: [x, y + 0.105, z], seg: 6 });
  geo.cyl(0.05, 0.043, 0.13, { color: C.glass, mat: MAT.glow, glow: 1, at: [x, y, z], seg: 6 });
  for (let k = 0; k < 6; k += 1) {
    const turn = (k / 6) * Math.PI * 2;
    const by = (r: number, high: number): Vec3 => [x + Math.sin(turn) * r, y + high, z + Math.cos(turn) * r];
    geo.bar(by(0.047, -0.07), by(0.054, 0.08), 0.0045, { ...iron, seg: 4 });
  }
  geo.cyl(0.05, 0.056, 0.016, { ...iron, at: [x, y - 0.074, z], seg: 6 });
}

export function buildCreditsCorner(): Geo {
  const geo = new Geo();
  paintedBoard(geo);
  pencilSheet(geo);
  inkSheet(geo);
  shelf(geo);
  tools(geo);
  model(geo);
  lantern(geo);
  return geo;
}

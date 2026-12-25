/**
 * What was made by hand for the two banks: the stone table with its board of go, the lantern,
 * the bench under the apple tree, and the old pagoda on the hills. Each stands on the origin and
 * faces +z.
 */
import { Geo, MAT, SURFACE } from "../kit";
import type { PartOptions } from "../kit";
import { C, mix, rgb } from "../palette";

const STONE: PartOptions = { mat: MAT.rock, surface: SURFACE.granite };
const PALE = mix(C.stoneOchre, C.rockWarm, 0.6);

/** Stones of a game that has been left: [column, row, whose], from the middle of the board */
const GAME: readonly (readonly [number, number, 0 | 1])[] = [
  [-3, -3, 0], [3, 3, 1], [3, -3, 0], [-3, 3, 1], [-1, 3, 0], [2, 2, 0], [2, 3, 0], [3, 2, 1], [1, 3, 1], [-3, 1, 1],
  [-2, -1, 0], [-1, -2, 1], [0, 0, 0], [1, 0, 1], [0, 1, 1], [1, 1, 0], [-2, 2, 0],
];
const LINE = 0.074;
const TABLE_TOP = 0.76;

export function buildTable(): Geo {
  const geo = new Geo();
  geo.lathe([[0.34, -0.1], [0.34, 0.06], [0.25, 0.14], [0.2, 0.34], [0.24, 0.56], [0.36, 0.68]], {
    ...STONE, color: PALE, seg: 14,
  });
  geo.lathe([[0.02, 0.665], [0.5, 0.67], [0.545, 0.69], [0.55, 0.74], [0.52, TABLE_TOP], [0.02, TABLE_TOP]], {
    ...STONE, color: mix(PALE, C.honeyLight, 0.4), seg: 22,
  });
  const ink: PartOptions = { mat: MAT.hard, color: C.rockDark, flat: true };
  for (let n = -4; n <= 4; n += 1) {
    geo.box(LINE * 8, 0.004, 0.007, { ...ink, at: [0, TABLE_TOP + 0.002, n * LINE] });
    geo.box(0.007, 0.004, LINE * 8, { ...ink, at: [n * LINE, TABLE_TOP + 0.002, 0] });
  }
  for (const [column, row, whose] of GAME) {
    geo.lathe([[0.001, 0], [0.026, 0.001], [0.031, 0.009], [0.024, 0.017], [0.001, 0.02]], {
      mat: MAT.hard, color: whose === 0 ? rgb("#3a3a46") : rgb("#f6f0e2"), at: [column * LINE, TABLE_TOP + 0.004, row * LINE], seg: 9,
    });
  }
  // Two drum stools, drawn back a little as by people who have just got up
  for (const [x, z] of [[-0.98, 0.08], [1.02, -0.12]] as const) {
    geo.lathe([[0.17, -0.1], [0.19, 0.04], [0.235, 0.2], [0.24, 0.27], [0.2, 0.42], [0.18, 0.45], [0.01, 0.455]], {
      ...STONE, color: mix(PALE, C.moss, 0.16), at: [x, 0, z], seg: 14,
    });
  }
  return geo;
}

export function buildLantern(): Geo {
  const geo = new Geo();
  const six = { ...STONE, seg: 6, flat: true } as const;
  const mossy = mix(PALE, C.moss, 0.28);
  geo.cyl(0.36, 0.42, 0.24, { ...six, at: [0, 0.04, 0], color: mossy });
  geo.cyl(0.24, 0.33, 0.14, { ...six, at: [0, 0.23, 0], color: PALE });
  geo.lathe([[0.13, 0.28], [0.115, 0.6], [0.14, 0.7], [0.115, 0.8], [0.125, 1.1]], { ...STONE, color: PALE, seg: 10 });
  geo.cyl(0.33, 0.17, 0.16, { ...six, at: [0, 1.17, 0], color: mix(PALE, C.honeyLight, 0.3) });
  // The light's little house: six posts about the flame
  for (let n = 0; n < 6; n += 1) {
    const a = (n / 6) * Math.PI * 2 + Math.PI / 6;
    geo.box(0.06, 0.36, 0.06, { ...STONE, flat: true, color: PALE, at: [Math.sin(a) * 0.215, 1.43, Math.cos(a) * 0.215], rot: [0, a, 0] });
  }
  geo.cyl(0.15, 0.15, 0.3, { at: [0, 1.43, 0], color: C.glass, mat: MAT.glow, glow: 1, seg: 6 });
  geo.cyl(0.13, 0.5, 0.2, { ...six, at: [0, 1.7, 0], color: mix(mossy, C.malachite, 0.22) });
  geo.cyl(0.5, 0.45, 0.05, { ...six, at: [0, 1.6, 0], color: PALE });
  geo.lathe([[0.1, 1.78], [0.06, 1.82], [0.1, 1.9], [0.075, 1.98], [0.005, 2.07]], { ...STONE, color: PALE, seg: 9 });
  return geo;
}

export function buildBench(): Geo {
  const geo = new Geo();
  const wood: PartOptions = { mat: MAT.wood, surface: SURFACE.plank, flat: true, jitter: 0.006, jitterFreq: 3 };
  const [pale, dark] = [mix(C.wood, C.rockWarm, 0.4), mix(C.woodDark, C.rockWarm, 0.3)];
  for (const x of [-0.78, 0.78]) {
    geo.box(0.09, 0.56, 0.09, { ...wood, color: dark, at: [x, 0.14, 0.2] });
    geo.box(0.09, 1.08, 0.08, { ...wood, color: dark, at: [x, 0.38, -0.24], rot: [-0.13, 0, 0] });
    geo.box(0.08, 0.07, 0.56, { ...wood, color: dark, at: [x, 0.38, 0] });
    geo.box(0.085, 0.05, 0.5, { ...wood, color: pale, at: [x, 0.68, 0.02] });
    geo.box(0.07, 0.3, 0.07, { ...wood, color: dark, at: [x, 0.54, 0.22] });
  }
  for (const [n, z] of [0.21, 0.07, -0.07, -0.2].entries()) {
    geo.box(1.82 + 0.03 * (n % 2), 0.045, 0.125, { ...wood, color: mix(pale, C.woodLight, 0.2 * n), at: [0, 0.44, z] });
  }
  for (const [n, y] of [0.6, 0.76, 0.9].entries()) {
    geo.box(1.8 - 0.03 * (n % 2), 0.12, 0.035, { ...wood, color: mix(pale, C.woodLight, 0.15 * n), at: [0, y, -0.23 - (y - 0.4) * 0.13], rot: [-0.13, 0, 0] });
  }
  return geo;
}

/** The pagoda's storeys, from the ground up: how high each is, eave and all, and half how wide */
const STOREYS: readonly (readonly [high: number, half: number])[] = [
  [1.5, 1.42], [1.08, 1.36], [1.02, 1.28], [0.96, 1.18], [0.9, 1.06], [0.84, 0.92], [0.78, 0.76],
];
/** The storeys in which somebody has left a light, counted from the ground */
const LIT: readonly number[] = [2, 3];

/**
 * Seven low storeys of weathered brick on eight sides, each with an eave that swings up a little,
 * drawn in toward the top. It is only ever seen from far off, and mostly against the light
 */
export function buildPagoda(): Geo {
  const geo = new Geo();
  const eight = { seg: 8, flat: true } as const;
  const face = Math.PI / 8;
  // Lighter than they are: what is seen of them lies in the shade
  const brick = mix(C.honeyLight, rgb("#ffdca0"), 0.8);
  const tile = mix(C.honeyDeep, C.stoneOchre, 0.3);
  const lamplight = mix(C.lampWarm, C.glass, 0.4);
  geo.cyl(2.15, 2.3, 0.9, { ...STONE, ...eight, at: [0, -0.05, 0], rot: [0, face, 0], color: mix(PALE, C.rockDark, 0.2) });
  let foot = 0.4;
  STOREYS.forEach(([high, half], n) => {
    const eave = foot + high - 0.34;
    const lit = LIT.includes(n);
    const over = half + 0.62 - 0.03 * n;
    geo.cyl(half * 0.97, half, eave - foot + 0.1, {
      ...eight, at: [0, (foot + eave) / 2, 0], rot: [0, face, 0], mat: MAT.hard,
      color: lit ? mix(brick, C.lampWarm, 0.35) : brick, glow: lit ? 0.34 : 0,
    });
    geo.lathe([[half * 0.9, eave - 0.1], [over, eave + 0.06], [over + 0.02, eave + 0.12], [half + 0.24, eave + 0.17], [half * 0.86, eave + 0.36]], {
      ...eight, rot: [0, face, 0], mat: MAT.hard, color: tile,
    });
    // Dark doorways to the four quarters; of the lit storeys every side has one
    const tall = (eave - foot) * 0.62;
    const sides = lit ? 8 : 4;
    for (let side = 0; side < sides; side += 1) {
      const turn = (side * 2 * Math.PI) / sides;
      const out = half * Math.cos(face);
      geo.box(lit ? 0.5 : 0.42, tall, 0.08, {
        at: [Math.sin(turn) * out, foot + tall / 2 + 0.08, Math.cos(turn) * out], rot: [0, turn, 0], flat: true,
        ...(lit ? { mat: MAT.glow, glow: 1, color: lamplight } : { mat: MAT.hard, color: mix(C.chapelRoof, C.rockDark, 0.4) }),
      });
    }
    foot += high;
  });
  geo.lathe([[0.42, foot - 0.02], [0.3, foot + 0.2], [0.12, foot + 0.3], [0.22, foot + 0.48], [0.1, foot + 0.62], [0.17, foot + 0.78], [0.05, foot + 0.94], [0.005, foot + 1.5]], {
    mat: MAT.hard, color: tile, seg: 6, flat: true,
  });
  return geo;
}

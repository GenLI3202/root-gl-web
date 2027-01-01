/**
 * Where a hold sits: from a board's own naming to centimetres on the wall, to the right of its
 * middle line and up along it from the mat. Kept free of page code, the fitting script reads it too.
 */
import type { BoardId, Place } from "./types";

export interface Grid {
  /** the upright strip under the leaning part, centimetres */
  kick: number;
  /** the leaning part along the wall, and half its width, centimetres */
  long: number;
  half: number;
  /** a named place on it, or null when there is none */
  at(place: Place): readonly [number, number] | null;
  /** faint dots of the empty grid */
  dots: readonly (readonly [number, number])[];
  /** what the columns and rows are called, for the flat picture */
  marks: readonly { text: string; at: readonly [number, number] }[];
}

const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);

/**
 * MoonBoard, after the maker's panel drawing: columns A to K, the first 20 cm from the left edge, rows 1
 * to 18 from the bottom, 20 cm apart and 22 where two panels meet. The upright strip has ten small
 * footholds: "kD1" is the lower one under column D, "kD2" the upper one.
 */
const LETTERS = "ABCDEFGHIJK";
const MOON_KICK = 37;
const rowAt = (row: number): number => MOON_KICK + 10 + (row - 1) * 20 + Math.floor((row - 1) / 6) * 2;
const columnAt = (letter: string): number => LETTERS.indexOf(letter) * 20 - 102;
const moon: Grid = {
  kick: MOON_KICK,
  long: 366,
  half: 122,
  at(place) {
    const low = /^k([BDFHJ])([12])$/.exec(place);
    if (low) return [columnAt(low[1]), low[2] === "1" ? 10 : 30];
    const hit = /^([A-K])(\d{1,2})$/.exec(place);
    const row = Number(hit?.[2]);
    return hit && row >= 1 && row <= 18 ? [columnAt(hit[1]), rowAt(row)] : null;
  },
  dots: [...range(18).flatMap((r) => [...LETTERS].map((c) => [columnAt(c), rowAt(r + 1)] as const)), ...[10, 30].flatMap((v) => [..."BDFHJ"].map((c) => [columnAt(c), v] as const))],
  marks: [
    ...[...LETTERS].map((c) => ({ text: c, at: [columnAt(c), MOON_KICK + 366 + 7] as const })),
    ...range(18).map((r) => ({ text: String(r + 1), at: [-116, rowAt(r + 1)] as const })),
  ],
};

/**
 * Kilter Board original and Tension Board 2, both 12 by 12 ft: "c9r5" is the ninth column from the
 * left and the fifth row from the bottom; "c6.5r9.5" is a screw-on place between them. The makers name
 * the columns by letters; this count is ours. Distances in centimetres after their drawings.
 */
const COLUMNS = 17;
interface Square {
  rows: number;
  /** from one hole to the next */
  step: number;
  /** the lowest row of the leaning part, above its lower edge */
  first: number;
  kick: number;
  /** how far below the top of the upright strip its rows are, by their number */
  strip?: Readonly<Record<string, number>>;
}

function square({ rows, step, first, kick, strip = {} }: Square): Grid {
  const from = Object.keys(strip).length ? 2 : 1;
  const spot = (c: number, r: number): readonly [number, number] => [
    (c - (COLUMNS + 1) / 2) * step,
    r in strip ? kick - strip[r] : kick + first + (r - from) * step,
  ];
  return {
    kick,
    long: 366,
    half: 183,
    at(place) {
      const hit = /^c(\d{1,2}(?:\.5)?)r(\d{1,2}(?:\.5)?)$/.exec(place);
      if (!hit) return null;
      const [c, r] = [Number(hit[1]), Number(hit[2])];
      if (c < 0.5 || c > COLUMNS + 0.5 || r > rows + 0.5 || (r < from && !(r in strip))) return null;
      return spot(c, r);
    },
    dots: range(rows).flatMap((r) => range(COLUMNS).map((c) => spot(c + 1, r + 1))),
    marks: [],
  };
}

export const GRIDS: Readonly<Record<BoardId, Grid>> = {
  moon,
  /* of the strips the maker allows, the lowest: 24 in */
  kilter: square({ rows: 19, step: 20, first: 10, kick: 61, strip: { 0.5: 17, 1: 7 } }),
  /* the maker has no strip: the plain piece below is ours, as gyms put one there */
  tension: square({ rows: 18, step: 20, first: 10, kick: 32 }),
};

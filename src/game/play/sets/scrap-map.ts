/** The pages of the scrapbook: which papers stand up out of it, and where. Plain numbers. */

/** Height of the page they stand on. */
export const PAGE = -235;
/** Half the size of the open book, across the first view and along it. */
export const BOOK = { across: 860, along: 640 } as const;

/** What a sheet is cut to: torn mountains, hills cut with scissors, card, or a hanging cloud. */
export const CUT = { torn: 0, hills: 1, card: 2, cloud: 3 } as const;
/** What is printed on it, faintly. */
export const PRINT = { plain: 0, dots: 1, ruled: 2, squares: 3, stripes: 4, contours: 5 } as const;

export type Paper =
  | "teal" | "tealDeep" | "tealPale" | "mustard" | "pink" | "pinkPale" | "brick" | "navy" | "card" | "fibre" | "skyPaper";

/** A sheet: it faces the sun from `radius` away, `turn` degrees round from the first view. */
export interface Sheet {
  cut: keyof typeof CUT;
  print: keyof typeof PRINT;
  turn: number;
  radius: number;
  /** Half its breadth, and its height. */
  half: number;
  tall: number;
  paper: Paper;
  /** The sheet glued over its lower part. */
  over: Paper;
  /** Height of its foot over the page: clouds hang. */
  up?: number;
  /** Where it stands round instead in an upright picture, which sees less to either side. */
  upright?: number;
}

/** Farthest first: they stand up in this order. */
export const SHEETS: readonly Sheet[] = Object.freeze([
  { cut: "torn", print: "plain", turn: -14, radius: 900, half: 420, tall: 330, paper: "tealPale", over: "fibre" },
  { cut: "torn", print: "dots", turn: 38, radius: 880, half: 400, tall: 390, paper: "pinkPale", over: "tealPale" },
  { cut: "torn", print: "plain", turn: 92, radius: 900, half: 460, tall: 420, paper: "tealPale", over: "fibre" },
  { cut: "torn", print: "ruled", turn: 148, radius: 880, half: 440, tall: 400, paper: "pinkPale", over: "fibre" },
  { cut: "torn", print: "plain", turn: 205, radius: 900, half: 460, tall: 440, paper: "tealPale", over: "pinkPale" },
  { cut: "torn", print: "dots", turn: 262, radius: 880, half: 420, tall: 400, paper: "pinkPale", over: "fibre" },
  { cut: "torn", print: "contours", turn: -52, radius: 660, half: 300, tall: 360, paper: "teal", over: "tealDeep", upright: -24 },
  { cut: "torn", print: "stripes", turn: 20, radius: 690, half: 230, tall: 220, paper: "mustard", over: "pinkPale", upright: 13 },
  { cut: "torn", print: "contours", turn: 70, radius: 640, half: 290, tall: 350, paper: "tealDeep", over: "teal" },
  { cut: "torn", print: "squares", turn: 122, radius: 660, half: 300, tall: 330, paper: "pink", over: "brick" },
  { cut: "torn", print: "contours", turn: 176, radius: 640, half: 300, tall: 370, paper: "teal", over: "tealDeep" },
  { cut: "torn", print: "stripes", turn: 232, radius: 660, half: 290, tall: 330, paper: "mustard", over: "brick" },
  { cut: "card", print: "plain", turn: 104, radius: 480, half: 170, tall: 200, paper: "card", over: "card" },
  { cut: "card", print: "plain", turn: 206, radius: 480, half: 170, tall: 210, paper: "card", over: "card" },
  { cut: "torn", print: "squares", turn: -36, radius: 450, half: 150, tall: 170, paper: "pink", over: "brick", upright: -17 },
  { cut: "hills", print: "dots", turn: 47, radius: 430, half: 190, tall: 130, paper: "mustard", over: "teal", upright: 19 },
  { cut: "hills", print: "ruled", turn: 152, radius: 430, half: 200, tall: 150, paper: "navy", over: "teal" },
  { cut: "torn", print: "squares", turn: 255, radius: 440, half: 180, tall: 210, paper: "tealDeep", over: "mustard" },
  { cut: "hills", print: "plain", turn: -74, radius: 400, half: 170, tall: 130, paper: "mustard", over: "brick" },
  { cut: "cloud", print: "plain", turn: -28, radius: 760, half: 105, tall: 80, paper: "fibre", over: "skyPaper", up: 330 },
  { cut: "cloud", print: "ruled", turn: 60, radius: 560, half: 80, tall: 62, paper: "fibre", over: "skyPaper", up: 330, upright: 9 },
  { cut: "cloud", print: "plain", turn: 134, radius: 620, half: 110, tall: 84, paper: "fibre", over: "skyPaper", up: 380 },
  { cut: "cloud", print: "squares", turn: 190, radius: 560, half: 80, tall: 62, paper: "fibre", over: "skyPaper", up: 420 },
  { cut: "cloud", print: "plain", turn: 246, radius: 640, half: 110, tall: 84, paper: "fibre", over: "skyPaper", up: 350 },
]);

/** The sheets as they stand in an upright picture, or in one that lies. */
export function sheetsFor(upright: boolean): readonly Sheet[] {
  if (!upright) return SHEETS;
  return SHEETS.map((sheet) => (sheet.upright === undefined ? sheet : { ...sheet, turn: sheet.upright }));
}

/** Stamps on the page: turn in degrees, distance, how they lean. */
const STAMPS: readonly (readonly [number, number, number])[] = [
  [31, 318, 0.3],
  [-62, 300, -0.2],
  [118, 330, 0.5],
  [214, 320, -0.4],
];
/** In an upright picture they lie to either side of the figure, clear of the sun and the hoop. */
const STAMPS_UPRIGHT: readonly (readonly [number, number, number])[] = [
  [22, 146, 0.35],
  [-28, 152, -0.3],
  [118, 330, 0.5],
  [214, 320, -0.4],
];

/** What is stuck on: a strip of tape, a staple, or a stamp. */
export const BIT = { tape: 0, staple: 1, stamp: 2 } as const;

/** Something small, lying on the page or fixed to the sheet of number `on`. */
export interface Bit {
  kind: keyof typeof BIT;
  /** The sheet it holds; without one it lies on the page, `turn` and `radius` say where. */
  on?: number;
  turn: number;
  radius: number;
  /** Place on its sheet, from the middle of the foot. */
  x: number;
  y: number;
  /** Half its size, and how it is turned, in radians. */
  half: number;
  tall: number;
  lean: number;
}

/** Tape and staples at the feet of the near sheets, and stamps on the page. */
export function bits(upright = false): Bit[] {
  const list: Bit[] = [];
  sheetsFor(upright).forEach((s, on) => {
    if (s.radius > 500 || s.cut === "cloud") return;
    for (const side of [-0.62, 0.5]) {
      const kind = (on + (side > 0 ? 1 : 0)) % 2 === 0 ? "tape" : "staple";
      const size = kind === "tape" ? { half: 26, tall: 9 } : { half: 9, tall: 2.6 };
      list.push({ kind, on, turn: s.turn, radius: s.radius, x: side * s.half * 0.8, y: 20, lean: side * 0.5, ...size });
    }
  });
  for (const [turn, radius, lean] of upright ? STAMPS_UPRIGHT : STAMPS) {
    list.push({ kind: "stamp", turn, radius, x: 0, y: 0, half: 34, tall: 42, lean });
    list.push({ kind: "tape", turn: turn + 4, radius: radius + 42, x: 0, y: 0, half: 24, tall: 9, lean: lean + 0.7 });
  }
  return list;
}

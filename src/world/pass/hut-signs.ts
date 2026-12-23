/**
 * What the summit hut has to say: its name on the plaque over the door, and a small board over the
 * two snowboards on its wall. The letters are painted as flat strips, in the page's own hand and
 * language, so that they are drawn with the wood they stand on. In the hut's own frame: its front
 * door at the origin, looking along +z.
 */
import type { BufferGeometry } from "three";
import { Geo, MAT, SURFACE } from "../kit";
import type { Vec3 } from "../kit";
import { C, mix, rgb } from "../palette";
import type { Signs } from "../render/signboard";

const PAINT = rgb("#3a2115");
/** Lines the letters are painted in, over their height */
const LINES = 44;
const CJK = /[\u3400-\u9fff]/;

interface Lettering {
  /** The middle of the words, and the room they have, in metres */
  at: Vec3;
  wide: number;
  high: number;
}

/** The plaque of the model (`PLAQUE` in tools/models/src/world/pass-hut.mjs), a hair before its face */
const NAME: Lettering = { at: [0, 3.24, 0.252], wide: 1.98, high: 0.4 };
/** The board over the snowboards, and its words */
const BOARD = { at: [3.72, 2.12, 0.3], wide: 1.44, high: 0.36, thick: 0.05 } as const;
const RUN: Lettering = { at: [BOARD.at[0], BOARD.at[1], BOARD.at[2] + BOARD.thick / 2 + 0.006], wide: 1.26, high: 0.25 };

/** One stretch of paint: its line from the top, and where it begins and ends, in points */
export interface Strip {
  row: number;
  from: number;
  to: number;
}

/** The painted stretches of a picture, line by line; `ink` tells how much paint lies on a point, 0..1 */
export function stripsOf(wide: number, high: number, ink: (x: number, y: number) => number): Strip[] {
  const strips: Strip[] = [];
  for (let row = 0; row < high; row += 1) {
    let from = -1;
    for (let x = 0; x <= wide; x += 1) {
      const painted = x < wide && ink(x, row) > 0.5;
      if (painted && from < 0) from = x;
      if (!painted && from >= 0) {
        strips.push({ row, from, to: x });
        from = -1;
      }
    }
  }
  return strips;
}

/** Paints a word flat before what it stands on, as large as its room allows */
async function paint(geo: Geo, word: string, family: string, { at, wide, high }: Lettering): Promise<void> {
  const canvas = document.createElement("canvas");
  const pen = canvas.getContext("2d", { willReadFrequently: true });
  if (!pen) return;
  const size = LINES * 0.86;
  const font = `${CJK.test(word) ? 400 : 700} ${size}px ${family}`;
  await document.fonts.load(font, word).catch(() => []);
  pen.font = font;
  canvas.width = Math.ceil(pen.measureText(word).width + LINES * 0.2);
  canvas.height = LINES;
  // A canvas that has changed its size has forgotten its hand
  pen.font = font;
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  pen.fillText(word, canvas.width / 2, LINES * 0.54);
  const { data } = pen.getImageData(0, 0, canvas.width, canvas.height);
  const point = Math.min(high / LINES, wide / canvas.width);
  const [left, top] = [at[0] - (canvas.width * point) / 2, at[1] + (LINES * point) / 2];
  for (const { row, from, to } of stripsOf(canvas.width, LINES, (x, y) => data[(y * canvas.width + x) * 4 + 3] / 255)) {
    const [x0, x1] = [left + from * point, left + to * point];
    const [y1, y0] = [top - row * point, top - (row + 1) * point];
    geo.quad([x0, y0, at[2]], [x1, y0, at[2]], [x1, y1, at[2]], [x0, y1, at[2]], {
      color: PAINT, mat: MAT.hard, surface: SURFACE.plain,
    });
  }
}

/** The board and all words; without words the board alone */
export async function buildHutSigns(signs?: Signs): Promise<BufferGeometry> {
  const geo = new Geo();
  geo.box(BOARD.wide, BOARD.high, BOARD.thick, {
    at: BOARD.at, color: mix(C.wood, C.woodLight, 0.7), mat: MAT.wood, surface: SURFACE.plank, jitter: 0.012, jitterFreq: 3,
  });
  if (!signs) return geo.build();
  const [name, run] = signs.words;
  if (name) await paint(geo, name, signs.family, NAME);
  if (run) await paint(geo, run, signs.family, RUN);
  return geo.build();
}

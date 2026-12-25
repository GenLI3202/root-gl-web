/**
 * What is printed on the spines: every title once, in a picture of one column for each book. Red
 * holds the letters, green the slip of paper under them where a book has one.
 */
import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter } from "three";
import type { StudyBook } from "./library";
import type { Volume } from "./shelve";

/** Columns side by side, and the points of one, by the size of the screen it is read on */
const ACROSS = 16;
const COLUMN = { fine: { wide: 120, high: 640 }, small: { wide: 88, high: 480 } } as const;
/** Bare cloth at head and foot, in metres, and beside the letters */
const BARE = { ends: 0.02, sides: 0.0045 } as const;
/** The tallest letters, in metres: no title shouts */
const LETTERS = { cjk: 0.0235, latin: 0.0205 } as const;
const CJK = /[\u3400-\u9fff]/;

export interface Spines {
  picture: CanvasTexture;
  /** Where a book's column lies: its left, foot, width and height, as shares of the picture; the one after the last is empty */
  column(place: number): readonly [number, number, number, number];
}

/** A title on one line, or on two of like length where it would else be too small to read */
export function linesFor(title: string, widthOf: (text: string) => number, long: number, tall: number): string[] {
  if (widthOf(title) * tall <= long * 1.12) return [title];
  const words = title.split(" ");
  let best = [title];
  let longest = Infinity;
  for (let n = 1; n < words.length; n += 1) {
    const lines = [words.slice(0, n).join(" "), words.slice(n).join(" ")];
    const most = Math.max(...lines.map(widthOf));
    if (most < longest) [best, longest] = [lines, most];
  }
  return best;
}

/** Marks that stand on their side in a column of Chinese */
const LYING = /[《》（）()—…·～：]/;

export async function drawSpines(
  volumes: readonly Volume[],
  books: readonly StudyBook[],
  hands: { cjk: string; latin: string },
  small: boolean
): Promise<Spines | null> {
  const { wide, high } = small ? COLUMN.small : COLUMN.fine;
  // One column stays empty, for the volumes that have no name
  const rows = Math.ceil((volumes.length + 1) / ACROSS);
  const canvas = document.createElement("canvas");
  canvas.width = ACROSS * wide;
  canvas.height = rows * high;
  const pen = canvas.getContext("2d");
  if (!pen) return null;
  pen.fillStyle = "#000";
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  const fontOf = (cjk: boolean): string => `600 100px ${cjk ? hands.cjk : hands.latin}`;
  await Promise.all([true, false].map((cjk) => document.fonts.load(fontOf(cjk), "Aa").catch(() => [])));
  const widthOf = (text: string): number => pen.measureText(text).width / 100;

  volumes.forEach((volume, place) => {
    const { title } = books[volume.index];
    const cjk = CJK.test(title);
    pen.save();
    pen.beginPath();
    pen.rect((place % ACROSS) * wide, Math.floor(place / ACROSS) * high, wide, high);
    pen.clip();
    // From here on in metres of the spine itself, from its middle
    pen.translate((place % ACROSS + 0.5) * wide, (Math.floor(place / ACROSS) + 0.5) * high);
    pen.scale(wide / volume.thick, high / volume.high);
    pen.font = fontOf(cjk);
    const long = volume.high - 2 * BARE.ends;
    const broad = volume.thick - 2 * BARE.sides;
    const print = (text: string, x: number, y: number, size: number): void => {
      pen.save();
      pen.translate(x, y);
      pen.scale(size / 100, size / 100);
      pen.fillStyle = "#f00";
      pen.globalCompositeOperation = "lighter";
      pen.fillText(text, 0, 0);
      pen.restore();
    };
    const slip = (size: number, length: number): void => {
      if (!volume.slip) return;
      pen.fillStyle = "#0f0";
      const [w, h] = [Math.min(volume.thick * 0.84, size + 0.011), Math.min(volume.high - 0.012, length + 0.018)];
      pen.fillRect(-w / 2, -h / 2, w, h);
    };
    if (cjk) {
      const marks = [...title];
      const size = Math.min(LETTERS.cjk, broad, long / (marks.length * 1.08));
      const step = size * 1.08;
      slip(size, step * marks.length);
      marks.forEach((mark, n) => {
        const y = (n - (marks.length - 1) / 2) * step;
        if (LYING.test(mark)) {
          pen.save();
          pen.translate(0, y);
          pen.rotate(Math.PI / 2);
          print(mark, 0, 0, size);
          pen.restore();
        } else print(mark, 0, y, size);
      });
    } else {
      const lines = linesFor(title, widthOf, long, LETTERS.latin * 0.72);
      const size = Math.min(
        LETTERS.latin, (broad / lines.length) * 0.98, ...lines.map((line) => long / Math.max(0.01, widthOf(line)))
      );
      slip(size * lines.length * 0.98, Math.max(...lines.map(widthOf)) * size);
      // Read from the head to the foot, as on an English book
      pen.rotate(Math.PI / 2);
      lines.forEach((line, n) => print(line, 0, (n - (lines.length - 1) / 2) * size * 0.98, size));
    }
    pen.restore();
  });

  const picture = new CanvasTexture(canvas);
  picture.minFilter = LinearMipmapLinearFilter;
  picture.magFilter = LinearFilter;
  picture.anisotropy = 8;
  return {
    picture,
    column: (place) => [
      (place % ACROSS) / ACROSS, 1 - (Math.floor(place / ACROSS) + 1) / rows, 1 / ACROSS, 1 / rows,
    ],
  };
}

/**
 * What is drawn on the snow suit: the vermilion bird over the back and the sleeves, the flame on
 * the helmet, the cloud on the board, a few folds of the trousers. All of it lies on one sheet,
 * painted once as the game starts. The sheet holds no colours, only how much of each there is:
 * red is the colour of the mark (gold on cloth, red on helmet and board), green the pale silk,
 * blue the shade in a fold. Where each drawing has its middle says the model itself, in its
 * anchors (`tools/models/src/snowgame/rider.mjs`); every length here is in centimetres of cloth.
 */
import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter, NoColorSpace } from "three";
import type { Texture } from "three";
import type { Point } from "@/models/load";

type P2 = readonly [number, number];
/** A place on the middle of a ribbon and how wide it is there */
type Bead = readonly [x: number, y: number, wide: number];

const PIXELS = 1024;
const MARK = "#f00";
const SILK = "#0f0";
const FOLD = "#00f";
const NONE = "#000";

/** A smooth way through points, so many pieces between each two */
function smooth<T extends readonly number[]>(points: readonly T[], pieces = 10): number[][] {
  const at = (i: number): T => points[Math.min(points.length - 1, Math.max(0, i))];
  const out: number[][] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < pieces; k++) {
      const t = k / pieces;
      out.push(
        b.map((_, n) => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t ** 3)),
      );
    }
  }
  out.push([...at(points.length - 1)]);
  return out;
}

class Sheet {
  readonly canvas = document.createElement("canvas");
  private readonly pen: CanvasRenderingContext2D;

  constructor(private readonly places: Readonly<Record<string, Point>>) {
    this.canvas.width = PIXELS;
    this.canvas.height = PIXELS;
    const pen = this.canvas.getContext("2d");
    if (!pen) throw new Error("no canvas to draw the emblem on");
    this.pen = pen;
    pen.fillStyle = NONE;
    pen.fillRect(0, 0, PIXELS, PIXELS);
  }

  /** What follows is drawn there; `flip`: as in a mirror */
  at(name: string, flip = false): this {
    const [x, y, scale] = this.places[name];
    const k = PIXELS / this.places.sheet[0];
    this.pen.setTransform(k * scale * (flip ? -1 : 1), 0, 0, k * scale, k * x, k * y);
    return this;
  }

  /** A flat shape: each run is a smooth line, and where two runs meet there is a corner */
  shape(paint: string, ...runs: readonly (readonly P2[])[]): this {
    const outline = runs.flatMap((run) => smooth(run));
    return this.fill(paint, outline);
  }

  /** A band that swells and thins along its way, with a round end */
  ribbon(paint: string, beads: readonly Bead[]): this {
    const way = smooth(beads, 14);
    const [left, right]: [number[][], number[][]] = [[], []];
    way.forEach(([x, y, wide], i) => {
      const [a, b] = [way[Math.max(0, i - 1)], way[Math.min(way.length - 1, i + 1)]];
      const long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const [nx, ny] = [(-(b[1] - a[1]) / long) * (wide / 2), ((b[0] - a[0]) / long) * (wide / 2)];
      left.push([x + nx, y + ny]);
      right.push([x - nx, y - ny]);
    });
    this.fill(paint, [...left, ...right.reverse()]);
    for (const [x, y, wide] of [way[0], way[way.length - 1]]) this.dot(paint, x, y, wide / 2);
    return this;
  }

  dot(paint: string, x: number, y: number, r: number): this {
    this.pen.fillStyle = paint;
    this.pen.beginPath();
    this.pen.arc(x, y, Math.max(0.01, r), 0, Math.PI * 2);
    this.pen.fill();
    return this;
  }

  /** A fold sags between its two ends and is thickest in the middle */
  fold(x: number, y: number, half: number, sag: number, thick: number, lean = 0): this {
    return this.shape(
      FOLD,
      [[x - half, y - lean], [x - half * 0.5, y + sag * 0.72 - lean * 0.5], [x, y + sag], [x + half * 0.5, y + sag * 0.72 + lean * 0.5], [x + half, y + lean]],
      [[x + half, y + lean], [x + half * 0.45, y + sag * 0.8 + thick * 0.85 + lean * 0.45], [x, y + sag + thick], [x - half * 0.45, y + sag * 0.8 + thick * 0.85 - lean * 0.45], [x - half, y - lean]],
    );
  }

  private fill(paint: string, outline: readonly (readonly number[])[]): this {
    this.pen.fillStyle = paint;
    this.pen.beginPath();
    outline.forEach(([x, y], i) => (i ? this.pen.lineTo(x, y) : this.pen.moveTo(x, y)));
    this.pen.closePath();
    this.pen.fill();
    return this;
  }
}

/** The end of a ribbon rolled in about a place: how far from it, the angles in degrees, how wide, each
 *  from its beginning to its end */
function curl([x, y]: P2, [r0, r1]: P2, [a0, a1]: P2, [w0, w1]: P2): Bead[] {
  const steps = Math.ceil(Math.abs(a1 - a0) / 30);
  return Array.from({ length: steps + 1 }, (_, i) => {
    const u = i / steps;
    const a = ((a0 + (a1 - a0) * u) * Math.PI) / 180;
    const r = r0 + (r1 - r0) * u ** 1.6;
    return [x + Math.cos(a) * r, y + Math.sin(a) * r, w0 + (w1 - w0) * u] as const;
  });
}

/** The bird on the back, seen from behind: x to the right of the spine, y down from the collar */
function bird(sheet: Sheet): void {
  for (const flip of [false, true]) {
    // An open wing, up to the shoulder and on under the sleeve
    sheet.at("back", flip).shape(
      MARK,
      [[-1, 23.5], [7, 23], [13, 20], [17.5, 13.5], [21.6, 8.6], [27, 8], [31.6, 12], [32.6, 17]],
      [[32.6, 17], [29.4, 23], [22, 26.6], [15, 30], [8, 33], [-1, 33.6]],
    );
  }
  sheet.at("back");
  // The neck rises out of the wings and bends; the beak looks to the left
  sheet.ribbon(MARK, [[1, 29, 13], [2.6, 22, 9.4], [2.8, 16.5, 7], [0.6, 12, 7.2], [-1.6, 9.8, 7.4]]);
  sheet.shape(MARK, [[-3.4, 6.2], [-6.6, 7.4], [-9.8, 11], [-10.2, 14.4]], [[-10.2, 14.4], [-7.4, 12.8], [-3, 13.4]]);
  // Three plumes for a crown
  sheet.ribbon(MARK, [[0, 7.6, 3.4], [4.5, 6.4, 2.6], [8.6, 7.6, 1]]);
  sheet.ribbon(MARK, [[1, 9, 3.6], [6, 9.4, 2.6], [9.6, 11.8, 1]]);
  sheet.dot(NONE, -3.2, 9.4, 1.05);
  // The tail: three plumes of silk that sweep apart, each with an open curl
  sheet.ribbon(SILK, [[-2, 29.5, 0.6], [-4.4, 35.4, 3.6], [-9.6, 42.4, 4.6], [-15.8, 48.4, 4.8], [-20.4, 54.4, 4.9], ...curl([-14.8, 58.6], [6, 2.9], [168, -62], [4.9, 2.6])]);
  sheet.ribbon(SILK, [[0, 28.5, 0.6], [1.4, 36, 4.2], [0.6, 44, 4.8], [-3.4, 51.6, 5], [-5.6, 58, 5.1], ...curl([2, 61], [6.8, 3.1], [172, -70], [5.1, 2.7])]);
  sheet.ribbon(SILK, [[2, 29.5, 0.6], [5.4, 35.4, 3.6], [10.8, 40.8, 4.4], [16, 44.4, 4.6], ...curl([15, 50.6], [5.8, 2.7], [-62, 160], [4.7, 2.5])]);
  sheet.fold(0, 0, 21, 4.6, 2.4);
}

/** The wing goes on over the shoulder in three long feathers: x toward the back, y down the arm */
function feathers(sheet: Sheet): void {
  sheet.at("sleeve");
  // From the seam at the back, where they are one, round the arm to its front, where each has a tip
  const feather = (upper: readonly P2[], lower: readonly P2[]): Sheet => sheet.shape(MARK, upper, [...lower].reverse());
  feather([[27, 8], [23, 3.6], [12, 4], [0, 7.4], [-9, 11], [-16, 15.4]], [[27, 8], [22, 10], [12, 10.4], [0, 12.8], [-9, 14.8], [-16, 15.4]]);
  feather([[28.6, 12], [22, 9.6], [12, 12], [0, 15.4], [-9, 19.2], [-15, 23]], [[28.6, 12], [23, 16.4], [12, 17.4], [0, 20], [-9, 22.4], [-15, 23]]);
  feather([[28, 17], [22, 15.8], [12, 19.2], [0, 22.8], [-6, 25.4], [-11, 28.8]], [[28, 17], [23, 23.4], [12, 25.4], [0, 28], [-6, 29], [-11, 28.8]]);
}

/** A flame that curls: x toward the back of the head, y down from the middle of the helmet */
function flame(sheet: Sheet): void {
  sheet.at("helmet");
  sheet.ribbon(MARK, [[2.4, -11.4, 0.3], [4, -7.6, 2.4], [1.2, -3.8, 3.4], [-2.6, -0.4, 4.6], [-2, 4.4, 5], [3, 5.6, 4.6], [6.6, 2.4, 3.6], [5.6, -1.4, 1.2]]);
}

/** One big cloud on the base: x along the board, y across it */
function cloud(sheet: Sheet): void {
  sheet.at("base");
  sheet.shape(
    MARK,
    [[-42, -5], [-53, -5.4], [-61, 0], [-57, 7.4], [-44, 6.6], [-22, 2.8], [-4, 4], [12, 8.6], [30, 8.8], [48, 4.4], [59, -1.6], [66, -9.6]],
    [[66, -9.6], [57, -3.6], [46.5, -2]],
    [[46.5, -2], [42, -7], [31, -9.8], [18, -8.8], [9.5, -5.2]],
    [[9.5, -5.2], [-6, -5.6], [-24, -2.4], [-40, 2.6], [-50, 2.2], [-50.5, -1.6], [-42, -5]],
  );
  sheet.ribbon(NONE, [[36, 7.4, 1], [27, 6.6, 3.2], [20.4, 2.6, 3.4], [22, -3.2, 3.2], [29, -5, 3], [34.6, -1.6, 2.6], [32, 1.8, 2.2], [28.4, 0.6, 1.6]]);
  // The same in short on the top sheet, between tip and foot
  for (const flip of [false, true]) {
    sheet.at("deck", flip);
    sheet.ribbon(MARK, [[39, 5.6, 0.6], [48, 5.6, 3.4], [57, 3, 4.6], [61, -2.6, 4.4], [56, -6.4, 4], [50.4, -3.4, 3.2], [53, 0, 2.2]]);
  }
}

/** A few big folds in the wide trousers: x round the leg from its front, y down from the knee */
function folds(sheet: Sheet): void {
  sheet.at("thigh");
  sheet.fold(4, -12, 21, 3.4, 4);
  for (const x of [-43, 41]) sheet.fold(x, -5, 15, 2.6, 3.4);
  sheet.at("shank");
  sheet.fold(-21, 4, 20, 3, 3.6, 1);
  sheet.fold(24, 5, 16, 2.6, 3, -1);
  sheet.fold(3, 18, 19, 3, 4, -1);
  for (const x of [-42, 42]) sheet.fold(x, 18.4, 15, 2.6, 3.4);
  sheet.fold(-20, 30.4, 17, 2, 3.4);
  sheet.fold(26, 30, 18, 2, 3.4);
}

/** Two bars of light over the goggles' glass */
function glint(sheet: Sheet): void {
  sheet.at("lens");
  sheet.shape(SILK, [[-9.4, -8], [-13.8, 8]], [[-13.8, 8], [-9.8, 8]], [[-9.8, 8], [-5.4, -8]], [[-5.4, -8], [-9.4, -8]]);
}

/** The whole sheet; `places`: the anchors of the rider's model */
export function emblems(places: Readonly<Record<string, Point>>): Texture {
  const sheet = new Sheet(places);
  for (const draw of [bird, feathers, flame, cloud, folds, glint]) draw(sheet);
  const texture = new CanvasTexture(sheet.canvas);
  texture.flipY = false;
  texture.colorSpace = NoColorSpace;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.anisotropy = 8;
  return texture;
}

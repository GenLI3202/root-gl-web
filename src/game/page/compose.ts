/**
 * Draws a round as one page of a comic on a 2D canvas: one paper, one ink. The panels are the
 * pictures of the made shots; the palette is paper white, ink black and burgundy, and each
 * panel brings its own hue. A panel from another universe has no border: it is a scrap of torn
 * paper pasted on.
 */
import { convergence } from "../play/solver-steps";
import { type Cell, frameOf, howOf, layoutPage, type PanelInfo, type PanelWords } from "./layout";

export interface PagePanel extends PanelInfo {
  image: HTMLCanvasElement;
}

export interface PageText {
  title: string;
  /** "No. 3" */
  number: string;
  date: string;
  /** "5 made" */
  made: string;
  planets: readonly string[];
  /** The seals of the cards made in the round, in the order they were made. */
  seals?: readonly string[];
  /** How a ball went in, for the caption of its panel. */
  how: PanelWords;
}

/** The colours of the print, as CSS colours. */
export interface PageInk {
  paper: string;
  ink: string;
  seal: string;
  /** The blue that drawings are roughed out in: notes pencilled on a panel. */
  pencil: string;
  /** The colours of the frames of the other universes. */
  frames: FrameInk;
}

export interface FrameInk {
  /** The ink pool's ink, for a line drawn with a brush. */
  brush: string;
  /** Eight bits: the dark of the screen and the blue of its grid. */
  screen: string;
  grid: string;
  /** The neon city: the night round a tube, and its light. */
  night: string;
  glow: string;
  /** The scrapbook: a card to stick a picture on, and the tape. */
  card: string;
  tape: string;
}

export const PAGE_WIDTH = 1240;
export const PAGE_HEIGHT = 1754;
const MARGIN = 78;
const HEADER = 150;
const FOOTER = 170;
const GUTTER = 0.022;
const BORDER = 5;
const DISPLAY = '"Zhaixing Bangers", "Arial Black", "PingFang SC", "Microsoft YaHei", sans-serif';
const SMALL = '"Ark Pixel", ui-monospace, "PingFang SC", "Microsoft YaHei", monospace';
const SEAL = '"Songti SC", "STSong", "SimSun", "Noto Serif CJK SC", serif';

/** Turns the pixels of a captured panel (RGBA, bottom row first) into a small canvas. */
export function panelCanvas(data: Uint8Array, width: number, height: number, maxWidth = 900): HTMLCanvasElement {
  const full = document.createElement("canvas");
  full.width = width;
  full.height = height;
  const context = full.getContext("2d");
  if (context) {
    const image = context.createImageData(width, height);
    const row = width * 4;
    for (let y = 0; y < height; y++) {
      image.data.set(data.subarray((height - 1 - y) * row, (height - y) * row), y * row);
    }
    context.putImageData(image, 0, 0);
  }
  if (width <= maxWidth) return full;
  const small = document.createElement("canvas");
  small.width = maxWidth;
  small.height = Math.round((height * maxWidth) / width);
  small.getContext("2d")?.drawImage(full, 0, 0, small.width, small.height);
  return small;
}

/** Numbers in 0..1 that are the same for the same `seed`, so a page draws the same each time. */
function seeded(seed: number): () => number {
  let state = (seed * 2654435761) >>> 0 || 1;
  return (): number => {
    state = (state ^ (state << 13)) >>> 0;
    state = (state ^ (state >>> 17)) >>> 0;
    state = (state ^ (state << 5)) >>> 0;
    return state / 4294967296;
  };
}

/** A jagged outline round a rectangle, the same for the same `seed`: the edge of torn paper. */
function tornPath(context: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, seed: number): void {
  const random = seeded(seed);
  const step = 26;
  const bite = 9;
  context.beginPath();
  context.moveTo(x, y);
  for (let px = x + step; px < x + w; px += step) context.lineTo(px, y + (random() - 0.5) * bite);
  context.lineTo(x + w, y);
  for (let py = y + step; py < y + h; py += step) context.lineTo(x + w + (random() - 0.5) * bite, py);
  context.lineTo(x + w, y + h);
  for (let px = x + w - step; px > x; px -= step) context.lineTo(px, y + h + (random() - 0.5) * bite);
  context.lineTo(x, y + h);
  for (let py = y + h - step; py > y; py -= step) context.lineTo(x + (random() - 0.5) * bite, py);
  context.closePath();
}

/** Draws `image` so that it covers the rectangle, cut at the edges it overflows. */
function cover(
  context: CanvasRenderingContext2D,
  image: HTMLCanvasElement,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  const scale = Math.max(w / image.width, h / image.height);
  const sw = w / scale;
  const sh = h / scale;
  context.drawImage(image, (image.width - sw) / 2, (image.height - sh) / 2, sw, sh, x, y, w, h);
}

/**
 * The curve of the solver's convergence, in the bottom right corner of its panel: one dot per
 * step, the miss falling to the throw that went in, as a note pencilled on the drawing.
 */
function drawConvergence(
  context: CanvasRenderingContext2D,
  misses: readonly number[],
  x: number,
  y: number,
  w: number,
  h: number,
  ink: PageInk,
): void {
  const heights = convergence(misses);
  const bw = Math.min(250, w * 0.42);
  const bh = Math.min(120, h * 0.34);
  const bx = x + w - bw - 16;
  const by = y + h - bh - 16;
  context.save();
  context.fillStyle = ink.paper;
  context.globalAlpha = 0.92;
  context.fillRect(bx, by, bw, bh);
  context.globalAlpha = 1;
  context.strokeStyle = ink.pencil;
  context.fillStyle = ink.pencil;
  context.lineWidth = 2;
  context.setLineDash([7, 5]);
  context.strokeRect(bx, by, bw, bh);
  context.setLineDash([]);
  const at = (i: number): [number, number] => [
    bx + 18 + ((bw - 36) * i) / (heights.length - 1),
    by + bh - 16 - (bh - 50) * heights[i],
  ];
  context.lineWidth = 3;
  context.lineJoin = "round";
  context.beginPath();
  heights.forEach((_, i) => (i === 0 ? context.moveTo(...at(i)) : context.lineTo(...at(i))));
  context.stroke();
  heights.forEach((_, i) => {
    const [px, py] = at(i);
    context.beginPath();
    context.arc(px, py, i === heights.length - 1 ? 7 : 4.5, 0, Math.PI * 2);
    if (i === heights.length - 1) context.fillStyle = ink.seal;
    context.fill();
  });
  context.fillStyle = ink.pencil;
  context.font = `18px ${SMALL}`;
  context.textBaseline = "top";
  context.textAlign = "left";
  const first = misses[0];
  const last = misses[misses.length - 1];
  const from = Number.isFinite(first) ? first.toFixed(first < 1 ? 2 : 1) : "∞";
  context.fillText(`Δ ${from} → ${last.toFixed(2)}`, bx + 12, by + 9);
  context.restore();
}

/** A rectangle drawn by hand with a brush: three strokes, each a little off the line, the ink thinning. */
function brushFrame(context: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, seed: number, ink: PageInk): void {
  const random = seeded(seed);
  const off = (): number => (random() - 0.5) * 7;
  context.save();
  context.strokeStyle = ink.frames.brush;
  context.lineJoin = "round";
  context.lineCap = "round";
  for (const [width, alpha] of [
    [9, 0.85],
    [5, 0.6],
    [2.5, 0.9],
  ]) {
    context.lineWidth = width;
    context.globalAlpha = alpha;
    context.beginPath();
    context.moveTo(x + off(), y + off());
    context.lineTo(x + w / 2 + off(), y + off());
    context.lineTo(x + w + off(), y + off());
    context.lineTo(x + w + off(), y + h / 2 + off());
    context.lineTo(x + w + off(), y + h + off());
    context.lineTo(x + w / 2 + off(), y + h + off());
    context.lineTo(x + off(), y + h + off());
    context.lineTo(x + off(), y + h / 2 + off());
    context.closePath();
    context.stroke();
  }
  // The painter's seal, small, in the corner the caption leaves free
  context.globalAlpha = 1;
  context.fillStyle = ink.seal;
  context.fillRect(x + 18, y + h - 52, 34, 34);
  context.fillStyle = ink.paper;
  context.font = `bold 24px ${SEAL}`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText("墨", x + 35, y + h - 34);
  context.restore();
}

/** The picture in big square dots, in a frame of blocks whose corners step in. */
function pixelPanel(context: CanvasRenderingContext2D, image: HTMLCanvasElement, x: number, y: number, w: number, h: number, ink: PageInk): void {
  const dot = 7;
  const small = document.createElement("canvas");
  small.width = Math.max(1, Math.round(w / dot));
  small.height = Math.max(1, Math.round(h / dot));
  const shrink = small.getContext("2d");
  if (shrink) cover(shrink, image, 0, 0, small.width, small.height);
  context.save();
  context.imageSmoothingEnabled = false;
  context.drawImage(small, x, y, w, h);
  context.restore();
  const b = 12;
  context.fillStyle = ink.frames.screen;
  context.fillRect(x + b, y, w - 2 * b, b);
  context.fillRect(x + b, y + h - b, w - 2 * b, b);
  context.fillRect(x, y + b, b, h - 2 * b);
  context.fillRect(x + w - b, y + b, b, h - 2 * b);
  // The corners step in by one block: the round corner of a screen drawn in squares
  context.fillStyle = ink.paper;
  for (const [cx, cy] of [
    [x, y],
    [x + w - b, y],
    [x, y + h - b],
    [x + w - b, y + h - b],
  ]) {
    context.fillRect(cx, cy, b, b);
  }
  context.fillStyle = ink.frames.screen;
  for (const [cx, cy] of [
    [x + b, y + b],
    [x + w - 2 * b, y + b],
    [x + b, y + h - 2 * b],
    [x + w - 2 * b, y + h - 2 * b],
  ]) {
    context.fillRect(cx, cy, b, b);
  }
  context.strokeStyle = ink.frames.grid;
  context.lineWidth = 3;
  context.strokeRect(x + b + 1.5, y + b + 1.5, w - 2 * b - 3, h - 2 * b - 3);
}

/** The picture behind glass with rounded corners, in a dark housing with a tube of light round it. */
function neonPanel(context: CanvasRenderingContext2D, image: HTMLCanvasElement, x: number, y: number, w: number, h: number, ink: PageInk): void {
  const r = 22;
  context.save();
  context.beginPath();
  context.roundRect(x, y, w, h, r);
  context.clip();
  cover(context, image, x, y, w, h);
  context.restore();
  context.save();
  context.beginPath();
  context.roundRect(x, y, w, h, r);
  context.lineWidth = 12;
  context.strokeStyle = ink.frames.night;
  context.stroke();
  context.beginPath();
  context.roundRect(x + 3, y + 3, w - 6, h - 6, r - 3);
  context.lineWidth = 3;
  context.strokeStyle = ink.frames.glow;
  context.shadowColor = ink.frames.glow;
  context.shadowBlur = 16;
  context.stroke();
  context.stroke();
  context.restore();
}

/** The picture on a card a little askew, stuck down with two strips of tape. */
function scrapPanel(
  context: CanvasRenderingContext2D,
  image: HTMLCanvasElement,
  x: number,
  y: number,
  w: number,
  h: number,
  order: number,
  ink: PageInk,
): void {
  context.translate(x + w / 2, y + h / 2);
  context.rotate(order % 2 === 0 ? 0.018 : -0.024);
  context.translate(-(x + w / 2), -(y + h / 2));
  const m = 14;
  context.save();
  context.shadowColor = "rgba(0, 0, 0, 0.22)";
  context.shadowBlur = 10;
  context.shadowOffsetX = 3;
  context.shadowOffsetY = 5;
  context.fillStyle = ink.frames.card;
  context.fillRect(x, y, w, h);
  context.restore();
  cover(context, image, x + m, y + m, w - 2 * m, h - 2 * m);
  context.save();
  context.globalAlpha = 0.78;
  context.fillStyle = ink.frames.tape;
  // Across the corners, not past the card: the tape stays clear of the neighbouring panels
  for (const [cx, cy, turn] of [
    [x + 26, y + 18, -0.62],
    [x + w - 26, y + 18, 0.62],
  ]) {
    context.save();
    context.translate(cx, cy);
    context.rotate(turn);
    context.fillRect(-36, -11, 72, 22);
    context.restore();
  }
  context.restore();
}

function drawPanel(
  context: CanvasRenderingContext2D,
  panel: PagePanel,
  cell: Cell,
  order: number,
  area: { x: number; y: number; w: number; h: number },
  text: PageText,
  ink: PageInk,
): void {
  const x = area.x + cell.x * area.w;
  const y = area.y + cell.y * area.h;
  const w = cell.width * area.w;
  const h = cell.height * area.h;
  context.save();
  const frame = frameOf(panel);
  if (frame === "brush") {
    cover(context, panel.image, x, y, w, h);
    brushFrame(context, x, y, w, h, order + 11, ink);
  } else if (frame === "pixel") {
    pixelPanel(context, panel.image, x, y, w, h, ink);
  } else if (frame === "neon") {
    neonPanel(context, panel.image, x, y, w, h, ink);
  } else if (frame === "scrap") {
    scrapPanel(context, panel.image, x, y, w, h, order, ink);
  } else if (cell.torn) {
    // Pasted on a little askew, with the shadow of a scrap that does not lie quite flat
    context.translate(x + w / 2, y + h / 2);
    context.rotate(-0.022);
    context.translate(-(x + w / 2), -(y + h / 2));
    context.save();
    context.shadowColor = "rgba(0, 0, 0, 0.28)";
    context.shadowBlur = 14;
    context.shadowOffsetX = 5;
    context.shadowOffsetY = 8;
    tornPath(context, x - 12, y - 12, w + 24, h + 24, order + 7);
    context.fillStyle = ink.paper;
    context.fill();
    context.restore();
    context.save();
    tornPath(context, x, y, w, h, order + 3);
    context.clip();
    cover(context, panel.image, x - 6, y - 6, w + 12, h + 12);
    context.restore();
  } else {
    cover(context, panel.image, x, y, w, h);
    context.lineWidth = BORDER;
    context.strokeStyle = ink.ink;
    context.strokeRect(x, y, w, h);
  }
  if (panel.solver && panel.solver.length > 1) drawConvergence(context, panel.solver, x, y, w, h, ink);
  drawCaption(context, [`${order + 1} · ${text.planets[panel.body - 1] ?? ""}`, howOf(panel, text.how)], x, y, w, ink);
  context.restore();
}

/**
 * The caption box in the corner of a panel `w` wide: the number of the panel and the planet, and
 * how it went in. In a narrow panel the two stand on lines of their own, as small as they must.
 */
function drawCaption(
  context: CanvasRenderingContext2D,
  parts: readonly string[],
  x: number,
  y: number,
  w: number,
  ink: PageInk,
): void {
  const room = w - 28 - 24;
  const broad = (lines: readonly string[]): number => Math.max(...lines.map((line) => context.measureText(line).width));
  context.font = `22px ${SMALL}`;
  const one = [parts.join(" · ")];
  const lines = broad(one) <= room ? one : parts;
  const size = Math.min(22, Math.floor((22 * room) / broad(lines)));
  context.font = `${size}px ${SMALL}`;
  const width = broad(lines) + 24;
  const height = lines.length * (size + 6) + 10;
  context.fillStyle = ink.paper;
  context.fillRect(x + 14, y + 14, width, height);
  context.lineWidth = 2.5;
  context.strokeStyle = ink.ink;
  context.strokeRect(x + 14, y + 14, width, height);
  context.fillStyle = ink.ink;
  context.textBaseline = "middle";
  context.textAlign = "left";
  lines.forEach((line, i) => context.fillText(line, x + 26, y + 20 + (size + 6) * (i + 0.5)));
}

/** Draws the page. An empty round gives the paper with its header and nothing else. */
export function composePage(panels: readonly PagePanel[], text: PageText, ink: PageInk): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = PAGE_WIDTH;
  canvas.height = PAGE_HEIGHT;
  const context = canvas.getContext("2d");
  if (!context) return canvas;
  context.fillStyle = ink.paper;
  context.fillRect(0, 0, PAGE_WIDTH, PAGE_HEIGHT);

  // Header: the title, the number of the page and the date, over a rule
  context.fillStyle = ink.ink;
  context.textBaseline = "alphabetic";
  context.textAlign = "left";
  context.font = `76px ${DISPLAY}`;
  context.fillText(text.title, MARGIN, MARGIN + 70);
  context.textAlign = "right";
  context.font = `24px ${SMALL}`;
  context.fillText(`${text.number} · ${text.date}`, PAGE_WIDTH - MARGIN, MARGIN + 66);
  context.fillRect(MARGIN, MARGIN + 92, PAGE_WIDTH - MARGIN * 2, 4);

  const area = {
    x: MARGIN,
    y: MARGIN + HEADER - 24,
    w: PAGE_WIDTH - MARGIN * 2,
    h: PAGE_HEIGHT - MARGIN * 2 - HEADER - FOOTER + 24,
  };
  const shaped = panels.map((panel) => ({ ...panel, aspect: panel.image.width / panel.image.height }));
  const cells = layoutPage(shaped, area.w / area.h, GUTTER);
  // The torn panel is pasted on last, over its neighbours' edges
  const order = [...cells.keys()].sort((a, b) => Number(cells[a].torn) - Number(cells[b].torn));
  for (const k of order) drawPanel(context, panels[cells[k].index], cells[k], k, area, text, ink);

  // Footer: how many went in, and the seal: 中, "made"
  const base = PAGE_HEIGHT - MARGIN;
  context.fillStyle = ink.ink;
  context.fillRect(MARGIN, base - FOOTER + 34, PAGE_WIDTH - MARGIN * 2, 2);
  context.textAlign = "left";
  context.textBaseline = "alphabetic";
  context.font = `30px ${SMALL}`;
  context.fillText(text.made, MARGIN, base - 46);
  const size = 104;
  context.save();
  context.translate(PAGE_WIDTH - MARGIN - size / 2 - 6, base - size / 2 - 4);
  context.rotate(-0.07);
  context.fillStyle = ink.seal;
  context.beginPath();
  context.roundRect(-size / 2, -size / 2, size, size, 12);
  context.fill();
  context.fillStyle = ink.paper;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = `bold 74px ${SEAL}`;
  context.fillText("中", 0, 4);
  context.restore();
  // The cards made in this round: a small seal each, in a row toward the big one
  const seals = text.seals ?? [];
  const small = 54;
  for (let i = 0; i < seals.length; i++) {
    context.save();
    context.translate(PAGE_WIDTH - MARGIN - size - 40 - small / 2 - i * (small + 8), base - size / 2 - 4);
    context.rotate(i % 2 === 0 ? 0.05 : -0.04);
    context.fillStyle = ink.seal;
    context.beginPath();
    context.roundRect(-small / 2, -small / 2, small, small, 7);
    context.fill();
    context.fillStyle = ink.paper;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.font = `bold 36px ${SEAL}`;
    context.fillText(seals[i], 0, 2);
    context.restore();
  }
  return canvas;
}

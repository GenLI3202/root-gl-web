/** What lies over the last picture: the bare rim of the sheet, the words under it, the seal. */
import { DRAWING, SHEET } from "../render/tones";
import { random } from "../sim/noise";

type Pen = CanvasRenderingContext2D;

export interface Caption {
  title: string;
  line: string;
  /** The title as brush lettering, already coloured; the words stand in for it */
  brush: HTMLCanvasElement | null;
}

/**
 * The rim: the picture ends in the loose ends of its strokes, and beyond them the paper is bare.
 * `wide` pixels of it, `come` of them so far (0 … 1).
 */
export function rim(pen: Pen, w: number, h: number, wide: number, come: number): void {
  if (come <= 0) return;
  const next = random(12);
  const out = wide * come;
  pen.save();
  pen.fillStyle = SHEET;
  pen.strokeStyle = SHEET;
  pen.lineCap = "round";
  const bare = out * 0.7;
  pen.fillRect(0, 0, w, bare);
  pen.fillRect(0, h - bare, w, bare);
  pen.fillRect(0, 0, bare, h);
  pen.fillRect(w - bare, 0, bare, h);
  // Gaps between the strokes, slanting as the pencil went, reach into the picture
  const lean = 0.5;
  const gap = wide * 0.075;
  const round = 2 * (w + h);
  for (let at = 0; at < round; at += gap * 1.25) {
    const long = out * (0.62 + 0.62 * next() ** 2.4);
    const thick = gap * (0.6 + 0.9 * next());
    pen.lineWidth = thick;
    pen.globalAlpha = 0.45 + 0.55 * next();
    let [x, y, dx, dy] = [0, 0, 0, 0];
    if (at < w) [x, y, dx, dy] = [at, 0, -lean, 1];
    else if (at < w + h) [x, y, dx, dy] = [w, at - w, -1, lean];
    else if (at < 2 * w + h) [x, y, dx, dy] = [at - w - h, h, lean, -1];
    else [x, y, dx, dy] = [0, at - 2 * w - h, 1, -lean];
    pen.beginPath();
    pen.moveTo(x, y);
    pen.quadraticCurveTo(
      x + dx * long * 0.5 + dy * long * 0.05,
      y + dy * long * 0.5,
      x + dx * long,
      y + dy * long,
    );
    pen.stroke();
  }
  pen.restore();
}

/** Title and date to the left of the seal, the seal itself falling onto the sheet */
export function sign(
  pen: Pen,
  caption: Caption,
  font: string,
  place: { x: number; y: number; k: number },
  written: number,
  press: number,
): void {
  const { x, y, k } = place;
  const size = 46 * k;
  pen.save();
  pen.globalAlpha = written;
  pen.fillStyle = DRAWING.ink;
  pen.strokeStyle = SHEET;
  pen.lineJoin = "round";
  pen.textAlign = "right";
  const { brush } = caption;
  if (brush) {
    const wide = Math.min(190, (64 * brush.width) / brush.height) * k;
    const high = (wide * brush.height) / brush.width;
    pen.shadowColor = SHEET;
    pen.shadowBlur = 5 * k;
    // Twice, as one breath of paper is too little on the hatching
    for (let i = 0; i < 2; i++) pen.drawImage(brush, x - size * 0.7 - wide, y + 2 * k - high, wide, high);
    pen.shadowBlur = 0;
  }
  for (const [text, high, off, weight] of [
    [brush ? "" : caption.title, 25, -3, 700],
    [caption.line, 18, 20, 500],
  ] as const) {
    pen.font = `${weight} ${high * k}px ${font}`;
    // Bare paper under the letters, wherever a stroke runs there
    pen.lineWidth = 5 * k;
    pen.strokeText(text, x - size * 0.72, y + off * k);
    pen.fillText(text, x - size * 0.72, y + off * k);
  }
  pen.restore();
  seal(pen, x, y, size, press);
}

/** The seal: one white line down a red square. `press` runs from 0 (in the air) to 1 */
function seal(pen: Pen, x: number, y: number, size: number, press: number): void {
  if (press <= 0) return;
  const next = random(3);
  const big = 1 + 0.35 * (1 - press);
  pen.save();
  pen.translate(x, y);
  pen.rotate(-0.035);
  pen.scale(big, big);
  pen.globalAlpha = Math.min(1, press * 1.2);
  pen.fillStyle = DRAWING.seal;
  pen.beginPath();
  const half = size / 2;
  const edge = 26;
  for (let i = 0; i < edge * 4; i++) {
    const side = Math.floor(i / edge);
    const u = (i % edge) / edge;
    const rough = half - size * 0.018 * next();
    const p = (u * 2 - 1) * half;
    const at = [[p, -rough], [rough, p], [-p, rough], [-rough, -p]][side];
    pen.lineTo(at[0], at[1]);
  }
  pen.fill();
  pen.strokeStyle = SHEET;
  pen.lineCap = "round";
  pen.lineWidth = size * 0.085;
  pen.beginPath();
  pen.moveTo(-size * 0.06, -size * 0.34);
  pen.bezierCurveTo(size * 0.42, -size * 0.22, -size * 0.44, 0, size * 0.02, size * 0.06);
  pen.bezierCurveTo(size * 0.36, size * 0.12, size * 0.1, size * 0.28, -size * 0.12, size * 0.34);
  pen.stroke();
  pen.lineWidth = size * 0.05;
  pen.strokeRect(-size * 0.41, -size * 0.41, size * 0.82, size * 0.82);
  pen.restore();
}

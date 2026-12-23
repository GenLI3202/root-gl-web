import { seeded } from "./bodies";

/**
 * Comic lettering and the seal, drawn on 2D canvases and used as flat layers in the scene.
 * The display face is Bangers (SIL Open Font License), self-hosted; see public/game/CREDITS.json.
 */

const FONT_FAMILY = "Zhaixing Bangers";
const FONT_URL = "/game/fonts/bangers-latin.woff2";
const CJK_FAMILY = "Zhaixing KuaiLe";
const CJK_URL = "/game/fonts/zcool-kuaile-sfx.woff2";

let fontsReady: Promise<void> | null = null;

/** Loads the display faces once. Lettering drawn before this resolves uses a fallback face. */
export function loadLetteringFonts(): Promise<void> {
  if (fontsReady) return fontsReady;
  const load = async (family: string, url: string): Promise<void> => {
    const face = new FontFace(family, `url(${url}) format("woff2")`);
    document.fonts.add(await face.load());
  };
  fontsReady = Promise.all([load(FONT_FAMILY, FONT_URL), load(CJK_FAMILY, CJK_URL)]).then(
    () => undefined,
    () => undefined,
  );
  return fontsReady;
}

function hex(color: number): string {
  return `#${color.toString(16).padStart(6, "0")}`;
}

export interface LetterStyle {
  fill: number;
  dots: number;
  outline: number;
  /** Colour of the block shadow behind the letter. */
  depth: number;
  /** Colour of the thin line of paper round the whole letter. */
  keyline: number;
}

export interface LetterArt {
  canvas: HTMLCanvasElement;
  /** Advance of this glyph relative to its em size, for laying letters next to each other. */
  advance: number;
}

/**
 * Draws one glyph the way a printed sound effect looks: a block shadow, a heavy outline, a flat
 * fill and a field of dots that thickens toward the bottom.
 */
export function drawLetter(char: string, style: LetterStyle, size = 320): LetterArt {
  const canvas = document.createElement("canvas");
  const pad = size * 0.28;
  const ctx = canvas.getContext("2d");
  const cjk = /[　-鿿]/.test(char);
  const font = `${size}px "${cjk ? CJK_FAMILY : FONT_FAMILY}", Impact, "Arial Black", sans-serif`;
  if (!ctx) return { canvas, advance: 0.6 };
  ctx.font = font;
  const metrics = ctx.measureText(char);
  const width = Math.max(metrics.width, size * 0.2);
  canvas.width = Math.ceil(width + pad * 2);
  canvas.height = Math.ceil(size * 1.05 + pad * 2);
  ctx.font = font;
  ctx.textBaseline = "alphabetic";
  ctx.lineJoin = "round";
  const x = pad;
  const y = pad + size * 0.88;
  const outline = size * 0.085;

  // Block shadow: the glyph repeated down and to the right
  const depth = size * 0.11;
  ctx.strokeStyle = hex(style.keyline);
  ctx.lineWidth = outline * 2.7;
  for (let i = 10; i >= 0; i--) {
    const o = (depth * i) / 10;
    ctx.strokeText(char, x + o, y + o * 0.8);
  }
  ctx.fillStyle = hex(style.depth);
  ctx.strokeStyle = hex(style.outline);
  ctx.lineWidth = outline * 2;
  for (let i = 10; i >= 1; i--) {
    const o = (depth * i) / 10;
    ctx.strokeText(char, x + o, y + o * 0.8);
  }
  for (let i = 10; i >= 1; i--) {
    const o = (depth * i) / 10;
    ctx.fillText(char, x + o, y + o * 0.8);
  }

  ctx.strokeText(char, x, y);
  ctx.fillStyle = hex(style.fill);
  ctx.fillText(char, x, y);

  // Dots, clipped to the glyph
  const dots = document.createElement("canvas");
  dots.width = canvas.width;
  dots.height = canvas.height;
  const dctx = dots.getContext("2d");
  if (dctx) {
    dctx.font = font;
    dctx.textBaseline = "alphabetic";
    dctx.fillStyle = "#000";
    dctx.fillText(char, x, y);
    dctx.globalCompositeOperation = "source-in";
    dctx.fillStyle = hex(style.dots);
    const pitch = size * 0.058;
    const top = pad + size * 0.12;
    dctx.beginPath();
    for (let row = 0; row * pitch < canvas.height; row++) {
      for (let col = 0; col * pitch < canvas.width; col++) {
        const px = col * pitch + (row % 2) * pitch * 0.5;
        const py = row * pitch * 0.866;
        const t = Math.min(1, Math.max(0, (py - top) / (size * 0.78)));
        const r = pitch * 0.5 * Math.sqrt(t) * 0.92;
        if (r > 0.6) {
          dctx.moveTo(px + r, py);
          dctx.arc(px, py, r, 0, Math.PI * 2);
        }
      }
    }
    // source-in needs a single fill over the glyph shape
    dctx.fill();
    ctx.drawImage(dots, 0, 0);
  }

  // Outline again, thin, to tidy the edge the dots reached
  ctx.lineWidth = outline * 0.5;
  ctx.strokeText(char, x, y);
  hardenAlpha(ctx, canvas);
  return { canvas, advance: width / size };
}

/** Pushes every pixel to fully opaque or fully clear so the cut-out edge stays crisp. */
function hardenAlpha(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement): void {
  const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = image.data;
  for (let i = 3; i < data.length; i += 4) data[i] = data[i] > 110 ? 255 : 0;
  ctx.putImageData(image, 0, 0);
}

/** The seal that marks a made shot: the character 中 cut in relief, pressed in red. */
export function drawSeal(color: number, size = 256): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const random = seeded(77);
  const u = size / 100;
  ctx.strokeStyle = hex(color);
  ctx.fillStyle = hex(color);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Frame
  ctx.lineWidth = 7 * u;
  ctx.beginPath();
  ctx.roundRect(8 * u, 8 * u, 84 * u, 84 * u, 9 * u);
  ctx.stroke();

  // 中: a wide box and the stroke through its middle
  ctx.lineWidth = 8.5 * u;
  ctx.beginPath();
  ctx.rect(27 * u, 36 * u, 46 * u, 25 * u);
  ctx.stroke();
  ctx.lineWidth = 9.5 * u;
  ctx.beginPath();
  ctx.moveTo(50 * u, 22 * u);
  ctx.lineTo(50 * u, 80 * u);
  ctx.stroke();

  // Wear: the stone never prints evenly
  ctx.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 90; i++) {
    const r = (0.4 + random() * 1.5) * u;
    ctx.beginPath();
    ctx.arc(random() * size, random() * size, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalCompositeOperation = "source-over";
  hardenAlpha(ctx, canvas);
  return canvas;
}

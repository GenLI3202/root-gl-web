/**
 * The names of the site's rooms, painted on the signpost's five blades in the page's own
 * language: a small picture with one row for each blade, laid on the wood by the drawing pass.
 */
import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter, Matrix4 } from "three";
import { SIGNPOST_BLADES } from "../anchors";
import { composeMatrix } from "../kit";
import { PLACE } from "../layout";

/** Pixels of one row, and how much of its height the letters may take */
const ROW = { wide: 640, high: 128 } as const;
const LETTERS = 0.74;
const CJK = /[\u3400-\u9fff]/;

export interface Signs {
  /** One name for each blade, from the top */
  words: readonly string[];
  /** The hand they are painted in, as a CSS font family */
  family: string;
}

/** From the world into the signpost's own frame */
export function signpostMatrix(): Matrix4 {
  const { x, y, z, yaw } = PLACE.signpost;
  return composeMatrix({ at: [x, y, z], rot: [0, yaw, 0] }).invert();
}

/** The size at which a name fills its row without running over it, in pixels */
export function letterSize(widthAtRowHeight: number): number {
  const tallest = ROW.high * LETTERS;
  return Math.min(tallest, (tallest * ROW.wide * 0.96) / Math.max(1, widthAtRowHeight));
}

export async function drawSigns({ words, family }: Signs): Promise<CanvasTexture | null> {
  const canvas = document.createElement("canvas");
  canvas.width = ROW.wide;
  canvas.height = ROW.high * SIGNPOST_BLADES.length;
  const pen = canvas.getContext("2d");
  if (!pen) return null;
  pen.fillStyle = "#000";
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.fillStyle = "#fff";
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  // The Chinese hand has one weight only; a made-up bold would clog its strokes
  const fontOf = (word: string, size: number): string =>
    `${CJK.test(word) ? 400 : 700} ${size.toFixed(1)}px ${family}`;
  const tallest = ROW.high * LETTERS;
  await Promise.all(
    words.map((word) => document.fonts.load(fontOf(word, tallest), word).catch(() => []))
  );
  words.slice(0, SIGNPOST_BLADES.length).forEach((word, row) => {
    pen.font = fontOf(word, tallest);
    pen.font = fontOf(word, letterSize(pen.measureText(word).width));
    pen.fillText(word, ROW.wide / 2, (row + 0.53) * ROW.high);
  });
  const texture = new CanvasTexture(canvas);
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.anisotropy = 4;
  return texture;
}

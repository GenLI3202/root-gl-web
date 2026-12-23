/**
 * The style dial. "shanye" is the valley as designed: pencil in the west, ink in the east,
 * pixels in the lake. The other three turn the whole world into one pure style. Pure
 * functions, so the weights can be unit-tested.
 */
import { clamp, lerp, smoothstep } from "./noise";

export const STYLE_IDS = ["shanye", "pencil", "ink", "pixel"] as const;
export type StyleId = (typeof STYLE_IDS)[number];

export interface StyleWeights {
  /** 1: the ink share follows world position; 0: `ink` applies everywhere */
  spatial: number;
  /** Ink share everywhere when `spatial` is 0 (0 = all pencil, 1 = all ink) */
  ink: number;
  /** Share of the pixel style over the whole picture */
  pixel: number;
  /** 0 = draw at full size, 1 = draw at the pixel style's small size */
  coarse: number;
}

const TARGETS: Record<StyleId, StyleWeights> = {
  shanye: { spatial: 1, ink: 0, pixel: 0, coarse: 0 },
  pencil: { spatial: 0, ink: 0, pixel: 0, coarse: 0 },
  ink: { spatial: 0, ink: 1, pixel: 0, coarse: 0 },
  pixel: { spatial: 0, ink: 0, pixel: 1, coarse: 1 },
};

export function isStyleId(value: unknown): value is StyleId {
  return typeof value === "string" && (STYLE_IDS as readonly string[]).includes(value);
}

export function styleWeights(style: StyleId): StyleWeights {
  return { ...TARGETS[style] };
}

/** The picture gets coarser in a few visible steps instead of a smooth zoom */
function stepped(t: number, steps: number): number {
  return Math.round(clamp(t, 0, 1) * steps) / steps;
}

/**
 * Weights part-way through a change of style, `t` from 0 to 1. Colour treatment cross-fades
 * over the first two thirds; the picture's resolution steps down (or up) over the last half,
 * so going to pixels reads as the drawing breaking into blocks.
 */
export function blendStyles(from: StyleId, to: StyleId, t: number): StyleWeights {
  const a = TARGETS[from];
  const b = TARGETS[to];
  const k = clamp(t, 0, 1);
  const colour = smoothstep(0, 0.67, k);
  const towardCoarse = b.coarse > a.coarse;
  const size = towardCoarse ? smoothstep(0.45, 1, k) : smoothstep(0, 0.55, k);
  return {
    spatial: lerp(a.spatial, b.spatial, colour),
    ink: lerp(a.ink, b.ink, colour),
    pixel: lerp(a.pixel, b.pixel, colour),
    coarse: stepped(lerp(a.coarse, b.coarse, size), 5),
  };
}

/** Share of ink at a world x in the "shanye" style, before the shader adds its noisy edge */
export function inkShareAt(x: number): number {
  return smoothstep(-10, 30, x);
}

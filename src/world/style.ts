/**
 * The style dial. "shanye" is the valley as designed: pencil in the west, ink in the east. The
 * other two turn the whole world into one pure style. Pure functions, so the weights can be
 * unit-tested.
 */
import { lerp, smoothstep } from "./noise";

export const STYLE_IDS = ["shanye", "pencil", "ink"] as const;
export type StyleId = (typeof STYLE_IDS)[number];

export interface StyleWeights {
  /** 1: the ink share follows world position; 0: `ink` applies everywhere */
  spatial: number;
  /** Ink share everywhere when `spatial` is 0 (0 = all pencil, 1 = all ink) */
  ink: number;
}

const TARGETS: Record<StyleId, StyleWeights> = {
  shanye: { spatial: 1, ink: 0 },
  pencil: { spatial: 0, ink: 0 },
  ink: { spatial: 0, ink: 1 },
};

export function isStyleId(value: unknown): value is StyleId {
  return typeof value === "string" && (STYLE_IDS as readonly string[]).includes(value);
}

export function styleWeights(style: StyleId): StyleWeights {
  return { ...TARGETS[style] };
}

/** Weights part-way through a change of style, `t` from 0 to 1: one hand fades into the other */
export function blendStyles(from: StyleId, to: StyleId, t: number): StyleWeights {
  const a = TARGETS[from];
  const b = TARGETS[to];
  const share = smoothstep(0, 0.67, t);
  return { spatial: lerp(a.spatial, b.spatial, share), ink: lerp(a.ink, b.ink, share) };
}

/** Share of ink at a world x in the "shanye" style, before the shader adds its noisy edge */
export function inkShareAt(x: number): number {
  return smoothstep(-10, 30, x);
}

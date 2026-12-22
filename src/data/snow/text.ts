import type { SnowText } from "./types";

/** Chinese, English and German in that order: the course has a lot of short lines */
export const t = (zh: string, en: string, de: string): SnowText => ({ zh, en, de });

/** One piece of a text: the same for everyone, or one word for each front foot */
export type SidePart = string | { regular: string; goofy: string };

/** Splits "put your {left|right} foot in" into plain pieces and pieces that depend on the front foot */
export function sideParts(text: string): SidePart[] {
  return text
    .split(/(\{[^{}|]*\|[^{}|]*\})/)
    .filter(Boolean)
    .map((part) => {
      const m = /^\{([^{}|]*)\|([^{}|]*)\}$/.exec(part);
      return m ? { regular: m[1], goofy: m[2] } : part;
    });
}

/** The text as a regular or goofy rider reads it */
export const forSide = (text: string, side: "regular" | "goofy"): string =>
  sideParts(text)
    .map((p) => (typeof p === "string" ? p : p[side]))
    .join("");

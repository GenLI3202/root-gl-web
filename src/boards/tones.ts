/** The colours of the makers' holds near by: where light falls, the stuff itself, its shade, its hollows, and the chalk on it */
import type { Stuff } from "@/data/boards/models/types";

export type Tones = Readonly<Record<"lit" | "base" | "low" | "pit" | "dust", string>>;

export const TONES: Readonly<Record<Stuff, Tones>> = {
  yellow: { lit: "#ffe892", base: "#f6c640", low: "#c48a1c", pit: "#6d470f", dust: "#fffaf0" },
  white: { lit: "#ffffff", base: "#f4f2f6", low: "#b8b3bf", pit: "#6b6674", dust: "#ffffff" },
  /* its light and its own colour far enough apart, or the grains would not show */
  black: { lit: "#a195c4", base: "#5b4f80", low: "#33284d", pit: "#150e26", dust: "#fbf8ff" },
  resin: { lit: "#dbe3f2", base: "#aab5ce", low: "#727d9e", pit: "#363f5d", dust: "#fffdf8" },
  grip: { lit: "#eeecf4", base: "#cbc8d6", low: "#8d889f", pit: "#4b4660", dust: "#ffffff" },
  birch: { lit: "#fbdcab", base: "#ecc083", low: "#c8904d", pit: "#a8713a", dust: "#fff8ea" },
  pale: { lit: "#fdeadb", base: "#efd0b6", low: "#cfa283", pit: "#aa7a5c", dust: "#fffaf5" },
};
/** smooth plastic, and the window it throws back */
export const GLOSS = { base: "#262d47", low: "#161b30", sky: "#f1f7ff", dim: "#6474a6" } as const;
/** as light as chalk itself: on these a hand shows by the grains it has filled, not by their colour */
export const LIGHT_STUFF: readonly Stuff[] = ["white", "grip"];

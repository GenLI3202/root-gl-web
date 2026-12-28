/** The colours of the climbing wall, by day and in the evening: the lessons' own, put on wood, holds and the hall */
import { Vector3 } from "three";
import type { Air, Paint, Palette } from "../ink";

/** the skylight: high, in front and to the left */
export const SUN = new Vector3(-0.35, 0.75, 0.6).normalize();

const flat = (c: string): Paint => ({ tones: [c, c, c] });
const paint = (lit: string, mid: string, dark: string, steps: readonly [number, number] = [0.5, 0.2]): Paint => ({
  tones: [lit, mid, dark],
  steps,
});

export const DAY: Palette = {
  line: flat("#1b1330"),
  seam: flat("#8d7a86"),
  dot: flat("#5a4a68"),
  wall: paint("#fff0d9", "#fbe6c8", "#eccfa4", [0.3, 0.1]),
  bay: paint("#fdebd0", "#f8e0bd", "#eed0a2", [0.45, 0.16]),
  side: flat("#dcb98c"),
  shade: flat("#edd2ab"),
  steep: flat("#8a76dd"),
  steepShade: flat("#7a66cd"),
  roof: flat("#4a3a86"),
  volume: paint("#cbbcff", "#a892f5", "#7f6ad0", [0.62, 0.3]),
  strip: flat("#d4ff3f"),
  route: paint("#ff8a3c", "#f56a1e", "#c94d14", [0.42, -0.05]),
  rose: paint("#ff9ec7", "#f283b2", "#d2608f", [0.42, -0.05]),
  blue: paint("#8fd0ff", "#6cb7f0", "#4a93cf", [0.42, -0.05]),
  plain: paint("#f3ddb8", "#dfc194", "#bd9a6a", [0.42, -0.05]),
  skin: paint("#ffd9c2", "#ffd0b5", "#f0b394", [0.1, -0.45]),
  hair: paint("#4b3c74", "#3a2d5c", "#2a2046", [0.45, -0.25]),
  coat: paint("#c4b3ff", "#b6a2ff", "#957fe6", [0.45, -0.25]),
  leg: paint("#4a3c80", "#3b2f6b", "#2d2355", [0.5, -0.2]),
  shoe: paint("#ddff5c", "#d4ff3f", "#a9d020", [0.4, -0.35]),
  sole: flat("#33284f"),
  bag: paint("#ffb3d3", "#ff9ec7", "#ec86b3", [0.4, -0.3]),
  collar: flat("#ffd3e6"),
  mouth: flat("#c9588c"),
  belt: flat("#5a4797"),
  chalk: flat("#ffffff"),
  mat: paint("#6f5ab8", "#5b479c", "#3b2f6b", [0.6, 0.3]),
  matShade: flat("#4c3a88"),
  deck: paint("#c9b8ff", "#b6a2ff", "#8d79dc", [0.6, 0.3]),
  deckShade: flat("#a08be8"),
  beam: paint("#8d79dc", "#5f4da6", "#41347a", [0.5, 0.1]),
  bucket: paint("#cbbcff", "#b6a2ff", "#8d79dc", [0.5, 0.05]),
  wood: paint("#ffb066", "#f0964a", "#cf7430", [0.5, 0.1]),
  brush: paint("#fff6df", "#f3e3bd", "#dcc593", [0.5, 0.1]),
  cloud: flat("#ffffff"),
  hill: flat("#a9d3f7"),
};

export const NIGHT: Palette = {
  ...DAY,
  line: flat("#120c24"),
  seam: flat("#8a7180"),
  wall: paint("#e8cfaa", "#dcc09a", "#bf9d74", [0.3, 0.1]),
  bay: paint("#d6b991", "#c7a881", "#b0916b", [0.45, 0.16]),
  side: flat("#a78560"),
  shade: flat("#c8a67c"),
  steep: flat("#6552b4"),
  steepShade: flat("#5644a2"),
  roof: flat("#32265f"),
  volume: paint("#a996ee", "#8570d6", "#5f4cae", [0.62, 0.3]),
  plain: paint("#dcc19a", "#c2a278", "#997a53", [0.42, -0.05]),
  coat: paint("#b6a4f7", "#a48fee", "#7f69cc", [0.45, -0.25]),
  mat: paint("#4c3c8a", "#3e3076", "#2a1f55", [0.6, 0.3]),
  matShade: flat("#33276a"),
  deck: paint("#9b88dc", "#8874cc", "#6655a4", [0.6, 0.3]),
  deckShade: flat("#7562bb"),
  beam: paint("#5d4c9c", "#41347a", "#2a2056", [0.5, 0.1]),
  cloud: flat("#3f4486"),
  hill: flat("#2b3170"),
};

export const DAY_AIR: Air = { haze: "#fff6e6", from: 9, to: 34, most: 0.42 };
export const NIGHT_AIR: Air = { haze: "#6a5fa8", from: 9, to: 34, most: 0.34 };
/** top and horizon */
export const DAY_SKY = ["#7cc0fb", "#c9e8ff"] as const;
export const NIGHT_SKY = ["#191a4a", "#4a4a94"] as const;
export const DAY_GLOW = "#ffffff";
export const NIGHT_GLOW = "#7f7bd0";

/**
 * Every colour the valley uses, in one place. Values are display-referred sRGB: the world's
 * shaders pass them straight through, so a hex here is the hex on screen.
 */

export type RGB = readonly [number, number, number];

/** "#rrggbb" to components in 0..1 */
export function rgb(hex: string): RGB {
  const value = parseInt(hex.slice(1), 16);
  return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
}

export function mix(a: RGB, b: RGB, t: number): RGB {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

export function scale(a: RGB, k: number): RGB {
  return [a[0] * k, a[1] * k, a[2] * k];
}

/** The sheet the valley is drawn on, and the two drawing tools' own colours */
export const PAPER = rgb("#f5eedd");
export const PAPER_NIGHT = rgb("#1d2440");
export const GRAPHITE = rgb("#4a443e");
export const INK = rgb("#211f1d");

/** The site's red, kept for the bike and the seal */
export const ACCENT = rgb("#e63946");
export const LAPIERRE = rgb("#7d1f2f");
export const LAPIERRE_DEEP = rgb("#5a1422");

/**
 * The little figure, in the colours it has in the training room: skin for the head and
 * forearms, a lavender top, indigo legs, ink for the feet.
 */
export const FIGURE = {
  skin: rgb("#ffd9c2"),
  top: rgb("#b6a2ff"),
  leg: rgb("#3b2f6b"),
  ink: rgb("#1b1330"),
} as const;

/** What things are made of, as a coloured pencil would pick them */
export const C = {
  grass: rgb("#a39c68"),
  grassDry: rgb("#b8a273"),
  grassDeep: rgb("#808a58"),
  grassAutumn: rgb("#b3925f"),
  grassTip: rgb("#dcc684"),
  seed: rgb("#c98a44"),
  shore: rgb("#cdb684"),
  shoreWet: rgb("#8d8a72"),
  soil: rgb("#b0905f"),

  rock: rgb("#aaa69d"),
  rockWarm: rgb("#bcae98"),
  rockDark: rgb("#7d7974"),
  rockAlp: rgb("#8189b4"),
  rockAlpWarm: rgb("#c2a48e"),
  snow: rgb("#fcfbf6"),

  /** The painted bank, in the mineral colours of old blue-green landscapes */
  stoneOchre: rgb("#dcb27a"),
  stoneOchreDeep: rgb("#c39a68"),
  moss: rgb("#93b06a"),
  mossBlue: rgb("#6fae8c"),
  malachite: rgb("#4fa394"),
  azurite: rgb("#3f7f96"),
  peakSlope: rgb("#8fb07a"),
  peakFoot: rgb("#d9a765"),
  peakLit: rgb("#dfe8c8"),
  /** The limestone of the Longmen cliff */
  honey: rgb("#d9b981"),
  honeyLight: rgb("#e6cc9c"),
  honeyDeep: rgb("#b98f58"),
  blossom: rgb("#f2a6b3"),
  blossomPale: rgb("#f7c5cc"),
  blossomDeep: rgb("#e8808f"),
  blossomBark: rgb("#5b4334"),

  larch: rgb("#e3a72e"),
  larchDeep: rgb("#d2861f"),
  spruce: rgb("#2f6d48"),
  spruceDeep: rgb("#245640"),
  pine: rgb("#6fae86"),
  pineDeep: rgb("#3f7a5a"),
  trunk: rgb("#7b5b3c"),
  trunkEast: rgb("#7a5a41"),
  bush: rgb("#7fa24a"),
  flower: rgb("#f7f3e6"),

  wood: rgb("#cb8d4c"),
  woodLight: rgb("#dfa765"),
  woodDark: rgb("#9a6336"),
  log: rgb("#b9793f"),
  slate: rgb("#6f6b75"),
  slateLight: rgb("#8a8690"),
  stone: rgb("#b4ac9f"),
  stoneDark: rgb("#8f887d"),
  stoneLight: rgb("#e9e2cf"),
  glass: rgb("#f6d58a"),
  glassCold: rgb("#9fb6cf"),
  solar: rgb("#2d4c90"),
  solarLine: rgb("#8fa9dd"),

  road: rgb("#9d9a9b"),
  roadLine: rgb("#f3efe2"),
  rail: rgb("#c8c2b6"),
  pole: rgb("#8a6a48"),
  wire: rgb("#6a5f58"),
  signYellow: rgb("#f2c230"),
  signPost: rgb("#8b6b47"),

  pavilionWood: rgb("#c0402c"),
  pavilionRoof: rgb("#3f8f7f"),
  lantern: rgb("#ffcf6b"),
  /** The light the windows and the lantern throw after dark */
  /** Daylight thrown back from sunlit boards */
  boardGlow: rgb("#ffcf96"),
  firefly: rgb("#f3f58a"),
  lampWarm: rgb("#ffae52"),
  lampGold: rgb("#ffb94e"),
  bridgeStone: rgb("#c2bc92"),
  chapelWall: rgb("#f3eee2"),
  chapelRoof: rgb("#7a5a48"),
  onion: rgb("#5e7f78"),

  steel: rgb("#55575c"),
  black: rgb("#26262a"),
  tyre: rgb("#2b2a2c"),
  rim: rgb("#3a3a3f"),
  white: rgb("#f4f1ea"),
  hoopOrange: rgb("#e3873a"),
  net: rgb("#efece4"),
  chalk: rgb("#f1eee6"),
  board: rgb("#39423f"),
  book: rgb("#3f5f8a"),

  holdYellow: rgb("#f3c63a"),
  holdBlue: rgb("#3b7fd0"),
  holdGreen: rgb("#4caf62"),
  holdViolet: rgb("#8a63c9"),

  crane: rgb("#f7f5ee"),
  smoke: rgb("#d9d6d0"),
  horse: rgb("#cdb98f"),
} as const;

/** The water's own colour, mixed into whatever it mirrors */
export const WATER = rgb("#4c8fd2");
export const WATER_DEEP = rgb("#2f5e9d");
/** The teal the lake lays over what it mirrors */
export const LAKE_TINT = rgb("#68aad0");
/** What one looks down into where the water lies nearest: deep, by day and by night */
export const LAKE_DEEP = rgb("#24536e");
export const LAKE_DEEP_NIGHT = rgb("#121a3c");
/** And seen by day from the pass road, a hundred metres above it */
export const LAKE_DEEP_AFAR = rgb("#1d4384");

/** The sixteen colours of the pixel style, ordered dark to light within each family */
export const PIXEL_PALETTE: readonly RGB[] = [
  rgb("#1b2440"),
  rgb("#2c4f8c"),
  rgb("#4f86c6"),
  rgb("#8fb8e3"),
  rgb("#dfeaf2"),
  rgb("#f7f1e1"),
  rgb("#f2c56b"),
  rgb("#e08a3c"),
  rgb("#a8603a"),
  rgb("#5e3b2c"),
  rgb("#2f6b46"),
  rgb("#6fa544"),
  rgb("#b9c95a"),
  rgb("#8c8f98"),
  rgb("#4a4f5c"),
  rgb("#d62f3f"),
];

/**
 * The twelve colours of the sky under the lake, the game's set: indigo and violet for the
 * deep, magenta and cyan for the nebulae, yellow and orange for what burns.
 */
export const COSMOS_PALETTE: readonly RGB[] = [
  rgb("#140a33"),
  rgb("#231463"),
  rgb("#3a1f9a"),
  rgb("#6a33c9"),
  rgb("#c93bbd"),
  rgb("#f277d6"),
  rgb("#1f8fb3"),
  rgb("#49d9ee"),
  rgb("#c9f3ff"),
  rgb("#fbf7ff"),
  rgb("#ffd75e"),
  rgb("#ff8f3a"),
];

/** Names for the cosmos colours the props use */
export const COSMOS = {
  void: COSMOS_PALETTE[0],
  indigo: COSMOS_PALETTE[2],
  violet: COSMOS_PALETTE[3],
  magenta: COSMOS_PALETTE[4],
  pink: COSMOS_PALETTE[5],
  teal: COSMOS_PALETTE[6],
  cyan: COSMOS_PALETTE[7],
  pale: COSMOS_PALETTE[8],
  white: COSMOS_PALETTE[9],
  yellow: COSMOS_PALETTE[10],
  orange: COSMOS_PALETTE[11],
} as const;

/** The deep one falls into under the lake: the first frame of the game (`INK.fall` there) */
export const DIVE_DEEP = rgb("#160d3e");

/** A colour of these for a style sheet */
export const cssRgb = (colour: RGB): string =>
  `rgb(${colour.map((part) => Math.round(part * 255)).join(" ")})`;

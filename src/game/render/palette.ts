import { Vector3 } from "three";

/**
 * Paint colours of the game. Shaders work on display values directly (no colour management),
 * so colours travel as plain vectors, never as THREE.Color.
 */
/** A paint colour as a CSS colour, for what is drawn on a 2D canvas. */
export function cssOf(hex: number): string {
  return `#${hex.toString(16).padStart(6, "0")}`;
}

export function rgb(hex: number): Vector3 {
  return new Vector3(((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255);
}

export const INK = {
  black: 0x17121c,
  night: 0x24126b,
  nightDeep: 0x160a45,
  nightShadow: 0x1b0f4d,
  /** Gas in the night sky, and the heart of it. */
  gas: 0x5a1fae,
  gasHot: 0xc42a9f,
  paper: 0xf6ecd9,
  cream: 0xf3e6cf,
  white: 0xfffaf0,
  suit: 0xf4efe6,
  burgundy: 0x8c1f3a,
  joint: 0x221c26,
  pad: 0x9a958f,
  visor: 0x15102b,
  steel: 0xc9c4bb,
  orange: 0xf47a1c,
  orangeDeep: 0xd9480f,
  /** Dark seams between the cells of the sun, and the torn edge of a flame. */
  fireSeam: 0x8f1d1a,
  yellow: 0xffd61f,
  yellowPale: 0xffec8a,
  magenta: 0xff2e93,
  cyan: 0x19d3e6,
  /** The water under the lake, once the fall has come out of the deep. */
  lake: 0x16c0ee,
  /** The deep the valley's dive ends in (`DIVE_DEEP` in the world's palette): the fall starts there. */
  fall: 0x160d3e,
  red: 0xc8102e,
  /** The red of a pluck and its dots: deep, never the pure red that flashes. */
  pluckRed: 0xa80f22,
  pluckDark: 0x5e0514,
  sealRed: 0xcf2a1e,
  /** What strong reds become when a picture is printed in two tones. */
  accent: 0xdb1f29,
  violet: 0x5b2a86,
  violetLight: 0xb48ad6,
  peach: 0xfbd9c0,
  teal: 0x0e7c86,
  // The pencil stage of a page: the blue that drawings are roughed out in
  pencil: 0x2d6fc4,
  pencilSoft: 0x8fbcec,
  // The ink pool: one ink in several strengths on bare paper
  inkBlack: 0x1c1a1e,
  inkWash: 0x2a272c,
  inkMist: 0xb9b0a0,
  inkPaper: 0xefe8d8,
  inkSky: 0xf7f0e1,
  inkGround: 0xe9dfca,
  // Eight bits: a deep blue screen and a handful of flat colours
  pixelSky: 0x16204f,
  pixelDeep: 0x0b1033,
  pixelGrid: 0x2f6bd8,
  pixelShadow: 0x101840,
  pixelStar: 0xfff3a0,
  // Neon city: lines of light on a night that is nearly black
  neonNight: 0x0a0618,
  neonDusk: 0x14082a,
  neonCore: 0x1a0b3a,
  neonGlow: 0x7fefff,
  neonViolet: 0x7a1fd0,
  // The scrapbook: kraft paper and three sheets of coloured paper
  scrapKraft: 0xd9c7a6,
  scrapCream: 0xe9dcc3,
  scrapLine: 0x3a2c22,
  scrapShade: 0x6b5a4a,
  scrapTeal: 0x2f8f8a,
  scrapMustard: 0xe0a526,
  scrapPink: 0xe86a8a,
  scrapRed: 0xe86a4a,
  scrapCard: 0xfff3d6,
  scrapBack: 0x3a4d68,
  scrapBackDeep: 0x2d3e55,
} as const;

/** Outer space between the player and the night: the lake overhead, the rocks, the far giant. */
export const SPACE = {
  // The lake seen from below: its water, and the valley in its window
  waterDeep: 0x0b4f8a,
  waterMid: 0x12a5d4,
  waterLight: 0x74e6f4,
  shaft: 0x2bb4e4,
  shaftDeep: 0x2a5fd0,
  skyPale: 0xf1f8f2,
  skyBlue: 0xa6dcf3,
  peakLit: 0xf6b08c,
  peakShade: 0xb4699f,
  meadow: 0xa8d46c,
  meadowShade: 0x5da65c,
  fir: 0x1f6350,
  // Its painted bank: honey cliffs, and hills in the old mineral blues and greens
  cliff: 0xeac383,
  cliffShade: 0xb9804a,
  jade: 0x7fc4a4,
  jadeDeep: 0x2f8a83,
  azure: 0x5fa9c4,
  hull: 0x8a5a38,
  hullDark: 0x3b2320,
  // Rocks: three stones, and the night that far ones sink into
  rockWarm: 0xc7a58e,
  rockMauve: 0xa58cb8,
  rockSlate: 0x7c80b4,
  // The giant, and what its rings are made of
  giantPale: 0xeeb4a4,
  giantOrange: 0xdd8458,
  giantMagenta: 0xb8489a,
  giantViolet: 0x6c3fb4,
  // The planet the fall into the game passes close by
  passerPale: 0xbfe9e4,
  passerTeal: 0x3fb0c4,
  passerBlue: 0x4a5fd0,
  passerViolet: 0x5a2fa6,
  ringPale: 0xd9a9b4,
  ringDim: 0x8a62b8,
} as const;

/**
 * Inks the planets are printed in. `tones` runs from the darkest to the lightest ink of the
 * ground; `mark` and `core` are laid over it for what the planet is known by (a storm, a desert,
 * a pale plain), `cap` for ice and white cloud, `air` for the edge of the atmosphere.
 */
export const PLANET_INK = {
  mercury: {
    tones: [0x4a4048, 0x75676a, 0x9c8b86, 0xc0aea0, 0xdccbb8, 0xf0e4d0],
    mark: 0xf7eedd, core: 0xf7eedd, cap: 0xf7eedd, air: 0xf7eedd,
  },
  venus: {
    tones: [0xb8602c, 0xd9863a, 0xeeae50, 0xf6ca74, 0xfbe09c, 0xfff1c8],
    mark: 0xfff1c8, core: 0xfff1c8, cap: 0xfff1c8, air: 0xfff6d8,
  },
  earth: {
    tones: [0x173f9c, 0x2368d2, 0x56bdea, 0x7cc653, 0x2f8f4e, 0xb5854c],
    mark: 0xf3cb6c, core: 0xe4a24a, cap: 0xfffaf2, air: 0x9fe3ff,
  },
  mars: {
    tones: [0x5c1e1c, 0x8f2f20, 0xc4472a, 0xe06638, 0xf08d50, 0xf9ba7c],
    mark: 0x44131a, core: 0x2e0c14, cap: 0xfff4ea, air: 0xfbd0a0,
  },
  jupiter: {
    tones: [0x74351f, 0xa9522b, 0xd08146, 0xe9ae76, 0xf4d2a2, 0xfbe8c6],
    mark: 0xd8432a, core: 0xf0764a, cap: 0xfffaf0, air: 0xffe6c0,
  },
  saturn: {
    tones: [0xb27a34, 0xd29d49, 0xe8bd64, 0xf4d383, 0xfbe5a8, 0xfff4d0],
    mark: 0xc98d3e, core: 0xa56a2c, cap: 0xfff4d0, air: 0xfff0c0,
  },
  uranus: {
    tones: [0x4fb3c8, 0x6fcad6, 0x8edbe1, 0xa9e7e8, 0xc4f1ef, 0xddfaf5],
    mark: 0xd2f8f2, core: 0xf2fffb, cap: 0xf2fffb, air: 0xeafffb,
  },
  neptune: {
    tones: [0x1a2a8a, 0x2341b8, 0x2f5cda, 0x427cec, 0x64a0f6, 0x94c5fc],
    mark: 0x141d66, core: 0x0c1244, cap: 0xf6fbff, air: 0x9fd0ff,
  },
  pluto: {
    tones: [0x55262a, 0x8a4d3e, 0xb88165, 0xd4aa8a, 0xe7ccb1, 0xf3e2cc],
    mark: 0xfff1dc, core: 0xfffaf0, cap: 0xfffaf0, air: 0xf3e2cc,
  },
  cloud: 0xffffff,
  cloudShade: 0xcfe6f7,
  /** Saturn's rings, from the dark lanes to the bright bands. */
  rings: [0x8c5f34, 0xc79450, 0xecc67c, 0xfff0c4],
  uranusRing: 0xbfeef0,
  moonGrey: 0xd9d2c8,
  moonYellow: 0xf2d35a,
  moonDust: 0xcdb8a2,
} as const;

/** The sets that stand round the universes past the doors. */
export const SET = {
  // Neon city: walls of three darknesses, the glow of its streets, and what is switched on
  wall: 0x0d0822,
  wallLit: 0x1e1248,
  wallWarm: 0x2c0f45,
  glow: 0x7a1e90,
  street: 0xff3f9c,
  lane: 0xffd9a0,
  window: 0xffd27a,
  windowCool: 0x6fe6f5,
  // The scrapbook: the desk it lies on, its page, and the papers it is glued from
  desk: 0xb98a5c,
  deskDark: 0x8f6640,
  page: 0xfff4e0,
  fibre: 0xfffaf0,
  teal: 0x2f8f8a,
  tealDeep: 0x1d5c66,
  tealPale: 0xa3cbbd,
  mustard: 0xe3a92f,
  pink: 0xe9798f,
  pinkPale: 0xf3bfb4,
  brick: 0xd8593c,
  navy: 0x2f4260,
  card: 0xcfa673,
  tape: 0xf0dc9a,
  skyPaper: 0xbfdcd2,
  shade: 0x6a4a5a,
  // Eight bits: six steps of each light and no others, so that the squares keep these colours
  bitSky: 0x000033,
  bitSea: 0x000066,
  bitSeaFar: 0x003399,
  bitFoam: 0x3366cc,
  bitSand: 0xcc9966,
  bitGrass: 0x009999,
  bitWood: 0x006699,
  bitPine: 0x006666,
  bitPineTop: 0x33cc99,
  bitRock: 0x6666cc,
  bitSnow: 0x99ccff,
  bitSandSide: 0x996666,
  bitSoil: 0x663399,
  bitSoilDark: 0x666699,
  bitCloud: 0xffffff,
  bitCloudSide: 0xccccff,
  bitMoon: 0xffffcc,
  bitMoonDark: 0xffcc99,
  bitStar: 0xffff99,
} as const;

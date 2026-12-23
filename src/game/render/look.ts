import { Vector3 } from "three";
import { INK, rgb, SET } from "./palette";

/**
 * Everything the comic pass needs to print one picture. Every field is a number or a colour, so
 * two looks can be blended: moving from one game state to another is a blend of looks.
 */
export interface Look {
  /** 0 keeps four light bands and fine lines; 1 leaves two bands and heavy lines. */
  flatten: number;
  /** How strongly shadows are worked over with pen lines, 0..1. */
  hatch: number;
  /** Light round the edges of forms, 0..1: rimA on one side, rimB on the other. */
  rim: number;
  rimA: Vector3;
  rimB: Vector3;
  /** How far the slipped colour plates show round the figure, in CSS pixels. */
  fringe: number;
  /** Keyline of bare paper round the figure and the ball, in CSS pixels. */
  halo: number;
  /** Clouds of gas in the night, 0..1, printed in nebA with a heart of nebB. */
  nebula: number;
  nebA: Vector3;
  nebB: Vector3;
  /**
   * A jagged star of colour bursting from the focus point, 0..1 of the way over the picture:
   * inside it the ground is bloomA with dots of bloomB, and everything lit is washed in it.
   */
  bloom: number;
  bloomA: Vector3;
  bloomB: Vector3;
  /** Base ink line weight in CSS pixels. */
  lineWidth: number;
  lineColor: Vector3;
  /** Multiplied over every lit object: the hue of the shot. */
  tint: Vector3;
  /** Colour of shadow dots and solid shadows. */
  shadow: Vector3;
  /** Paper colour, multiplied over the finished picture. */
  paper: Vector3;
  grain: number;
  /** Amount of duotone: objects are remapped between duoDark and duoLight by brightness. */
  duo: number;
  duoDark: Vector3;
  duoLight: Vector3;
  /** Halftone pitch in CSS pixels. */
  dotPitch: number;
  /** How far the cyan, magenta and yellow plates sit apart, in CSS pixels. */
  misreg: number;
  bgTop: Vector3;
  bgBottom: Vector3;
  bgDot: Vector3;
  bgDotAmount: number;
  stars: number;
  /** Speed lines converging on the focus point. */
  lines: number;
  /**
   * Out of the lake: 1 lays the deep, with a few lights rising through it, over everything but
   * the solid things in front; toward 0 it opens from the middle. At 2 it hides those too, which
   * is the picture the valley's dive ends on.
   */
  streaks: number;
  linesColor: Vector3;
  /** Broad jagged wedges around the focus point. */
  shards: number;
  shardColor: Vector3;
  /** Solid strip along the bottom edge, as a fraction of the height. */
  band: Vector3;
  bandHeight: number;
  /** White margin growing in from the frame, in CSS pixels. */
  border: number;
  /** Visibility of line-only afterimages. */
  ghost: number;
  /** Share of its usual weight the sun keeps as key light; the rest goes to a fill from the camera. */
  sun: number;
  /** Colour that strongly red or orange things keep under duotone. */
  accent: Vector3;
  /** 0 prints them all in `accent`; 1 lets each keep its own colour. */
  accentOwn: number;
  /** How far flat marks (orbit lines, the dotted path) are drawn in the line colour. */
  flatInk: number;
  /** Mountains in washes of the line colour all round the horizon of the background. */
  wash: number;
  /**
   * How much of the picture is split along a tear: the side left of it stays the home comic
   * (plain colours on a dotted ground of splitDark and splitLight), the other side is this look.
   */
  split: number;
  /** Where the tear crosses mid-height, as a fraction of the width. */
  splitAt: number;
  /** Lean of the tear in radians; positive tips its top to the left. */
  splitLean: number;
  splitDark: Vector3;
  splitLight: Vector3;
  /** Side of the square pixels the picture is cut into, in CSS pixels; below 1 there are none. */
  pixel: number;
  /** Lines of latitude and longitude over the sky, in the colour of the speed lines. */
  grid: number;
  /**
   * Cut paper: torn sheets in bgDot, linesColor and shardColor lie over the ground, and every
   * solid thing is a cut-out with a white edge that throws a shadow.
   */
  scrap: number;
}

const NUMERIC_KEYS = [
  "flatten",
  "hatch",
  "rim",
  "fringe",
  "halo",
  "nebula",
  "bloom",
  "lineWidth",
  "grain",
  "duo",
  "dotPitch",
  "misreg",
  "bgDotAmount",
  "stars",
  "lines",
  "streaks",
  "shards",
  "bandHeight",
  "border",
  "ghost",
  "sun",
  "accentOwn",
  "flatInk",
  "wash",
  "split",
  "splitAt",
  "splitLean",
  "pixel",
  "grid",
  "scrap",
] as const;

const COLOR_KEYS = [
  "rimA",
  "rimB",
  "nebA",
  "nebB",
  "bloomA",
  "bloomB",
  "lineColor",
  "tint",
  "shadow",
  "paper",
  "duoDark",
  "duoLight",
  "bgTop",
  "bgBottom",
  "bgDot",
  "linesColor",
  "shardColor",
  "band",
  "accent",
  "splitDark",
  "splitLight",
] as const;

export function makeLook(overrides: Partial<Look> = {}): Look {
  const base: Look = {
    flatten: 0,
    hatch: 1,
    rim: 0,
    rimA: rgb(INK.cyan),
    rimB: rgb(INK.magenta),
    fringe: 0,
    halo: 0,
    nebula: 0,
    nebA: rgb(INK.gas),
    nebB: rgb(INK.gasHot),
    bloom: 0,
    bloomA: rgb(INK.pluckRed),
    bloomB: rgb(INK.pluckDark),
    lineWidth: 1.5,
    lineColor: rgb(INK.black),
    tint: new Vector3(1, 1, 1),
    shadow: rgb(INK.nightShadow),
    paper: new Vector3(1, 1, 1),
    grain: 0.05,
    duo: 0,
    duoDark: rgb(INK.violet),
    duoLight: rgb(INK.violetLight),
    dotPitch: 5,
    misreg: 0,
    bgTop: rgb(INK.night),
    bgBottom: rgb(INK.nightDeep),
    bgDot: rgb(0x3a2396),
    bgDotAmount: 0,
    stars: 1,
    lines: 0,
    streaks: 0,
    linesColor: rgb(INK.white),
    shards: 0,
    shardColor: rgb(INK.white),
    band: rgb(INK.night),
    bandHeight: 0,
    border: 0,
    ghost: 0,
    sun: 1,
    accent: rgb(INK.accent),
    accentOwn: 0,
    flatInk: 0,
    wash: 0,
    split: 0,
    splitAt: 0.4,
    splitLean: 0.3,
    splitDark: rgb(INK.night),
    splitLight: rgb(INK.magenta),
    pixel: 0,
    grid: 0,
    scrap: 0,
  };
  return { ...base, ...overrides };
}

export function cloneLook(look: Look): Look {
  const copy = { ...look };
  for (const key of COLOR_KEYS) copy[key] = look[key].clone();
  return copy;
}

/** Writes the blend of `a` and `b` into `out` (which may be `a`). */
export function blendLook(a: Look, b: Look, t: number, out: Look): Look {
  for (const key of NUMERIC_KEYS) out[key] = a[key] + (b[key] - a[key]) * t;
  for (const key of COLOR_KEYS) out[key].lerpVectors(a[key], b[key], t);
  return out;
}

/** What is left of a universe when its colours are gone: the ground, bodies on it, its fire. */
export interface DrainedInks {
  ground: number;
  body: number;
  fire: number;
  line: number;
}

const NIGHT_DRAINED: DrainedInks = {
  ground: INK.nightDeep,
  body: INK.night,
  fire: INK.violet,
  line: INK.white,
};

/** Pale line on a dark ground, all colour gone; `jolt` 1 is the instant something hits. */
export function drained(jolt: number, inks: DrainedInks = NIGHT_DRAINED): Look {
  return makeLook({
    flatten: 1,
    lineWidth: 1.5 + 0.9 * jolt,
    lineColor: rgb(inks.line),
    shadow: rgb(inks.ground),
    duo: 1,
    duoDark: rgb(inks.ground),
    duoLight: rgb(inks.body),
    accent: rgb(inks.fire),
    bgTop: rgb(inks.ground),
    bgBottom: rgb(inks.ground),
    stars: 0,
    linesColor: rgb(inks.line),
    lines: jolt,
    fringe: 6 * jolt,
    dotPitch: 6,
  });
}

/** The standing looks of the game: one hue per state. */
function inkPrint(split: number): Look {
  return makeLook({
    flatten: 1,
    lineWidth: 2.6,
    lineColor: rgb(INK.inkBlack),
    shadow: rgb(INK.inkBlack),
    paper: rgb(INK.paper),
    grain: 0.2,
    duo: 1,
    duoDark: rgb(INK.inkWash),
    duoLight: rgb(INK.inkPaper),
    dotPitch: 6,
    bgTop: rgb(INK.inkSky),
    bgBottom: rgb(INK.inkGround),
    bgDot: rgb(INK.inkMist),
    bgDotAmount: 0.05,
    stars: 0,
    sun: 0.3,
    accentOwn: 1,
    wash: 0.7,
    split,
  });
}

export const LOOKS = {
  /** Cruising: an indigo night. */
  cruise: (): Look => makeLook({ rim: 1, fringe: 3.2, nebula: 1, misreg: 0.6 }),
  /** The frozen moment before a made shot: the night, cleaner and a little brighter. */
  bullet: (): Look =>
    makeLook({
      lineWidth: 1.8,
      bgTop: rgb(0x2a1680),
      bgBottom: rgb(0x1c0d5c),
      stars: 0.8,
      ghost: 1,
      misreg: 0.8,
      rim: 1,
      fringe: 3.2,
    }),
  /** End of the flattening: heavy lines, two tones, stars stretched into speed lines. */
  flat: (): Look =>
    makeLook({
      flatten: 1,
      lineWidth: 3.1,
      bgTop: rgb(0x2b1785),
      bgBottom: rgb(0x231070),
      stars: 0,
      lines: 1,
      misreg: 1.6,
      rim: 0.8,
      fringe: 5,
      dotPitch: 6,
      shadow: rgb(INK.black),
      ghost: 0.4,
    }),
  /** Pop print for a dunk: orange and yellow on cream paper. */
  boom: (): Look =>
    makeLook({
      flatten: 1,
      lineWidth: 3,
      halo: 3.2,
      shadow: rgb(INK.black),
      paper: rgb(INK.paper),
      grain: 0.16,
      dotPitch: 7,
      bgTop: rgb(INK.orange),
      bgBottom: rgb(INK.orange),
      bgDot: rgb(INK.orangeDeep),
      bgDotAmount: 0.9,
      stars: 0,
      lines: 0.55,
      linesColor: rgb(INK.black),
      sun: 0.3,
    }),
  /** Quiet print for a swish: bare paper, thin lines, one strip of night along the bottom. */
  swish: (): Look =>
    makeLook({
      flatten: 1,
      lineWidth: 2.3,
      shadow: rgb(INK.black),
      paper: rgb(INK.paper),
      grain: 0.14,
      dotPitch: 6,
      bgTop: rgb(0xfffaf0),
      bgBottom: rgb(0xfbead6),
      bgDot: rgb(0xf3c9a8),
      bgDotAmount: 0.35,
      stars: 0,
      band: rgb(INK.night),
      bandHeight: 0.06,
      sun: 0.3,
    }),
  /**
   * Print of a throw the solver made: the pencil stage of the same comic. Everything is drawn
   * in blue pencil on bare paper before any ink or colour; only the fire keeps its orange.
   */
  blueprint: (): Look =>
    makeLook({
      flatten: 1,
      lineWidth: 1.7,
      lineColor: rgb(INK.pencil),
      shadow: rgb(INK.pencilSoft),
      paper: rgb(INK.paper),
      grain: 0.2,
      duo: 1,
      duoDark: rgb(INK.pencilSoft),
      duoLight: rgb(INK.white),
      dotPitch: 5,
      bgTop: rgb(INK.white),
      bgBottom: rgb(0xf4f7fb),
      bgDot: rgb(INK.pencilSoft),
      bgDotAmount: 0.12,
      stars: 0,
      linesColor: rgb(INK.pencil),
      accent: rgb(INK.orange),
      flatInk: 1,
      sun: 0.3,
      misreg: 0,
    }),
  /** Flying in the ink pool: ink lines and washes on bare paper; only orange keeps its colour. */
  inkCruise: (): Look =>
    makeLook({
      flatten: 0.3,
      lineWidth: 1.9,
      lineColor: rgb(INK.inkBlack),
      shadow: rgb(INK.inkWash),
      paper: rgb(INK.paper),
      grain: 0.16,
      duo: 1,
      duoDark: rgb(INK.inkWash),
      duoLight: rgb(INK.inkPaper),
      dotPitch: 6,
      bgTop: rgb(INK.white),
      bgBottom: rgb(INK.inkSky),
      bgDot: rgb(INK.inkMist),
      bgDotAmount: 0,
      stars: 0,
      linesColor: rgb(INK.inkBlack),
      accentOwn: 1,
      flatInk: 1,
    }),
  /** Flying in the eight-bit universe: square pixels and a few flat colours under a flat night. */
  pixelCruise: (): Look =>
    makeLook({
      pixel: 5,
      flatten: 0.6,
      hatch: 0,
      lineWidth: 1.3,
      shadow: rgb(INK.pixelGrid),
      sun: 0.4,
      grain: 0,
      dotPitch: 10,
      bgTop: rgb(SET.bitSky),
      bgBottom: rgb(SET.bitSky),
      stars: 0,
      linesColor: rgb(SET.bitFoam),
    }),
  /** Print of a shot made in the eight-bit universe: bigger squares, and dots as large as tiles. */
  pixelPrint: (): Look =>
    makeLook({
      pixel: 7,
      flatten: 1,
      lineWidth: 3.4,
      shadow: rgb(INK.pixelShadow),
      grain: 0,
      dotPitch: 28,
      bgTop: rgb(SET.bitSeaFar),
      bgBottom: rgb(SET.bitSeaFar),
      bgDot: rgb(SET.bitFoam),
      bgDotAmount: 0.75,
      stars: 0,
      lines: 0.5,
      linesColor: rgb(SET.bitStar),
      sun: 0.3,
    }),
  /** Flying in neon city: a night lit from below, the figure edged in the light of its signs. */
  neonCruise: (): Look =>
    makeLook({
      flatten: 0.35,
      lineWidth: 1.7,
      lineColor: rgb(INK.neonNight),
      shadow: rgb(INK.neonViolet),
      grain: 0.03,
      duo: 0.35,
      duoDark: rgb(INK.neonCore),
      duoLight: rgb(INK.neonGlow),
      accent: rgb(INK.orange),
      accentOwn: 1,
      rim: 1,
      fringe: 4.2,
      bgTop: rgb(INK.neonNight),
      bgBottom: rgb(INK.neonDusk),
      stars: 0.5,
      linesColor: rgb(INK.magenta),
    }),
  /** Print of a shot made in neon city: the light of the streets comes up in dots. */
  neonPrint: (): Look =>
    makeLook({
      flatten: 1,
      lineWidth: 2.8,
      lineColor: rgb(INK.neonNight),
      halo: 3,
      shadow: rgb(INK.neonCore),
      grain: 0.03,
      duo: 0.35,
      duoDark: rgb(INK.neonCore),
      duoLight: rgb(INK.neonGlow),
      accent: rgb(INK.orange),
      accentOwn: 1,
      dotPitch: 8,
      bgTop: rgb(SET.wallWarm),
      bgBottom: rgb(SET.glow),
      bgDot: rgb(SET.street),
      bgDotAmount: 0.8,
      stars: 0,
      lines: 0.6,
      linesColor: rgb(INK.cyan),
      sun: 0.3,
    }),
  /** Flying in the scrapbook: cut paper on kraft, thin pencil lines. */
  scrapCruise: (): Look =>
    makeLook({
      scrap: 1,
      flatten: 0.45,
      lineWidth: 1.4,
      lineColor: rgb(INK.scrapLine),
      shadow: rgb(SET.shade),
      paper: rgb(INK.paper),
      grain: 0.15,
      dotPitch: 9,
      bgTop: rgb(SET.page),
      bgBottom: rgb(SET.page),
      bgDot: rgb(SET.tealPale),
      stars: 0,
      linesColor: rgb(SET.skyPaper),
      shardColor: rgb(SET.page),
      flatInk: 1,
      sun: 0.5,
    }),
  /** The scrapbook with its sheet turned over, while gravity pushes: the blue-grey back. */
  scrapBack: (): Look =>
    makeLook({
      scrap: 1,
      flatten: 0.45,
      lineWidth: 1.4,
      lineColor: rgb(INK.scrapLine),
      shadow: rgb(INK.scrapShade),
      paper: rgb(INK.paper),
      grain: 0.15,
      dotPitch: 9,
      bgTop: rgb(INK.scrapBackDeep),
      bgBottom: rgb(INK.scrapBack),
      bgDot: rgb(INK.scrapPink),
      stars: 0,
      linesColor: rgb(INK.scrapCream),
      shardColor: rgb(INK.scrapTeal),
      flatInk: 1,
      sun: 0.5,
    }),
  /** Print of a shot made in the scrapbook: the same cut paper, laid flatter and louder. */
  scrapPrint: (): Look =>
    makeLook({
      scrap: 1,
      flatten: 1,
      lineWidth: 1.8,
      lineColor: rgb(INK.scrapLine),
      shadow: rgb(INK.scrapShade),
      paper: rgb(INK.paper),
      grain: 0.34,
      dotPitch: 9,
      bgTop: rgb(INK.scrapMustard),
      bgBottom: rgb(INK.scrapCream),
      bgDot: rgb(INK.scrapPink),
      stars: 0,
      linesColor: rgb(INK.scrapTeal),
      shardColor: rgb(INK.scrapCard),
      sun: 0.3,
    }),
  /** Print of a shot made inside the ink pool. */
  ink: (): Look => inkPrint(0),
  /**
   * Print of a shot through the torn-paper door: the one picture with two ways of drawing in it.
   * Past the tear it is ink and wash on bare paper, where only the disc and the seal keep
   * their colour; the thrower's side stays the home comic.
   */
  crossing: (): Look => inkPrint(1),
  /** Plucking a planet: the whole screen turns red. */
  pluck: (): Look =>
    makeLook({
      flatten: 0.6,
      lineWidth: 2.4,
      tint: rgb(0xffb4a8),
      shadow: rgb(0x4a0612),
      bgTop: rgb(0xa80f22),
      bgBottom: rgb(0x8a0a1c),
      bgDot: rgb(0x6e0616),
      bgDotAmount: 0.8,
      stars: 0.25,
      misreg: 1.5,
    }),
  /** Aiming: cyan. */
  aim: (): Look =>
    makeLook({
      lineWidth: 1.7,
      tint: rgb(0xd8f6ff),
      shadow: rgb(0x08304a),
      bgTop: rgb(0x0b3d63),
      bgBottom: rgb(0x072a4a),
      bgDot: rgb(0x136a8c),
      stars: 0.9,
    }),
  /** Rewinding: teal, plates pulled apart. */
  rewind: (): Look =>
    makeLook({
      flatten: 0.4,
      lineWidth: 1.8,
      tint: rgb(0xc8fff2),
      shadow: rgb(0x052e33),
      bgTop: rgb(0x0b5a5e),
      bgBottom: rgb(0x063c44),
      bgDot: rgb(0x10838a),
      bgDotAmount: 0.5,
      stars: 0.6,
      misreg: 5,
      ghost: 1,
    }),
} as const;

/** The inks the flat layers of a print are laid out in, by universe: clouds, light, lettering. */
import type { Universe } from "../play/universes";
import type { LetterStyle } from "../render/lettering";
import type { DrainedInks } from "../render/look";
import { INK } from "../render/palette";

export interface PrintPaint {
  /** The ring of cloud behind the hoop, and the banks along the foot of the picture. */
  cloud: number;
  bank: number;
  cloudInk: number;
  /** The splinters of light and their outline. */
  light: number;
  lightInk: number;
  /** The dotted path of a ball thrown from range. */
  path: number;
  letter: LetterStyle;
  /** What is left while a dunk hangs still with its colours gone. */
  drained?: DrainedInks;
}

const HOME: PrintPaint = {
  cloud: INK.yellow,
  bank: INK.cream,
  cloudInk: INK.black,
  light: INK.white,
  lightInk: INK.black,
  path: INK.black,
  letter: {
    fill: INK.yellow,
    dots: INK.orangeDeep,
    outline: INK.black,
    depth: INK.burgundy,
    keyline: INK.white,
  },
};

const NEON: PrintPaint = {
  cloud: INK.neonCore,
  bank: INK.neonDusk,
  cloudInk: INK.magenta,
  light: INK.cyan,
  lightInk: INK.neonNight,
  path: INK.neonGlow,
  letter: {
    fill: INK.magenta,
    dots: INK.yellowPale,
    outline: INK.neonNight,
    depth: INK.neonViolet,
    keyline: INK.cyan,
  },
  drained: { ground: INK.neonNight, body: INK.neonCore, fire: INK.neonViolet, line: INK.neonGlow },
};

const SCRAP: PrintPaint = {
  cloud: INK.scrapTeal,
  bank: INK.scrapCard,
  cloudInk: INK.scrapLine,
  light: INK.scrapCard,
  lightInk: INK.scrapLine,
  path: INK.scrapLine,
  letter: {
    fill: INK.scrapRed,
    dots: INK.scrapMustard,
    outline: INK.scrapLine,
    depth: INK.scrapTeal,
    keyline: INK.scrapCard,
  },
  drained: {
    ground: INK.scrapBackDeep,
    body: INK.scrapBack,
    fire: INK.scrapTeal,
    line: INK.scrapCard,
  },
};

/** Ink and pixels take the inks of home: the way they are printed makes them their own. */
export const PRINT_PAINT: Record<Universe, PrintPaint> = {
  home: HOME,
  // A rubbing from stone: pale line on black
  ink: {
    ...HOME,
    drained: { ground: INK.inkBlack, body: INK.inkWash, fire: INK.inkMist, line: INK.inkPaper },
  },
  pixel: {
    ...HOME,
    path: INK.white,
    drained: { ground: INK.pixelDeep, body: INK.pixelSky, fire: INK.pixelGrid, line: INK.pixelStar },
  },
  neon: NEON,
  scrap: SCRAP,
};

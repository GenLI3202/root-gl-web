/**
 * Every colour of the mountain in one place, hour by hour. The snow is the paper: lit snow is
 * almost white, shaded snow is a clear blue or violet, and the pencil that hatches it is a deeper
 * step of the same. Hex values are what the screen shows.
 */
export type Hour = "dawn" | "noon" | "dusk" | "night";

export interface Tones {
  lit: string;
  shade: string;
  pen: string;
  /** What far things fade into */
  haze: string;
  skyTop: string;
  skyMid: string;
  skyLow: string;
  cloud: string;
  cloudShade: string;
  /** Height of the sun over the horizon and the way it stands from, in degrees; 0 is straight
   *  down the hill, positive to the right */
  sunHigh: number;
  sunAt: number;
  night: number;
}

export const TONES: Record<Hour, Tones> = {
  dawn: {
    lit: "#fff7ee",
    shade: "#c9d2f7",
    pen: "#7f8edb",
    haze: "#fbe3d2",
    skyTop: "#a9c4ee",
    skyMid: "#dfe5f3",
    skyLow: "#ffe0bd",
    cloud: "#fff2e2",
    cloudShade: "#d5d7ec",
    sunHigh: 19,
    sunAt: -58,
    night: 0,
  },
  noon: {
    lit: "#fffdf8",
    shade: "#c4dbf8",
    pen: "#5d92de",
    haze: "#dbe9f8",
    skyTop: "#8db8ee",
    skyMid: "#c3dbf5",
    skyLow: "#f3f0e4",
    cloud: "#fffdf6",
    cloudShade: "#cfddf2",
    sunHigh: 35,
    sunAt: -42,
    night: 0,
  },
  dusk: {
    lit: "#ffead2",
    shade: "#b9b3ea",
    pen: "#7a66c4",
    haze: "#f9c9b4",
    skyTop: "#6f86d8",
    skyMid: "#ecb9bd",
    skyLow: "#ffcf9c",
    cloud: "#ffdcb8",
    cloudShade: "#bfa0c8",
    sunHigh: 17,
    sunAt: 52,
    night: 0,
  },
  night: {
    lit: "#d3dffd",
    shade: "#8ea6ea",
    pen: "#4660bd",
    haze: "#7d92dc",
    skyTop: "#22408f",
    skyMid: "#4564b8",
    skyLow: "#8f9be0",
    cloud: "#a9b8ee",
    cloudShade: "#4c62ae",
    sunHigh: 32,
    sunAt: 40,
    night: 1,
  },
};

/** The last picture: white paper under a deep blue sky with the moon in it */
export const PICTURE: Tones = {
  lit: "#fff9ee",
  shade: "#bccbf8",
  pen: "#5c7ad6",
  haze: "#8fa3e4",
  skyTop: "#142f8a",
  skyMid: "#1d40a4",
  skyLow: "#3558bb",
  cloud: "#4463bd",
  cloudShade: "#2c479f",
  sunHigh: 47,
  sunAt: -108,
  night: 1,
};

const HEXES = [
  "lit",
  "shade",
  "pen",
  "haze",
  "skyTop",
  "skyMid",
  "skyLow",
  "cloud",
  "cloudShade",
] as const;

/** Between two hours: `u` 0 is the first, 1 the second */
export function blendTones(a: Tones, b: Tones, u: number): Tones {
  const mixed = { ...a };
  for (const name of HEXES) {
    const [from, to] = [channels(a[name]), channels(b[name])];
    const hex = from.map((v, i) => Math.round((v + (to[i] - v) * u) * 255));
    mixed[name] = `#${hex.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
  }
  mixed.sunHigh = a.sunHigh + (b.sunHigh - a.sunHigh) * u;
  mixed.sunAt = a.sunAt + (b.sunAt - a.sunAt) * u;
  mixed.night = a.night + (b.night - a.night) * u;
  return mixed;
}

/** One pencil for each run of the day; blue is left out, as it means shade on this mountain */
export const PENCILS = ["#e2603f", "#d9960f", "#2f9e7e", "#8a4fc0"] as const;

/** The rider's clothes, as they are modelled, and the board */
export const RIDER = {
  coat: "#b5a1fa",
  trousers: "#6661bd",
  board: "#f0705c",
  base: "#ffd9c2",
} as const;

/** What the others wear; the first is the player */
export const LOOKS = [
  RIDER,
  { coat: "#8fc9a6", trousers: "#7a6a5c", board: "#f3c34f" },
  { coat: "#f2b84e", trousers: "#5b7fae", board: "#7cb8d8" },
  { coat: "#ee8f7c", trousers: "#6d7486", board: "#9ad0b4" },
  { coat: "#86b6e6", trousers: "#8a6f9e", board: "#f09a6a" },
] as const;

/** A mug of cocoa and a helmet to find */
export const GADGET = {
  mug: "#7fb2d8",
  band: "#fff6e6",
  cocoa: "#7a4a32",
  cream: "#fff8ec",
  shell: "#ee7d5e",
  glass: "#4b5aa8",
  strap: "#3f3f6b",
} as const;

/** The white deer: its coat, its antlers, and hooves, nose and eyes */
export const DEER_PAINT = { fur: "#fffaf3", horn: "#b48a63", dark: "#3f3b63" } as const;

export const WOOD = {
  needle: "#215a54",
  needleLit: "#4d906b",
  trunk: "#8a6448",
  flag: "#ee6b55",
  flagAlt: "#f2b83b",
  pole: "#a8764b",
  rope: "#8d8690",
  arrow: "#f0705c",
  arrowAlt: "#6f9fd8",
  strip: "#e8a63c",
} as const;

/** The signs on the snow: now, not now, and something goes wrong. The page has the same three */
export const SIGN = { good: "#1f9a6e", bad: "#dc3a26", warn: "#f28a0a" } as const;

/** The bare paper round the last picture */
export const SHEET = "#fcf9f1";

/** What is written and stamped under the last picture */
export const DRAWING = {
  ink: "#2b2d5b",
  /** The name, from its first stroke to its last */
  brush: ["#363b8e", "#4c52b0", "#7a75d4", "#a79eea"],
  seal: "#cf3a2c",
} as const;

/** A colour as a GLSL vec3 */
export const glsl = (hex: string): string =>
  `vec3(${channels(hex)
    .map((v) => v.toFixed(4))
    .join(", ")})`;

/** A hex as three numbers in 0..1 */
export function channels(hex: string): [number, number, number] {
  const value = parseInt(hex.slice(1), 16);
  return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
}

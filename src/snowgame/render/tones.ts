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
    lit: "#fff6ea",
    shade: "#aebdf6",
    pen: "#5a6fd8",
    haze: "#fbd9c0",
    skyTop: "#5f92e8",
    skyMid: "#bfd4f4",
    skyLow: "#ffc689",
    cloud: "#fff0dc",
    cloudShade: "#bcc4ec",
    sunHigh: 19,
    sunAt: -58,
    night: 0,
  },
  noon: {
    lit: "#fefeff",
    shade: "#a6c8f6",
    pen: "#3b7ad8",
    haze: "#cfe3f9",
    skyTop: "#2f7fe4",
    skyMid: "#86bdf4",
    skyLow: "#e2eefb",
    cloud: "#ffffff",
    cloudShade: "#b9d2f2",
    sunHigh: 35,
    sunAt: -42,
    night: 0,
  },
  dusk: {
    lit: "#ffe7d3",
    shade: "#9f98ea",
    pen: "#5f4cc0",
    haze: "#f7b49a",
    skyTop: "#3f58c8",
    skyMid: "#ee95a2",
    skyLow: "#ffb25e",
    cloud: "#ffcf9e",
    cloudShade: "#a87cc0",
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
  coat: "#6345f0",
  trousers: "#2b3066",
  board: "#ff5a3c",
  base: "#fff1e6",
  ink: "#20244f",
  line: "#fbfaff",
} as const;

/** What the others wear; the first is the player */
export const LOOKS = [
  RIDER,
  { coat: "#16a3a8", trousers: "#3a3f58", board: "#ffc02e" },
  { coat: "#ffb020", trousers: "#26406e", board: "#28a6e0" },
  { coat: "#e8476a", trousers: "#3b3f55", board: "#4fd0b0" },
  { coat: "#2f86ea", trousers: "#4a3768", board: "#ff8a4a" },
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
  bark: "#a97a54",
  wood: "#e3b987",
  ring: "#b98a5c",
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

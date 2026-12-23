/** The colours of the standing run, by day and by night: the lessons' own, put on hills, wood and trees */
import { Vector3 } from "three";
import type { Air, Paint, Palette } from "../ink";

/** out in front to the left, high: whatever turns toward the eye goes blue */
export const SUN = new Vector3(-0.42, 0.8, -0.42);

const flat = (c: string): Paint => ({ tones: [c, c, c] });
const paint = (lit: string, mid: string, dark: string, steps?: readonly [number, number]): Paint => ({
  tones: [lit, mid, dark],
  steps,
});

export const DAY: Palette = {
  line: flat("#16234a"),
  soft: flat("#5b97de"),
  piste: paint("#ffffff", "#e9f4ff", "#cfe5fd", [0.72, 0.5]),
  bank: paint("#e9f3ff", "#d3e6fd", "#aed1f9", [0.68, 0.42]),
  /** where the snow is cut off beside the run */
  cut: paint("#bcdafb", "#a3cbf8", "#84b5f0"),
  far: flat("#dcebfd"),
  smoke: paint("#ffffff", "#f1f7ff", "#dbe9fb"),
  track: flat("#b9d9fb"),
  heel: flat("#1769ff"),
  toe: flat("#ff6a1f"),
  shadow: flat("#a9cef7"),
  ice: paint("#b8e4fb", "#a5d9f7", "#8fcaf0", [0.72, 0.5]),
  glint: flat("#eafaff"),
  snow: paint("#ffffff", "#e2efff", "#bcd9fb", [0.3, -0.12]),
  wood: paint("#eaa05a", "#dc8e4a", "#b86d38", [0.6, 0.25]),
  inside: paint("#dd9450", "#c87d40", "#a9632f", [0.6, 0.25]),
  floor: paint("#eba762", "#dd9550", "#b9713a", [0.6, 0.25]),
  beam: paint("#c27a40", "#a5612f", "#8a4e27", [0.6, 0.25]),
  door: paint("#ff7a2c", "#ff6a1f", "#d9521a", [0.6, 0.2]),
  cloth: paint("#ff7a2c", "#ff7a2c", "#ec6420", [0.6, 0.1]),
  tree: paint("#3d9e70", "#2a8059", "#1b6349", [0.5, -0.02]),
  trunk: paint("#8a5a3a", "#744a30", "#5a3825"),
  iron: paint("#5b4d92", "#3f3470", "#2d2554", [0.6, 0.25]),
  steel: paint("#dfe5f2", "#b9c4da", "#8c9ab8"),
  lime: paint("#d4ff3f", "#c3ee2c", "#a3ce1e", [0.6, 0.2]),
  lav: paint("#c4b3ff", "#b09bfa", "#8f78e0", [0.6, 0.2]),
  plum: paint("#7a3f86", "#653070", "#4c2356"),
  lens: paint("#8fe2ff", "#64d2ff", "#38aee6"),
  paper: flat("#ffffff"),
  fire: flat("#ffb52e"),
  ember: flat("#ff7a2c"),
  mountain: paint("#9cc8fa", "#86b8f3", "#72a9ec", [0.5, 0.2]),
  peak: paint("#ffffff", "#eef6ff", "#d5e8fe", [0.5, 0.2]),
  forest: flat("#6aa6c4"),
};

export const NIGHT: Palette = {
  ...DAY,
  line: flat("#0d1630"),
  soft: flat("#5d8ad0"),
  piste: paint("#c2d8f8", "#aac6f0", "#8db0e4", [0.72, 0.5]),
  bank: paint("#a3c0ec", "#88abdf", "#6890cc", [0.68, 0.42]),
  cut: paint("#7da0d8", "#688dca", "#5078b8"),
  far: flat("#7f9fd2"),
  smoke: paint("#b9cdef", "#a9c0e8", "#93addb"),
  track: flat("#8fb2e6"),
  heel: flat("#1c5fe0"),
  shadow: flat("#7c9fd8"),
  ice: paint("#8cc4ea", "#79b4df", "#639fd0", [0.72, 0.5]),
  glint: flat("#d9f1ff"),
  snow: paint("#c9dcf9", "#a6c3ee", "#7da0da", [0.3, -0.12]),
  wood: paint("#b9753f", "#9d6036", "#75452a", [0.6, 0.25]),
  tree: paint("#247260", "#1a594e", "#114241", [0.5, -0.02]),
  trunk: paint("#5f4030", "#4e3427", "#3b271f"),
  steel: paint("#a9b6d2", "#8391b2", "#5f6d90"),
  mountain: paint("#3e66a8", "#335896", "#2a4a84", [0.5, 0.2]),
  peak: paint("#b9d0f4", "#93b2e2", "#7093cb", [0.5, 0.2]),
  forest: flat("#24476f"),
};

export const DAY_AIR: Air = { haze: "#a5cffa", from: 55, to: 380, most: 0.72 };
export const NIGHT_AIR: Air = { haze: "#2c5190", from: 55, to: 380, most: 0.75 };
/** top and horizon */
export const DAY_SKY = ["#6fb0fb", "#cfe6ff"] as const;
export const NIGHT_SKY = ["#12264f", "#33599c"] as const;

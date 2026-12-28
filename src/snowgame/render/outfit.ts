/**
 * What people wear on the mountain. The first is the player: vermilion from hood to boots, white,
 * and gold for the bird on the back. The others go in plain colours without a bird, and never in
 * red. Hex values are what the screen shows in the sun.
 */
export interface Outfit {
  coat: string;
  trousers: string;
  mitts: string;
  helmet: string;
  /** The bird on the coat; without it the coat is plain */
  bird: string | null;
  /** The flame on the helmet and the cloud on the board */
  cloud: string;
}

export const OUTFITS: readonly Outfit[] = [
  { coat: "#e8291c", trousers: "#e8291c", mitts: "#df2419", helmet: "#fbf6ec", bird: "#ffc02e", cloud: "#d3201a" },
  { coat: "#17a0a2", trousers: "#3d4a78", mitts: "#2b3263", helmet: "#2b3263", bird: null, cloud: "#17a0a2" },
  { coat: "#f2b32c", trousers: "#2c5488", mitts: "#26406e", helmet: "#2c5488", bird: null, cloud: "#28a6e0" },
  { coat: "#8d6ad8", trousers: "#474f78", mitts: "#333a63", helmet: "#d9cff2", bird: null, cloud: "#8d6ad8" },
  { coat: "#3488ea", trousers: "#53407f", mitts: "#38305f", helmet: "#ffd37a", bird: null, cloud: "#3488ea" },
];

/** What is the same on everybody */
export const WORN = {
  ink: "#1b1330",
  silk: "#fff6e6",
  board: "#faf4e8",
  side: "#e9dfcf",
} as const;

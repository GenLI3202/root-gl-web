/**
 * The mountain's plan: one loop. From the summit two ways lead to the mid station, two more to the
 * saddle, two more through the lower half to the lodge, and the chairlift closes the ring. Metres; the hill runs down toward -z, x to the
 * right of someone facing down it.
 */

export type PisteId =
  | "top"
  | "wide"
  | "trees"
  | "glade"
  | "mid"
  | "ice"
  | "kickers"
  | "saddle"
  | "bowl"
  | "gully"
  | "last"
  | "home";
export type Snow = "groomed" | "ice" | "fresh";

export interface PisteSpec {
  id: PisteId;
  /** The middle line, from top to bottom: x, z, half the width */
  line: readonly (readonly [number, number, number])[];
  /** Heights at the two ends */
  from: number;
  to: number;
  /** How the drop is shared out along the way: equal lengths, any scale */
  steepness: readonly number[];
  snow: Snow;
  /** Long waves in the ground: how high, from where to where (share of the length) */
  rolls?: { high: number; every: number; from: number; to: number };
  /** Its sides rise to walls: metres at the edge, where others are lifted by a third of one */
  walls?: number;
  /** Leaves its neighbour on the way: metres from the summit to where it begins. No flag and no
   *  sign says so */
  leaves?: number;
}

const HEIGHT = {
  ...{ summit: 278.5, fork: 267.5, mid: 207, split: 200, join: 155 },
  ...{ lip: 138, meet: 61, run: 22, lodge: 12.5 },
} as const;

export const PISTES: readonly PisteSpec[] = [
  {
    id: "top",
    line: [
      [0, 8, 13],
      [0, -14, 13],
      [2, -44, 16],
    ],
    from: HEIGHT.summit,
    to: HEIGHT.fork,
    steepness: [1, 1.1, 1],
    snow: "groomed",
  },
  {
    id: "wide",
    line: [
      [2, -44, 16],
      [16, -84, 15],
      [38, -130, 15],
      [42, -178, 16],
      [22, -226, 15],
      [4, -268, 15],
      [0, -304, 15],
    ],
    from: HEIGHT.fork,
    to: HEIGHT.mid,
    steepness: [1, 1.2, 1.1, 1.35, 1.1, 0.8],
    snow: "groomed",
    rolls: { high: 0.28, every: 26, from: 0.35, to: 0.8 },
  },
  {
    id: "trees",
    line: [
      [2, -44, 16],
      [-22, -80, 7],
      [-46, -122, 4.6],
      [-38, -160, 4.4],
      [-52, -200, 4.6],
      [-34, -244, 5],
      [-12, -278, 8],
      [0, -304, 15],
    ],
    from: HEIGHT.fork,
    to: HEIGHT.mid,
    steepness: [1, 1.1, 1.2, 1, 1.2, 1, 0.8],
    snow: "groomed",
  },
  {
    // Nobody grooms it and no sign leads there: beyond the bank of the wide piste, round through
    // the wood, and out again at the mid station
    id: "glade",
    line: [
      [66, -146, 5.5],
      [84, -177, 5.5],
      [92, -211, 6.5],
      [85, -247, 6],
      [60, -285, 6],
      [16, -330, 9],
    ],
    from: 243.2,
    to: 203.4,
    steepness: [1, 1.1, 0.95, 1.1, 0.95],
    snow: "fresh",
    leaves: 160,
  },
  {
    id: "mid",
    line: [
      [0, -304, 15],
      [0, -326, 15],
      [2, -350, 16],
    ],
    from: HEIGHT.mid,
    to: HEIGHT.split,
    steepness: [0.9, 1, 1.1],
    snow: "groomed",
  },
  {
    id: "ice",
    line: [
      [2, -350, 16],
      [22, -388, 10],
      [34, -430, 9],
      [30, -476, 9],
      [14, -518, 11],
      [2, -556, 15],
    ],
    from: HEIGHT.split,
    to: HEIGHT.join,
    steepness: [1, 1.3, 1.2, 1.2, 0.8],
    snow: "ice",
  },
  {
    id: "kickers",
    line: [
      [2, -350, 16],
      [-20, -390, 12],
      [-32, -436, 12],
      [-28, -482, 12],
      [-14, -520, 13],
      [2, -556, 15],
    ],
    from: HEIGHT.split,
    to: HEIGHT.join,
    steepness: [1, 1.1, 1.2, 1.1, 0.9],
    snow: "groomed",
    rolls: { high: 0.36, every: 30, from: 0.2, to: 0.75 },
  },
  {
    // Over the lip into the lower half: below it the valley opens
    id: "saddle",
    line: [
      [2, -556, 15],
      [4, -584, 16],
      [1, -616, 17],
      [-2, -650, 17],
    ],
    from: HEIGHT.join,
    to: HEIGHT.lip,
    steepness: [1, 1, 0.9],
    snow: "groomed",
  },
  {
    // An open bowl, wider than anything above it, in long swells
    id: "bowl",
    line: [
      [-2, -650, 17],
      [26, -694, 18],
      [58, -750, 20],
      [66, -820, 21],
      [56, -890, 20],
      [26, -956, 18],
      [0, -1010, 16],
    ],
    from: HEIGHT.lip,
    to: HEIGHT.meet,
    steepness: [0.9, 1.05, 1.1, 1.15, 1, 0.85],
    snow: "groomed",
    rolls: { high: 0.34, every: 34, from: 0.25, to: 0.8 },
  },
  {
    // A gully with walls of snow: one rides up them and down again
    id: "gully",
    line: [
      [-2, -650, 17],
      [-28, -694, 9],
      [-50, -744, 7.5],
      [-42, -796, 7],
      [-60, -850, 7.5],
      [-46, -906, 7.5],
      [-20, -962, 10],
      [0, -1010, 16],
    ],
    from: HEIGHT.lip,
    to: HEIGHT.meet,
    steepness: [0.9, 1.05, 1.15, 1, 1.15, 1, 0.85],
    snow: "groomed",
    walls: 1.5,
  },
  {
    // The last long slope, straight down on the lodge
    id: "last",
    line: [
      [0, -1010, 16],
      [-16, -1056, 15],
      [-22, -1104, 15],
      [-16, -1150, 15],
      [-4, -1186, 15],
      [2, -1216, 15],
    ],
    from: HEIGHT.meet,
    to: HEIGHT.run,
    steepness: [0.9, 1.1, 1.2, 1.1, 0.95],
    snow: "groomed",
    rolls: { high: 0.28, every: 30, from: 0.35, to: 0.75 },
  },
  {
    id: "home",
    line: [
      [2, -1216, 15],
      [4, -1244, 16],
      [2, -1276, 18],
      [2, -1300, 20],
    ],
    from: HEIGHT.run,
    to: HEIGHT.lodge,
    steepness: [1.25, 1, 0.3],
    snow: "groomed",
  },
];

/** The ground that is modelled, and the size of its cells */
export const FIELD = { west: -150, east: 150, north: -1360, south: 50, cell: 1 } as const;

/** The chairlift: straight up the middle of the ring, between the two branches */
export const LIFT = {
  top: [20, 6],
  bottom: [20, -1292],
  high: 9,
  wide: 1.7,
  /** The towers, from the lodge up: where the line runs beside the pistes, never on one */
  towers: [
    ...[-1220, -1140, -1070, -1018, -895, -820, -748, -628],
    ...[-560, -470, -416, -345, -276, -188, -131, -36],
  ],
  /** Metres of air under the seats at least, away from the stations */
  clear: 1.2,
  /** At the stations the rope hangs so high over the snow that the seat is at one's knees */
  low: 3.05,
  sag: 0.9,
} as const;

/** Where the wind has blown fresh snow on to the pistes: soft heaps beside the way most people take.
 *  Metres down a piste, metres right of its middle, half as long, half as wide */
export const DRIFTS: readonly { piste: PisteId; s: number; d: number; long: number; wide: number }[] = [
  { piste: "wide", s: 128, d: 9.5, long: 17, wide: 4.6 },
  { piste: "wide", s: 214, d: -9, long: 13, wide: 4.2 },
  { piste: "kickers", s: 30, d: -8.5, long: 14, wide: 3.8 },
  { piste: "bowl", s: 150, d: 13, long: 19, wide: 5.4 },
  { piste: "bowl", s: 262, d: -12, long: 16, wide: 5 },
  { piste: "last", s: 96, d: 9, long: 14, wide: 4 },
];

/** Sheets of ice across the hard piste, with groomed snow between them to brake on: metres down it,
 *  how long, half as wide */
export const SHEETS = [
  { piste: "ice", s: 46, long: 9, wide: 9 },
  { piste: "ice", s: 104, long: 9, wide: 9 },
  { piste: "ice", s: 160, long: 9, wide: 9 },
] as const satisfies readonly { piste: PisteId; s: number; long: number; wide: number }[];

/** The uphill ends of the two islands between the pistes, where the nets hang: x, z */
export const NOSES: readonly (readonly [number, number])[] = [
  [-3, -92],
  [4, -398],
  [-6, -699],
];

/** Signs where the pistes part: metres down a piste, aside, which way they point */
export const SIGNS = [
  { piste: "top", s: 40, d: -11, left: true },
  { piste: "top", s: 40, d: 11, left: false },
  { piste: "mid", s: 36, d: -11, left: true },
  { piste: "mid", s: 36, d: 11, left: false },
  { piste: "saddle", s: 84, d: -11.5, left: true },
  { piste: "saddle", s: 84, d: 11.5, left: false },
] as const satisfies readonly { piste: PisteId; s: number; d: number; left: boolean }[];

/** Round the hidden way no tree stands here: where the deer leaps the bank (x, z, how much
 *  room), where it looks back (metres down that way, metres right of its middle, how much room) */
export const GAPS = { bank: [60, -140, 5], lookout: [178, 10.5, 6] } as const;

/** Here the slope runs out into the lift */
export const LODGE = LIFT.bottom[1] + 28;

/** Huts: where they stand, x and z, how much room round them; then width, height, depth */
export const HUTS: readonly (readonly [number, number, number, number, number, number])[] = [
  [-26, 4, 9, 8, 3.4, 9],
  [-26, -322, 8, 7, 3, 8],
  [-31, -622, 8, 7, 3, 8],
  [-26, -1310, 12, 12, 4.4, 11],
  [30, -1322, 8, 7, 3.2, 8],
];

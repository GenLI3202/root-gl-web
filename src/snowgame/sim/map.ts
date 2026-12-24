/**
 * The mountain's plan: one loop. From the summit two ways lead to the mid station, two more on to
 * the lodge, and the chairlift closes the ring. Metres; the hill runs down toward -z, x to the
 * right of someone facing down it.
 */

export type PisteId = "top" | "wide" | "trees" | "glade" | "mid" | "ice" | "kickers" | "home";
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
  /** Leaves its neighbour on the way: metres from the summit to where it begins. No flag and no
   *  sign says so */
  leaves?: number;
}

const HEIGHT = { summit: 145.5, fork: 134.5, mid: 74, split: 67, join: 22, lodge: 12.5 } as const;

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
    from: 110.2,
    to: 70.4,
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
    id: "home",
    line: [
      [2, -556, 15],
      [4, -584, 16],
      [2, -616, 18],
      [2, -640, 20],
    ],
    from: HEIGHT.join,
    to: HEIGHT.lodge,
    steepness: [1.25, 1, 0.3],
    snow: "groomed",
  },
];

/** The ground that is modelled, and the size of its cells */
export const FIELD = { west: -150, east: 150, north: -700, south: 50, cell: 1 } as const;

/** The chairlift: straight up the middle of the ring, between the two branches */
export const LIFT = {
  top: [20, 6],
  bottom: [20, -632],
  high: 9,
  wide: 1.7,
  /** The towers, from the lodge up: where the line runs beside the pistes, never on one */
  towers: [-560, -470, -416, -345, -276, -188, -131, -36],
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
];

/** Signs where the pistes part: metres down a piste, aside, which way they point */
export const SIGNS = [
  { piste: "top", s: 40, d: -11, left: true },
  { piste: "top", s: 40, d: 11, left: false },
  { piste: "mid", s: 36, d: -11, left: true },
  { piste: "mid", s: 36, d: 11, left: false },
] as const satisfies readonly { piste: PisteId; s: number; d: number; left: boolean }[];

/** Round the hidden way no tree stands here: where the deer leaps the bank (x, z, how much
 *  room), where it looks back (metres down that way, metres right of its middle, how much room) */
export const GAPS = { bank: [60, -140, 5], lookout: [178, 10.5, 6] } as const;

/** Huts: where they stand, x and z, how much room round them; then width, height, depth */
export const HUTS: readonly (readonly [number, number, number, number, number, number])[] = [
  [-26, 4, 9, 8, 3.4, 9],
  [-26, -322, 8, 7, 3, 8],
  [-26, -650, 12, 12, 4.4, 11],
  [30, -662, 8, 7, 3.2, 8],
];

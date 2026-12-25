/**
 * Named points of the things that are modelled in `tools/models`, each in its thing's own frame
 * and in metres. The models declare the same points; a test holds the two together. Written out
 * here, so that cameras, people and light can find their places before any model has come.
 */
import type { Vec3 } from "./camera";

/**
 * The study by the water: front is the gable with the moon window (+z), the veranda and the round
 * entrance are on the east side (+x), the store and the hoop on its post stand to the west (-x)
 */
export const CABIN_ANCHORS = {
  bikeLean: [1.1, 0, 5.05],
  hoopRim: [-9.55, 3.05, 2.775],
  /** The middle of the moon window, on the wall's face */
  moonWindow: [0.05, 2.05, 4.67],
  /** The middle of the round entrance */
  door: [3.77, 1.5, -0.7],
  /** The lantern that hangs over the veranda's table */
  lantern: [4.8, 2.5, 2.35],
  porchTable: [4.8, 1.26, 2.45],
  notebook: [4.74, 1.29, 2.42],
  dialPencils: [4.6, 1.4, 2.95],
  dialInkstone: [4.82, 1.3, 1.98],
  dialConsole: [4.98, 1.37, 2.98],
  chalkboard: [3.82, 1.85, 1.2],
  solar: [1.9332, 5.314, 0.48],
  battery: [4.34, 0.765, -3.4],
  /** Where the wire from the poles arrives, under the back gable's verge */
  wire: [3.05, 4.62, -5.52],
  creditsPlaque: [1.45, 1.62, -4.73],
  chimneyTop: [-4.08, 7.58, 0.4],
  /** The gear on the store's back wall, and the middle of its doorway on the ground */
  store: [-6.85, 1.35, 1.54],
  storeDoor: [-6.85, 0, 3.9],
} as const satisfies Record<string, Vec3>;

/** The box the house fills, chimney, eaves and veranda included: lowest and highest corner */
export const CABIN_BOX: readonly [Vec3, Vec3] = [
  [-5, 0, -5.5],
  [6.7, 7.7, 5.5],
];

/** The store's walls on the ground, in the cabin's frame: lowest and highest x and z */
export const STORE_FOOTPRINT = { minX: -8.1, maxX: -5.5, minZ: 1.3, maxZ: 3.9 } as const;

/** The veranda's deck above the ground, and where one sits on its bench */
export const PORCH = { deck: 0.5, seat: [4.01, 0.975, 2.05] } as const;

/**
 * The Longmen cliff, the Buddha in it and the climbers' boulder at its foot share one frame:
 * the origin is at the middle of the cliff's foot on the water's level, the front looks
 * toward +z.
 */
export const LONGMEN_ANCHORS = {
  /** Between the eyes, and the place on the water the gaze falls on */
  face: [0, 15.55, -1] as Vec3,
  gaze: [0, 0, 45] as Vec3,
  /** A stone seat at the foot of the cliff, hollowed by those who sat there to look up */
  bench: [-6.3, 1.064, 6.6] as Vec3,
  /**
   * One fold of the robe, from the shoulder down: it leaves the body, runs on as a layer of
   * the rock and ends under the climber's upper hand
   */
  thread: [
    [2.75, 12.1, -2.229],
    [3.1, 10.2, -1.823],
    [2.95, 7.9, -0.248],
    [1.9, 5.2, -0.123],
    [-1.2, 4.252, 0.57],
    [-5.199, 4.019, 0.04],
    [-9.276, 3.225, 2.519],
    [-9.12, 2.93, 9],
  ] as readonly Vec3[],
} as const;

/**
 * Niches of the cliff in which a light burns at night, in the same frame, each with how far its
 * light reaches in metres; the last two lie behind the shoulders, at the halo's lowest edge
 */
export const NICHE_LIGHTS: readonly (readonly [number, number, number, number])[] = [
  [-14.8, 16.6, -1.98, 0.95],
  [7, 7, -0.33, 0.9],
  [-12.4, 5, 1.65, 0.85],
  [-14, 7.8, 0.58, 1],
  [10.4, 13.6, 0.7, 0.95],
  [-14.8, 10.2, 0.99, 0.8],
  [-10.6, 14.2, 0.54, 1],
  [6.5, 13.8, 0.3, 0.8],
  [8.2, 18.2, -0.8, 0.8],
  [-7.8, 17, -0.07, 0.85],
  [9.8, 8.6, 1.41, 1],
  [14.2, 4.6, 2.45, 0.8],
  [8.2, 11.9, 0.4, 0.95],
  [7.1, 16.5, 0.2, 0.7],
  [-4.5, 11, -1.9, 1.8],
  [4.6, 11, -1.9, 1.8],
];

/** On the climbers' boulder, in the same frame */
export const BOULDER_ANCHORS = {
  /** Centre of the hold walls, on the rock's surface */
  face: [-10.122, 1.696, 10.273] as Vec3,
  top: [-10.9, 4.03, 9] as Vec3,
  /** Top of the crash pad, at its centre */
  pad: [-11.25, 0.62, 10.95] as Vec3,
  chalkBag: [-10.25, 0.68, 10.75] as Vec3,
  shoes: [-10.05, 0.59, 11.14] as Vec3,
  /** Where each hold sits on the rock; the first four are the yellow route, 1 its top jug */
  holds: [
    [-11.95, 1.14, 10.097],
    [-11.446, 2.793, 10.459],
    [-11.9, 2.306, 10.379],
    [-11.6, 1.769, 10.26],
    [-10.75, 1.086, 10.108],
    [-10.5, 1.669, 10.25],
    [-10.8, 2.253, 10.385],
    [-10.4, 2.742, 10.492],
    [-9.367, 1.151, 9.426],
    [-9.198, 1.702, 8.903],
    [-9.251, 2.25, 9.2],
    [-9.122, 2.75, 8.821],
    [-11.2, 0.777, 10.024],
    [-9.153, 0.854, 8.551],
  ] as readonly Vec3[],
} as const;

export const PAVILION_ANCHORS = {
  lantern: [0, 2.42, 0],
  guitar: [-0.695, 0.795, -1.205],
  /** The two ends of the guitar's strings */
  guitarBridge: [-0.656, 0.752, -1.136],
  guitarNut: [-0.752, 1.493, -1.303],
  seat: [-0.15, 0.54, -0.25],
  roofTop: [0, 5.5, 0],
} as const satisfies Record<string, Vec3>;

/** The bike stands on its wheels along x, front to +x, the bottom bracket over the origin */
export const BIKE_ANCHORS = {
  rearAxle: [-0.4, 0.34, 0],
  frontAxle: [0.59, 0.34, 0],
  bottomBracket: [0, 0.27, 0],
  saddleTop: [-0.247, 0.91, 0],
  barCentre: [0.49, 0.868, 0],
  hoodRight: [0.625, 0.905, 0.199],
  pedalRight: [0.1723, 0.2786, 0.112],
  pedalLeft: [-0.1723, 0.2614, -0.112],
} as const satisfies Record<string, Vec3>;

/** The deck's two ends lie at y 0; the arch rises between them */
export const BRIDGE_ANCHORS = {
  west: [-7.671, 0, 0],
  east: [7.671, 0, 0],
  crown: [0, 3, 0],
} as const satisfies Record<string, Vec3>;

/** The boat, bow toward +z, on the water at y 0: where the rower sits and the oars turn */
export const BOAT_ANCHORS = {
  seat: [0, 0.22, 0.15],
  rowlockLeft: [0.62, 0.42, -0.13],
  rowlockRight: [-0.62, 0.42, -0.13],
} as const satisfies Record<string, Vec3>;

/** The jetty, running out along +z from its top step on the bank; the water lies at y 0 */
export const JETTY_ANCHORS = {
  bank: [0, 1.6, -1.5],
  mooring: [1.45, 0, 10.4],
} as const satisfies Record<string, Vec3>;

/** One bay of a fence: the rails hang on the post's +z side; a rail runs along +x to `to` */
export const FENCE_ANCHORS = {
  railLow: [0, 0.52, 0.11],
  railHigh: [0, 0.98, 0.11],
  head: [0, 1.2, 0],
  to: [2.4, 0, 0],
} as const satisfies Record<string, Vec3>;

/** The slot of the letter box, in its face */
export const MAILBOX_ANCHORS = { slot: [0, 1.07, 0.28] } as const satisfies Record<string, Vec3>;

/** Where the wires hang on a pole */
export const POLE_ANCHORS = {
  wireWest: [-0.82, 8.385, 0],
  wireTop: [0, 8.81, 0],
  wireEast: [0.82, 8.385, 0],
} as const satisfies Record<string, Vec3>;

/**
 * The signpost's blades from the top: height of the middle line, the side they point to along x,
 * and their turn about the post
 */
export const SIGNPOST_BLADES: readonly (readonly [number, 1 | -1, number])[] = [
  [2.32, 1, 0.1],
  [2.238, -1, 0.16],
  [2.156, 1, -0.06],
  [2.074, -1, -0.12],
  [1.992, 1, -0.24],
];
/** How far from the post the middle of a blade lies */
export const BLADE_MIDDLE = 0.355;

/** The ground the chapel covers with its footing: lowest and highest x and z */
export const CHAPEL_FOOTPRINT = { minX: -3.2, maxX: 3.2, minZ: -5.7, maxZ: 5.8 } as const;

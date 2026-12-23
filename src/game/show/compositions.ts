/**
 * The pictures a dunk can make. Each is laid out in the space of its own camera (x right, y up,
 * z toward the eye, one unit as in the scene), once for a wide screen and once for an upright one.
 */
export type Triple = readonly [number, number, number];

export interface Layout {
  /** Angle of the lens from top to bottom, in degrees. */
  fov: number;
  pelvis: Triple;
  /** Along the spine, and the way the chest faces. */
  up: Triple;
  front: Triple;
  twist: number;
  head: Triple;
  /** The hoop; its net hangs along the normal. */
  ring: { center: Triple; normal: Triple; radius: number };
  /**
   * How the ball goes in. With `wrist` the right wrist ends there and the ring stays put;
   * without, the hand ends on the ring, which is drawn along the arm until it does.
   */
  slam: { wrist?: Triple; palm?: Triple; ball?: Triple; size: number };
  /** A throw from range: the hand is loose after it, and the ball has flown this bend to the ring. */
  flight?: { bend: Triple };
  /** The free hand has thrown instead of the right one: the ball leaves from it. */
  leftThrows?: boolean;
  /** The half second before: the wrist and the ball held high. */
  apex: { wrist: Triple; ball: Triple };
  /** The free hand: where its wrist is, where its palm faces, and whether it holds the ring. */
  handL: Triple;
  palmL: Triple;
  holdsL: boolean;
  /** The way the axis of the ball leans: rings, if it has any, are seen open or on edge. */
  lean: Triple;
  /** Both feet, and which way elbows, knees and toes point. */
  elbowL: Triple;
  elbowR: Triple;
  footL: Triple;
  footR: Triple;
  kneeL: Triple;
  kneeR: Triple;
  toeL: Triple;
  toeR: Triple;
  /** How much of the light on the figure is set for the picture instead of coming from the sun. */
  fill: number;
  /** Where the sun is seen: along this way, this far off. */
  sun: Triple;
  sunAway: number;
}

/** From below, the sole of a boot at the lens, one hand on the ring over the head. */
const SOLE: Record<"wide" | "tall", Layout> = {
  wide: {
    fov: 72,
    pelvis: [-0.42, -0.52, -2.75],
    up: [0.2, 0.9, -0.4],
    front: [0.32, 0.22, 0.92],
    twist: 0.16,
    head: [0.45, 0.42, 0.8],
    ring: { center: [1.0, 1.45, -3.75], normal: [-0.14, -0.94, 0.3], radius: 1.32 },
    slam: { size: 0.36 },
    apex: { wrist: [-0.42, 1.0, -2.88], ball: [-0.1, 1.46, -2.72] },
    handL: [0.82, -0.36, -2.6],
    palmL: [0.1, -0.35, 0.9],
    holdsL: false,
    lean: [0.42, 0.8, 0.42],
    elbowL: [0.2, -1, -0.5],
    elbowR: [-1, 0.1, 0.4],
    footL: [0.42, -1.34, -3.2],
    footR: [-0.9, -0.66, -1.5],
    kneeL: [1, -0.15, 0.8],
    kneeR: [-0.4, 0.45, 0.9],
    toeL: [0.5, -0.8, 0.2],
    toeR: [0.42, 0.78, 0.3],
    fill: 0.5,
    sun: [1.2, 0.95, -1],
    sunAway: 30,
  },
  tall: {
    fov: 78,
    pelvis: [-0.3, -0.62, -3.3],
    up: [0.12, 0.92, -0.38],
    front: [0.3, 0.24, 0.92],
    twist: 0.16,
    head: [0.4, 0.45, 0.8],
    ring: { center: [0.55, 1.4, -4.1], normal: [-0.1, -0.92, 0.36], radius: 0.74 },
    slam: { size: 0.42 },
    apex: { wrist: [-0.4, 0.94, -3.4], ball: [-0.14, 1.32, -3.25] },
    handL: [0.72, -0.5, -3.1],
    palmL: [0.1, -0.35, 0.9],
    holdsL: false,
    lean: [0.42, 0.8, 0.42],
    elbowL: [0.3, -1, -0.5],
    elbowR: [-1, 0.1, 0.4],
    footL: [0.42, -1.5, -3.75],
    footR: [-0.46, -1.05, -2.0],
    kneeL: [1, -0.05, 0.8],
    kneeR: [-0.4, 0.5, 0.9],
    toeL: [0.5, -0.8, 0.2],
    toeR: [0.3, 0.8, 0.42],
    fill: 0.5,
    sun: [0.55, 1.05, -1],
    sunAway: 32,
  },
};

/** From behind the net: the figure dives through the ring, the ball comes at the lens. */
const DIVE: Record<"wide" | "tall", Layout> = {
  wide: {
    fov: 74,
    pelvis: [0.02, 1.02, -3.85],
    up: [0.22, -0.34, 0.92],
    front: [0.12, -0.92, -0.32],
    twist: 0.1,
    head: [0.2, -0.35, 0.95],
    ring: { center: [0.36, 0.12, -2.95], normal: [-0.12, -0.36, 0.92], radius: 1.3 },
    slam: { wrist: [0.1, 0.02, -2.78], palm: [0.4, -0.75, 0.5], ball: [0.34, -0.5, -2.5], size: 0.32 },
    apex: { wrist: [-0.52, 1.28, -2.95], ball: [-0.5, 1.8, -2.85] },
    handL: [1.0, 0.62, -3.05],
    palmL: [-0.3, -0.9, 0.2],
    holdsL: true,
    lean: [0.3, 0.94, 0.16],
    elbowL: [1, 0.4, -0.3],
    elbowR: [-1, 0.3, -0.2],
    footL: [0.75, 1.75, -4.75],
    footR: [-0.9, 1.55, -4.7],
    kneeL: [1, 0.2, 0.7],
    kneeR: [-1, -0.2, 0.7],
    toeL: [0.25, 0.8, -0.5],
    toeR: [-0.35, 0.75, -0.5],
    fill: 0.85,
    sun: [-0.95, 0.7, -1],
    sunAway: 31,
  },
  tall: {
    fov: 82,
    pelvis: [-0.12, 0.92, -4.15],
    up: [0.12, -0.3, 0.94],
    front: [0.1, -0.92, -0.3],
    twist: 0.1,
    head: [0.1, -0.35, 0.95],
    ring: { center: [0.08, -0.1, -3.2], normal: [-0.06, -0.36, 0.92], radius: 1.04 },
    slam: { wrist: [-0.08, -0.08, -3.05], palm: [0.25, -0.8, 0.5], ball: [0.06, -0.58, -2.75], size: 0.4 },
    apex: { wrist: [-0.48, 1.12, -3.25], ball: [-0.44, 1.62, -3.15] },
    handL: [0.72, 0.42, -3.3],
    palmL: [-0.3, -0.9, 0.2],
    holdsL: true,
    lean: [0.3, 0.94, 0.16],
    elbowL: [1, 0.4, -0.3],
    elbowR: [-1, 0.3, -0.2],
    footL: [0.4, 1.7, -4.8],
    footR: [-0.62, 1.6, -4.8],
    kneeL: [1, 0.2, 0.7],
    kneeR: [-1, -0.2, 0.7],
    toeL: [0.25, 0.8, -0.5],
    toeR: [-0.35, 0.75, -0.5],
    fill: 0.85,
    sun: [-0.4, 0.95, -1],
    sunAway: 33,
  },
};

/** From the side: one long stride across the face of the sun, the arm stretched to the ring. */
const STRIDE: Record<"wide" | "tall", Layout> = {
  wide: {
    fov: 66,
    pelvis: [-0.62, -0.28, -3.2],
    up: [0.62, 0.74, -0.18],
    front: [0.72, -0.52, 0.44],
    twist: 0.35,
    head: [0.85, 0.3, 0.42],
    ring: { center: [1.6, 0.75, -3.5], normal: [-0.14, -0.95, 0.26], radius: 0.98 },
    slam: { size: 0.44 },
    apex: { wrist: [0.32, 1.18, -2.9], ball: [0.6, 1.62, -2.95] },
    handL: [-0.82, 0.62, -3.75],
    palmL: [-0.2, -0.5, 0.85],
    holdsL: false,
    lean: [0.42, 0.8, 0.42],
    elbowL: [-0.4, 0.7, -0.6],
    elbowR: [-0.2, 0.9, 0.5],
    footL: [0.32, -1.12, -3.1],
    footR: [-1.86, -0.92, -2.75],
    kneeL: [1, 0.55, 0.3],
    kneeR: [0.2, -1, 0.3],
    toeL: [0.75, -0.6, 0.25],
    toeR: [-0.75, -0.62, 0.1],
    fill: 0.25,
    sun: [-0.42, 0.06, -1],
    sunAway: 27,
  },
  tall: {
    fov: 80,
    pelvis: [-0.3, -0.45, -3.6],
    up: [0.4, 0.88, -0.2],
    front: [0.78, -0.32, 0.5],
    twist: 0.35,
    head: [0.75, 0.45, 0.45],
    ring: { center: [0.75, 1.15, -4.0], normal: [-0.1, -0.93, 0.34], radius: 0.74 },
    slam: { size: 0.46 },
    apex: { wrist: [0.1, 1.05, -3.3], ball: [0.3, 1.48, -3.35] },
    handL: [-0.72, 0.38, -4.0],
    palmL: [-0.2, -0.5, 0.85],
    holdsL: false,
    lean: [0.42, 0.8, 0.42],
    elbowL: [-0.6, 0.6, -0.6],
    elbowR: [-0.4, 0.8, 0.5],
    footL: [0.42, -1.45, -3.4],
    footR: [-0.92, -1.6, -3.0],
    kneeL: [1, 0.5, 0.4],
    kneeR: [0.25, -1, 0.5],
    toeL: [0.7, -0.65, 0.25],
    toeR: [-0.5, -0.85, 0.1],
    fill: 0.25,
    sun: [-0.2, 0.1, -1],
    sunAway: 29,
  },
};

/** Face to face through the burning ring: the visor full of what is coming, the ball at the lens. */
const LENS: Record<"wide" | "tall", Layout> = {
  wide: {
    fov: 72,
    pelvis: [0.08, -0.42, -2.55],
    up: [0.14, 0.42, 0.9],
    front: [0.1, -0.88, 0.42],
    twist: 0.25,
    head: [0.16, -0.12, 0.98],
    ring: { center: [0.44, 0.02, -1.55], normal: [0.06, -0.16, 0.98], radius: 0.98 },
    slam: { wrist: [-0.02, -0.3, -1.2], palm: [-0.2, -0.3, 0.93], ball: [-0.1, -0.36, -0.9], size: 0.24 },
    apex: { wrist: [-0.28, 0.6, -1.5], ball: [-0.3, 0.95, -1.3] },
    handL: [1.32, 0.1, -1.62],
    palmL: [-0.4, -0.6, 0.7],
    holdsL: true,
    lean: [0.3, 0.94, 0.16],
    elbowL: [1, 0.2, -0.2],
    elbowR: [-1, 0.3, -0.2],
    footL: [0.92, -0.95, -3.5],
    footR: [-0.63, -0.7, -3.6],
    kneeL: [1, -0.4, 0.4],
    kneeR: [-1, -0.4, 0.4],
    toeL: [0.2, -0.8, -0.5],
    toeR: [-0.2, -0.8, -0.5],
    fill: 0.85,
    sun: [0.75, 0.35, -1],
    sunAway: 34,
  },
  tall: {
    fov: 84,
    pelvis: [-0.2, -0.42, -2.75],
    up: [0.08, 0.42, 0.9],
    front: [0.06, -0.88, 0.42],
    twist: 0.25,
    head: [0.1, -0.12, 0.98],
    ring: { center: [0, -0.02, -2.1], normal: [0.04, -0.16, 0.98], radius: 0.8 },
    slam: { wrist: [-0.3, -0.4, -1.42], palm: [-0.1, -0.35, 0.93], ball: [-0.32, -0.52, -1.1], size: 0.32 },
    apex: { wrist: [-0.55, 0.6, -1.75], ball: [-0.52, 0.95, -1.6] },
    handL: [0.7, 0.05, -1.95],
    palmL: [-0.4, -0.6, 0.7],
    holdsL: true,
    lean: [0.3, 0.94, 0.16],
    elbowL: [1, 0.2, -0.2],
    elbowR: [-1, 0.3, -0.2],
    footL: [0.45, -1.0, -3.7],
    footR: [-0.85, -0.8, -3.8],
    kneeL: [1, -0.4, 0.4],
    kneeR: [-1, -0.4, 0.4],
    toeL: [0.2, -0.8, -0.5],
    toeR: [-0.2, -0.8, -0.5],
    fill: 0.85,
    sun: [0.3, 0.85, -1],
    sunAway: 34,
  },
};

/** A throw from range: the figure from behind, its hand still up, the ring small and far. */
const FAR: Record<"wide" | "tall", Layout> = {
  wide: {
    fov: 50,
    pelvis: [-1.55, -0.32, -4.3],
    up: [0.06, 0.98, 0.12],
    front: [0.62, 0.12, -0.78],
    twist: 0.3,
    head: [0.72, 0.3, -0.62],
    ring: { center: [1.6, 0.72, -6.6], normal: [-0.05, -0.93, 0.37], radius: 1.02 },
    slam: { wrist: [-0.86, 1.12, -4.35], palm: [0.55, -0.62, -0.56], ball: [1.58, -0.62, -6.2], size: 0.36 },
    flight: { bend: [0.35, 2.75, -5.6] },
    apex: { wrist: [-0.86, 1.12, -4.35], ball: [1.45, 1.55, -6.75] },
    handL: [-2.0, 0.02, -4.55],
    palmL: [0.5, -0.8, 0.2],
    holdsL: false,
    lean: [0.42, 0.8, 0.42],
    elbowL: [-0.8, -0.2, 0.6],
    elbowR: [0.4, -0.5, 0.75],
    footL: [-1.82, -1.72, -4.5],
    footR: [-1.32, -1.62, -3.9],
    kneeL: [0.5, 0, -0.8],
    kneeR: [0.6, 0.1, -0.7],
    toeL: [0.35, -0.88, -0.3],
    toeR: [0.2, -0.95, 0.2],
    fill: 0.6,
    sun: [0.62, 0.05, -1],
    sunAway: 52,
  },
  tall: {
    fov: 62,
    pelvis: [-0.62, -0.92, -4.4],
    up: [0.06, 0.98, 0.12],
    front: [0.45, 0.3, -0.84],
    twist: 0.3,
    head: [0.5, 0.6, -0.62],
    ring: { center: [0.62, 1.75, -6.8], normal: [-0.04, -0.93, 0.37], radius: 0.82 },
    slam: { wrist: [-0.12, 0.62, -4.5], palm: [0.4, -0.7, -0.56], ball: [0.62, 0.72, -6.4], size: 0.38 },
    flight: { bend: [0.1, 3.6, -5.8] },
    apex: { wrist: [-0.12, 0.62, -4.5], ball: [0.56, 2.45, -6.95] },
    handL: [-1.05, -0.62, -4.65],
    palmL: [0.5, -0.8, 0.2],
    holdsL: false,
    lean: [0.42, 0.8, 0.42],
    elbowL: [-0.8, -0.2, 0.6],
    elbowR: [0.4, -0.5, 0.75],
    footL: [-0.88, -2.3, -4.6],
    footR: [-0.4, -2.2, -4.0],
    kneeL: [0.5, 0, -0.8],
    kneeR: [0.6, 0.1, -0.7],
    toeL: [0.35, -0.88, -0.3],
    toeR: [0.2, -0.95, 0.2],
    fill: 0.6,
    sun: [0.25, 0.3, -1],
    sunAway: 52,
  },
};

/**
 * A throw through a door between universes: seen from below, the sole of a boot at the lens, the
 * figure hangs on the left and its long arm reaches after the ball to the upper right, over the
 * tear and into the other way of drawing.
 */
const CROSSING: Record<"wide" | "tall", Layout> = {
  wide: {
    fov: 60,
    pelvis: [-0.98, -0.16, -2.75],
    up: [0.34, 0.86, -0.36],
    front: [0.3, 0.12, 0.94],
    twist: -0.2,
    head: [0.62, 0.36, 0.66],
    ring: { center: [2.92, 1.42, -5.6], normal: [-0.34, -0.12, 0.93], radius: 0.98 },
    slam: { wrist: [-1.57, 0.08, -2.66], palm: [-0.2, -0.75, 0.6], ball: [2.92, 1.42, -5.6], size: 0.64 },
    flight: { bend: [1.3, 2.3, -4.4] },
    leftThrows: true,
    apex: { wrist: [-1.57, 0.08, -2.66], ball: [0.72, 1.24, -3.25] },
    handL: [0.36, 0.86, -3.12],
    palmL: [0.3, -0.75, 0.55],
    holdsL: false,
    lean: [0.42, 0.8, 0.42],
    elbowL: [0.1, -1, 0.2],
    elbowR: [-0.3, -0.6, -0.7],
    footL: [-0.12, -1.28, -2.85],
    footR: [-1.32, -0.78, -1.52],
    kneeL: [1, 0.42, 0.7],
    kneeR: [-0.35, 0.5, 0.9],
    toeL: [0.55, -0.72, 0.35],
    toeR: [0.22, 0.86, 0.3],
    fill: 0.7,
    sun: [-0.3, 0.1, -1],
    sunAway: 52,
  },
  tall: {
    fov: 76,
    pelvis: [-0.38, -0.86, -3.2],
    up: [0.28, 0.9, -0.32],
    front: [0.26, 0.14, 0.94],
    twist: -0.2,
    head: [0.45, 0.6, 0.66],
    ring: { center: [0.64, 2.3, -5.3], normal: [-0.16, -0.3, 0.94], radius: 0.78 },
    slam: { wrist: [-0.94, -0.72, -2.98], palm: [-0.2, -0.75, 0.6], ball: [0.64, 2.3, -5.3], size: 0.64 },
    flight: { bend: [-0.75, 2.75, -5.2] },
    leftThrows: true,
    apex: { wrist: [-0.94, -0.72, -2.98], ball: [0.5, 1.15, -3.5] },
    handL: [0.36, 0.56, -3.5],
    palmL: [0.2, -0.65, 0.7],
    holdsL: false,
    lean: [0.42, 0.8, 0.42],
    elbowL: [0.5, -0.8, 0.2],
    elbowR: [-0.5, -0.4, -0.7],
    footL: [0.24, -2.0, -3.3],
    footR: [-0.52, -1.4, -2.0],
    kneeL: [1, 0.4, 0.7],
    kneeR: [-0.4, 0.5, 0.9],
    toeL: [0.5, -0.75, 0.35],
    toeR: [0.2, 0.86, 0.35],
    fill: 0.7,
    sun: [-0.2, 0.1, -1],
    sunAway: 52,
  },
};

/** What a basket can look like: dunks take turns, a throw from range has the one picture. */
export const COMPOSITIONS = [SOLE, STRIDE, DIVE, LENS] as const;
export const FAR_COMPOSITION = FAR;
export const CROSSING_COMPOSITION = CROSSING;

/** Which picture a basket makes: one of the dunks, the throw from range, or one through a door. */
export type Picture = "dunk" | "far" | "crossing";

/** The aspects the two layouts of a picture are made for; between them it is a blend of both. */
const TALL_ASPECT = 0.5;
const WIDE_ASPECT = 1.6;

type Blendable = number | boolean | undefined | Triple | { [key: string]: Blendable };

function blend(a: Blendable, b: Blendable, t: number): Blendable {
  if (typeof a === "number" && typeof b === "number") return a + (b - a) * t;
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.map((v: number, i) => v + (b[i] - v) * t) as unknown as Triple;
  }
  if (a && b && typeof a === "object" && typeof b === "object") {
    const other = b as Record<string, Blendable>;
    return Object.fromEntries(Object.entries(a).map(([k, v]) => [k, blend(v, other[k], t)]));
  }
  return t < 0.5 ? a : b;
}

/** The layout of a picture, for the dunks of the `take`th, on a screen of this `aspect`. */
export function layoutFor(take: number, aspect: number, picture: Picture = "dunk"): Layout {
  const set = { dunk: COMPOSITIONS[take % COMPOSITIONS.length], far: FAR, crossing: CROSSING };
  const { tall, wide } = set[picture];
  const t = Math.min(1, Math.max(0, (aspect - TALL_ASPECT) / (WIDE_ASPECT - TALL_ASPECT)));
  return blend(tall as unknown as Blendable, wide as unknown as Blendable, t) as unknown as Layout;
}

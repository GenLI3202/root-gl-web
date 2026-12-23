/**
 * What the air carries over the lake. The valley is still; every half minute or so one leaf lets
 * go, a golden larch needle on the alpine bank or a peach petal on the painted one, sails out over
 * the water, comes down about one place in the middle and lies there until it is gone. Now and
 * then a gust walks over from the west bank to the east. After dark there are a few fireflies in
 * the grass. Pure functions of time, so the same moment always looks the same; no three.js here.
 */
import type { Vec3 } from "./camera";
import { clamp, lerp, smoothstep } from "./noise";
import { terrainHeight } from "./terrain";

/** Where the two seasons meet on the water */
export const MEETING: Vec3 = [-17.2, 0, 10.5];

export type Leaf = "needles" | "petal";

/** Trees that let go: [x, height above the ground, z] */
const SOURCES: Readonly<Record<Leaf, readonly Vec3[]>> = {
  needles: [
    [-24.4, 5.4, -20.4],
    [-22.7, 6, -21.4],
    [-43.4, 11, -17.5],
    [-11, 4, -30.5],
  ],
  petal: [
    [-10.8, 3.4, -17.2],
    [-10.2, 2.8, -16.6],
    [9.8, 3, -16.6],
    [-6.4, 3.6, -29.6],
  ],
};

/** Seconds between two chances for a leaf to let go, and how many of these pass in quiet air */
const SLOT = 9;
const EVERY = 3;
/** Seconds in the air, and lying on the water */
const ALOFT = 8;
const AFLOAT = 26;
/** Seconds in which it is gone from the water */
const GOING = 1.6;
/** How many can be under way at once: each slot's leaf has long gone when its number comes again */
export const LEAVES = 6;

/** Seconds from one gust to the next, and when the first one comes */
const GUST_EVERY = 42;
const GUST_FIRST = 31;
/** Where a gust comes in, seconds it takes over each metre, and how long it blows over one place */
export const GUST_FROM = -56;
export const GUST_CROSSING = 1 / 24;
export const GUST_LASTS = 4;
/** Seconds until it has left the last tree of the east bank */
const GUST_SECONDS = 118 * GUST_CROSSING + GUST_LASTS;

/** A steady number in 0..1 for a pair of whole numbers */
function chance(a: number, b: number): number {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Seconds since the gust that is under way came in over the west bank, or -1 in still air */
export function gustAt(seconds: number): number {
  if (seconds < GUST_FIRST) return -1;
  const since = (seconds - GUST_FIRST) % GUST_EVERY;
  return since < GUST_SECONDS ? since : -1;
}

export interface LeafPlace {
  kind: Leaf;
  at: Vec3;
  /** Turns about x, y and z */
  turn: Vec3;
  /** 0 when it is not there, 1 in full */
  size: number;
  /** It lies on the water */
  afloat: boolean;
  /** Changes with each new flight, so that a landing can be told from the last one */
  flight: number;
}

/** Leaf `index` (of `LEAVES`) at a moment; in `wind` 0..1 (from the weather) more of them fly */
export function leafAt(index: number, seconds: number, wind = 0): LeafPlace {
  // The flights are numbered through; this leaf takes every `LEAVES`th of them
  const round = Math.floor((seconds / SLOT - index) / LEAVES);
  const flight = round * LEAVES + index;
  const roll = (n: number): number => chance(flight, n);
  const t = seconds - (flight + 0.6 * roll(1)) * SLOT;
  // Which of them flies in quiet air is settled; the others wait for wind
  const quiet = ((flight % EVERY) + EVERY) % EVERY === 1;
  const flies = quiet || roll(2) < clamp(wind, 0, 1);
  const kind: Leaf = Math.floor(flight / EVERY) % 2 === 0 ? "petal" : "needles";
  const none: LeafPlace = { kind, at: MEETING, turn: [0, 0, 0], size: 0, afloat: false, flight };
  if (!flies || flight < 0 || t < 0 || t > ALOFT + AFLOAT) return none;

  const [sx, up, sz] = SOURCES[kind][Math.floor(roll(3) * SOURCES[kind].length)];
  const bough: Vec3 = [
    sx + (roll(4) - 0.5) * 3,
    terrainHeight(sx, sz) + up * (0.6 + 0.5 * roll(5)),
    sz + (roll(6) - 0.5) * 3,
  ];
  // Where it comes down: anywhere about the meeting place, wider to its own side
  const own = kind === "petal" ? 1 : -1;
  const landing = roll(7) * Math.PI * 2;
  const reach = 1.4 + 4.6 * Math.sqrt(roll(8));
  const down: Vec3 = [
    MEETING[0] + Math.cos(landing) * reach * 1.25 + own * 1.6,
    0.02,
    MEETING[2] + Math.sin(landing) * reach * 0.8,
  ];
  // It is first noticed when it is already out over the bank
  const from: Vec3 = [
    lerp(bough[0], down[0], 0.3),
    bough[1] + 0.6,
    lerp(bough[2], down[2], 0.3),
  ];
  const spin = roll(9) * Math.PI * 2;
  const size = 0.75 + 0.5 * roll(10);
  if (t >= ALOFT) {
    // Where it has come down it lies, and the water with it
    const left = ALOFT + AFLOAT - t;
    return {
      ...none,
      at: down,
      turn: [0, spin + ALOFT * 0.5, 0],
      size: size * smoothstep(0, GOING, left),
      afloat: true,
    };
  }
  const u = t / ALOFT;
  // It rides out on the air first and comes down late, swinging from side to side
  const along = u * (2 - u) * 0.35 + u * 0.65;
  const still = Math.sin(Math.PI * u);
  const swing = Math.sin(t * (0.8 + 0.4 * roll(11)) + spin) * 0.6 * still;
  const lift = Math.sin(Math.PI * Math.min(1, u * 1.35)) * 1.6;
  return {
    ...none,
    at: [
      lerp(from[0], down[0], along) + swing * 0.5,
      lerp(from[1], down[1], u ** 1.5) + lift * (1 - u),
      lerp(from[2], down[2], along) + swing,
    ],
    turn: [
      Math.sin(t * 1.1 + spin) * 0.8 * (1 - u),
      spin + t * 0.5,
      Math.cos(t * 0.9 + spin) * 0.8 * (1 - u),
    ],
    size: size * smoothstep(0, 0.8, t),
  };
}

export const FIREFLIES = 5;

/** Where they live: [x, z], in the grass of both banks and at the viewer's feet */
const HAUNTS: readonly (readonly [number, number])[] = [
  [-20.4, 25.6],
  [-12.4, 25.6],
  [-26.5, -2.4],
  [-14.8, -12],
  [10.4, -17],
];

/** Firefly `index` at a moment: its place, and how brightly it glows, 0..1 */
export function fireflyAt(index: number, seconds: number): { at: Vec3; glow: number } {
  const [hx, hz] = HAUNTS[index % HAUNTS.length];
  const pace = 0.05 + 0.03 * chance(index, 21);
  const a = seconds * pace + chance(index, 22) * 40;
  const x = hx + Math.sin(a * 1.7) * 1.1 + Math.sin(a * 0.63 + index) * 0.7;
  const z = hz + Math.cos(a * 1.3) * 0.7 + Math.sin(a * 0.51) * 0.5;
  const height = 0.55 + 0.4 * Math.sin(a * 2.1 + index) + 0.25 * chance(index, 23);
  const pulse = Math.sin(seconds * (0.5 + 0.25 * chance(index, 24)) + index * 2.4);
  return {
    at: [x, Math.max(terrainHeight(x, z), 0) + Math.max(height, 0.2), z],
    glow: smoothstep(-0.1, 0.75, pulse),
  };
}

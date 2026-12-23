/** The world of the eight-bit universe, block by block: plain numbers. */
import { FIRST_HEADING, ROOM } from "./room";

/** Height of the sea. */
export const SEA = -300;
/** Side of a block, and on a small screen. */
export const BLOCK = 30;
export const BLOCK_SMALL = 42;
/** Where the land begins and ends, from the sun's axis. */
const LAND = { from: 250, to: 900 } as const;
/** The moon stands over the far end of the sea. */
export const MOON = { radius: 1250, y: -20, half: 300 } as const;

/** What an upright picture has nearer its middle than one that lies: angles in radians. */
export interface Outlook {
  /** The moon, from the middle of the first view. */
  moon: number;
  /** The open water of the first view: its middle and half its breadth. */
  bay: number;
  half: number;
}

export const LYING: Outlook = { moon: 0.36, bay: 0.12, half: 0.42 };
export const UPRIGHT: Outlook = { moon: 0.14, bay: 0.06, half: 0.14 };
/** Blocks under the room of play stay this far under it. */
const ROOM_CLEAR = 20;

export type Stuff = "sand" | "grass" | "wood" | "rock" | "snow" | "pine" | "trunk" | "cloud";

/** A box of blocks in the plan of the world: x along the first view, z across it. */
export interface Pile {
  x: number;
  z: number;
  foot: number;
  top: number;
  wide: number;
  stuff: Stuff;
}

const smooth = (t: number): number => t * t * (3 - 2 * t);
const ramp = (v: number, from: number, to: number): number =>
  smooth(Math.min(1, Math.max(0, (v - from) / (to - from))));

function lattice(i: number, k: number): number {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Smooth noise over the plan, 0..1. */
function noise(x: number, z: number): number {
  const i = Math.floor(x);
  const k = Math.floor(z);
  const u = smooth(x - i);
  const v = smooth(z - k);
  const near = lattice(i, k) * (1 - u) + lattice(i + 1, k) * u;
  const far = lattice(i, k + 1) * (1 - u) + lattice(i + 1, k + 1) * u;
  return near * (1 - v) + far * v;
}

/** Height of the land over the sea at a place, in units; 0 is water. */
export function landAt(x: number, z: number, look: Outlook = LYING): number {
  const r = Math.hypot(x, z);
  if (r < LAND.from || r > LAND.to) return 0;
  let turn = Math.atan2(z, x) - look.bay;
  if (turn < -Math.PI) turn += Math.PI * 2;
  // A bay of open water runs from the middle out to the moon; elsewhere the land lies in crowds
  const shore = ramp(Math.abs(turn), look.half, look.half + 0.42);
  const rough = noise(x / 190 + 5.3, z / 190 + 1.7) * 0.74 + noise(x / 74 + 9, z / 74 + 4) * 0.26;
  const crowd = 0.5 + 0.5 * Math.cos(turn * 5 + 0.8);
  const ring = ramp(r, LAND.from, 560) * (1 - ramp(r, 720, LAND.to));
  const height = (rough - 0.86 + 0.34 * ring + 0.24 * crowd) * shore * 900;
  const roof = r < ROOM.radius + 40 ? ROOM.low - ROOM_CLEAR - SEA : 420;
  return Math.max(0, Math.min(height, roof));
}

function stuffAt(level: number): Stuff {
  if (level <= 1) return "sand";
  if (level <= 4) return "grass";
  if (level <= 6) return "wood";
  return level <= 8 ? "rock" : "snow";
}

/** The land as one pile for every column of blocks that rises from the sea, with its trees. */
export function landPlan(block: number, look: Outlook = LYING): Pile[] {
  const piles: Pile[] = [];
  const reach = Math.ceil(LAND.to / block);
  for (let i = -reach; i <= reach; i++) {
    for (let k = -reach; k <= reach; k++) {
      const x = i * block;
      const z = k * block;
      const level = Math.floor(landAt(x, z, look) / block);
      if (level < 1) continue;
      const top = SEA + level * block;
      const stuff = stuffAt((level * block) / BLOCK);
      piles.push({ x, z, foot: SEA, top, wide: block, stuff });
      const dense = noise(x / 90 + 40, z / 90) > 0.6;
      if ((stuff !== "grass" && stuff !== "wood") || !dense || lattice(i + 7, k - 3) > 0.34) continue;
      if (top + 2.4 * block > ROOM.low - 4 && Math.hypot(x, z) < ROOM.radius + block) continue;
      piles.push({ x, z, foot: top, top: top + 0.6 * block, wide: block * 0.24, stuff: "trunk" });
      piles.push({ x, z, foot: top + 0.6 * block, top: top + 1.5 * block, wide: block * 0.84, stuff: "pine" });
      piles.push({ x, z, foot: top + 1.5 * block, top: top + 2.3 * block, wide: block * 0.44, stuff: "pine" });
    }
  }
  return piles;
}

/** Islands in the air: turn in degrees, distance, height of the ground, blocks along and across. */
const ISLANDS: readonly [number, number, number, number, number][] = [
  [-46, 390, -70, 4, 3],
  [58, 420, -40, 3, 4],
  [112, 380, 30, 3, 3],
  [176, 410, -20, 4, 3],
  [-118, 400, 60, 3, 4],
];
/** Clouds: turn in degrees, distance, height, size. */
const CLOUDS: readonly [number, number, number, number][] = [
  [-32, 700, 40, 1.3],
  [40, 640, 90, 1],
  [80, 760, 170, 1.5],
  [130, 620, 130, 1.1],
  [190, 720, 190, 1.5],
  [236, 640, 110, 1.1],
  [288, 740, 160, 1.4],
];
/** Boxes of a cloud: place along and across, height, breadth, tallness, in blocks. */
const PUFFS: readonly [number, number, number, number, number][] = [
  [0, 0, 0, 2, 1.7],
  [0, 1.7, 0.1, 1.7, 1.1],
  [0, -1.8, 0, 1.8, 1.2],
  [0.2, 3, 0.1, 1.1, 0.6],
  [-0.1, -3.2, 0, 1.2, 0.6],
];

/** When the row at `x` along the first view is laid, 0..1: the first one lies under the player. */
export function rowAt(x: number): number {
  return Math.min(1, Math.abs(x + 90) / 1350);
}

/** What floats: islands on their own soil, and clouds. */
export function airPlan(block: number): Pile[] {
  const piles: Pile[] = [];
  for (const [turn, radius, y, along, across] of ISLANDS) {
    const a = (turn * Math.PI) / 180;
    for (let i = 0; i < along; i++) {
      for (let k = 0; k < across; k++) {
        const x = Math.cos(a) * radius + (i - along / 2) * block;
        const z = Math.sin(a) * radius + (k - across / 2) * block;
        const inner = Math.min(i, along - 1 - i) + Math.min(k, across - 1 - k);
        const foot = y - block * (1 + inner + Math.floor(lattice(i + turn, k) * 2));
        piles.push({ x, z, foot, top: y, wide: block, stuff: "grass" });
      }
    }
  }
  for (const [turn, radius, y, size] of CLOUDS) {
    const a = (turn * Math.PI) / 180;
    for (const [out, side, up, wide, tall] of PUFFS) {
      const b = BLOCK * size;
      const x = Math.cos(a) * (radius + out * b) - Math.sin(a) * side * b;
      const z = Math.sin(a) * (radius + out * b) + Math.cos(a) * side * b;
      piles.push({ x, z, foot: y + up * b, top: y + (up + tall) * b, wide: wide * b, stuff: "cloud" });
    }
  }
  return piles;
}

/** A star of the night: a unit direction and its size. */
export interface Star {
  x: number;
  y: number;
  z: number;
  size: number;
  seed: number;
}

/** Stars spread evenly over the sky from just over the horizon to the top. */
export function starPlan(count: number): Star[] {
  return Array.from({ length: count }, (_, i) => {
    const y = -0.04 + 1.02 * ((i + 0.5) / count);
    const a = i * 2.399963 + FIRST_HEADING;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const seed = lattice(i, 3);
    return { x: Math.cos(a) * r, y, z: Math.sin(a) * r, size: seed > 0.8 ? 1.7 : 1, seed };
  });
}

/**
 * The shape of the valley as pure functions of world position: the lake, the ground, the pass
 * road. x runs west (negative, the alpine bank) to east (positive, the ink bank), z runs from
 * the far mountains (negative) toward the viewer (positive), y is up and the water lies at 0.
 * No three.js here, so the unit tests and the scene builders share one source of truth.
 */
import { clamp, fbm, lerp, ridged, smoothstep } from "./noise";

export const WATER_LEVEL = 0;

/** The water's sheet carries its distance from the shore up to this many metres */
export const SHORE_BAND = 1.6;

/** The rectangle the ground mesh covers */
export const BOUNDS = { minX: -170, maxX: 150, minZ: -270, maxZ: 110 } as const;

export interface Point2 {
  x: number;
  z: number;
}

export interface Pad extends Point2 {
  /** Flat within `radius`, blended back to the natural ground by `radius + skirt` */
  radius: number;
  skirt: number;
  height: number;
}

/** Places where something stands, so the ground is levelled for it */
export const PADS = {
  cabin: { x: -32, z: -9, radius: 7.6, skirt: 5, height: 0.95 },
  // The chapel's footing reaches six metres out at the back corners of its nave
  chapel: { x: -35, z: -141, radius: 6.5, skirt: 8, height: 17 },
  pavilion: { x: 6.2, z: -20, radius: 3.7, skirt: 3.4, height: 2.5 },
  bridgeWest: { x: -4.8, z: -32.4, radius: 2, skirt: 3, height: 1.9 },
  bridgeEast: { x: 8.4, z: -33.8, radius: 2, skirt: 3, height: 2 },
  mailbox: { x: -19, z: -8, radius: 1.6, skirt: 3, height: 0.8 },
} as const satisfies Record<string, Pad>;

/** Where the jetty leaves the shore; it runs out along its own +z */
export const JETTY = { x: -15.4, z: -5.2, yaw: 0.16 } as const;

/**
 * The grassy bank its steps come down from, in its own frame: as high as the top step, as wide
 * as the walkway, level back to `back`; the skirts run out landward and to the sides, and
 * toward the lake it falls away under the steps
 */
const LANDING = { height: 1.5, wide: 1.2, from: -1.7, back: -2.6, skirt: 3.2, fall: 0.9 } as const;

type Curve = readonly (readonly [number, number])[];

/** The far shore, west to east: where the water begins under the two banks, as [x, z] */
const FAR_SHORE: Curve = [
  [-96, 13],
  [-70, 4.5],
  [-46, 1.9],
  [-36, 0.7],
  [-28, 0.1],
  [-22.5, -0.9],
  [-18.5, -2.9],
  [-15.2, -5.4],
  [-12.6, -9.4],
  [-10.4, -13.6],
  [-7, -15.6],
  [-2, -16.4],
  [4, -14.6],
  [11, -14.2],
  [20, -12.4],
  [34, -6],
  [52, 6],
  [62, 15],
];

/** The near shore, west to east, below the bank the viewer stands on */
const NEAR_SHORE: Curve = [
  [-96, 13],
  [-70, 18.6],
  [-44, 21.4],
  [-28, 21.8],
  [-21, 23.4],
  [-16.5, 24.6],
  [-12.6, 23.4],
  [-8, 22.4],
  [-2, 22],
  [12, 22.6],
  [30, 21.4],
  [48, 18.4],
  [62, 15],
];

/** The inlet that runs north under the bridge into the mist */
const INLET = { ax: 0.4, az: -14, bx: 5, bz: -62, radius: 4 } as const;

/** The brook that comes down from the eastern hills to the lake, as [x, z], and half its width */
export const BROOK: readonly (readonly [number, number])[] = [
  [40.5, 1], [43.2, -8], [46.4, -17], [53, -25], [60, -37],
];
const BROOK_HALF = 1;
/** Beyond this box the brook is too far to matter */
const BROOK_BOX = { minX: 28, maxX: 74, minZ: -51, maxZ: 14 } as const;

/** The Longmen cliff: the middle of its foot, and how it is turned toward the viewer */
export const CLIFF = { x: 13.6, z: -71, yaw: -0.2 } as const;

/**
 * The pool before the cliff, in the cliff's own frame: its middle and its half axes. The bank
 * the boulder lies on is part of the cliff's model, so the water runs in under all of it.
 */
const POOL = { x: 5, z: 15, wide: 20, deep: 16 } as const;
/** Half the width of the cliff's model, how far it reaches back and forward, and its soft rim */
const FOOTPRINT = { wide: 21, back: 11, front: 15, rim: 2.5 } as const;

/** A smooth line through a curve's points (Catmull-Rom on uneven steps), and its slope */
function along(curve: Curve, x: number): [number, number] {
  const last = curve.length - 1;
  if (x <= curve[0][0]) return [curve[0][1], 0];
  if (x >= curve[last][0]) return [curve[last][1], 0];
  let i = 0;
  while (curve[i + 1][0] < x) i += 1;
  const slope = (k: number): number => {
    const a = curve[Math.max(0, k - 1)];
    const b = curve[Math.min(last, k + 1)];
    return (b[1] - a[1]) / (b[0] - a[0]);
  };
  const [x0, z0] = curve[i];
  const [x1, z1] = curve[i + 1];
  const w = x1 - x0;
  const t = (x - x0) / w;
  const m0 = slope(i) * w;
  const m1 = slope(i + 1) * w;
  const t2 = t * t;
  const t3 = t2 * t;
  const z = (2 * t3 - 3 * t2 + 1) * z0 + (t3 - 2 * t2 + t) * m0 +
    (3 * t2 - 2 * t3) * z1 + (t3 - t2) * m1;
  const dz = ((6 * t2 - 6 * t) * (z0 - z1) + (3 * t2 - 4 * t + 1) * m0 + (3 * t2 - 2 * t) * m1) / w;
  return [z, dz];
}

/** Where the far shore lies at this x, leaving the inlet under the bridge aside */
export function farShoreAt(x: number): number {
  return along(FAR_SHORE, x)[0];
}

/** Signed distance to the lake shore in metres (roughly): negative on the water */
export function lakeSdf(x: number, z: number): number {
  const [far, farSlope] = along(FAR_SHORE, x);
  const [near, nearSlope] = along(NEAR_SHORE, x);
  const north = (far - z) / Math.hypot(1, farSlope);
  const south = (z - near) / Math.hypot(1, nearSlope);
  const ends = Math.max(FAR_SHORE[0][0] - x, x - FAR_SHORE[FAR_SHORE.length - 1][0]);
  // Coves and little points
  const wobble = (fbm(x * 0.21 + 3.1, z * 0.21 + 8.4, 3) - 0.5) * 2.4 +
    (fbm(x * 0.62 + 11.7, z * 0.62 + 2.9, 2) - 0.5) * 1.5;
  const main = Math.max(north, south, ends) + wobble;
  const { ax, az, bx, bz, radius } = INLET;
  const t = clamp(((x - ax) * (bx - ax) + (z - az) * (bz - az)) /
    ((bx - ax) ** 2 + (bz - az) ** 2), 0, 1);
  const inlet = Math.hypot(x - ax - (bx - ax) * t, z - az - (bz - az) * t) - radius + wobble;
  // The water widens before the cliff, as the river does at Longmen
  const [cx, cz] = seenFrom(CLIFF, x, z);
  const px = (cx - POOL.x) / POOL.wide;
  const pz = (cz - POOL.z) / POOL.deep;
  const pool = (Math.hypot(px, pz) - 1) * POOL.deep + wobble;
  const still = joined(joined(main, inlet), pool);
  const { minX, maxX, minZ, maxZ } = BROOK_BOX;
  if (x < minX || x > maxX || z < minZ || z > maxZ) return still;
  // So narrow a water keeps only a little of the shore's coves, or it would break into pools
  return joined(still, brookSdf(x, z) + wobble * 0.2);
}

function brookSdf(x: number, z: number): number {
  let best = Infinity;
  for (let i = 1; i < BROOK.length; i += 1) {
    const [ax, az] = BROOK[i - 1];
    const [dx, dz] = [BROOK[i][0] - ax, BROOK[i][1] - az];
    const t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1);
    best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  return best - BROOK_HALF;
}

interface Frame extends Point2 {
  yaw: number;
}

/** A place as seen from something that stands on the ground, in its own frame */
export function seenFrom(frame: Frame, x: number, z: number): [number, number] {
  const dx = x - frame.x;
  const dz = z - frame.z;
  const cos = Math.cos(frame.yaw);
  const sin = Math.sin(frame.yaw);
  return [dx * cos - dz * sin, dx * sin + dz * cos];
}

/** The cliff's model brings its own ground: here the valley's stays under the water */
function underCliff(x: number, z: number, h: number): number {
  const [cx, cz] = seenFrom(CLIFF, x, z);
  const { wide, back, front, rim } = FOOTPRINT;
  const out = Math.max(Math.abs(cx) - wide, -back - cz, cz - front);
  return out >= rim ? h : lerp(Math.min(h, -0.7), h, smoothstep(0, rim, out));
}

/** The ground raised to the jetty's top step; `d` is the distance from the water */
function withLanding(x: number, z: number, h: number, d: number): number {
  const [jx, jz] = seenFrom(JETTY, x, z);
  const { height, wide, from, back, skirt, fall } = LANDING;
  const off = Math.hypot(Math.max(0, Math.abs(jx) - wide), Math.max(0, back - jz));
  if (off >= skirt || jz > 1) return h;
  const top = height - fall * Math.max(0, jz - from);
  const t = (1 - smoothstep(0, skirt, off)) * smoothstep(0, 1, d);
  return lerp(h, Math.max(h, top), t);
}

/** Two shapes of water as one, met in a single smooth shoreline */
function joined(a: number, b: number): number {
  const k = 3;
  const h = clamp(0.5 + (0.5 * (b - a)) / k, 0, 1);
  return lerp(b, a, h) - k * h * (1 - h);
}

/**
 * Where the overview's camera stands; the two banks part along a line of its sight, so that
 * pencil and ink meet in an upright seam in the whole picture.
 */
export const VIEWPOINT = { x: -17, y: 4.4, z: 37 } as const;

/** The seam between the banks: angles right of the view's middle where ink begins and rules */
export const SEAM = { from: 0.045, to: 0.135, nearZ: -7, farZ: -13 } as const;

/** Round the lake's east end the painted bank reaches so much further south, from x to x */
export const EAST_END = { from: 26, to: 46, south: 20 } as const;

/** 0 on the alpine (pencil) bank, 1 on the ink bank; the near water and bank stay pencil */
export function eastness(x: number, z: number): number {
  const across = (x - VIEWPOINT.x) / Math.max(VIEWPOINT.z - z, 12);
  const south = EAST_END.south * smoothstep(EAST_END.from, EAST_END.to, x);
  return smoothstep(SEAM.from, SEAM.to, across) *
    smoothstep(SEAM.nearZ + south, SEAM.farZ + south, z);
}

/** 0 on the open meadows, 1 where they fall away to the painted bank's low ground */
export function falling(x: number, z: number): number {
  const across = (x - VIEWPOINT.x) / Math.max(VIEWPOINT.z - z, 12);
  return smoothstep(-0.05, 0.01, across) * smoothstep(-13, -20, z);
}

/** Which bank a point someone looks at belongs to: 0 the alpine one, 1 the ink one */
export function bankOf(at: readonly number[]): number {
  return eastness(at[0], Math.min(at[2], SEAM.farZ));
}

/** A rounded hump of rock: [x, z, radius, height] */
type Hump = readonly [number, number, number, number];

/** The rocks of the ink bank that the pines and the pavilion stand on */
const HUMPS: readonly Hump[] = [
  [-9.4, -20.6, 4.6, 2.6],
  [-5.4, -19.4, 3, 1.5],
  [5.6, -18.4, 5.4, 1.5],
  [11.4, -21.4, 5.2, 3.4],
  [17, -18, 6, 2],
  [25, -20, 8, 3.6],
];

/** Ground height before pads and the road are cut in */
function naturalHeight(x: number, z: number, d: number): number {
  if (d < 0) return Math.max(-4, d * 0.34);

  const depth = Math.max(VIEWPOINT.z - z, 12);
  const across = (x - VIEWPOINT.x) / depth;
  const east = eastness(x, z);

  let h = 0.5 * (1 - Math.exp(-d / 1.6)) + 0.22 * Math.min(1, d / 8);
  h += 0.5 * (fbm(x / 7, z / 7, 3) - 0.3) * Math.min(1, d / 5);

  // The alpine bank: meadows climbing north toward the pass, falling away to the ink side
  const north = Math.min(Math.max(0, -z - 13), 140);
  const roll = 0.78 + 0.44 * fbm(x / 46 + 1.7, z / 46 + 4.2, 4);
  const hold = 1 - smoothstep(0.0, 0.1, across);
  // Low enough in the view's middle for the range behind to stand over it
  const low = 1 - 0.22 * smoothstep(-0.42, -0.3, across) * smoothstep(50, 110, north);
  h += hold * (0.094 * north + 0.0003 * north * north) * roll * low;
  // The slope west of the cabin, and the one behind it that the forest stands on
  const west = Math.max(0, VIEWPOINT.x - x - Math.max(24, 0.36 * depth) - 0.05 * Math.max(0, z));
  // It runs out to the water, so that the lake's west end has a shore and no wall
  h += 26 * (1 - Math.exp((-west * 0.36) / 26)) * smoothstep(34, 6, z) * smoothstep(0, 22, d) *
    (0.7 + 0.6 * fbm(x / 30 + 9.1, z / 30, 3));

  // The ink bank stays low: rock shelves that the mist can swallow
  if (east > 0) {
    let rock = 0;
    for (const [hx, hz, radius, height] of HUMPS) {
      const r = Math.hypot(x - hx, (z - hz) * 1.15) / radius;
      if (r < 1) rock = Math.max(rock, height * (1 - r * r) ** 0.6);
    }
    const crag = 0.6 + 0.8 * ridged(x / 5.5 + 2.2, z / 5.5 + 6.1, 3);
    h += east * rock * crag * Math.min(1, d / 1.5);
    h += east * Math.max(0, -z - 45) * 0.02;
  }
  h += easternHills(x, z, d);

  // The near bank the viewer stands on, and the hills behind it
  if (z > 18) {
    h += smoothstep(0, 14, d) * 0.55;
    const south = Math.max(0, z - 46);
    h += 22 * (1 - Math.exp((-south * 0.3) / 22)) * (0.6 + 0.8 * fbm(x / 38 + 3.3, z / 38 + 8.8, 3));
  }
  return h;
}

/** The mountains out of which the far peaks in the east rise: [x, z, radius, height] */
export const EAST_FEET: readonly (readonly [number, number, number, number])[] = [
  [106, -70, 26, 15], [126, -42, 30, 19], [114, -10, 24, 13], [138, 10, 30, 18], [120, 40, 26, 12],
];

/**
 * East of the painted bank the meadow rolls a little, and then the ground rises to the green hills
 * in which the far peaks have their feet; behind the cliff it rises to the north as well
 */
function easternHills(x: number, z: number, d: number): number {
  if (x < 26) return 0;
  const roll = 1.5 * smoothstep(28, 46, x) * Math.min(1, d / 7) * (fbm(x / 14 + 8.2, z / 14 + 2.6, 3) - 0.36);
  const wander = 16 * (fbm(x / 42 + 1.4, z / 42 + 7.9, 2) - 0.5);
  const rise = Math.max(
    smoothstep(62, 134, x + wander),
    smoothstep(-96, -140, z + wander) * smoothstep(72, 104, x)
  );
  let foot = 0;
  for (const [fx, fz, radius, height] of EAST_FEET) {
    const r = Math.hypot(x - fx, z - fz) / radius;
    if (r < 1) foot = Math.max(foot, height * (1 - r * r) ** 1.5 * (0.75 + 0.5 * fbm(x / 9, z / 9, 3)));
  }
  return roll + rise * (4 + 14 * ridged(x / 36 + 3.3, z / 36 + 1.9, 3)) + foot;
}

function withPads(x: number, z: number, h: number, d: number): number {
  let out = h;
  for (const pad of Object.values(PADS)) {
    const distance = Math.hypot(x - pad.x, z - pad.z);
    if (distance >= pad.radius + pad.skirt) continue;
    // A pad never reaches out over the water
    const t = (1 - smoothstep(pad.radius, pad.radius + pad.skirt, distance)) * smoothstep(0, 1.4, d);
    out = lerp(out, pad.height, t);
  }
  return out;
}

/** The pass road's centre line: from the cabin's shore, up the hairpins, to the pass */
const ROAD_CONTROL: readonly Point2[] = [
  { x: -26.4, z: -4.6 },
  { x: -20.6, z: -8.6 },
  { x: -15.4, z: -14 },
  { x: -15.6, z: -21 },
  { x: -23, z: -26.5 },
  { x: -31, z: -32 },
  { x: -32, z: -40 },
  { x: -24.5, z: -46 },
  { x: -17.5, z: -52 },
  { x: -16.5, z: -61 },
  { x: -25, z: -68 },
  { x: -36, z: -74 },
  { x: -39.5, z: -84 },
  { x: -32, z: -93 },
  { x: -22, z: -101 },
  { x: -21, z: -112 },
  { x: -31, z: -121 },
  { x: -45, z: -129 },
  { x: -49, z: -143 },
  { x: -41, z: -156 },
  { x: -31, z: -168 },
];

export const ROAD_HALF_WIDTH = 1.9;

export interface RoadPoint extends Point2 {
  y: number;
  /** Distance along the road from its start, in metres */
  s: number;
}

function catmullRom(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const t2 = t * t;
  const t3 = t2 * t;
  return 0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
    (3 * p1 - p0 - 3 * p2 + p3) * t3);
}

function buildRoad(): RoadPoint[] {
  const points: RoadPoint[] = [];
  const perSegment = 14;
  const last = ROAD_CONTROL.length - 1;
  for (let i = 0; i < last; i += 1) {
    const p0 = ROAD_CONTROL[Math.max(0, i - 1)];
    const p1 = ROAD_CONTROL[i];
    const p2 = ROAD_CONTROL[i + 1];
    const p3 = ROAD_CONTROL[Math.min(last, i + 2)];
    const steps = i === last - 1 ? perSegment + 1 : perSegment;
    for (let j = 0; j < steps; j += 1) {
      const t = j / perSegment;
      const x = catmullRom(p0.x, p1.x, p2.x, p3.x, t);
      const z = catmullRom(p0.z, p1.z, p2.z, p3.z, t);
      const d = lakeSdf(x, z);
      points.push({ x, z, y: withPads(x, z, naturalHeight(x, z, d), d), s: 0 });
    }
  }
  // A road climbs steadily: smooth the height along its length and never dip
  for (let pass = 0; pass < 6; pass += 1) {
    for (let i = 1; i < points.length - 1; i += 1) {
      points[i].y = (points[i - 1].y + 2 * points[i].y + points[i + 1].y) / 4;
    }
  }
  for (let i = 1; i < points.length; i += 1) {
    points[i].y = Math.max(points[i].y, points[i - 1].y);
    points[i].s = points[i - 1].s +
      Math.hypot(points[i].x - points[i - 1].x, points[i].z - points[i - 1].z);
  }
  return points;
}

let roadCache: RoadPoint[] | null = null;

/** Samples along the road's centre line, about a metre apart */
export function roadPath(): readonly RoadPoint[] {
  roadCache ??= buildRoad();
  return roadCache;
}

export interface RoadHit {
  distance: number;
  y: number;
  s: number;
}

/** A run of consecutive pieces of the road and the box around them */
interface RoadStretch {
  first: number;
  /** One past the last piece */
  end: number;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

/** Pieces of the road per stretch: a search passes by the stretches too far to matter */
const STRETCH_PIECES = 8;

let stretchCache: RoadStretch[] | null = null;
let gapScratch = new Float64Array(0);

function roadStretches(): RoadStretch[] {
  if (stretchCache) return stretchCache;
  const path = roadPath();
  const stretches: RoadStretch[] = [];
  for (let first = 0; first < path.length - 1; first += STRETCH_PIECES) {
    const end = Math.min(first + STRETCH_PIECES, path.length - 1);
    const stretch = {
      first,
      end,
      minX: Infinity,
      maxX: -Infinity,
      minZ: Infinity,
      maxZ: -Infinity,
    };
    for (let i = first; i <= end; i += 1) {
      stretch.minX = Math.min(stretch.minX, path[i].x);
      stretch.maxX = Math.max(stretch.maxX, path[i].x);
      stretch.minZ = Math.min(stretch.minZ, path[i].z);
      stretch.maxZ = Math.max(stretch.maxZ, path[i].z);
    }
    stretches.push(stretch);
  }
  stretchCache = stretches;
  gapScratch = new Float64Array(stretches.length);
  return stretches;
}

/** The best piece found so far by `searchStretch` */
const found = { distance: Infinity, index: -1, y: 0, s: 0 };

function searchStretch(
  path: readonly RoadPoint[],
  stretch: RoadStretch,
  x: number,
  z: number
): void {
  for (let i = stretch.first; i < stretch.end; i += 1) {
    const a = path[i];
    const b = path[i + 1];
    const abx = b.x - a.x;
    const abz = b.z - a.z;
    const t = clamp(((x - a.x) * abx + (z - a.z) * abz) / (abx * abx + abz * abz), 0, 1);
    const distance = Math.hypot(x - (a.x + abx * t), z - (a.z + abz * t));
    // Of two pieces just as near, the one earlier along the road
    if (distance < found.distance || (distance === found.distance && i < found.index)) {
      found.distance = distance;
      found.index = i;
      found.y = lerp(a.y, b.y, t);
      found.s = lerp(a.s, b.s, t);
    }
  }
}

/**
 * The nearest point of the road to a ground position. The stretch whose box is nearest is
 * searched first; after it, only stretches whose box could hold a nearer piece. The answer is
 * the one a search of every piece in order gives.
 */
export function nearestRoad(x: number, z: number): RoadHit {
  const path = roadPath();
  const stretches = roadStretches();
  let nearest = 0;
  for (let k = 0; k < stretches.length; k += 1) {
    const box = stretches[k];
    const dx = Math.max(box.minX - x, 0, x - box.maxX);
    const dz = Math.max(box.minZ - z, 0, z - box.maxZ);
    // A little less than the box's distance, so that rounding never passes the nearest piece by
    gapScratch[k] = Math.hypot(dx, dz) * (1 - 1e-9) - 1e-9;
    if (gapScratch[k] < gapScratch[nearest]) nearest = k;
  }
  found.distance = Infinity;
  found.index = -1;
  searchStretch(path, stretches[nearest], x, z);
  for (let k = 0; k < stretches.length; k += 1) {
    if (k !== nearest && gapScratch[k] <= found.distance) searchStretch(path, stretches[k], x, z);
  }
  return { distance: found.distance, y: found.y, s: found.s };
}

/** Road position at a distance `s` along it, with the direction of travel */
export function roadAt(s: number): RoadPoint & { dirX: number; dirZ: number } {
  const path = roadPath();
  const total = path[path.length - 1].s;
  const target = clamp(s, 0, total);
  let i = 0;
  while (i < path.length - 2 && path[i + 1].s < target) i += 1;
  const a = path[i];
  const b = path[i + 1];
  const t = b.s > a.s ? (target - a.s) / (b.s - a.s) : 0;
  const length = Math.hypot(b.x - a.x, b.z - a.z) || 1;
  return {
    x: lerp(a.x, b.x, t),
    z: lerp(a.z, b.z, t),
    y: lerp(a.y, b.y, t),
    s: target,
    dirX: (b.x - a.x) / length,
    dirZ: (b.z - a.z) / length,
  };
}

/** Beyond this box the road is too far to shape the ground */
const ROAD_BOX = { minX: -60, maxX: -6, minZ: -178, maxZ: 4 } as const;

/** Ground height at a world position, with pads levelled and the road bed cut in */
export function terrainHeight(x: number, z: number): number {
  const d = lakeSdf(x, z);
  const h = underCliff(x, z, withPads(x, z, naturalHeight(x, z, d), d));
  if (x > ROAD_BOX.maxX || x < ROAD_BOX.minX || z > ROAD_BOX.maxZ || z < ROAD_BOX.minZ) return h;
  const road = nearestRoad(x, z);
  if (road.distance > ROAD_HALF_WIDTH + 5) return withLanding(x, z, h, d);
  const t = 1 - smoothstep(ROAD_HALF_WIDTH + 0.6, ROAD_HALF_WIDTH + 5, road.distance);
  const beside = lerp(h, road.y, t * smoothstep(0, 1.4, d));
  const clear = smoothstep(ROAD_HALF_WIDTH + 0.3, ROAD_HALF_WIDTH + 2, road.distance);
  return clear > 0 ? lerp(beside, withLanding(x, z, beside, d), clear) : beside;
}

/** Unit normal of the ground, by central differences */
export function terrainNormal(x: number, z: number): [number, number, number] {
  const e = 0.8;
  const dx = terrainHeight(x + e, z) - terrainHeight(x - e, z);
  const dz = terrainHeight(x, z + e) - terrainHeight(x, z - e);
  const length = Math.hypot(dx, 2 * e, dz);
  return [-dx / length, (2 * e) / length, -dz / length];
}

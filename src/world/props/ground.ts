/**
 * The valley floor and the lake surface: a height-field mesh coloured by what grows or lies
 * there (meadow, scree, alpine rock, snow, the mossy ochre shelves of the painted bank).
 */
import { BufferAttribute, BufferGeometry } from "three";
import { MAT, Paint, SURFACE } from "../kit";
import type { MatId, SurfaceId } from "../kit";
import { clamp, fbm, lerp, smoothstep } from "../noise";
import { unpaced } from "../pace";
import type { Pace } from "../pace";
import { C, WATER, mix } from "../palette";
import type { RGB } from "../palette";
import { roots } from "./painted-trees";
import {
  BOUNDS,
  ROAD_HALF_WIDTH,
  SHORE_BAND,
  WATER_LEVEL,
  eastness, falling,
  lakeSdf,
  roadPath,
  terrainHeight,
} from "../terrain";

/** Sides of the ground's squares in metres: about the lake, where the eye is, and beyond */
const FINE = 1.15;
const COARSE = 2.8;
/** How many times larger the squares are than the finest */
const SQUARES = { fine: 1, coarse: 2, bare: 4 } as const;
/** Where the ground is fine */
const NEAR = { minX: -62, maxX: 36, minZ: -46, maxZ: 42 } as const;
/**
 * And as fine on to here in the east, where the path leads: a stretch of its own, so that not a
 * corner moves of the ground the wide view shows
 */
const EAST_FINE = 66;

/**
 * The rocky knolls east of the pavilion. From over the lake the wide squares do; whoever walks there
 * gets them laid anew, finer and with their edges worn round (`buildKnolls`)
 */
export const KNOLLS = { minX: 8.4, maxX: 35.5, minZ: -30.4, maxZ: -10.8 } as const;
/** Into how many each side of a square is cut there */
const CUTS = 3;
/** Metres about a place over which its height is taken together */
const WORN = 1.25;

interface GroundSample {
  color: RGB;
  mat: MatId;
  surface: SurfaceId;
}

function groundSample(x: number, z: number, y: number, slope: number): GroundSample {
  const east = eastness(x, z);
  const patch = fbm(x / 14 + 2.1, z / 14 + 7.7, 3);
  const dry = fbm(x / 31 + 40.3, z / 31 + 11.9, 3);
  const shoreDistance = lakeSdf(x, z);

  if (y < -0.05) return { color: C.shoreWet, mat: MAT.ground, surface: SURFACE.earth };

  // Snow settles above the tree line, lower in hollows than on windy ridges
  const snowLine = 50 + 14 * (fbm(x / 26, z / 26, 3) - 0.5) + slope * 22;
  if (y > snowLine) return { color: C.snow, mat: MAT.snow, surface: SURFACE.snow };

  const alpine = smoothstep(26, 46, y + 10 * (patch - 0.5));
  const steep = smoothstep(0.24, 0.46, slope + 0.12 * (patch - 0.5));
  const rockAlp = mix(C.rockAlp, C.rockAlpWarm, smoothstep(0.35, 0.7, dry));
  const rockWest = mix(mix(C.rock, C.rockWarm, patch), rockAlp, alpine);
  // The painted bank: ochre stone with green lying on whatever faces the sky
  const rockEast = mix(C.stoneOchre, C.stoneOchreDeep, 0.7 * smoothstep(0.4, 0.75, patch));

  let grass: RGB = mix(C.grass, C.grassDry, smoothstep(0.36, 0.62, dry));
  grass = mix(grass, C.grassDeep, smoothstep(0.52, 0.76, patch) * 0.62);
  // Autumn lies deeper on the slopes than on the bank by the water
  grass = mix(grass, C.grassAutumn, smoothstep(6, 26, y) * 0.55);
  const moss = mix(C.moss, C.mossBlue, smoothstep(0.45, 0.7, dry));
  let groundEast = mix(rockEast, moss, smoothstep(0.34, 0.1, slope) * 0.75);
  // The eastern hills in the old blue-green manner: ochre feet, malachite slopes, azurite tops
  const hill = smoothstep(52, 70, x) * smoothstep(2.2, 5.5, y);
  if (hill > 0) {
    const green = mix(C.peakSlope, C.malachite, smoothstep(0.32, 0.62, patch));
    const top = mix(green, C.azurite, 0.8 * smoothstep(9, 19, y + 9 * (dry - 0.5)));
    groundEast = mix(mix(groundEast, C.peakFoot, 0.5 * hill), top, smoothstep(3.4, 7.5, y) * hill);
  }
  let color: RGB = mix(grass, groundEast, east);

  // The meadows' long fall to the painted bank is a green hillside, not a wall of rock
  const hillside = falling(x, z);
  color = mix(color, mix(C.grassDeep, moss, 0.3 + 0.4 * east), hillside * steep * 0.8);
  const rockShare = Math.max(steep * (1 - hillside) * (1 - 0.7 * hill), alpine * 0.8);
  color = mix(color, mix(rockWest, rockEast, east), rockShare);
  // A strip of trodden earth and gravel where the ground meets the water
  if (shoreDistance < 1) {
    color = mix(mix(C.shore, C.soil, patch), color, smoothstep(0.3, 1, shoreDistance));
  }
  if (east > 0.5) {
    const stone = rockShare > 0.4 || (slope > 0.16 && hillside < 0.5);
    return {
      color,
      mat: stone ? MAT.rock : MAT.ground,
      surface: stone ? SURFACE.inkrock : SURFACE.inkground,
    };
  }
  if (rockShare > 0.5) {
    return { color, mat: MAT.rock, surface: alpine > 0.5 ? SURFACE.alpine : SURFACE.granite };
  }
  return { color, mat: MAT.ground, surface: shoreDistance < 0.9 ? SURFACE.earth : SURFACE.meadow };
}

/** Grid lines along one axis: `fine` steps from `from` to `to` and on to `on`, coarse ones outside */
function gridLines(
  min: number,
  max: number,
  from: number,
  to: number,
  fine: number,
  coarse: number,
  on = to
): Float64Array {
  const lines: number[] = [];
  const run = (a: number, b: number, step: number): void => {
    const count = Math.max(1, Math.round((b - a) / step));
    for (let i = 0; i < count; i += 1) lines.push(a + ((b - a) * i) / count);
  };
  run(min, from, coarse);
  run(from, to, fine);
  if (on > to) run(to, on, fine);
  run(on, max, coarse);
  lines.push(max);
  return Float64Array.from(lines);
}

const gridOf = (detail: keyof typeof SQUARES): [Float64Array, Float64Array] => {
  const step = SQUARES[detail];
  return [
    gridLines(BOUNDS.minX, BOUNDS.maxX, NEAR.minX, NEAR.maxX, FINE * step, COARSE * step, EAST_FINE),
    gridLines(BOUNDS.minZ, BOUNDS.maxZ, NEAR.minZ, NEAR.maxZ, FINE * step, COARSE * step),
  ];
};

/** Which of the stretches between the lines a value falls into */
function stretchOf(lines: Float64Array, v: number): number {
  let [low, high] = [0, lines.length - 2];
  while (low < high) {
    const middle = (low + high + 1) >> 1;
    if (lines[middle] <= v) low = middle;
    else high = middle - 1;
  }
  return low;
}

/**
 * How the ground lies under the asphalt, in metres from the road's bed: at most `above` it, or it
 * would come through, and at most `below`, or the asphalt's edge would stand in the air. It is seen
 * to at `across` places on either side of the middle, and `near` is near enough; squares are cut as
 * far out as `beside` its edge, where the guard rail stands
 */
const BED = { above: 0.02, below: 0.1, near: 0.01, across: 4, beside: 0.6, rounds: 12 } as const;

/** Three corners of a triangle by their numbers, and the share each has in a place on it */
interface Rest {
  corners: readonly [number, number, number];
  shares: readonly [number, number, number];
}

/** The corners the ground is laid on, the squares along the road among them cut across */
interface Grid {
  xs: Float64Array;
  zs: Float64Array;
  /** Corners on the edges of cut squares, numbered on from those where the lines cross: [x, z] */
  extra: readonly (readonly [number, number])[];
  height: (corner: number) => number;
  /** The triangle a place lies on */
  restOn: (x: number, z: number) => Rest;
  /** The triangles of the square after line `i` and line `j` */
  trianglesOf: (i: number, j: number) => number[];
}

/** Calls `visit` with places along the road, `out` metres from its middle, and the bed's height */
function overRoad(
  outs: readonly number[],
  visit: (x: number, z: number, bed: number) => void
): void {
  const path = roadPath();
  for (let n = 0; n < path.length - 1; n += 1) {
    const [a, b] = [path[n], path[n + 1]];
    const long = Math.hypot(b.x - a.x, b.z - a.z);
    const [nx, nz] = [-(b.z - a.z) / long, (b.x - a.x) / long];
    for (const out of outs) visit(a.x + nx * out, a.z + nz * out, a.y);
  }
}

function layGrid(detail: keyof typeof SQUARES): Grid {
  const [xs, zs] = gridOf(detail);
  const stride = xs.length;
  // The reflection on a small device never shows the road from near: its squares stay as they are
  const seen = detail !== "bare";

  // Deep squares under the road are cut into pieces, as deep as the finest ones out there
  const piecesOf = (j: number): number => Math.round((zs[j + 1] - zs[j]) / COARSE);
  const cut = new Set<number>();
  if (seen) {
    const edge = ROAD_HALF_WIDTH + BED.beside;
    overRoad([-edge, -edge / 2, 0, edge / 2, edge], (x, z) => {
      const j = stretchOf(zs, z);
      if (piecesOf(j) > 1) cut.add(j * stride + stretchOf(xs, x));
    });
  }
  const extra: [number, number][] = [];
  /** By the upper corner of a square's side: the number of the first corner on it */
  const onSide = new Map<number, number>();
  for (const square of cut) {
    const j = Math.floor(square / stride);
    const pieces = piecesOf(j);
    for (const upper of [square, square + 1]) {
      if (onSide.has(upper)) continue;
      onSide.set(upper, stride * zs.length + extra.length);
      for (let k = 1; k < pieces; k += 1) {
        extra.push([xs[upper % stride], lerp(zs[j], zs[j + 1], k / pieces)]);
      }
    }
  }
  const pieces = (upper: number): number =>
    onSide.has(upper) ? piecesOf(Math.floor(upper / stride)) : 1;
  /** The `k`th corner down a side */
  const down = (upper: number, k: number): number => {
    if (k === 0) return upper;
    return k === pieces(upper) ? upper + stride : (onSide.get(upper) ?? 0) + k - 1;
  };

  const restOn = (x: number, z: number): Rest => {
    const [i, j] = [stretchOf(xs, x), stretchOf(zs, z)];
    const a = j * stride + i;
    const u = (x - xs[i]) / (xs[i + 1] - xs[i]);
    let v = (z - zs[j]) / (zs[j + 1] - zs[j]);
    if (cut.has(a)) {
      const count = pieces(a);
      const k = Math.min(count - 1, Math.floor(v * count));
      v = v * count - k;
      const [b, c] = [down(a + 1, k), down(a, k + 1)];
      return u + v <= 1
        ? { corners: [down(a, k), b, c], shares: [1 - u - v, u, v] }
        : { corners: [down(a + 1, k + 1), b, c], shares: [u + v - 1, 1 - v, 1 - u] };
    }
    // Beside a cut square, a triangle is a fan from its far corner to the pieces of that side
    const [side, tip, share, along] = u + v <= 1
      ? [a, a + 1, 1 - u, u < 1 ? v / (1 - u) : 0]
      : [a + 1, a + stride, u, (u + v - 1) / u];
    const count = pieces(side);
    const k = Math.min(count - 1, Math.floor(along * count));
    const on = along * count - k;
    return {
      corners: [down(side, k), down(side, k + 1), tip],
      shares: [share * (1 - on), share * on, 1 - share],
    };
  };

  const trianglesOf = (i: number, j: number): number[] => {
    const a = j * stride + i;
    const out: number[] = [];
    if (cut.has(a)) {
      for (let k = 0; k < pieces(a); k += 1) {
        const [b, c] = [down(a + 1, k), down(a, k + 1)];
        out.push(down(a, k), c, b, b, c, down(a + 1, k + 1));
      }
      return out;
    }
    for (let k = 0; k < pieces(a); k += 1) out.push(down(a, k), down(a, k + 1), a + 1);
    for (let k = 0; k < pieces(a + 1); k += 1) {
      out.push(down(a + 1, k), a + stride, down(a + 1, k + 1));
    }
    return out;
  };

  // Each is worked out once, when it is first asked for
  const heights = new Float32Array(stride * zs.length + extra.length).fill(Number.NaN);
  const height = (corner: number): number => {
    if (Number.isNaN(heights[corner])) {
      const [x, z] = corner < stride * zs.length
        ? [xs[corner % stride], zs[Math.floor(corner / stride)]]
        : extra[corner - stride * zs.length];
      heights[corner] = terrainHeight(x, z);
    }
    return heights[corner];
  };
  if (seen) settle(restOn, height, heights);
  return { xs, zs, extra, height, restOn, trianglesOf };
}

/**
 * Sets the corners about the road so that the ground lies under the asphalt. A square is wider than
 * the bed is level: with one corner up the slope it would cut across the road. Each corner moves as
 * little as it takes
 */
function settle(
  restOn: Grid["restOn"],
  height: Grid["height"],
  heights: Float32Array
): void {
  const rests: (Rest & { bed: number; whole: number })[] = [];
  const outs = Array.from({ length: 2 * BED.across + 1 }, (_, k) =>
    (ROAD_HALF_WIDTH * (k - BED.across)) / BED.across);
  overRoad(outs, (x, z, bed) => {
    const rest = restOn(x, z);
    const whole = rest.shares.reduce((sum, share) => sum + share * share, 0);
    rests.push({ ...rest, bed, whole });
  });
  for (let round = 0, settled = false; round < BED.rounds && !settled; round += 1) {
    settled = true;
    for (const { corners, shares, bed, whole } of rests) {
      const over = corners.reduce((sum, corner, k) => sum + height(corner) * shares[k], -bed);
      const by = clamp(over, -BED.below, BED.above) - over;
      if (Math.abs(by) < BED.near) continue;
      settled = false;
      corners.forEach((corner, k) => {
        heights[corner] = height(corner) + (by * shares[k]) / whole;
      });
    }
  }
}

const grids = new Map<keyof typeof SQUARES, Grid>();

function gridWith(detail: keyof typeof SQUARES): Grid {
  const grid = grids.get(detail) ?? layGrid(detail);
  grids.set(detail, grid);
  return grid;
}

/**
 * Height of the ground as it is drawn: on the triangles of `buildGround`, which cut across the
 * hollows and humps of `terrainHeight`. For what has to lie flat on it
 */
export function drawnGround(detail: keyof typeof SQUARES): (x: number, z: number) => number {
  const { height, restOn } = gridWith(detail);
  return (x, z) => {
    const { corners, shares } = restOn(x, z);
    return corners.reduce((sum, corner, k) => sum + height(corner) * shares[k], 0);
  };
}

/**
 * The ground as one mesh, fine about the lake and coarser beyond. Each triangle takes its kind
 * and its sheet from its last corner, so they never blend. `coarse` doubles the squares, for
 * small devices and for the reflection; `bare` is the reflection on a small device.
 */
export async function buildGround(
  detail: keyof typeof SQUARES = "fine",
  pace: Pace = unpaced
): Promise<BufferGeometry> {
  const { xs, zs, extra, height: heightOf, trianglesOf } = gridWith(detail);
  const stride = xs.length;
  const crossings = stride * zs.length;
  const count = crossings + extra.length;
  const position = new Float32Array(count * 3);
  for (let j = 0; j < zs.length; j += 1) {
    for (let i = 0; i < stride; i += 1) {
      const at = (j * stride + i) * 3;
      position[at] = xs[i];
      position[at + 1] = heightOf(j * stride + i);
      position[at + 2] = zs[j];
    }
    await pace();
  }
  extra.forEach(([x, z], n) => position.set([x, heightOf(crossings + n), z], (crossings + n) * 3));
  const height = (i: number, j: number): number => position[(j * stride + i) * 3 + 1];

  const normal = new Float32Array(count * 3);
  const paint = new Paint(count);
  /** Paints a corner by the ground about it: the heights west, east, north and south of it */
  const finish = (n: number, about: readonly number[], wide: number, deep: number): void => {
    const [west, east, north, south] = about;
    const [x, y, z] = position.subarray(n * 3, n * 3 + 3);
    const nx = -(east - west) / wide;
    const nz = -(south - north) / deep;
    const length = Math.hypot(nx, 1, nz);
    normal.set([nx / length, 1 / length, nz / length], n * 3);
    const sample = groundSample(x, z, y, 1 - 1 / length);
    // Hollows are a little darker, ridges a little lighter
    const bend = clamp((y - (west + east + north + south) / 4) / wide, -0.5, 0.5);
    paint.set(n, sample.color, sample.mat, {
      surface: sample.surface,
      open: clamp(0.92 + bend * 1.6, 0.6, 1),
      ridge: bend,
    });
  };
  for (let j = 0; j < zs.length; j += 1) {
    const back = Math.max(0, j - 1);
    const ahead = Math.min(zs.length - 1, j + 1);
    for (let i = 0; i < stride; i += 1) {
      const left = Math.max(0, i - 1);
      const right = Math.min(stride - 1, i + 1);
      finish(
        j * stride + i,
        [height(left, j), height(right, j), height(i, back), height(i, ahead)],
        xs[right] - xs[left],
        zs[ahead] - zs[back]
      );
    }
    await pace();
  }
  const drawn = drawnGround(detail);
  extra.forEach(([x, z], n) => {
    const [wide, deep] = [FINE * SQUARES[detail], COARSE];
    const about = [drawn(x - wide, z), drawn(x + wide, z), drawn(x, z - deep), drawn(x, z + deep)];
    finish(crossings + n, about, wide * 2, deep * 2);
  });

  // Every corner on a square's side makes one triangle more on either side of it
  const index = new Uint32Array(((stride - 1) * (zs.length - 1) + extra.length) * 6);
  let at = 0;
  // The knolls' squares come last, so that they can be left out where finer ones lie
  const [[left, right], [low, high]] = [within(xs, KNOLLS.minX, KNOLLS.maxX), within(zs, KNOLLS.minZ, KNOLLS.maxZ)];
  let before = 0;
  for (const last of [false, true]) {
    for (let j = 0; j < zs.length - 1; j += 1) {
      for (let i = 0; i < stride - 1; i += 1) {
        if ((i >= left && i < right && j >= low && j < high) !== last) continue;
        const corners = trianglesOf(i, j);
        index.set(corners, at);
        at += corners.length;
      }
    }
    if (!last) before = at;
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(position, 3));
  geometry.setAttribute("normal", new BufferAttribute(normal, 3));
  paint.apply(geometry);
  geometry.setIndex(new BufferAttribute(index, 1));
  geometry.computeBoundingSphere();
  geometry.userData.beforeKnolls = before;
  return geometry;
}

/** The first and the last of the lines that lie between two values */
function within(lines: Float64Array, from: number, to: number): [number, number] {
  const first = lines.findIndex((line) => line >= from);
  let last = first;
  while (last + 1 < lines.length && lines[last + 1] <= to) last += 1;
  return [first, last];
}

/** What stands on a crest was set on it when it was sharp: worn down, all of it lies so much higher */
const RAISED = 0.18;

/** Heights about a place taken together, the nearer the more: no edge is left sharper than a boot */
function wornHeight(x: number, z: number): number {
  let [sum, share] = [terrainHeight(x, z) * 1.6, 1.6];
  for (const [away, weight] of [[WORN * 0.5, 1], [WORN, 0.5]]) {
    for (let k = 0; k < 6; k += 1) {
      const turn = (k * Math.PI) / 3 + away;
      sum += terrainHeight(x + Math.cos(turn) * away, z + Math.sin(turn) * away) * weight;
      share += weight;
    }
  }
  return sum / share + RAISED;
}

/** The larger of two heights, without an edge where they meet */
function higher(a: number, b: number): number {
  const near = Math.max(0, 0.3 - Math.abs(a - b)) / 0.3;
  return Math.max(a, b) + near * near * 0.075;
}
/** Metres over a trunk's foot that the ground about it reaches, and how fast it falls from there */
const ROOTED = { over: 0.12, fall: 0.75, within: 2.4 } as const;

/**
 * Height of the knolls as `buildKnolls` lays them. Along the edge, where they meet the wide squares,
 * and by the water, where the shore is drawn, they are at the height of those
 */
export function knollGround(detail: keyof typeof SQUARES): (x: number, z: number) => number {
  const [xs, zs] = gridOf(detail);
  const drawn = drawnGround(detail);
  const [[left, right], [low, high]] = [within(xs, KNOLLS.minX, KNOLLS.maxX), within(zs, KNOLLS.minZ, KNOLLS.maxZ)];
  const trunks = roots();
  /** Worn down, but swelling up round every trunk, so that none shows its cut end down the slope */
  const wornAbout = (x: number, z: number): number =>
    trunks.reduce((height, [tx, ty, tz]) => {
      const away = Math.hypot(tx - x, tz - z);
      if (away > ROOTED.within) return height;
      return higher(height, ty + ROOTED.over - ROOTED.fall * away * away);
    }, wornHeight(x, z));
  return (x, z) => {
    const inside = Math.min(x - xs[left], xs[right] - x, z - zs[low], zs[high] - z);
    if (inside <= 0) return drawn(x, z);
    const share = smoothstep(0, 1.8, inside) * smoothstep(0.7, 2.2, lakeSdf(x, z));
    return share === 0 ? drawn(x, z) : lerp(drawn(x, z), wornAbout(x, z), share);
  };
}

/** The knolls for whoever walks there: the squares left out of the ground, each cut into nine */
export async function buildKnolls(detail: keyof typeof SQUARES = "fine", pace: Pace = unpaced): Promise<BufferGeometry> {
  const cut = (lines: Float64Array, from: number, to: number): number[] => {
    const [first, last] = within(lines, from, to);
    const out: number[] = [];
    for (let i = first; i < last; i += 1) {
      for (let k = 0; k < CUTS; k += 1) out.push(lerp(lines[i], lines[i + 1], k / CUTS));
    }
    return [...out, lines[last]];
  };
  const [allX, allZ] = gridOf(detail);
  const [xs, zs] = [cut(allX, KNOLLS.minX, KNOLLS.maxX), cut(allZ, KNOLLS.minZ, KNOLLS.maxZ)];
  const heightAt = knollGround(detail);
  const wide = xs.length;
  const position = new Float32Array(wide * zs.length * 3);
  for (let j = 0; j < zs.length; j += 1) {
    for (let i = 0; i < wide; i += 1) position.set([xs[i], heightAt(xs[i], zs[j]), zs[j]], (j * wide + i) * 3);
    await pace();
  }
  const index: number[] = [];
  for (let j = 0; j < zs.length - 1; j += 1) {
    for (let i = 0; i < wide - 1; i += 1) {
      const a = j * wide + i;
      index.push(a, a + wide, a + 1, a + 1, a + wide, a + wide + 1);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(position, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const normal = geometry.getAttribute("normal");
  const paint = new Paint(position.length / 3);
  for (let n = 0; n < normal.count; n += 1) {
    const [x, y, z] = [position[n * 3], position[n * 3 + 1], position[n * 3 + 2]];
    const { color, mat, surface } = groundSample(x, z, y, 1 - normal.getY(n));
    const [i, j] = [n % wide, Math.floor(n / wide)];
    const at = (di: number, dj: number): number =>
      position[(clamp(j + dj, 0, zs.length - 1) * wide + clamp(i + di, 0, wide - 1)) * 3 + 1];
    const bend = clamp((y - (at(-2, 0) + at(2, 0) + at(0, -2) + at(0, 2)) / 4) * 1.4, -0.5, 0.5);
    paint.set(n, color, mat, { surface, open: clamp(0.92 + bend * 1.2, 0.6, 1), ridge: bend * 0.6 });
  }
  paint.apply(geometry);
  geometry.computeBoundingSphere();
  return geometry;
}

/**
 * The lake surface: one flat sheet at the water level, far wider than the lake itself, with a
 * fine grid over the lake. Each corner carries how far it is from the shore (0 at the shore,
 * 1 from `SHORE_BAND` metres out) in the glow slot, so the drawing pass knows the bank.
 */
export function buildWater(small = false): BufferGeometry {
  const step = small ? 3.6 : 2.1;
  const xs: number[] = [BOUNDS.minX - 200];
  for (let x = -98; x <= 64; x += step) xs.push(x);
  xs.push(BOUNDS.maxX + 200);
  const zs: number[] = [BOUNDS.minZ - 100];
  for (let z = -84; z <= 26; z += step) zs.push(z);
  zs.push(BOUNDS.maxZ + 100);

  const quads = (xs.length - 1) * (zs.length - 1);
  const position = new Float32Array(quads * 18);
  const normal = new Float32Array(quads * 18);
  const paint = new Paint(quads * 6);
  const depthAt = (x: number, z: number): number => clamp(-lakeSdf(x, z) / SHORE_BAND, 0, 1);
  let v = 0;
  const push = (x: number, z: number): void => {
    position.set([x, WATER_LEVEL, z], v * 3);
    normal.set([0, 1, 0], v * 3);
    paint.set(v, WATER, MAT.water, { glow: depthAt(x, z) });
    v += 1;
  };
  for (let j = 0; j < zs.length - 1; j += 1) {
    for (let i = 0; i < xs.length - 1; i += 1) {
      push(xs[i], zs[j]);
      push(xs[i], zs[j + 1]);
      push(xs[i + 1], zs[j]);
      push(xs[i + 1], zs[j]);
      push(xs[i], zs[j + 1]);
      push(xs[i + 1], zs[j + 1]);
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(position, 3));
  geometry.setAttribute("normal", new BufferAttribute(normal, 3));
  paint.apply(geometry);
  geometry.computeBoundingSphere();
  return geometry;
}

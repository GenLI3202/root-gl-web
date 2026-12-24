/**
 * The mountain's ground as meshes, in its own frame (x = u, z = v): one sheet, fine about the
 * road and coarser the further off, and the snow that lies on it in patches, a hand thick.
 */
import { BufferAttribute, BufferGeometry } from "three";
import { MAT, Paint, SURFACE } from "../kit";
import type { MatId, SurfaceId } from "../kit";
import { clamp, fbm, lerp, smoothstep } from "../noise";
import type { Pace } from "../pace";
import { C, WATER, mix, rgb } from "../palette";
import type { RGB } from "../palette";
import { SHORE_BAND } from "../terrain";
import { CLIMB_MIDDLE, LAKE, MOUTH_HEIGHT, atMouth, forestAt, groundOf, runSnow, shoreAt, snowAt, toValley } from "./land";
import { swell } from "./relief";
import { FRONT } from "./way";

/** What the mountain is made of, beside the valley's own colours */
const LAND = {
  straw: rgb("#d2ab5e"),
  strawDeep: rgb("#b98d4a"),
  heath: rgb("#a88a55"),
  forest: rgb("#4d6b48"),
  forestDeep: rgb("#3c5b45"),
  forestGold: rgb("#d09a3c"),
  meadow: rgb("#bcbf68"),
  meadowDeep: rgb("#93ab5c"),
  granite: rgb("#b9aa98"),
  graniteWarm: rgb("#cbb494"),
  graniteCool: rgb("#9d9cab"),
  snowShade: rgb("#e9edf7"),
  gravel: rgb("#c9b48e"),
} as const;

/** Where the squares are finest, what lies about the lake, and the edge of the near sheet */
const FINE = { minU: -84, maxU: 46, minV: -24, maxV: 136 } as const;
const VALLEY = { minU: 130, maxU: 540, minV: -290, maxV: 110 } as const;
const NEAR = { minU: -156, maxU: 600, minV: -330, maxV: 196 } as const;
/** Metres over the tunnel's mouth up to which snow lies in patches, and at which the last one ends */
const PATCHED = { whole: 48, top: 54 } as const;
/** How far from the climb's middle the hills are built, and how deep a sheet's rim is let down */
const ALL = 820;
const RIM = 14;

/** Metres between two lines of the near sheet about the road */
const fineStep = (small: boolean): number => (small ? 2.3 : 1.25);

/** Steps that grow from `from` toward `to`, each by a share, up to a largest one */
function growing(from: number, to: number, first: number, share: number, most: number): number[] {
  const way = Math.sign(to - from);
  const lines: number[] = [];
  let at = from;
  let step = first;
  while ((to - at) * way > step * 1.4) {
    at += way * step;
    lines.push(at);
    step = Math.min(most, step * share);
  }
  lines.push(to);
  return way > 0 ? lines : lines.reverse();
}

const evenly = (from: number, to: number, step: number): number[] => {
  const count = Math.round((to - from) / step);
  return Array.from({ length: count + 1 }, (_, i) => lerp(from, to, i / count));
};

/** The lines, with one on either side of where the front of the tunnel's mouth stands */
function aboutFront(us: number[]): number[] {
  const nearest = us.reduce((best, u, i) => (Math.abs(u) < Math.abs(us[best]) ? i : best), 0);
  return [...us.slice(0, nearest), FRONT.before, FRONT.behind, ...us.slice(nearest + 1)];
}

function lines(small: boolean): { us: number[]; vs: number[] } {
  const fine = fineStep(small);
  const middle = small ? 11 : 6.2;
  const share = small ? 1.22 : 1.13;
  const us = [
    NEAR.minU,
    ...growing(FINE.minU, NEAR.minU, fine, share, middle),
    ...aboutFront(evenly(FINE.minU, FINE.maxU, fine)),
    ...growing(FINE.maxU, VALLEY.minU, fine, share, middle),
    ...evenly(VALLEY.minU, VALLEY.maxU, middle).slice(1),
    ...growing(VALLEY.maxU, NEAR.maxU, middle, 1, middle),
    NEAR.maxU,
  ];
  const vs = [
    NEAR.minV,
    ...growing(VALLEY.minV, NEAR.minV, middle, 1, middle),
    ...evenly(VALLEY.minV, -46, middle),
    ...growing(FINE.minV, -46, fine, share, middle).slice(1),
    ...evenly(FINE.minV, FINE.maxV, fine),
    ...growing(FINE.maxV, NEAR.maxV, fine, share, middle),
    NEAR.maxV,
  ];
  return { us, vs };
}

interface Sample {
  color: RGB;
  mat: MatId;
  surface: SurfaceId;
}

/** What lies at a place: meadow, forest floor, bare rock or snow */
function sampleAt(u: number, v: number, y: number, steep: number, offRoad: number): Sample {
  const { p, q } = toValley(u, v);
  const shore = y < 12 ? shoreAt(p, q) : 99;
  if (shore < 0) return { color: C.shoreWet, mat: MAT.ground, surface: SURFACE.earth };

  const patch = 0.5 + 0.5 * swell(u / 23 + 2.1, v / 23 + 7.7, 3);
  const dry = fbm(u / 37 + 40.3, v / 37 + 11.9, 3);
  const snow = snowAt(u, v, y, steep);
  const up = y - MOUTH_HEIGHT;
  // Beside the road one kind of ground runs along it: gravel and grass below, snow above
  const verge = offRoad < 4.2;
  // About the climb what snow there is lies on the ground in patches of its own, up to where it is whole
  const patched = up < PATCHED.whole && u > FINE.minU + 3 && u < FINE.maxU && v > 7 && v < FINE.maxV - 1;
  if (verge ? up > 44 : snow > 0.72 && !patched) {
    return { color: mix(C.snow, LAND.snowShade, 0.5 * patch), mat: MAT.snow, surface: SURFACE.snow };
  }

  let grass = mix(LAND.straw, LAND.strawDeep, smoothstep(0.35, 0.65, dry));
  // Down in the valley it is still green between the golden stretches
  const vale = smoothstep(4, -30, up);
  grass = mix(grass, mix(LAND.meadow, LAND.meadowDeep, patch), 0.92 * vale * smoothstep(0.78, 0.46, dry));
  grass = mix(grass, LAND.heath, 0.4 * smoothstep(14, 38, up));
  // Under the trees it is dark, and in the distance the trees are what one sees
  const trees = forestAt(u, v, y, steep);
  const wood = mix(
    mix(LAND.forest, LAND.forestDeep, patch),
    LAND.forestGold,
    smoothstep(0.52, 0.66, dry) * 0.75
  );
  let color = mix(grass, wood, 0.82 * trees * smoothstep(8, 26, offRoad));

  const stone = mix(
    mix(LAND.granite, LAND.graniteWarm, smoothstep(0.4, 0.7, dry)),
    LAND.graniteCool,
    0.6 * smoothstep(0.5, 0.75, patch) + 0.3 * smoothstep(40, 90, up)
  );
  const high = smoothstep(16, 38, up + 14 * (patch - 0.5));
  const cliff = smoothstep(0.26, 0.4, steep + 0.1 * (patch - 0.5) + 0.1 * high);
  const rock = Math.max(cliff, high * 0.55 * smoothstep(0.5, 0.7, patch));
  color = mix(color, stone, rock);
  if (shore < 3) color = mix(C.shore, color, smoothstep(0.6, 3, shore));
  if (verge) {
    const strip = mix(LAND.gravel, grass, smoothstep(2.4, 4, offRoad));
    return { color: strip, mat: MAT.ground, surface: SURFACE.meadow };
  }
  if (rock > 0.5) return { color, mat: MAT.rock, surface: up > 60 ? SURFACE.alpine : SURFACE.granite };
  return { color, mat: MAT.ground, surface: SURFACE.meadow };
}

/** The hills from far off: woods, green and golden in stands, with meadows let into them */
function farSampleAt(u: number, v: number, _y: number, steep: number): Sample {
  if (runSnow(u, v) > 0.5) return { color: C.snow, mat: MAT.snow, surface: SURFACE.plain };
  const patch = 0.5 + 0.5 * swell(u / 46 + 2.1, v / 46 + 7.7, 3);
  const dry = 0.5 + 0.5 * swell(u / 71 + 40.3, v / 71 + 11.9, 3);
  const green = mix(LAND.forest, LAND.forestDeep, smoothstep(0.3, 0.7, patch));
  const wood = mix(green, LAND.forestGold, smoothstep(0.52, 0.66, dry) * 0.8);
  const meadow = mix(LAND.meadow, LAND.straw, smoothstep(0.35, 0.6, dry));
  const open = smoothstep(0.44, 0.37, patch) * smoothstep(0.2, 0.1, steep);
  return { color: mix(wood, meadow, open), mat: MAT.ground, surface: SURFACE.plain };
}

export interface GroundOptions {
  small: boolean;
  pace: Pace;
}

/** The ground one rides over and looks down on; its rim is let down behind the far sheet */
export function buildLand(options: GroundOptions): Promise<BufferGeometry> {
  return sheet(lines(options.small), options.pace, (i, j, wide, deep) =>
    i === 0 || j === 0 || i === wide - 1 || j === deep - 1 ? RIM : 0
  );
}

/** The wooded hills all round, in even squares: long ones would comb their ridges */
export function buildFarLand({ small, pace }: GroundOptions): Promise<BufferGeometry> {
  const step = small ? 28 : 15;
  const us = evenly(CLIMB_MIDDLE.u - ALL, CLIMB_MIDDLE.u + ALL, step);
  const vs = evenly(CLIMB_MIDDLE.v - ALL, CLIMB_MIDDLE.v + ALL, step);
  const inside = (u: number, v: number, by: number): boolean =>
    u > NEAR.minU + by && u < NEAR.maxU - by && v > NEAR.minV + by && v < NEAR.maxV - by;
  return sheet(
    { us, vs },
    pace,
    (i, j) => (inside(us[i], vs[j], 0) ? RIM * 0.7 : 0),
    {
      leaveOut: (i, j) => inside(us[i], vs[j], step) && inside(us[i + 1], vs[j + 1], step),
      // Woods and meadows run into each other from afar, as washes do
      sampleAt: farSampleAt,
    }
  );
}

async function sheet(
  { us, vs }: { us: readonly number[]; vs: readonly number[] },
  pace: Pace,
  letDown: (i: number, j: number, wide: number, deep: number) => number,
  { leaveOut, sampleAt: sampled = sampleAt }: {
    leaveOut?: (i: number, j: number) => boolean;
    sampleAt?: typeof sampleAt;
  } = {}
): Promise<BufferGeometry> {
  const [wide, deep] = [us.length, vs.length];
  const count = wide * deep;
  const position = new Float32Array(count * 3);
  const offRoad = new Float32Array(count);
  for (let j = 0; j < deep; j += 1) {
    for (let i = 0; i < wide; i += 1) {
      const n = j * wide + i;
      const ground = groundOf(us[i], vs[j]);
      position.set([us[i], ground.height - letDown(i, j, wide, deep), vs[j]], n * 3);
      // The hill over the tunnel is coloured as what lies about its mouth
      offRoad[n] = Math.min(ground.offRoad, Math.max(5, Math.hypot(us[i], vs[j])));
    }
    await pace();
  }
  const normal = new Float32Array(count * 3);
  const paint = new Paint(count);
  const heightOf = (i: number, j: number): number => position[(j * wide + i) * 3 + 1];
  for (let j = 0; j < deep; j += 1) {
    const [back, ahead] = [Math.max(0, j - 1), Math.min(deep - 1, j + 1)];
    for (let i = 0; i < wide; i += 1) {
      const [left, right] = [Math.max(0, i - 1), Math.min(wide - 1, i + 1)];
      const n = j * wide + i;
      const y = heightOf(i, j);
      const du = (heightOf(right, j) - heightOf(left, j)) / Math.max(0.1, us[right] - us[left]);
      const dv = (heightOf(i, ahead) - heightOf(i, back)) / Math.max(0.1, vs[ahead] - vs[back]);
      const length = Math.hypot(du, 1, dv);
      normal.set([-du / length, 1 / length, -dv / length], n * 3);
      const steep = 1 - 1 / length;
      const { color, mat, surface } = sampled(us[i], vs[j], y, steep, offRoad[n]);
      const about = (heightOf(left, j) + heightOf(right, j) + heightOf(i, back) + heightOf(i, ahead)) / 4;
      const bend = clamp((y - about) / Math.max(1, us[right] - us[left]), -0.5, 0.5);
      paint.set(n, color, mat, { surface, open: clamp(0.93 + bend * 1.4, 0.58, 1), ridge: bend });
    }
    await pace();
  }
  const index = new Uint32Array((wide - 1) * (deep - 1) * 6);
  let to = 0;
  for (let j = 0; j < deep - 1; j += 1) {
    for (let i = 0; i < wide - 1; i += 1) {
      if (atMouth(us[i], us[i + 1], vs[j], vs[j + 1]) || leaveOut?.(i, j)) continue;
      const a = j * wide + i;
      index.set([a, a + wide, a + 1, a + 1, a + wide, a + wide + 1], to);
      to += 6;
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(position, 3));
  geometry.setAttribute("normal", new BufferAttribute(normal, 3));
  paint.apply(geometry);
  geometry.setIndex(new BufferAttribute(index.slice(0, to), 1));
  geometry.computeBoundingSphere();
  return geometry;
}

/** Which of the stretches between the lines a value falls into */
function stretchOf(lines: readonly number[], at: number): number {
  let [low, high] = [0, lines.length - 2];
  while (low < high) {
    const middle = (low + high + 1) >> 1;
    if (lines[middle] <= at) low = middle;
    else high = middle - 1;
  }
  return low;
}

/**
 * The height of the near ground as its triangles have it, about the road. On a bank they cut the
 * corners of the land itself, and whatever is laid on that would stand off them like a sheet of card
 */
function drawnHeights(small: boolean): (u: number, v: number) => number {
  const { us, vs } = lines(small);
  const wide = us.length;
  const known = new Float32Array(wide * vs.length).fill(Number.NaN);
  const corner = (i: number, j: number): number => {
    const n = j * wide + i;
    if (Number.isNaN(known[n])) known[n] = groundOf(us[i], vs[j]).height;
    return known[n];
  };
  return (u, v) => {
    const [i, j] = [stretchOf(us, u), stretchOf(vs, v)];
    const [fx, fy] = [(u - us[i]) / (us[i + 1] - us[i]), (v - vs[j]) / (vs[j + 1] - vs[j])];
    const [b, c] = [corner(i + 1, j), corner(i, j + 1)];
    if (fx + fy <= 1) return corner(i, j) * (1 - fx - fy) + b * fx + c * fy;
    return corner(i + 1, j + 1) * (fx + fy - 1) + c * (1 - fx) + b * (1 - fy);
  };
}

/** How thick the patches lie */
const THICK = 0.26;
/** Where they may lie, in the mountain's frame */
const SNOWED = { minU: FINE.minU + 2, maxU: FINE.maxU + 6, minV: 6, maxV: FINE.maxV } as const;

/**
 * What the patches are cut out of. A computer has squares of its own for them, small enough for a
 * round edge. A phone takes the ground's own squares, so that snow and ground never cut through
 * each other; there the edge goes round within each, and patches of only a few are left out
 */
interface SnowGrid {
  us: readonly number[];
  vs: readonly number[];
  /** Points the edge has inside each triangle it runs through */
  bends: number;
  /** How high its rim lies over the ground */
  rim: number;
  /** Metres it gets thicker by for each metre in from there, at most */
  rises: number;
  /** Corners a patch has at least */
  least: number;
}

function snowGrid(small: boolean): SnowGrid {
  const { minU, maxU, minV, maxV } = SNOWED;
  if (small) {
    const { us, vs } = lines(true);
    return {
      us: us.filter((u) => u > minU && u < maxU),
      vs: vs.filter((v) => v > minV && v < maxV),
      bends: 2,
      rim: 0.03,
      rises: 0.25,
      least: 4,
    };
  }
  const step = 0.8;
  const run = (from: number, to: number): number[] =>
    Array.from({ length: Math.ceil((to - from) / step) }, (_, i) => from + i * step);
  const [us, vs] = [run(minU, maxU), run(minV, maxV)];
  return { us, vs, bends: 0, rim: -0.06, rises: Infinity, least: 1 };
}

/** What decides at a place whether snow lies there: height, slope and the road's distance */
type Lie = readonly [height: number, steep: number, offRoad: number];

/** How much more snow there is than it takes to lie: below 0 the ground is bare */
const snowDepth = (u: number, v: number, [height, steep, offRoad]: Lie): number =>
  (snowAt(u, v, height, steep) * smoothstep(2.2, 3.1, offRoad) - 0.5) *
  smoothstep(PATCHED.top, PATCHED.whole, height - MOUTH_HEIGHT);

/** Each value of a grid taken together with those about it, twice over */
function evenOut(values: Float32Array, wide: number): void {
  for (let round = 0; round < 2; round += 1) {
    const before = values.slice();
    for (let n = 0; n < values.length; n += 1) {
      const [i, j] = [n % wide, Math.floor(n / wide)];
      const about = [i > 0 ? n - 1 : n, i < wide - 1 ? n + 1 : n, j > 0 ? n - wide : n, n + wide];
      values[n] = about.reduce((sum, k) => sum + (before[k] ?? before[n]), before[n] * 2) / 6;
    }
  }
}

/** Corners of patches with fewer than `least` of them, by going from each to those beside it */
function crumbs(depth: Float32Array, wide: number, least: number): Set<number> {
  const out = new Set<number>();
  const seen = new Uint8Array(depth.length);
  for (let first = 0; first < depth.length; first += 1) {
    if (seen[first] || depth[first] <= 0) continue;
    const patch = [first];
    seen[first] = 1;
    for (let head = 0; head < patch.length; head += 1) {
      const n = patch[head];
      for (const by of [1, -1, wide, -wide, wide - 1, 1 - wide]) {
        const next = n + by;
        if (next < 0 || next >= depth.length || Math.abs((next % wide) - (n % wide)) > 1) continue;
        if (seen[next] || depth[next] <= 0) continue;
        seen[next] = 1;
        patch.push(next);
      }
    }
    if (patch.length < least) patch.forEach((n) => out.add(n));
  }
  return out;
}

/**
 * The snow that lies in patches among the grass and the stones, each with a rounded rim: the
 * places where there is enough of it, cut out of a grid along their edge
 */
export async function buildSnowPatches({ small, pace }: GroundOptions): Promise<BufferGeometry> {
  const { us, vs, bends, rim, rises, least } = snowGrid(small);
  const [wide, deep] = [us.length, vs.length];
  const depth = new Float32Array(wide * deep);
  const height = new Float32Array(wide * deep);
  const steeps = new Float32Array(wide * deep);
  const lies: Lie[] = [];
  const drawnAt = drawnHeights(small);
  for (let j = 0; j < deep; j += 1) {
    for (let i = 0; i < wide; i += 1) {
      const [u, v] = [us[i], vs[j]];
      const ground = groundOf(u, v);
      const n = j * wide + i;
      const rising = Math.abs(groundOf(u + 0.7, v).height - ground.height) +
        Math.abs(groundOf(u, v + 0.7).height - ground.height);
      steeps[n] = 1 - 1 / Math.hypot(1, rising);
      // Rounded as the land is where that is gentle, close to its triangles on a bank
      height[n] = lerp(ground.height, drawnAt(u, v), smoothstep(0.1, 0.24, 1 - 1 / Math.hypot(1, rising / 0.7)));
      lies[n] = [ground.height, steeps[n], ground.offRoad];
    }
    await pace();
  }
  // Between wide squares the slope leaps from one corner to the next, and the edge would with it
  if (small) evenOut(steeps, wide);
  lies.forEach(([high, , offRoad], n) => {
    lies[n] = [high, steeps[n], offRoad];
    depth[n] = snowDepth(us[n % wide], vs[Math.floor(n / wide)], lies[n]) || -1e-4;
  });
  const left = crumbs(depth, wide, least);
  const position: number[] = [];
  const index: number[] = [];
  const known = new Map<number, number>();
  const uOf = (n: number): number => us[n % wide];
  const vOf = (n: number): number => vs[Math.floor(n / wide)];
  const put = (u: number, y: number, v: number): number => position.push(u, y, v) / 3 - 1;
  /** A corner of the grid that snow lies on: full a little way in */
  const corner = (n: number): number => {
    const own = known.get(n) ??
      put(uOf(n), height[n] + THICK * Math.sqrt(clamp(depth[n] * 2.4, 0, 1)) + 0.05, vOf(n));
    known.set(n, own);
    return own;
  };
  /** How far off the edge is from each corner beside it */
  const off = new Map<number, number>();
  /** Where the edge crosses the straight line from a corner to a place between two others */
  const crossing = (from: number, a: number, b: number, share: number): number => {
    const at = (of: (n: number) => number, t: number): number =>
      lerp(of(from), lerp(of(a), of(b), share), t);
    const depthAt = (t: number): number => {
      const lie = ([0, 1, 2] as const).map((k) => at((n) => lies[n][k], t));
      return snowDepth(at(uOf, t), at(vOf, t), [lie[0], lie[1], lie[2]]);
    };
    const snowy = depth[from] > 0;
    let [low, high] = [0, 1];
    // At the far end it is the other way round, but between two corners that need not be so
    if (share > 0 && share < 1 && depthAt(1) > 0 === snowy) low = 0.86;
    else {
      for (let n = 0; n < 6; n += 1) {
        const middle = (low + high) / 2;
        if (depthAt(middle) > 0 === snowy) low = middle;
        else high = middle;
      }
    }
    const t = clamp(low, 0.06, 0.94);
    const [u, v] = [at(uOf, t), at(vOf, t)];
    for (const n of new Set([from, a, b])) {
      off.set(n, Math.min(off.get(n) ?? Infinity, Math.hypot(uOf(n) - u, vOf(n) - v)));
    }
    return put(u, at((n) => height[n], t) + rim, v);
  };
  /** The same on a side of the grid, which two triangles share */
  const onSide = (from: number, to: number): number => {
    const [a, b] = from < to ? [from, to] : [to, from];
    const key = (a + 1) * wide * deep + b;
    const own = known.get(key) ?? crossing(a, b, b, 0);
    known.set(key, own);
    return own;
  };
  /** A triangle, its corners in turn: whole, or the part of it on the snow's side of the edge */
  const lay = (ring: readonly [number, number, number]): void => {
    if (ring.some((n) => left.has(n))) return;
    const snowy = ring.filter((n) => depth[n] > 0).length;
    if (snowy === 0) return;
    if (snowy === 3) {
      index.push(...ring.map(corner));
      return;
    }
    // The corner that is alone on its side, and the two others after it
    const alone = ring.findIndex((n) => depth[n] > 0 === (snowy === 1));
    const [x, y, z] = [0, 1, 2].map((k) => ring[(alone + k) % 3]);
    const edge = [
      onSide(x, y),
      ...Array.from({ length: bends }, (_, k) => crossing(x, y, z, (k + 1) / (bends + 1))),
      onSide(x, z),
    ];
    const half = edge.length >> 1;
    for (let k = 0; k + 1 < edge.length; k += 1) {
      if (snowy === 1) index.push(corner(x), edge[k], edge[k + 1]);
      else index.push(corner(k < half ? y : z), edge[k + 1], edge[k]);
    }
    if (snowy === 2) index.push(corner(y), corner(z), edge[half]);
  };
  for (let j = 0; j < deep - 1; j += 1) {
    for (let i = 0; i < wide - 1; i += 1) {
      const a = j * wide + i;
      lay([a, a + wide, a + 1]);
      lay([a + 1, a + wide, a + wide + 1]);
    }
    if (j % 8 === 0) await pace();
  }
  for (const [n, away] of off) {
    const own = known.get(n);
    if (own === undefined) continue;
    position[own * 3 + 1] = Math.min(position[own * 3 + 1], height[n] + rim + rises * away);
  }
  const count = position.length / 3;
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const paint = new Paint(count);
  for (let n = 0; n < count; n += 1) {
    paint.set(n, C.snow, MAT.snow, { surface: SURFACE.snow, open: 0.97 });
  }
  paint.apply(geometry);
  geometry.computeBoundingSphere();
  return geometry;
}

/** The valley's lake: a level sheet whose corners tell how far off the shore they are */
export function buildLake(): BufferGeometry {
  const step = 7;
  const reach = 196;
  const n = Math.round((reach * 2) / step) + 1;
  const position = new Float32Array(n * n * 3);
  const normal = new Float32Array(n * n * 3);
  const paint = new Paint(n * n);
  const index: number[] = [];
  for (let j = 0; j < n; j += 1) {
    for (let i = 0; i < n; i += 1) {
      const [u, v] = [LAKE.u - reach + i * step, LAKE.v - reach + j * step];
      const at = j * n + i;
      const { p, q } = toValley(u, v);
      position.set([u, 0, v], at * 3);
      normal.set([0, 1, 0], at * 3);
      paint.set(at, WATER, MAT.water, { glow: clamp(-shoreAt(p, q) / SHORE_BAND, 0, 1) });
      if (i < n - 1 && j < n - 1) index.push(at, at + n, at + 1, at + 1, at + n, at + n + 1);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(position, 3));
  geometry.setAttribute("normal", new BufferAttribute(normal, 3));
  paint.apply(geometry);
  geometry.setIndex(index);
  geometry.computeBoundingSphere();
  return geometry;
}

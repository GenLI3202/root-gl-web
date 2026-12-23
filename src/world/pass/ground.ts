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

function lines(small: boolean): { us: number[]; vs: number[] } {
  const fine = fineStep(small);
  const middle = small ? 11 : 6.2;
  const share = small ? 1.22 : 1.13;
  const us = [
    NEAR.minU,
    ...growing(FINE.minU, NEAR.minU, fine, share, middle),
    ...evenly(FINE.minU, FINE.maxU, fine),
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
      offRoad[n] = ground.offRoad;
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

/**
 * The height of the near ground as its triangles have it, about the road. On a bank they cut the
 * corners of the land itself, and whatever is laid on that would stand off them like a sheet of card
 */
function drawnHeights(small: boolean): (u: number, v: number) => number {
  const step = fineStep(small);
  const [wide, deep] = [
    Math.round((FINE.maxU - FINE.minU) / step),
    Math.round((FINE.maxV - FINE.minV) / step),
  ];
  const [du, dv] = [(FINE.maxU - FINE.minU) / wide, (FINE.maxV - FINE.minV) / deep];
  const known = new Float32Array((wide + 1) * (deep + 1)).fill(Number.NaN);
  const corner = (i: number, j: number): number => {
    const n = j * (wide + 1) + i;
    if (Number.isNaN(known[n])) known[n] = groundOf(FINE.minU + i * du, FINE.minV + j * dv).height;
    return known[n];
  };
  return (u, v) => {
    const [x, y] = [(u - FINE.minU) / du, (v - FINE.minV) / dv];
    const [i, j] = [Math.floor(x), Math.floor(y)];
    if (i < 0 || j < 0 || i >= wide || j >= deep) return groundOf(u, v).height;
    const [fx, fy] = [x - i, y - j];
    const [b, c] = [corner(i + 1, j), corner(i, j + 1)];
    if (fx + fy <= 1) return corner(i, j) * (1 - fx - fy) + b * fx + c * fy;
    return corner(i + 1, j + 1) * (fx + fy - 1) + c * (1 - fx) + b * (1 - fy);
  };
}

/** How thick the patches lie, and how high the snow is on the ground itself */
const THICK = 0.26;

/**
 * The snow that lies in patches among the grass and the stones, each with a rounded rim: the
 * places where there is enough of it, cut out of a grid along their edge
 */
export async function buildSnowPatches({ small, pace }: GroundOptions): Promise<BufferGeometry> {
  const step = small ? 1.9 : 0.8;
  const [minU, minV] = [FINE.minU + 2, 6];
  const [wide, deep] = [Math.ceil((FINE.maxU + 6 - minU) / step), Math.ceil((FINE.maxV - minV) / step)];
  const depth = new Float32Array(wide * deep);
  const height = new Float32Array(wide * deep);
  const drawnAt = drawnHeights(small);
  for (let j = 0; j < deep; j += 1) {
    for (let i = 0; i < wide; i += 1) {
      const [u, v] = [minU + i * step, minV + j * step];
      const ground = groundOf(u, v);
      const n = j * wide + i;
      const rising = Math.abs(groundOf(u + 0.7, v).height - ground.height) +
        Math.abs(groundOf(u, v + 0.7).height - ground.height);
      const steep = 1 - 1 / Math.hypot(1, rising);
      // Rounded as the land is where that is gentle, close to its triangles on a bank
      height[n] = lerp(ground.height, drawnAt(u, v), smoothstep(0.1, 0.24, 1 - 1 / Math.hypot(1, rising / 0.7)));
      const free = smoothstep(2.2, 3.1, ground.offRoad);
      depth[n] = (snowAt(u, v, ground.height, steep) * free - 0.5) *
        smoothstep(PATCHED.top, PATCHED.whole, ground.height - MOUTH_HEIGHT);
      if (depth[n] === 0) depth[n] = -1e-4;
    }
    await pace();
  }
  const position: number[] = [];
  const index: number[] = [];
  const known = new Map<number, number>();
  /** A corner on the grid, or where the edge crosses between two of them */
  const corner = (a: number, b: number): number => {
    const key = Math.min(a, b) * wide * deep + Math.max(a, b);
    const had = known.get(key);
    if (had !== undefined) return had;
    const t = a === b ? 0 : depth[a] / (depth[a] - depth[b]);
    const [ua, va, ub, vb] = [a % wide, Math.floor(a / wide), b % wide, Math.floor(b / wide)];
    const y = lerp(height[a], height[b], t);
    // Full a little way in, and at the rim down into the grass
    const lift = a === b ? THICK * Math.sqrt(clamp(depth[a] * 2.4, 0, 1)) + 0.05 : -0.06;
    const n = position.length / 3;
    position.push(minU + lerp(ua, ub, t) * step, y + lift, minV + lerp(va, vb, t) * step);
    known.set(key, n);
    return n;
  };
  for (let j = 0; j < deep - 1; j += 1) {
    for (let i = 0; i < wide - 1; i += 1) {
      const a = j * wide + i;
      const ring = [a, a + wide, a + wide + 1, a + 1];
      const inside = ring.map((n) => depth[n] > 0);
      if (!inside.includes(true)) continue;
      const outline: number[] = [];
      ring.forEach((n, k) => {
        const next = (k + 1) % 4;
        if (inside[k]) outline.push(corner(n, n));
        if (inside[k] !== inside[next]) {
          outline.push(inside[k] ? corner(n, ring[next]) : corner(ring[next], n));
        }
      });
      for (let k = 1; k < outline.length - 1; k += 1) index.push(outline[0], outline[k], outline[k + 1]);
    }
    if (j % 8 === 0) await pace();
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

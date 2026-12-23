/**
 * The tunnel: one vault of masonry on a circle, with a rib of dressed stone at every lamp and its
 * own piece of road. It is built once, in the valley's coordinates, and stands twice: at the pass
 * and, moved over, on the mountain. In the valley a knoll of rock lies over it.
 */
import { BufferAttribute, BufferGeometry } from "three";
import { MAT, Paint, SURFACE } from "../kit";
import type { Vec3 } from "../kit";
import { clamp, lerp, smoothstep } from "../noise";
import { C, mix, rgb, scale } from "../palette";
import type { RGB } from "../palette";
import { ROAD_HALF_WIDTH, terrainHeight } from "../terrain";
import { swell } from "./relief";
import { sheetOf, together } from "./sheet";
import type { Corner } from "./sheet";
import {
  BORE,
  LAMPS_AT,
  MOUTH_AT,
  NEAR_MOUTH,
  TUNNEL_LENGTH,
  VALLEY_WAY,
  fromMouth,
  inTunnel,
} from "./way";

/** The road's surface over the line it follows, as on the valley's road */
export const LIFT = 0.07;

export const STONE = {
  warm: rgb("#c4b196"),
  pale: rgb("#d2c2a6"),
  grey: rgb("#aba397"),
} as const;

const floor = NEAR_MOUTH.at[1];

/** A point inside the bore: so far in, so far to the right of the middle, so high over the road */
function inside(s: number, right: number, up: number): Vec3 {
  const { x, z, heading } = inTunnel(s);
  return [x + Math.cos(heading) * right, floor + up, z + Math.sin(heading) * right];
}

/** The vault's outline from the right foot over the crown to the left one, blown up by `more` */
function outline(more: number, round: number): [number, number][] {
  const points: [number, number][] = [];
  const half = BORE.half + more;
  for (const up of [-0.2, 0.65, 1.35]) points.push([half, up]);
  for (let i = 0; i <= round; i += 1) {
    const a = (i / round) * Math.PI;
    points.push([Math.cos(a) * half, BORE.upright + Math.sin(a) * half]);
  }
  for (const up of [1.35, 0.65, -0.2]) points.push([-half, up]);
  return points;
}

/** How much of the day reaches so far in from the nearer mouth */
const daylight = (s: number): number =>
  1 - smoothstep(0, 13, Math.min(s, TUNNEL_LENGTH - s));

function vault(small: boolean): BufferGeometry {
  const step = small ? 1.6 : 0.8;
  const shape = outline(0, small ? 8 : 14);
  const rows: Corner[][] = [];
  const count = Math.round(TUNNEL_LENGTH / step);
  for (let i = 0; i <= count; i += 1) {
    const s = (TUNNEL_LENGTH * i) / count;
    const day = daylight(s);
    rows.push(
      shape.map(([right, up], k) => {
        const rough = 0.05 * swell(s * 0.7 + k * 3.1, k * 0.9, 2);
        const grow = 1 + rough / BORE.half;
        const tone = 0.5 + 0.5 * swell(s * 0.23 + 4.1, k * 0.31 + 2.2, 2);
        const corner = smoothstep(1.4, 0, up);
        return {
          at: inside(s, right * grow, up),
          color: mix(mix(STONE.grey, STONE.warm, tone), STONE.pale, 0.35 * smoothstep(2, 4.2, up)),
          mat: MAT.rock,
          surface: SURFACE.masonry,
          open: clamp(lerp(0.8, 0.97, day) - 0.26 * corner, 0.2, 1),
        };
      })
    );
  }
  return sheetOf(rows, { flip: true });
}

/** A rib of dressed stone: three faces that stand a hand proud of the vault */
function rib(s: number, small: boolean): BufferGeometry {
  const wide = 0.34;
  const deep = 0.16;
  const outer = outline(0.02, small ? 8 : 14);
  const inner = outline(-deep, small ? 8 : 14);
  const rows = (
    [
      [s - wide, outer, 0.55],
      [s - wide + 0.03, inner, 0.8],
      [s + wide - 0.03, inner, 0.8],
      [s + wide, outer, 0.55],
    ] as const
  ).map(([at, shape, open]) =>
    shape.map(([right, up], k): Corner => ({
      at: inside(at, right, up),
      color: k % 2 === 0 ? STONE.pale : mix(STONE.pale, STONE.warm, 0.55),
      mat: MAT.rock,
      surface: SURFACE.granite,
      open: clamp(open - 0.2 * smoothstep(1.2, 0, up), 0.2, 1),
      ridge: open > 0.7 ? 0.2 : 0,
    }))
  );
  return sheetOf(rows, { flip: true });
}

/** The road's piece in the bore, from the end of the valley's road on */
function pavement(small: boolean): BufferGeometry[] {
  const step = small ? 1.6 : 0.8;
  const from = -2.4;
  const count = Math.round((TUNNEL_LENGTH - from) / step);
  const w = ROAD_HALF_WIDTH;
  const outlineOf: readonly (readonly [number, number, RGB, number])[] = [
    [-BORE.half - 0.1, 0.2, STONE.grey, 0.5],
    [-w - 0.16, 0.2, STONE.warm, 0.7],
    [-w - 0.1, LIFT, scale(C.road, 0.7), 0.55],
    [-w + 0.3, LIFT, scale(C.road, 0.8), 0.8],
    [0, LIFT + 0.03, C.road, 0.95],
    [w - 0.3, LIFT, scale(C.road, 0.8), 0.8],
    [w + 0.1, LIFT, scale(C.road, 0.7), 0.55],
    [w + 0.16, 0.2, STONE.warm, 0.7],
    [BORE.half + 0.1, 0.2, STONE.grey, 0.5],
  ];
  const place = (s: number, right: number, up: number): Vec3 => {
    if (s >= 0) return inside(s, right, up);
    const { x, z, dirX, dirZ } = VALLEY_WAY.at(MOUTH_AT + s);
    // Before the mouth the kerbs run down into the grass
    const low = Math.abs(right) > w ? up - 0.3 * smoothstep(0, -1.6, s) : up;
    return [x - dirZ * right, floor + low, z + dirX * right];
  };
  const rows: Corner[][] = [];
  for (let i = 0; i <= count; i += 1) {
    const s = lerp(from, TUNNEL_LENGTH, i / count);
    const day = s < 0 ? 1 : daylight(s);
    rows.push(
      outlineOf.map(([right, up, color, open], k) => ({
        at: place(s, right, up),
        color: k > 1 && k < 7 ? mix(color, scale(C.road, 0.62), (1 - day) * 0.6) : color,
        mat: k > 1 && k < 7 ? MAT.road : MAT.rock,
        surface: k > 1 && k < 7 ? SURFACE.asphalt : SURFACE.granite,
        open: open * lerp(0.75, 1, day),
        // Damp under the hill: the lamps lie on it
        ridge: k > 1 && k < 7 ? 0.75 * (1 - day) : 0,
      }))
    );
  }
  const dashes: BufferGeometry[] = [];
  for (let s = -MOUTH_AT % 6; s < TUNNEL_LENGTH - 3; s += 6) {
    if (s < from) continue;
    const mark: Corner[][] = Array.from({ length: 5 }, (_, i) =>
      [-0.06, 0.06].map((right) => ({
        at: place(s + i * 0.75, right, LIFT + 0.045),
        color: C.roadLine,
        mat: MAT.road,
        surface: SURFACE.asphalt,
        open: 0.9,
      }))
    );
    dashes.push(sheetOf(mark, { flip: true }));
  }
  return [sheetOf(rows, { flip: true }), ...dashes];
}

/** Vault, ribs and road in one, in the valley's coordinates */
export function buildBore(small: boolean): BufferGeometry {
  return together([
    vault(small),
    ...[1.2, ...LAMPS_AT, TUNNEL_LENGTH - 1.2].map((s) => rib(s, small)),
    ...pavement(small),
  ]);
}

/** Where a lantern hangs in the bore: on the outer wall, the right one on the way in */
export function lanterns(): { at: Vec3; heading: number }[] {
  return LAMPS_AT.map((s) => {
    const { heading } = inTunnel(s);
    return { at: inside(s, BORE.half - 0.16, 2.75), heading: heading - Math.PI / 2 };
  });
}

/** What the lanterns light from: a little off the wall */
export const lampPlaces = (): Vec3[] => LAMPS_AT.map((s) => inside(s, BORE.half - 0.75, 2.8));

/** Rock over the bore: how high over the road it stands, and how far it reaches to either side */
const KNOLL = { over: 6.3, wide: 4.4, skirt: 12, step: 1.5 } as const;

/**
 * How high the meadow may lie where the bore runs through it, or null where it is free. `reach` is
 * the side of its squares: a corner that is let down takes its neighbours along
 */
export function meadowOver(x: number, z: number, reach: number): number | null {
  const { distance } = VALLEY_WAY.nearest(x, z);
  const { depth } = fromMouth(x, z);
  const under = distance < BORE.half + reach * 1.2 && depth > 0.5 && knollAt(x, z) !== null;
  return under ? floor - 0.7 : null;
}

/** Height of the knoll at a place in the valley, or null where the meadow lies as it was */
export function knollAt(x: number, z: number): number | null {
  const near = VALLEY_WAY.nearest(x, z);
  const depth = near.s - MOUTH_AT;
  if (depth < 0.35) return null;
  // At the mouth it falls off quickly, down behind the wing walls
  const skirt = KNOLL.skirt * (0.3 + 0.7 * smoothstep(0, 11, depth));
  const t = 1 - smoothstep(KNOLL.wide, KNOLL.wide + skirt, near.distance);
  if (t <= 0) return null;
  const land = terrainHeight(x, z);
  const form = 1.1 * swell(x / 7 + 1.7, z / 7 + 4.2, 3) + 0.6 * swell(x / 3 + 5, z / 3, 2);
  const crown = floor + KNOLL.over + form + 0.8 * smoothstep(4, 16, depth);
  return lerp(land - 0.25, Math.max(land, crown), t);
}

export function buildKnoll(): BufferGeometry {
  const middle = inTunnel(TUNNEL_LENGTH / 2);
  const reach = 40;
  const n = Math.round((reach * 2) / KNOLL.step);
  const at = (i: number, j: number): { x: number; z: number } => ({
    x: middle.x - reach + i * KNOLL.step,
    z: middle.z - reach + j * KNOLL.step,
  });
  const heights = new Float32Array((n + 1) * (n + 1));
  const there = new Uint8Array(heights.length);
  for (let j = 0; j <= n; j += 1) {
    for (let i = 0; i <= n; i += 1) {
      const { x, z } = at(i, j);
      const y = knollAt(x, z);
      heights[j * (n + 1) + i] = y ?? terrainHeight(x, z) - 0.3;
      there[j * (n + 1) + i] = y === null ? 0 : 1;
    }
  }
  const position: number[] = [];
  const index: number[] = [];
  const paint = new Paint(heights.length);
  for (let j = 0; j <= n; j += 1) {
    for (let i = 0; i <= n; i += 1) {
      const { x, z } = at(i, j);
      const k = j * (n + 1) + i;
      position.push(x, heights[k], z);
      const du = heights[Math.min(n, i + 1) + j * (n + 1)] - heights[Math.max(0, i - 1) + j * (n + 1)];
      const dv = heights[i + Math.min(n, j + 1) * (n + 1)] - heights[i + Math.max(0, j - 1) * (n + 1)];
      const steep = 1 - 1 / Math.hypot(1, du / (2 * KNOLL.step), dv / (2 * KNOLL.step));
      const patch = 0.5 + 0.5 * swell(x / 9 + 3.1, z / 9 + 1.7, 3);
      const rock = smoothstep(0.2, 0.32, steep + 0.12 * (patch - 0.5));
      const grass = mix(C.grassDry, C.grassAutumn, patch);
      const stone = mix(STONE.warm, STONE.grey, smoothstep(0.35, 0.7, patch));
      paint.set(k, mix(grass, stone, rock), rock > 0.5 ? MAT.rock : MAT.ground, {
        surface: rock > 0.5 ? SURFACE.granite : SURFACE.meadow,
        open: 0.94,
      });
      const cell = [k, k + 1, k + n + 1, k + n + 2];
      const from = fromMouth(x + KNOLL.step / 2, z + KNOLL.step / 2);
      // The face of the mouth stands before this hole in the rock
      const mouth = Math.abs(from.aside) < 4.3 && from.depth > -2.4 && from.depth < 1.7;
      if (i < n && j < n && !mouth && cell.filter((c) => there[c]).length > 1) {
        index.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
  paint.apply(geometry);
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

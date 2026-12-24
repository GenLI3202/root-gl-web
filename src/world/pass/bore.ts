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
  FORECOURT,
  FRONT,
  LAMPS_AT,
  MOUTH_AT,
  NEAR_MOUTH,
  TUNNEL_LENGTH,
  VALLEY_WAY,
  behindFront,
  fromMouth,
  inTunnel,
} from "./way";
import type { Flat } from "./way";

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

/** The two roads the bore's own piece joins: the valley's, and the mountain's with its gravel */
const VALLEY_VERGE = { wide: 0.32, tone: scale(C.road, 0.74) } as const;
const ASPHALT = rgb("#a8a2ab");
export const GRAVEL = rgb("#c9b48e");

/** The mountain's dry asphalt `s` metres along its way */
export function asphaltAt(s: number): RGB {
  const tone = 0.5 + 0.5 * swell(s / 7 + 3.3, 1.7, 2);
  return mix(ASPHALT, scale(ASPHALT, 0.93), tone);
}
/** How much of the gravel's colour its edge has */
export const EDGE_PALES = 0.4;

/** The line down the middle, from the valley to the hut: so many metres painted, as many not */
const DASH = 3;

/** The painted pieces between two places of the mountain's way, as [from, to] */
export function dashesBetween(from: number, to: number): [number, number][] {
  const out: [number, number][] = [];
  const first = Math.floor((from + MOUTH_AT) / (2 * DASH)) * 2 * DASH - MOUTH_AT;
  for (let s = first; s < to; s += 2 * DASH) {
    const [a, b] = [Math.max(s, from), Math.min(s + DASH, to)];
    if (b - a > 0.05) out.push([a, b]);
  }
  return out;
}

/** The road's piece in the bore, from the end of the valley's road to the mountain's */
function pavement(small: boolean): BufferGeometry[] {
  const step = small ? 1.6 : 0.8;
  const from = -FORECOURT;
  const w = ROAD_HALF_WIDTH;
  const place = (s: number, right: number, up: number): Vec3 => {
    if (s >= 0) return inside(s, right, up);
    const { x, z, dirX, dirZ } = VALLEY_WAY.at(MOUTH_AT + s);
    const [px, pz] = [x - dirZ * right, z + dirX * right];
    // It takes over from the valley's road at the height that has
    const bed = lerp(terrainHeight(px, pz), floor, smoothstep(from, -0.8, s));
    return [px, bed + up, pz];
  };
  // Before the mouth the kerbs run down into the grass, and at the far one into the gravel
  const kerbAt = (s: number): number =>
    0.2 - 0.36 * (smoothstep(-0.2, -1.5, s) + smoothstep(TUNNEL_LENGTH - 1.8, TUNNEL_LENGTH, s));
  // The valley's road is flat, the others are a little higher in the middle
  const crownAt = (s: number): number => 0.04 * smoothstep(-1, 3, s);
  const farEdge = mix(asphaltAt(TUNNEL_LENGTH), GRAVEL, EDGE_PALES);
  /** A row of corners from the left wall to the right one */
  const rowAt = (s: number): Corner[] => {
    const day = s < 0 ? 1 : daylight(s);
    // How much of the tunnel's own look the road has here, and which of the two roads it nears
    const own = smoothstep(0, 5, s) * smoothstep(TUNNEL_LENGTH, TUNNEL_LENGTH - 5, s);
    const far = s > TUNNEL_LENGTH / 2;
    const out = far ? asphaltAt(s) : C.road;
    const damp = scale(C.road, 0.62);
    const road = (
      right: number, up: number, tunnel: number, open: number, outside: RGB
    ): Corner => ({
      at: place(s, right, LIFT + up),
      color: mix(mix(outside, scale(C.road, tunnel), own), damp, (1 - day) * 0.6),
      mat: MAT.road,
      surface: SURFACE.asphalt,
      open: lerp(1, open * lerp(0.75, 1, day), own),
      // Damp under the hill: the lamps lie on it
      ridge: 0.75 * (1 - day),
    });
    const kerb = (right: number, color: RGB, open: number): Corner => ({
      at: place(s, right, kerbAt(s)),
      color,
      mat: MAT.rock,
      surface: SURFACE.granite,
      open: open * lerp(0.75, 1, day),
    });
    const wider = smoothstep(-0.5, 0, s) * smoothstep(TUNNEL_LENGTH, TUNNEL_LENGTH - 0.8, s);
    const edge = w + 0.1 * wider;
    const verge = w - VALLEY_VERGE.wide;
    const side = (way: 1 | -1): Corner[] => [
      kerb(way * (BORE.half + 0.1), STONE.grey, 0.5),
      kerb(way * (w + lerp(0.02, 0.16, smoothstep(-1.8, -0.6, s))), STONE.warm, 0.7),
      road(way * edge, 0, 0.7, 0.55, far ? farEdge : VALLEY_VERGE.tone),
      road(way * verge, 0, 0.8, 0.8, far ? out : VALLEY_VERGE.tone),
      // The valley's verge ends at a line
      road(way * (verge - 0.01), 0, 0.8, 0.8, out),
    ];
    return [...side(-1), road(0, crownAt(s), 1, 0.95, out), ...side(1).reverse()];
  };
  const count = Math.round(TUNNEL_LENGTH / step);
  const rows = [
    ...[from, -1.5, -1, -0.5].map(rowAt),
    ...Array.from({ length: count + 1 }, (_, i) => rowAt((TUNNEL_LENGTH * i) / count)),
  ];
  const dashes = dashesBetween(from, TUNNEL_LENGTH).map(([a, b]) => {
    const pieces = Math.max(1, Math.round((b - a) / 0.75));
    const mark = Array.from({ length: pieces + 1 }, (_, i): Corner[] => {
      const s = lerp(a, b, i / pieces);
      return [-0.06, 0.06].map((right) => ({
        at: place(s, right, LIFT + crownAt(s) + 0.015),
        color: C.roadLine,
        mat: MAT.road,
        surface: SURFACE.asphalt,
      }));
    });
    return sheetOf(mark, { flip: true });
  });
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
  // Beside the last piece of road before the mouth no corner stands over the asphalt's edge
  const before = depth > -FORECOURT - 0.4 && depth <= 0.5;
  if (before && distance < ROAD_HALF_WIDTH + reach) return floor - 0.02;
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
  const hill = lerp(land - 0.25, Math.max(land, crown), t);
  return depth < 7 ? behindFront(near.distance, depth, floor, hill) : hill;
}

/** The knoll's lines beside the mouth and past its face: two of them inside the front's stone */
function knollLines(): { asides: number[]; depths: number[] } {
  const middle = inTunnel(TUNNEL_LENGTH / 2);
  const { aside, depth } = fromMouth(middle.x, middle.z);
  const reach = 40;
  const run = (about: number): number[] => {
    const first = Math.ceil((about - reach) / KNOLL.step);
    const count = Math.round((reach * 2) / KNOLL.step);
    return Array.from({ length: count }, (_, i) => (first + i) * KNOLL.step);
  };
  const depths = run(depth);
  depths.splice(depths.findIndex((d) => Math.abs(d) < 1e-6), 1, FRONT.before, FRONT.behind);
  return { asides: run(aside), depths };
}

export function buildKnoll(): BufferGeometry {
  const { asides, depths } = knollLines();
  const [wide, deep] = [asides.length, depths.length];
  const place = (i: number, j: number): Flat => {
    const into = NEAR_MOUTH.heading + Math.PI;
    const [s, c] = [Math.sin(into), Math.cos(into)];
    return {
      x: NEAR_MOUTH.at[0] + asides[i] * c + depths[j] * s,
      z: NEAR_MOUTH.at[2] + asides[i] * s - depths[j] * c,
    };
  };
  const heights = new Float32Array(wide * deep);
  const there = new Uint8Array(heights.length);
  for (let j = 0; j < deep; j += 1) {
    for (let i = 0; i < wide; i += 1) {
      const { x, z } = place(i, j);
      const y = knollAt(x, z);
      heights[j * wide + i] = y ?? terrainHeight(x, z) - 0.3;
      there[j * wide + i] = y === null ? 0 : 1;
    }
  }
  const position: number[] = [];
  const index: number[] = [];
  const paint = new Paint(heights.length);
  for (let j = 0; j < deep; j += 1) {
    for (let i = 0; i < wide; i += 1) {
      const { x, z } = place(i, j);
      const k = j * wide + i;
      position.push(x, heights[k], z);
      const [left, right] = [Math.max(0, i - 1), Math.min(wide - 1, i + 1)];
      const [back, ahead] = [Math.max(0, j - 1), Math.min(deep - 1, j + 1)];
      const [du, dv] = [
        (heights[j * wide + right] - heights[j * wide + left]) / (asides[right] - asides[left]),
        (heights[ahead * wide + i] - heights[back * wide + i]) / (depths[ahead] - depths[back]),
      ];
      const steep = 1 - 1 / Math.hypot(1, du, dv);
      const patch = 0.5 + 0.5 * swell(x / 9 + 3.1, z / 9 + 1.7, 3);
      const rock = smoothstep(0.2, 0.32, steep + 0.12 * (patch - 0.5));
      const grass = mix(C.grassDry, C.grassAutumn, patch);
      const stone = mix(STONE.warm, STONE.grey, smoothstep(0.35, 0.7, patch));
      paint.set(k, mix(grass, stone, rock), rock > 0.5 ? MAT.rock : MAT.ground, {
        surface: rock > 0.5 ? SURFACE.granite : SURFACE.meadow,
        open: 0.94,
      });
      if (i === wide - 1 || j === deep - 1) continue;
      const cell = [k, k + 1, k + wide, k + wide + 1];
      // Inside the front's stone the rock ends to either side of the mouth
      const beside = Math.min(Math.abs(asides[i]), Math.abs(asides[i + 1]));
      const mouth = depths[j] === FRONT.before && beside < 2.4;
      if (!mouth && cell.filter((c) => there[c]).length > 1) {
        index.push(k, k + 1, k + wide, k + 1, k + wide + 1, k + wide);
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

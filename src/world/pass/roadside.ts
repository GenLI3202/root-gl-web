/**
 * The mountain's road and what stands along it, in the mountain's own frame (x = u, z = v): the
 * asphalt with its gravel edges, the dry-stone wall where the ground falls away, the walls of snow
 * higher up, the painted stakes and the milestones of the hairpins.
 */
import type { BufferGeometry } from "three";
import { Geo, MAT, SURFACE } from "../kit";
import type { Vec3 } from "../kit";
import { lerp, smoothstep } from "../noise";
import { C, mix, rgb, scale } from "../palette";
import type { RGB } from "../palette";
import { ROAD_HALF_WIDTH } from "../terrain";
import { EDGE_PALES, GRAVEL, LIFT, asphaltAt, dashesBetween } from "./bore";
import { groundOf } from "./land";
import { swell } from "./relief";
import { sheetOf, together } from "./sheet";
import type { Corner } from "./sheet";
import { CLIMB_WAY, HAIRPINS_AT, MOUTH_HEIGHT, TUNNEL_LENGTH, toFrame } from "./way";

const WET = rgb("#7e7c8c");
/** Where the plough has cut the snow, and the paint in the figures on the milestones */
const SNOW_CUT = rgb("#dfe6f4");
const CUT = rgb("#5a4a4e");

interface Spot {
  u: number;
  v: number;
  y: number;
  /** Unit vector to the right of the way */
  ru: number;
  rv: number;
  s: number;
}

/** A place on the road, told in the mountain's frame */
export function spotAt(s: number): Spot {
  const { x, y, z, dirX, dirZ } = CLIMB_WAY.at(s);
  const { u, v } = toFrame(x, z);
  const right = toFrame(x - dirZ, z + dirX);
  return { u, v, y, ru: right.u - u, rv: right.v - v, s };
}

const beside = ({ u, v, y, ru, rv }: Spot, right: number, up: number): Vec3 => [
  u + ru * right,
  y + up,
  v + rv * right,
];

const heightBeside = (spot: Spot, right: number): number =>
  groundOf(spot.u + spot.ru * right, spot.v + spot.rv * right).height;

/** How wet the road is: from the snow line on the melt runs over it */
const wetAt = (y: number): number => smoothstep(38, 52, y - MOUTH_HEIGHT);
/** How high the snow stands beside the road, 0..1 */
const walled = (y: number): number => smoothstep(43, 50, y - MOUTH_HEIGHT);

const END = CLIMB_WAY.length;

/** The asphalt from the tunnel to the hut, with its edges and the line down its middle */
export function buildRoadway(small: boolean): BufferGeometry {
  const step = small ? 1.6 : 0.8;
  const from = TUNNEL_LENGTH - 0.05;
  const until = END + 7;
  const count = Math.round((until - from) / step);
  const w = ROAD_HALF_WIDTH;
  const rows: Corner[][] = [];
  for (let i = 0; i <= count; i += 1) {
    const s = lerp(from, until, i / count);
    const spot = s <= END ? spotAt(s) : beyondEnd(s);
    const wet = wetAt(spot.y);
    const tone = 0.5 + 0.5 * swell(s / 7 + 3.3, 1.7, 2);
    // Before the hut it opens out, and runs level into the trodden snow
    const wide = 1 + 0.55 * smoothstep(END - 17, END - 7, s);
    const level = smoothstep(END - 17, END - 9, s);
    const middle = mix(asphaltAt(s), WET, wet * (0.55 + 0.35 * tone));
    const snowy = smoothstep(0.35, 0.7, wet);
    const edge = mix(mix(middle, GRAVEL, EDGE_PALES * (1 - snowy)), C.snow, 0.3 * snowy);
    rows.push(
      (
        [
          [-w - 0.95, -0.42, GRAVEL, 0.7],
          [-w - 0.5, -0.02, GRAVEL, 0.9],
          [-w, LIFT - 0.01, edge, 0.95],
          [-w + 0.35, LIFT, middle, 1],
          [-0.8, LIFT + 0.03, scale(middle, 0.97), 1],
          [0, LIFT + 0.04, middle, 1],
          [0.8, LIFT + 0.03, scale(middle, 0.97), 1],
          [w - 0.35, LIFT, middle, 1],
          [w, LIFT - 0.01, edge, 0.95],
          [w + 0.5, -0.02, GRAVEL, 0.9],
          [w + 0.95, -0.42, GRAVEL, 0.7],
        ] as const
      ).map(([right, up, color, open], k): Corner => {
        const road = k > 1 && k < 9;
        const wobble = road ? 0 : 0.1 * swell(s * 0.8 + k, k * 2.1, 1);
        return {
          at: beside(spot, (right + wobble) * wide, road ? up : lerp(up, 0.02, level * 0.9)),
          color: road ? color : mix(color, C.snow, snowy),
          mat: road ? MAT.road : snowy > 0.5 ? MAT.snow : MAT.ground,
          surface: road ? SURFACE.asphalt : snowy > 0.5 ? SURFACE.snow : SURFACE.earth,
          open,
          ridge: road ? wet * (0.7 + 0.3 * tone) : 0,
        };
      })
    );
  }
  const dashes: BufferGeometry[] = [];
  for (const [a, b] of dashesBetween(TUNNEL_LENGTH, END - 57)) {
    const pieces = Math.max(1, Math.round((b - a) / 0.75));
    const mark = Array.from({ length: pieces + 1 }, (_, i) => {
      const spot = spotAt(lerp(a, b, i / pieces));
      return [-0.055, 0.055].map((right): Corner => ({
        at: beside(spot, right, LIFT + 0.052),
        color: mix(C.roadLine, asphaltAt(spot.s), 0.5 * wetAt(spot.y)),
        mat: MAT.road,
        surface: SURFACE.asphalt,
      }));
    });
    dashes.push(sheetOf(mark, { flip: true }));
  }
  return together([sheetOf(rows, { flip: true }), ...dashes]);
}

/** Beyond the road's last sample straight on, to the hut's doorstep */
function beyondEnd(s: number): Spot {
  const last = spotAt(END);
  const past = s - END;
  return { ...last, s, u: last.u + last.rv * past, v: last.v - last.ru * past };
}

export interface Placed {
  at: Vec3;
  /** Rotation about the up axis, in the mountain's frame */
  yaw: number;
  scale: Vec3;
  /** How much it rises for each metre along its own x */
  rise?: number;
}

/** Length of one piece of wall along the road */
export const WALL_PIECE = 2.02;
const WALL_OUT = ROAD_HALF_WIDTH + 0.62;
const WALL_SUNK = 0.38;

/** Where the dry-stone wall stands: on the side that falls away, up to where the snow begins */
export function wallPieces(): Placed[] {
  const pieces: Placed[] = [];
  for (const side of [1, -1] as const) {
    let s = TUNNEL_LENGTH + 4.4;
    let run: Placed[] = [];
    const flush = (): void => {
      // A lone piece or two would be rubble, not a wall
      if (run.length >= 3) pieces.push(...run);
      run = [];
    };
    while (s < END - 20) {
      const spot = spotAt(s);
      const next = spotAt(s + 0.5);
      // On the outside of a bend a step along the middle is a longer one along the wall
      const [a, b] = [beside(spot, side * WALL_OUT, 0), beside(next, side * WALL_OUT, 0)];
      const stride = Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.5;
      const fall = spot.y - heightBeside(spot, side * (WALL_OUT + 1));
      if (fall > 0.75 && walled(spot.y) < 0.12 && stride > 0.45) {
        const long = Math.max(1, (fall + 0.5) / 2.4);
        run.push({
          // Low enough for a rider to look over it, down into the valley
          at: [a[0], a[1] - WALL_SUNK, a[2]],
          yaw: Math.atan2(-(b[2] - a[2]), b[0] - a[0]) + (side > 0 ? Math.PI : 0),
          scale: [1, long, 1],
          rise: (side > 0 ? -1 : 1) * ((next.y - spot.y) / 0.5) / stride,
        });
      } else flush();
      s += WALL_PIECE / Math.max(0.5, stride);
    }
    flush();
  }
  return pieces;
}

/** The snow walls on both sides: cut upright by the plough, rounded on top, run out behind */
export function buildSnowWalls(small: boolean): BufferGeometry {
  const step = small ? 1.4 : 0.7;
  const from = HAIRPINS_AT[2] + 6;
  const until = END - 10;
  const sheets: BufferGeometry[] = [];
  // Inside a bend the bank keeps clear of the bend's middle
  const room = (s: number, side: number): number =>
    HAIRPINS_AT.some((middle, n) => Math.abs(s - middle) < 17 && side === (n % 2 === 0 ? -1 : 1)) ? 0.42 : 1;
  for (const side of [1, -1] as const) {
    const rows: Corner[][] = [];
    const count = Math.round((until - from) / step);
    for (let i = 0; i <= count; i += 1) {
      const s = lerp(from, until, i / count);
      const spot = spotAt(s);
      const share = walled(spot.y) * smoothstep(END - 11, END - 25, s);
      const falls = smoothstep(0.2, 1.6, spot.y - heightBeside(spot, side * 6));
      const form = 1 + 0.26 * swell(s / 5.5 + side * 9, 2.4, 3);
      // Low toward the valley, so that one looks over it; to the shoulder on the hill's side
      const tall = share * form * lerp(1.42, 0.6, falls);
      // Eased over the bend's ends, so that the bank narrows and widens little by little
      let close = 0;
      for (let k = -4; k <= 4; k += 1) close += room(s + k * 1.6, side) / 9;
      const profile: readonly (readonly [number, number])[] = [
        [2.0, -0.15],
        [2.12, 0.42 * tall],
        [2.22, 0.78 * tall],
        [2.42, 0.96 * tall],
        [2.85, 1.04 * tall],
        [3.5, 0.98 * tall],
        [4.4, 0.8 * tall],
      ];
      const row: Corner[] = profile.map(([out, up], k) => {
        const lumps = 0.13 * swell(s * 0.9 + 3 * k, k * 1.3 + side, 2) * share;
        const spread = 2 + (out - 2) * close;
        const at = beside(spot, side * (spread + lumps + (1 - share) * 2), up - (1 - share) * 0.5);
        const ground = k > 3 ? groundOf(at[0], at[2]).height : -Infinity;
        return {
          at: [at[0], Math.max(at[1], Math.min(ground + 0.1, at[1] + 1.4)), at[2]],
          color: k < 2 ? mix(C.snow, SNOW_CUT, 0.55) : C.snow,
          mat: MAT.snow,
          surface: SURFACE.snow,
          open: [0.72, 0.86, 0.94, 1, 1, 1, 0.96][k],
          ridge: k === 3 ? 0.15 : 0,
        };
      });
      const foot = beside(spot, side * (2 + 4.4 * close), 0);
      const last = groundOf(foot[0], foot[2]).height - 0.35;
      row.push({ ...row[row.length - 1], at: [foot[0], last, foot[2]] });
      rows.push(row);
    }
    sheets.push(sheetOf(rows, { flip: side > 0 }));
  }
  return together(sheets);
}

const STAKE = rgb("#d8583a");
const STAKE_PALE = rgb("#f3e7d2");

/** The stakes that show the plough where the road runs, orange with a pale band */
export function buildStakes(): Geo {
  const geo = new Geo();
  let n = 0;
  for (let s = HAIRPINS_AT[0] + 14; s < END - 10; s += 13) {
    n += 1;
    const spot = spotAt(s);
    const right = spot.y - heightBeside(spot, 5) > spot.y - heightBeside(spot, -5) ? 1 : -1;
    const out = right * (ROAD_HALF_WIDTH + (walled(spot.y) > 0.4 ? 0.75 : 0.32));
    const [u, y, v] = beside(spot, out, 0);
    const lean: Vec3 = [0.03 * Math.sin(n * 2.4), 0, 0.03 * Math.cos(n * 1.7)];
    const tall = 2.35;
    geo.group({ at: [u, y - 0.3, v], rot: lean }, () => {
      const piece = (at: number, long: number, color: RGB): void => {
        geo.cyl(0.043, 0.046, long, {
          at: [0, at + long / 2, 0],
          color,
          mat: MAT.wood,
          surface: SURFACE.plain,
          seg: 7,
        });
      };
      piece(0, tall - 0.62, STAKE);
      piece(tall - 0.62, 0.22, STAKE_PALE);
      piece(tall - 0.4, 0.4, STAKE);
    });
  }
  return geo;
}

/** Racks of timber that hold the snow over the fourth leg: [metres along the road, metres up the slope] */
const RACKS: readonly (readonly [number, number])[] = [
  [345, 6.6], [354, 7.6], [363, 6.4], [372, 7.4],
];
const RACK_WIDE = 6.4;
const TIMBER = rgb("#b57f4e");
const TIMBER_DARK = rgb("#8f6140");

/** The racks: posts that lean back into the slope, each with a stay behind it, and rails across them */
export function buildRacks(): Geo {
  const geo = new Geo();
  const wood = { mat: MAT.wood, surface: SURFACE.bark, seg: 6 } as const;
  for (const [n, [along, up]] of RACKS.entries()) {
    // The hill is on the left of whoever rides up here
    const feet = [-1, -0.34, 0.34, 1].map((t) => beside(spotAt(along + (t * RACK_WIDE) / 2), -up, 0));
    const tops = feet.map(([u, , v], k): Vec3 => {
      const { ru, rv } = spotAt(along + ([-1, -0.34, 0.34, 1][k] * RACK_WIDE) / 2);
      const y = groundOf(u, v).height;
      const top: Vec3 = [u - ru * 0.55, y + 1.75, v - rv * 0.55];
      geo.bar([u, y - 0.4, v], top, 0.1, { ...wood, color: TIMBER_DARK, rb: 0.085 });
      const [bu, bv] = [u - ru * 1.7, v - rv * 1.7];
      geo.bar([bu, groundOf(bu, bv).height - 0.3, bv], [top[0], top[1] - 0.35, top[2]], 0.07, { ...wood, color: TIMBER_DARK });
      return top;
    });
    for (let k = 0; k < 3; k += 1) {
      for (let rail = 0; rail < 5; rail += 1) {
        const t = 0.24 + rail * 0.185;
        const at = (end: number): Vec3 => {
          const [fu, , fv] = feet[end];
          const [tu, ty, tv] = tops[end];
          const wobble = 0.03 * swell(n * 3 + end * 2.1, rail * 1.7, 1);
          return [lerp(fu, tu, t), ty - 1.75 * (1 - t) + wobble, lerp(fv, tv, t)];
        };
        const [a, b] = [at(k), at(k + 1)];
        geo.bar(a, b, 0.062, { ...wood, color: rail % 2 ? TIMBER : scale(TIMBER, 1.08) });
        // Snow has stayed on the topmost
        if (rail === 4) {
          const [c, d] = [a, b].map(([u, y, v]): Vec3 => [u, y + 0.09, v]);
          geo.bar(c, d, 0.085, { color: C.snow, mat: MAT.snow, surface: SURFACE.snow, seg: 6 });
        }
      }
    }
  }
  return geo;
}

/** Strokes of the figures cut into the milestones, on a grid two wide and four high */
const FIGURES: Readonly<Record<string, readonly (readonly (readonly [number, number])[])[]>> = {
  "0": [[[0.3, 0], [0, 0.8], [0, 3.2], [0.3, 4], [1.7, 4], [2, 3.2], [2, 0.8], [1.7, 0], [0.3, 0]]],
  "1": [[[0.3, 3.2], [1.1, 4], [1.1, 0]]],
  "2": [[[0, 3.2], [0.4, 4], [1.6, 4], [2, 3.2], [2, 2.6], [0, 0], [2, 0]]],
  "3": [[[0, 4], [2, 4], [0.9, 2.4], [1.7, 2.2], [2, 1.4], [1.8, 0.4], [1.1, 0], [0, 0.4]]],
  "4": [[[1.5, 0], [1.5, 4], [0, 1.2], [2, 1.2]]],
  "5": [[[1.9, 4], [0.2, 4], [0.1, 2.3], [1.2, 2.6], [2, 1.8], [1.9, 0.6], [1.1, 0], [0, 0.3]]],
  "6": [[[1.8, 3.8], [0.8, 3.4], [0, 1.8], [0.2, 0.4], [1, 0], [1.8, 0.4], [2, 1.3], [1.5, 2.2], [0.1, 1.7]]],
  "7": [[[0, 4], [2, 4], [0.7, 0]]],
  "8": [
    [
      [1, 2.2], [0.2, 3], [0.5, 4], [1.5, 4], [1.8, 3],
      [1, 2.2], [0, 1.1], [0.4, 0], [1.6, 0], [2, 1.1], [1, 2.2],
    ],
  ],
  "9": [[[0.2, 0.2], [1.2, 0.6], [2, 2.2], [1.8, 3.6], [1, 4], [0.2, 3.6], [0, 2.7], [0.5, 1.8], [1.9, 2.3]]],
  m: [
    [[0, 0], [0, 2.4]],
    [[0, 1.8], [0.6, 2.4], [1.1, 1.8], [1.1, 0]],
    [[1.1, 1.8], [1.7, 2.4], [2.2, 1.8], [2.2, 0]],
  ],
};

/** A line of figures standing upright on the plane z = 0, `tall` metres high, about x = 0 */
function figures(geo: Geo, text: string, tall: number, at: Vec3): void {
  const unit = tall / 4;
  const wide = text.length * 2.9 * unit - 0.9 * unit;
  [...text].forEach((letter, n) => {
    for (const stroke of FIGURES[letter] ?? []) {
      geo.tube(
        stroke.map(([x, y]): Vec3 => [at[0] - wide / 2 + (n * 2.9 + x) * unit, at[1] + y * unit, at[2]]),
        0.13 * tall,
        {
          color: CUT,
          mat: MAT.hard,
          surface: SURFACE.plain,
          seg: stroke.length * 2,
          radial: 4,
          straight: true,
        }
      );
    }
  });
}

/** Height over an imagined sea that is cut into the stones: a round number, ten to a bend */
const heightOnStone = (y: number): number => 1800 + Math.round(((y - MOUTH_HEIGHT) * 5) / 10) * 10;

export interface Milestone extends Placed {
  /** The bend's number and the height, as they are cut */
  number: string;
  height: string;
}

/** A stone before every hairpin, on the hill's side of the road, facing whoever comes up */
export function milestones(): Milestone[] {
  return HAIRPINS_AT.map((middle, n) => {
    const spot = spotAt(middle - 17);
    // The first, third and fifth turn left, and there the hill is on the left before them
    const side = n % 2 === 0 ? -1 : 1;
    const at = beside(spot, side * (ROAD_HALF_WIDTH + 0.7), 0);
    return {
      at,
      // Its front looks back down the road
      yaw: Math.atan2(-spot.rv, spot.ru),
      scale: [1, 1, 1],
      number: String(n + 1),
      height: `${heightOnStone(CLIMB_WAY.at(middle).y)}m`,
    };
  });
}

/** The figures on the milestones, in the mountain's frame */
export function buildFigures(): Geo {
  const geo = new Geo();
  for (const { at, yaw, number, height } of milestones()) {
    geo.group({ at, rot: [0, yaw, 0] }, () => {
      figures(geo, number, 0.24, [0, 0.42, 0.105]);
      figures(geo, height, 0.095, [0, 0.24, 0.105]);
    });
  }
  return geo;
}

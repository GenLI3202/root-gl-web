/**
 * The brook that comes down the bank outside the fourth hairpin, frozen: two falls of blue ice over
 * ledges of granite, with icicles from the lips and snow on the stones. Riding round the bend one has
 * nothing but this bank before one's eyes for a second and a half. In the mountain's own frame
 * (x = u, z = v); places are told from the middle of the bend, as an angle and as metres from it.
 */
import type { BufferGeometry } from "three";
import { Geo, MAT, SURFACE } from "../kit";
import type { Vec3 } from "../kit";
import { clamp, lerp, rng, smoothstep } from "../noise";
import { C, mix, rgb } from "../palette";
import { STONE } from "./bore";
import { groundOf } from "./land";
import { swell } from "./relief";
import { spotAt } from "./roadside";
import { sheetOf, together } from "./sheet";
import type { Corner } from "./sheet";
import { HAIRPINS_AT } from "./way";

const ICE = rgb("#dcf2f7");
const ICE_BLUE = rgb("#9ed3e4");
const ICE_DEEP = rgb("#5ba3c6");

/** The bend's own middle: it turns right, eight metres about */
const MIDDLE = (() => {
  const { u, v, ru, rv } = spotAt(HAIRPINS_AT[3]);
  return { u: u + ru * 8, v: v + rv * 8 };
})();

/** `angle` is 0 straight up the hill and grows to the right of whoever stands in the bend */
const around = (angle: number, away: number): { u: number; v: number } => ({
  u: MIDDLE.u + Math.sin(angle) * away,
  v: MIDDLE.v + Math.cos(angle) * away,
});
/** Metres between the road's middle and the bank's foot, behind the ploughed snow */
const CLEAR = 4.3;
/** No farther from the bend's middle than this, where the hill levels out */
const FARTHEST = 18;
/** Metres up the bank that rock looks out of the snow, and from which angle to which */
const FACE = { from: -0.5, to: 0.98, tall: 7.4 } as const;

interface Slope {
  /** Metres from the bend's middle to the bank's foot, and the height there */
  from: number;
  foot: number;
  /** Heights from there outward, one every so many metres */
  heights: number[];
  /** The bank is lower toward its ends: what is told in metres up is taken so much smaller */
  share: number;
}
const EVERY = 0.12;
const slopes = new Map<number, Slope>();

/** The bank along one angle, looked up once */
function slopeAt(angle: number): Slope {
  const key = Math.round(angle * 500);
  const known = slopes.get(key);
  if (known) return known;
  let from = 11;
  const ground = (away: number): ReturnType<typeof groundOf> => {
    const { u, v } = around(key / 500, away);
    return groundOf(u, v);
  };
  while (from < 14.5 && ground(from).offRoad < CLEAR) from += EVERY;
  const heights = Array.from({ length: Math.ceil((FARTHEST - from) / EVERY) }, (_, i) => ground(from + i * EVERY).height);
  const foot = heights[0];
  const share = clamp((Math.max(...heights) - foot) / FACE.tall, 0.1, 1);
  const slope = { from, foot, heights, share };
  slopes.set(key, slope);
  return slope;
}

/** A place on the bank so many metres up, `out` metres before the snow */
function onBank(angle: number, up: number, out: number): Vec3 {
  const { from, foot, heights, share } = slopeAt(angle);
  const y = foot + up * share;
  const at = heights.findIndex((height) => height >= y);
  const before = at > 0 ? (y - heights[at - 1]) / Math.max(0.01, heights[at] - heights[at - 1]) - 1 : 0;
  const away = from + (at < 0 ? heights.length : at + before) * EVERY;
  const { u, v } = around(angle, away - out);
  return [u, y, v];
}

/** Metres from one ledge of the granite to the next */
const LEDGE = 1.55;

/** How far down between two ledges a place on the face is, 0 at a lip and 1 right over the next */
function underLip(angle: number, up: number): number {
  const layers = (FACE.tall - up) / LEDGE + 0.42 * swell(angle * 3.1, 2.6, 2) + 0.12 * swell(angle * 13, up * 0.4, 2);
  return layers - Math.floor(layers);
}

/** Metres the granite stands out before the bank's snow; below 0 it is covered */
function rockAt(angle: number, up: number): number {
  const shown = smoothstep(FACE.from, FACE.from + 0.32, angle) * smoothstep(FACE.to, FACE.to - 0.3, angle) *
    smoothstep(FACE.tall, FACE.tall - 1.1, up);
  const patch = 0.6 * swell(angle * 4.6 + 3.3, up * 0.55 + 1.2, 2) + 0.62 * shown;
  const lip = 1 - 0.42 * smoothstep(0.08, 0.95, underLip(angle, up));
  // It breaks into blocks: upright joints at uneven distances
  const joint = Math.abs(Math.sin(angle * 17 + 2.2 * swell(angle * 5, Math.floor(up / LEDGE) * 3.7, 1))) ** 0.35;
  return patch * lip * (0.75 + 0.35 * joint) * 1.3 - 0.24 + 0.07 * swell(angle * 30, up * 2.4, 2);
}

/** The granite as one sheet: snow where it is level, stone where it is steep */
function face(small: boolean): BufferGeometry {
  const [across, down] = small ? [44, 16] : [104, 48];
  const rows: Corner[][] = [];
  for (let j = 0; j <= down; j += 1) {
    const up = FACE.tall * (1 - j / down) - 0.35;
    rows.push(
      Array.from({ length: across + 1 }, (_, i): Corner => {
        const angle = lerp(FACE.from, FACE.to, i / across);
        const out = rockAt(angle, up);
        const at = onBank(angle, up, out);
        const under = underLip(angle, up);
        const level = under < 0.17 || out < 0.03;
        const tone = 0.5 + 0.5 * swell(angle * 9, up * 1.3, 2);
        const stone = mix(mix(STONE.grey, STONE.warm, tone), STONE.pale, 0.35 * smoothstep(0.8, 0.2, under));
        return level
          ? { at, color: C.snow, mat: MAT.snow, surface: SURFACE.snow, ridge: 0.1 }
          : { at, color: stone, mat: MAT.rock, surface: SURFACE.granite, ridge: 0.3 - under * 0.7, open: 1 - 0.35 * under };
      })
    );
  }
  return sheetOf(rows, { flip: true });
}

/** One of the columns a fall froze in */
interface Column {
  /** Its middle at the lip, and how far that has wandered at the foot, in radians */
  at: number;
  drift: number;
  /** Half its width, in radians, and how thick it is, in metres */
  half: number;
  thick: number;
  /** Where it begins and ends, in metres over the snow at the foot */
  top: number;
  end: number;
}

export interface Fall {
  /** Its middle, and half its width, in radians */
  at: number;
  half: number;
  /** Metres it comes down */
  tall: number;
  columns: number;
}

export const FALLS: readonly Fall[] = [
  { at: 0.5, half: 0.22, tall: 6.7, columns: 13 },
  { at: -0.05, half: 0.1, tall: 5.2, columns: 6 },
];

/** Thick ones in the middle that reach the ground, thin ones at the sides that hang free */
function columnsOf({ at, half, tall, columns }: Fall, n: number): Column[] {
  const random = rng(71 + n);
  return Array.from({ length: columns }, (_, i): Column => {
    const x = ((i + 0.5) / columns) * 2 - 1 + (random() - 0.5) * 0.12;
    const outer = Math.abs(x);
    const hangs = random() < outer * 0.75 - 0.1;
    return {
      at: at + x * half * 0.8,
      drift: x * half * (0.1 + 0.25 * random()),
      half: (half / columns) * (1.9 + 1.5 * random()),
      thick: 0.3 + 0.22 * random() + 0.3 * (1 - outer),
      top: tall * (1 - 0.3 * outer * random()),
      end: hangs ? tall * (0.2 + 0.35 * random()) : -0.4,
    };
  });
}

/** Metres of ice before the rock at a place, and how near that is to the middle of its column, 0..1 */
function iceAt(columns: readonly Column[], angle: number, up: number): { thick: number; round: number } {
  let best = { thick: -0.35, round: 0 };
  for (const column of columns) {
    if (up > column.top + 0.1) continue;
    const along = clamp((column.top - up) / (column.top - column.end), 0, 1.2);
    // Knobs, where it dripped and froze again; to a point where it hangs free
    const knobs = 1 + 0.07 * Math.sin(up * 3.4 + column.at * 90) + 0.1 * swell(up * 1.3, column.at * 40, 2);
    const point = column.end > 0 ? Math.sqrt(Math.max(0, 1 - along)) : 1 + 0.45 * smoothstep(0.7, 1, along);
    const wide = column.half * knobs * point * (0.7 + 0.3 * smoothstep(0, 0.12, along));
    const x = wide > 0 ? (angle - column.at - column.drift * along) / wide : 2;
    if (Math.abs(x) >= 1) continue;
    const round = Math.sqrt(1 - x * x);
    const thick = column.thick * point * round * smoothstep(-0.02, 0.1, along);
    if (thick > best.thick) best = { thick, round };
  }
  return best;
}

/** The runs of water within a column, each frozen a little before the other: 0 in a groove, 1 on a run */
const runAt = (angle: number, up: number): number =>
  Math.abs(Math.sin(angle * 104 + 1.5 * swell(angle * 9, up * 0.5, 2))) ** 0.6 * (0.8 + 0.2 * swell(angle * 60, up * 1.9, 2));

/** One fall as a sheet over the rock: pale on its columns, blue in between */
function curtain(fall: Fall, n: number, small: boolean): BufferGeometry {
  const fine = (small ? 120 : 300) * fall.half;
  const [across, down] = [Math.round(fine), small ? 18 : 44];
  const columns = columnsOf(fall, n);
  const rows: Corner[][] = [];
  for (let j = 0; j <= down; j += 1) {
    const up = lerp(fall.tall + 0.1, -0.35, j / down);
    rows.push(
      Array.from({ length: across + 1 }, (_, i): Corner => {
        const angle = fall.at + ((i / across) * 2 - 1) * fall.half * 1.25;
        const { thick, round } = iceAt(columns, angle, up);
        const run = runAt(angle, up);
        const clear = smoothstep(0.1, 0.8, round) * (0.25 + 0.75 * run);
        const body = mix(mix(ICE_DEEP, ICE_BLUE, smoothstep(0.08, 0.5, clear)), ICE, smoothstep(0.45, 0.9, clear));
        return {
          // The water has long since smoothed the rock it runs over
          at: onBank(angle, up, thick < 0 ? Math.min(rockAt(angle, up), 0) - 0.6 : Math.max(0.3 * rockAt(angle, up), 0) + 0.24 + thick + 0.2 * run),
          color: mix(body, C.snow, smoothstep(0.5, 0, up) * 0.7 + smoothstep(fall.tall - 0.5, fall.tall, up) * 0.7),
          mat: MAT.hard,
          surface: SURFACE.plain,
          open: 0.8 + 0.2 * round,
          ridge: round * run * 0.5 - 0.26,
          // Light goes a little way into it and comes out again
          glow: 0.1,
        };
      })
    );
  }
  return sheetOf(rows, { flip: true });
}

/** Icicles under the lips of the granite: angle, metres up, how many, metres of the longest */
const ICICLES: readonly (readonly [number, number, number, number])[] = [
  [0.8, 5.4, 6, 1], [0.84, 3.6, 7, 1.1], [0.19, 5.4, 6, 1.3], [0.16, 3.7, 5, 0.9], [-0.22, 4, 5, 1],
];

function icicles(small: boolean): Geo {
  const geo = new Geo();
  const random = rng(404);
  for (const [middle, about, many, longest] of ICICLES) {
    // The lip nearest to that height
    let up = about;
    while (up < about + LEDGE && underLip(middle, up) > 0.2) up += 0.05;
    for (let k = 0; k < many; k += small ? 2 : 1) {
      const x = ((k + 0.5) / many) * 2 - 1;
      const angle = middle + x * 0.075 + (random() - 0.5) * 0.01;
      const out = rockAt(angle, up);
      const long = longest * (0.55 + 0.45 * random()) * (1 - 0.45 * x * x);
      const thick = 0.045 + 0.05 * random();
      const blue = 0.4 + 0.6 * random();
      if (out < 0.1) continue;
      const [u, y, v] = onBank(angle, up, out + 0.1);
      geo.bar([u, y - long, v], [u, y + 0.05, v], 0.008, {
        rb: thick, seg: 5, color: mix(ICE_BLUE, ICE, blue), mat: MAT.hard, surface: SURFACE.plain,
      });
    }
  }
  return geo;
}

/** Rock, falls and icicles as one, in the mountain's frame */
export function buildIcefall(small: boolean): BufferGeometry {
  return together([face(small), ...FALLS.map((fall, n) => curtain(fall, n, small)), icicles(small).build()]);
}

/**
 * The mountain's land as pure functions of its own frame (`way.ts`: `u` to the east, `v` to the
 * south, the origin at the tunnel's far mouth): a broad shoulder that the road climbs, the valley
 * at its foot, and mountains all round. The valley is not where the map would have it. It is set out
 * to be looked down on from the road, as a painter would, about a lake of its own.
 *
 * The lake lies at height 0, as the real one does, so that it mirrors in the same way.
 */
import { clamp, lerp, smoothstep } from "../noise";
import { crests, swell, worn } from "./relief";
import {
  FRONT,
  HUT,
  MOUTH_HEIGHT,
  OPEN_ROAD,
  ROAD_HALF_WIDTH,
  SUMMIT_HEIGHT,
  TUNNEL_LENGTH,
  UNDER_HILL,
  behindFront,
  fromFrame,
  inHairpin,
  toDoor,
  toFrame,
} from "./way";
import type { Flat } from "./way";

/** The middle of the climb in the mountain's frame: the valley and the ranges are set out about it */
export const CLIMB_MIDDLE = { u: -14, v: 58 } as const;
/**
 * The lake's middle in the mountain's frame. Every second leg of the road leads east, and there the
 * lake lies before the rider, a little to the left and well below
 */
export const LAKE = { u: 282, v: -166 } as const;
/** Metres of the ground to one of the valley's own: it is laid out larger than drawn up */
export const VALLEY_SCALE = 1.5;
/** The heading, in the mountain's frame, from the lake up to the middle of the climb */
export const VALLEY_FACES = Math.atan2(CLIMB_MIDDLE.u - LAKE.u, LAKE.v - CLIMB_MIDDLE.v);

const [across, toward] = [
  { u: -Math.cos(VALLEY_FACES), v: -Math.sin(VALLEY_FACES) },
  { u: Math.sin(VALLEY_FACES), v: -Math.cos(VALLEY_FACES) },
];

/**
 * The valley's own frame, as it is seen from the road: `p` to the right, `q` toward the one who
 * looks, from the middle of the lake
 */
export const fromValley = (p: number, q: number): { u: number; v: number } => ({
  u: LAKE.u + (across.u * p + toward.u * q) * VALLEY_SCALE,
  v: LAKE.v + (across.v * p + toward.v * q) * VALLEY_SCALE,
});
export const toValley = (u: number, v: number): { p: number; q: number } => {
  const du = (u - LAKE.u) / VALLEY_SCALE;
  const dv = (v - LAKE.v) / VALLEY_SCALE;
  return { p: du * across.u + dv * across.v, q: du * toward.u + dv * toward.v };
};

/** How far off the shore of the valley's lake a place is, in metres: negative on the water */
export function shoreAt(p: number, q: number): number {
  const wobble = swell(p * 0.032 + 3.3, q * 0.032 + 8.1, 3) * 11;
  const body = (Math.hypot(p / 96, (q - 6) / 68) - 1) * 62;
  // The water runs on to the cliff's foot, under the bridge
  const t = clamp((-q - 30) / 46, 0, 1);
  const inlet = Math.hypot(p - lerp(6, 18, t), q + 30 + 46 * t) - 12;
  const k = 12;
  const h = clamp(0.5 + (0.5 * (inlet - body)) / k, 0, 1);
  return lerp(inlet, body, h) - k * h * (1 - h) + wobble;
}

/** Low hills of the valley: [p, q, radius, height] */
const HILLS: readonly (readonly [number, number, number, number])[] = [
  [-86, -94, 78, 24],
  [-176, -60, 96, 36],
  [104, -132, 104, 40],
  [-24, -190, 120, 44],
  [184, -70, 96, 40],
  [170, 40, 84, 22],
  [-168, 56, 84, 24],
];

/** Levelled ground for what stands in the valley: [p, q, radius, skirt, height] */
export const VALLEY_PADS = {
  cabin: [-99, 36, 20, 16, 2.8],
  chapel: [-84, -92, 14, 26, 25],
  cliff: [38, -112, 42, 18, 0.4],
  pavilion: [88, -46, 13, 12, 3.6],
} as const satisfies Record<string, readonly [number, number, number, number, number]>;

function valleyFloor(u: number, v: number): number {
  const { p, q } = toValley(u, v);
  const shore = shoreAt(p, q);
  if (shore < 0) return Math.max(-5, shore * 0.4);
  let h = 0.5 + 2.2 * (1 - Math.exp(-shore / 9)) + 0.03 * Math.min(shore, 260);
  h += (0.25 + swell(u / 62 + 2.2, v / 62 + 9.4, 4)) * 8 * smoothstep(4, 50, shore);
  for (const [hp, hq, radius, height] of HILLS) {
    const r = Math.hypot(p - hp, q - hq) / radius;
    if (r < 1) h += height * (1 - r * r) ** 2 * smoothstep(0, 16, shore);
  }
  for (const [pp, pq, radius, skirt, height] of Object.values(VALLEY_PADS)) {
    const r = Math.hypot(p - pp, q - pq);
    if (r < radius + skirt) {
      h = lerp(h, height, (1 - smoothstep(radius, radius + skirt, r)) * smoothstep(0, 4, shore));
    }
  }
  return h;
}

const softMax = (a: number, b: number, k: number): number => {
  const h = clamp(0.5 + (0.5 * (a - b)) / k, 0, 1);
  return lerp(b, a, h) + k * h * (1 - h);
};

/**
 * Wooded hills about the stage, between it and the high range that stands behind them (a model,
 * `pass-range`): [degrees to the right of north from the climb, metres away, radius, height]
 */
const FOOTHILLS: readonly (readonly [number, number, number, number])[] = [
  [262, 470, 170, 58],
  [240, 520, 170, 74],
  [286, 540, 190, 82],
  [310, 460, 160, 54],
  [334, 540, 180, 78],
  [356, 470, 150, 56],
  [14, 560, 170, 76],
  [34, 640, 170, 84],
  [56, 730, 170, 70],
  [76, 740, 170, 78],
  [96, 690, 170, 88],
  [114, 560, 170, 80],
  [138, 470, 190, 92],
  [166, 440, 190, 86],
  [194, 440, 190, 90],
  [218, 470, 180, 84],
];
const HILL_TOPS = FOOTHILLS.map(([degrees, away, radius, height]) => {
  const a = (degrees * Math.PI) / 180;
  return {
    u: CLIMB_MIDDLE.u + Math.sin(a) * away,
    v: CLIMB_MIDDLE.v - Math.cos(a) * away,
    radius,
    height,
  };
});

/** The hills, and the ground at the high range's feet: that must not lie lower than the model ends */
function foothills(u: number, v: number): number {
  const away = Math.hypot(u - CLIMB_MIDDLE.u, v - CLIMB_MIDDLE.v);
  let h = lerp(6, 40, smoothstep(300, 640, away));
  // Bent out of line, so that they run on as ridges instead of standing as cones
  const wu = u + 34 * swell(u / 150 + 3.3, v / 150 + 8.2, 2);
  const wv = v + 34 * swell(u / 150 + 21.7, v / 150 + 1.9, 2);
  for (const hill of HILL_TOPS) {
    const r = Math.hypot(wu - hill.u, wv - hill.v) / hill.radius;
    if (r < 1.2) h = softMax(h, hill.height * Math.max(0, 1 - r * r) ** 1.2, 18);
  }
  const crest = crests(wu / 150 + 5.2, wv / 150 + 1.4, 4);
  const wear = worn(wu / 74 + 9.1, wv / 74 + 3.3, 4);
  // The valley with its lake is a floor of its own among them
  const { p, q } = toValley(u, v);
  const vale = 1 - smoothstep(140, 196, Math.hypot(p * 0.82, q + 30));
  return lerp(h * (0.8 + 0.42 * crest + 0.22 * wear), -60, vale);
}

/** The middle of the shoulder's top, and how it falls away */
const TOP = { u: 12, v: 121 } as const;

function shoulder(u: number, v: number): number {
  const west = u < TOP.u ? 0.42 : 1;
  // Behind the hut the snow slopes off gently: the run begins there
  const south = v > TOP.v ? 0.62 : 1;
  const r = Math.hypot((u - TOP.u) * west, (v - TOP.v) * south);
  // Steep where the road climbs, and running out toward the valley
  const steep = Math.hypot(r, 14) - 14;
  // Toward the lake it falls away under the road, so that one looks over it down on to the water
  const lakeward = smoothstep(-12, 60, u) * smoothstep(118, 40, v);
  return SUMMIT_HEIGHT - 0.4 - 0.6 * Math.min(steep, 104) -
    lerp(0.36, 0.56, lakeward) * Math.max(0, steep - 104) - 22 * lakeward * smoothstep(8, 90, u);
}

/**
 * The run behind the hut, told from its front door: the snow slopes off from the back door, and
 * beyond a hollow a broad white side lies across the way one looks, falling from the right down to
 * the left, so that through both doors one sees it with the sky over its edge
 */
const RUN = { from: 10, hollow: 52, deep: 10, tilt: 0.46, edge: 172, left: -24, right: 84 } as const;

/** Metres beyond a limit, set in softly over the first `k`: a slope bent there is a round ridge */
const past = (x: number, k: number): number => (x <= 0 ? 0 : (x * x) / (x + k));

function runHeight(right: number, on: number): number {
  const out = smoothstep(RUN.from, RUN.hollow, on);
  // Rising to the right up to a broad back, and down again behind it
  const aside = right - 1.9 * past(right - RUN.right + 14, 40);
  const side = RUN.tilt * aside * smoothstep(RUN.from + 6, RUN.hollow + 12, on);
  return SUMMIT_HEIGHT - 0.4 - RUN.deep * out + 0.05 * Math.max(0, on - RUN.hollow) + side -
    0.72 * past(on - RUN.edge + 6, 16) - 0.7 * past(RUN.left + 4 - right, 9) -
    // It starts no wider than the place behind the hut, and leaves the look down to the lake free
    0.75 * past(right - 7 - 1.5 * Math.max(0, on - 8), 16) -
    1.1 * Math.max(0, -right - 2 - 0.55 * Math.max(0, on - 10)) -
    2.4 * Math.max(0, RUN.from - on) + 1.6 * swell(right / 44 + 2.7, on / 44 + 4.1, 2) * out;
}

/** How much a place belongs to the smooth snow of the run, 0..1 */
export function onRun(u: number, v: number): number {
  const { right, on } = toDoor(u, v);
  return smoothstep(8, 24, on) * smoothstep(RUN.edge + 8, RUN.edge - 8, on) *
    smoothstep(RUN.left - 14, RUN.left, right) * smoothstep(RUN.right + 26, RUN.right + 6, right);
}

/** The land as it was before anybody built a road on it, without its small forms */
function bare(u: number, v: number): number {
  const { right, on } = toDoor(u, v);
  const hill = on < 6 || on > 260 ? shoulder(u, v) : softMax(shoulder(u, v), runHeight(right, on), 7);
  const near = softMax(hill, valleyFloor(u, v), 16);
  const far = Math.hypot(u - 90, v + 10);
  return far < 130 || onRun(u, v) > 0.98 ? near : softMax(near, foothills(u, v), 18);
}

/**
 * How much the land has to give for the road, in squares of a few metres: it is raised and lowered
 * in one broad swell, so that no stretch of the road stands on a dam or lies in a trench
 */
const GIVE = { minU: -110, minV: -50, step: 5, wide: 32, deep: 42, reach: 9.5 } as const;
let giveCache: Float32Array | null = null;

function givings(): Float32Array {
  if (giveCache) return giveCache;
  const { minU, minV, step, wide, deep, reach } = GIVE;
  const samples: [number, number, number][] = [];
  for (let s = 2; s <= OPEN_ROAD.length; s += 3) {
    const { x, y, z } = OPEN_ROAD.at(s);
    const { u, v } = toFrame(x, z);
    samples.push([u, v, y - bare(u, v)]);
  }
  const grid = new Float32Array(wide * deep);
  for (let j = 0; j < deep; j += 1) {
    for (let i = 0; i < wide; i += 1) {
      let sum = 0;
      let weight = 0.12;
      for (const [u, v, off] of samples) {
        const d2 = (minU + i * step - u) ** 2 + (minV + j * step - v) ** 2;
        if (d2 > 1600) continue;
        const w = Math.exp(-d2 / (2 * reach * reach));
        sum += w * off;
        weight += w;
      }
      grid[j * wide + i] = sum / weight;
    }
  }
  giveCache = grid;
  return grid;
}

function givenAt(u: number, v: number): number {
  const { minU, minV, step, wide, deep } = GIVE;
  const x = (u - minU) / step;
  const y = (v - minV) / step;
  if (x < 0 || y < 0 || x >= wide - 1 || y >= deep - 1) return 0;
  const grid = givings();
  const i = Math.floor(x);
  const j = Math.floor(y);
  const at = (a: number, b: number): number => grid[(j + b) * wide + i + a];
  const [fx, fy] = [x - i, y - j];
  return lerp(lerp(at(0, 0), at(1, 0), fx), lerp(at(0, 1), at(1, 1), fx), fy);
}

/** Boulders, ledges and hummocks: small near the road, none on the snow of the summit */
function smallForms(u: number, v: number, h: number, offRoad: number): number {
  const room = smoothstep(2.5, 15, offRoad) * (1 - onRun(u, v));
  const up = h - MOUTH_HEIGHT;
  const rocky = smoothstep(12, 32, up) * (1 - 0.7 * smoothstep(55, 65, up));
  const ledge = crests(u / 30 + 1.3, v / 30 + 6.2, 4) - 0.36;
  const hummock = swell(u / 13 + 4.4, v / 13 + 2.9, 3);
  return room * (ledge * (1.6 + 6.5 * rocky) + hummock * 1.1);
}

/** Over the tunnel the hill stands up as a spur of rock, flush with the face of its mouth */
const SPUR = { over: 6.6, wide: 4.6, skirt: 9 } as const;

/** The level place before and under the hut, and the tongue of snow that leads down behind it */
const hutAt = toFrame(HUT.at[0], HUT.at[2]);
const PAD = { radius: 11, skirt: 11, narrow: 1.5, height: SUMMIT_HEIGHT + 0.01 } as const;

/** What the road does to the ground beside it, in metres from its middle */
const CUT = {
  /** The bed lies so far under the road's surface */
  deep: 0.4,
  /** And only so far before the hut, where road and trodden snow are one level place */
  shallow: 0.16,
  /** On the side that falls away the ground is gone from here on: a wall stands there */
  edge: 1.7,
  foot: 3.1,
  /** Beyond the wall it drops so far at once, and has met the hill again there: one looks over it */
  drop: 5,
  dropped: 5.4,
  met: 11,
  /** On the side that rises the bank begins here and has caught up with the hill there */
  bank: 2.75,
  top: 7,
} as const;

export interface Ground {
  /** Height of the land, and how far the road is and how high it lies there */
  height: number;
  offRoad: number;
  roadHeight: number;
  /** Metres along the road at its nearest point */
  s: number;
}

const FAR: Omit<Ground, "height"> = { offRoad: 999, roadHeight: 0, s: 0 };

/** The box about the climb, in its own frame, beyond which the road is too far to matter */
const BOX = { minU: -84, maxU: 46, minV: -24, maxV: 134 } as const;

/** The land at a place of the mountain's frame, with the road cut in */
export function groundOf(u: number, v: number): Ground {
  const base = bare(u, v);
  if (u < BOX.minU || u > BOX.maxU || v < BOX.minV || v > BOX.maxV) {
    const given = givenAt(u, v);
    const height = base + given;
    return { ...FAR, height: height + smallForms(u, v, height, 999) * smoothstep(3, 14, height) };
  }
  const { x, z } = fromFrame(u, v);
  const near = OPEN_ROAD.nearest(x, z);
  // Behind the face of the tunnel's mouth the road is under the hill
  const hill = u > 0.2 && Math.abs(v) < SPUR.wide;
  const offRoad = hill ? 999 : near.distance;
  let h = base + givenAt(u, v);
  h += smallForms(u, v, h, offRoad);
  if (u > 0.2 && u < 34) {
    const crown = MOUTH_HEIGHT + SPUR.over + 1.4 * swell(u / 6 + 2.1, v / 6, 2);
    // At the mouth it falls off quickly, down behind the wing walls
    const skirt = SPUR.skirt * (0.3 + 0.7 * smoothstep(0, 9, u));
    const t = 1 - smoothstep(SPUR.wide, SPUR.wide + skirt, UNDER_HILL.nearest(x, z).distance);
    h = behindFront(v, u, MOUTH_HEIGHT, lerp(h, Math.max(h, crown), t));
  }
  const fromHut = Math.hypot(u - hutAt.u, v - hutAt.v);
  // To the north the place is narrow: there one looks down on the lake
  const onPad = Math.hypot(u - hutAt.u, (v - hutAt.v) * (v < hutAt.v ? PAD.narrow : 1));
  h = lerp(h, PAD.height, 1 - smoothstep(PAD.radius, PAD.radius + PAD.skirt, onPad));
  // Before the hut the snow is trodden level with the road, right up to its edge
  const trodden = 1 - smoothstep(12, 20, fromHut);
  const drop = smoothstep(CUT.edge, CUT.dropped, offRoad) * smoothstep(CUT.met, CUT.dropped + 1, offRoad);
  h -= CUT.drop * drop * smoothstep(0.1, 1.6, near.y - h) * (1 - trodden) * (1 - inHairpin(u, v, offRoad));
  const [bank, top] = [lerp(CUT.bank, 3.2, trodden), lerp(CUT.top, 4.4, trodden)];
  // And a few metres beyond it, before it falls away
  const shelf = near.y + 0.01 - 0.55 * Math.max(0, offRoad - 5.6);
  h = lerp(h, Math.max(h, shelf), trodden);
  // The bank along the road ends where the hill over the tunnel begins
  const inHill = smoothstep(FRONT.before, FRONT.behind, u) * smoothstep(14, 8, Math.hypot(u, v));
  const alongRoad = offRoad + 3 * inHill;
  if (offRoad < CUT.top) {
    const bed = near.y - lerp(CUT.deep, CUT.shallow, trodden);
    const falls = smoothstep(0.1, 0.9, near.y - h) * (1 - trodden);
    const low = lerp(bed, Math.min(h, near.y - 0.2), smoothstep(CUT.edge, CUT.foot, offRoad));
    const high = lerp(bed, Math.max(h, bed), smoothstep(bank, top, alongRoad));
    h = lerp(high, low, falls);
  }
  return { height: h, offRoad, roadHeight: near.y, s: near.s + TUNNEL_LENGTH };
}

/** Whether the tunnel's mouth opens in the land between two places, inside its front's stone */
export const atMouth = (u0: number, u1: number, v0: number, v1: number): boolean =>
  u0 < FRONT.behind - 0.01 && u1 > FRONT.before + 0.01 &&
  (v0 * v1 < 0 || Math.min(Math.abs(v0), Math.abs(v1)) < 2.4);

/** The land's height at a place of the world, for the camera and for what is set on it */
export function landHeight(x: number, z: number): number {
  const { u, v } = toFrame(x, z);
  return groundOf(u, v).height;
}

/** What a walker or the camera has under it: the road where there is one */
export function groundHeight(x: number, z: number): number {
  const { u, v } = toFrame(x, z);
  const { height, offRoad, roadHeight } = groundOf(u, v);
  return offRoad < ROAD_HALF_WIDTH + 0.7 ? Math.max(roadHeight, height) : height;
}

/** Snow of the run, 0..1: over its edge it goes on for a while, however steep it falls there */
export function runSnow(u: number, v: number): number {
  const { right, on } = toDoor(u, v);
  return smoothstep(4, 14, on) * smoothstep(290, 262, on) * smoothstep(-44, -34, right) *
    smoothstep(260, 220, right);
}

/** Share of snow that lies at a place, by its height, its slope and its own small weather */
export function snowAt(u: number, v: number, height: number, steep: number): number {
  const drift = 0.5 * swell(u / 14 + 7.7, v / 14 + 3.1, 3);
  const up = height - MOUTH_HEIGHT;
  const line = up + 26 * drift - 30 * steep;
  // Higher up only the steepest banks stay bare
  const whole = smoothstep(37, 49, up + 14 * drift - 3 * Math.max(0, steep - 0.3));
  const patch = 0.5 + 0.5 * swell(u / 9 + 1.9, v / 9 + 8.3, 2) + 0.2 * smoothstep(23, 43, up);
  return Math.max(whole, runSnow(u, v), smoothstep(18, 25, line) * smoothstep(0.54, 0.6, patch));
}

export type { Flat };
export { MOUTH_HEIGHT };

/** How thickly trees stand at a place, 0..1: in stands, up to the tree line, not on the rock */
export function forestAt(u: number, v: number, height: number, steep: number): number {
  const line = smoothstep(30, 8, height - MOUTH_HEIGHT + 12 * swell(u / 19 + 3.7, v / 19, 2));
  const soil = smoothstep(0.42, 0.28, steep) * smoothstep(1.6, 4, height);
  const { p, q } = toValley(u, v);
  // The valley keeps its meadows: the wood stands about them
  const about = Math.hypot(p * 0.8, q);
  const open = 1 - 0.8 * smoothstep(165, 112, about);
  const stand = 0.5 + 0.5 * swell(u / 42 + 5.5, v / 42 + 1.3, 3);
  return line * soil * open * smoothstep(0.36, 0.56, stand);
}

/**
 * What stands on the slope behind the summit hut, to be seen through its two doors and from the
 * level place beside it: the run with its poles and the tracks in it, a chairlift up its side, and
 * a few people on their way down. Nothing of it moves. It is set out from the hut's front door
 * (`fromDoor` in `way.ts`: metres to the right, metres on) and drawn somewhat larger than life, as
 * far things are in the valley below.
 */
import type { BufferGeometry, Matrix4 } from "three";
import { Geo, MAT, SURFACE, composeMatrix } from "../kit";
import type { Vec3 } from "../kit";
import { lerp } from "../noise";
import { C, rgb } from "../palette";
import type { RGB } from "../palette";
import { FRAME } from "./below";
import { groundOf } from "./land";
import { sheetOf, together } from "./sheet";
import type { Corner } from "./sheet";
import { doorYaw, fromDoor } from "./way";

type Spot = readonly [right: number, on: number];

const heightAt = ([right, on]: Spot): number => {
  const { u, v } = fromDoor(right, on);
  return groundOf(u, v).height;
};
const placeAt = (spot: Spot, over = 0): Vec3 => {
  const { u, v } = fromDoor(...spot);
  return [u, heightAt(spot) + over, v];
};

/** The middle of the run from its top down, past the hut's back and out of sight on the left */
const RUN_LINE: readonly Spot[] = [
  [92, 158], [66, 146], [40, 128], [20, 112], [4, 98], [-10, 80], [-28, 62],
];
/** Half its width */
const HALF_WIDE = 10;

/** So far down the run, 0..1, and so many metres to its left, with the way it leads there */
function onLine(t: number, left = 0): { spot: Spot; way: Spot } {
  const x = Math.min(Math.max(t, 0), 0.9999) * (RUN_LINE.length - 1);
  const n = Math.floor(x);
  const [a, b, c, d] = [-1, 0, 1, 2].map((k) => RUN_LINE[Math.min(RUN_LINE.length - 1, Math.max(0, n + k))]);
  const f = x - n;
  const along = (i: 0 | 1): number =>
    0.5 * (2 * b[i] + (c[i] - a[i]) * f + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * f * f +
      (3 * b[i] - a[i] - 3 * c[i] + d[i]) * f ** 3);
  const slope = (i: 0 | 1): number =>
    0.5 * (c[i] - a[i] + 2 * (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * f +
      3 * (3 * b[i] - a[i] - 3 * c[i] + d[i]) * f * f);
  const [dr, dn] = [slope(0), slope(1)];
  const long = Math.hypot(dr, dn);
  const way: Spot = [dr / long, dn / long];
  return { spot: [along(0) + way[1] * left, along(1) - way[0] * left], way };
}

const TRACK = rgb("#cdd8f2");
const POLE = rgb("#d8583a");

/** A pair of long curves somebody has drawn into the snow */
function track(phase: number, wide: number, turns: number, from: number, to: number): BufferGeometry {
  const rows: Corner[][] = [];
  const count = 90;
  for (let i = 0; i <= count; i += 1) {
    const t = lerp(from, to, i / count);
    const middle = onLine(t, wide * Math.sin(phase + t * turns * Math.PI * 2));
    const ahead = onLine(t + 0.004, wide * Math.sin(phase + (t + 0.004) * turns * Math.PI * 2));
    const [dr, dn] = [ahead.spot[0] - middle.spot[0], ahead.spot[1] - middle.spot[1]];
    const long = Math.hypot(dr, dn) || 1;
    // Pressed deeper where it turns
    const half = 0.1 + 0.16 * Math.abs(Math.sin(phase + t * turns * Math.PI * 2));
    rows.push(
      [-half, half].map((aside): Corner => ({
        at: placeAt([middle.spot[0] + (dn / long) * aside, middle.spot[1] - (dr / long) * aside], 0.24),
        color: TRACK,
        mat: MAT.snow,
        surface: SURFACE.plain,
      }))
    );
  }
  return sheetOf(rows, { flip: true });
}

interface Skier {
  /** How far down the run, 0..1, and metres to its left */
  t: number;
  left: number;
  /** Radians off the straight way down */
  turn: number;
  jacket: RGB;
  legs: RGB;
}

const SKIERS: readonly Skier[] = [
  { t: 0.63, left: -1.5, turn: 0.5, jacket: rgb("#e2523f"), legs: rgb("#3e4c84") },
  { t: 0.71, left: 3, turn: -0.6, jacket: rgb("#e8913c"), legs: rgb("#4a4a66") },
  { t: 0.44, left: -5, turn: -0.5, jacket: rgb("#4f86d6"), legs: rgb("#2f3f6e") },
  { t: 0.3, left: 3, turn: 0.6, jacket: rgb("#b6a2ff"), legs: rgb("#3b2f6b") },
  { t: 0.17, left: -3, turn: -0.4, jacket: rgb("#f2c230"), legs: rgb("#7a4a3a") },
];

/** Someone on skis, knees bent and hands before them, looking along -z; the snow is at y = 0 */
function skier(geo: Geo, jacket: RGB, legs: RGB): void {
  const cloth = { mat: MAT.cloth, surface: SURFACE.plain, seg: 6 } as const;
  for (const side of [-1, 1]) {
    geo.box(0.11, 0.04, 1.75, { at: [side * 0.15, 0.04, -0.1], color: rgb("#3c4270"), mat: MAT.hard });
    geo.bar([side * 0.15, 0.08, 0], [side * 0.14, 0.46, -0.16], 0.075, { ...cloth, color: legs });
    geo.bar([side * 0.14, 0.44, -0.16], [side * 0.1, 0.84, 0.08], 0.095, { ...cloth, color: legs });
    geo.bar([side * 0.2, 1.24, -0.12], [side * 0.36, 0.94, -0.38], 0.06, { ...cloth, color: jacket });
    geo.bar([side * 0.36, 0.98, -0.4], [side * 0.48, 0.06, 0.16], 0.016, {
      color: rgb("#6a6a7c"), mat: MAT.hard, seg: 4,
    });
  }
  geo.bar([0, 0.78, 0.1], [0, 1.32, -0.14], 0.17, { ...cloth, rb: 0.2, color: jacket });
  geo.ball(0.15, { at: [0, 1.53, -0.2], color: C.white, mat: MAT.hard, surface: SURFACE.plain, detail: 2, smooth: true });
}

/** How much larger than life people and lift are drawn */
const LARGER = 1.5;

/** The lift's line up the side, seen from the hut from left to right */
const LIFT_FROM: Spot = [-22, 116];
const LIFT_TO: Spot = [86, 146];
const LIFT_SCALE = 1.25;
/** Height of the ropes over a tower's foot, and how far they hang out to either side */
const ROPE = { high: 9 * LIFT_SCALE, aside: 1.7 * LIFT_SCALE } as const;
const TOWERS = 5;

const liftWay: Spot = [LIFT_TO[0] - LIFT_FROM[0], LIFT_TO[1] - LIFT_FROM[1]];
const liftLong = Math.hypot(...liftWay);
const liftYaw = doorYaw(...liftWay);
const onLift = (t: number, aside = 0): Spot => [
  LIFT_FROM[0] + liftWay[0] * t - (liftWay[1] / liftLong) * aside,
  LIFT_FROM[1] + liftWay[1] * t + (liftWay[0] / liftLong) * aside,
];
const towerAt = (n: number): number => (n + 0.35) / TOWERS;

/** Where the rope runs: from tower to tower, with a little sag between */
function ropeAt(t: number, aside: number): Vec3 {
  const x = Math.min(Math.max(t * TOWERS - 0.35, 0), TOWERS - 1.001);
  const n = Math.floor(x);
  const [a, b] = [towerAt(n), towerAt(n + 1)].map((at) => heightAt(onLift(at)) + ROPE.high);
  const { u, v } = fromDoor(...onLift(t, aside));
  const f = t * TOWERS - 0.35 - n;
  return [u, lerp(a, b, f) - 0.9 * Math.max(0, 4 * f * (1 - f)), v];
}

/** Every tower of the lift */
export const liftTowers = (): Matrix4[] =>
  Array.from({ length: TOWERS }, (_, n) =>
    FRAME.clone().multiply(
      composeMatrix({ at: placeAt(onLift(towerAt(n)), -0.2), rot: [0, liftYaw, 0], scale: LIFT_SCALE })
    )
  );

/** And its chairs: those that go up on one rope, those that come down on the other */
export function liftChairs(): Matrix4[] {
  const chairs: Matrix4[] = [];
  for (const side of [1, -1]) {
    for (let t = side > 0 ? 0.1 : 0.16; t < 0.88; t += 0.125) {
      chairs.push(
        FRAME.clone().multiply(
          composeMatrix({
            at: ropeAt(t, side * ROPE.aside),
            rot: [0, liftYaw + (side > 0 ? 0 : Math.PI), 0],
            scale: LIFT_SCALE * 1.15,
          })
        )
      );
    }
  }
  return chairs;
}

/** The lift's two houses: boards on a footing, snow on the roof, and the wheel the rope runs round */
function station(geo: Geo, t: number): void {
  geo.group({ at: placeAt(onLift(t), -0.4), rot: [0, liftYaw, 0], scale: LIFT_SCALE }, () => {
    geo.box(6.4, 1.2, 7.6, { at: [0, 0.4, 0], color: C.stone, mat: MAT.rock, surface: SURFACE.masonry });
    geo.box(5.8, 3.6, 7, { at: [0, 2.7, 0], color: C.woodDark, mat: MAT.wood, surface: SURFACE.plank });
    geo.box(3.6, 2.4, 7.1, { at: [0, 2.2, 0], color: rgb("#5b4a55"), mat: MAT.wood, surface: SURFACE.plain });
    geo.prism([[-4, 4.3], [4, 4.3], [0, 6.1]], 8.2, { color: C.wood, mat: MAT.wood, surface: SURFACE.plank });
    geo.prism([[-4.3, 4.55], [4.3, 4.55], [0.5, 6.75], [-0.5, 6.75]], 8.8, { color: C.snow, mat: MAT.snow, surface: SURFACE.snow });
  });
}

/** All that is made here: poles, tracks, ropes, houses and people, in the mountain's frame */
export function buildRun(small: boolean): BufferGeometry {
  const geo = new Geo();
  for (let t = 0.02; t < 0.99; t += 0.075) {
    for (const side of [-1, 1]) {
      const at = placeAt(onLine(t, side * HALF_WIDE).spot, 1);
      geo.cyl(0.075, 0.085, 2.6, { at, color: POLE, mat: MAT.wood, surface: SURFACE.plain, seg: 5 });
      geo.ball(0.17, { at: [at[0], at[1] + 1.35, at[2]], color: C.white, mat: MAT.hard, surface: SURFACE.plain, detail: 0 });
    }
  }
  const steps = small ? 14 : 40;
  for (const side of [-1, 1]) {
    const line = Array.from({ length: steps + 1 }, (_, i) => ropeAt(lerp(-0.03, 0.96, i / steps), side * ROPE.aside));
    geo.tube(line, 0.055, { color: C.wire, mat: MAT.hard, surface: SURFACE.plain, seg: steps, radial: 4, straight: true });
  }
  station(geo, -0.03);
  station(geo, 0.98);
  for (const { t, left, turn, jacket, legs } of SKIERS) {
    const { spot, way } = onLine(t, left);
    const down = Math.atan2(heightAt(spot) - heightAt([spot[0] + way[0], spot[1] + way[1]]), 1);
    geo.group({ at: placeAt(spot, 0.12), rot: [0, doorYaw(...way) + turn, 0], scale: LARGER }, () => {
      geo.group({ rot: [-down * Math.cos(turn), 0, 0] }, () => skier(geo, jacket, legs));
    });
  }
  const tracks = [
    track(0.4, 6, 4.5, 0.04, 0.96),
    track(2.6, 4.4, 5.5, 0.1, 0.99),
    ...(small ? [] : [track(4.1, 7, 3.6, 0.22, 0.93)]),
  ];
  return together([geo.build(), ...tracks]);
}

/** Spruces under snow along the run and on the edge over it: [metres right, metres on, scale] */
export const RUN_TREES: readonly (readonly [number, number, number])[] = [
  [30, 96, 1.2], [36, 102, 0.9], [44, 104, 1.3], [25, 90, 0.8], [52, 112, 1], [64, 118, 1.25],
  [10, 164, 1.3], [18, 170, 1], [2, 160, 0.9], [30, 172, 1.2], [-14, 150, 1.1], [-20, 142, 0.85],
  [58, 176, 1.1], [70, 180, 1.3], [96, 128, 1.2], [104, 138, 1], [90, 116, 0.9], [-26, 100, 0.8],
];


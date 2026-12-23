/**
 * What the picture needs to know about where the eye is: in the valley, near the tunnel at the
 * pass, or on the mountain. Each has its own lamps and its own stretch of shadows, and on the
 * mountain the light comes from another side of the compass, so that the slope, the road and the
 * valley at one's feet all lie in the sun. The hour, the colours and the sun in the sky are the
 * valley's own.
 */
import type { Vec3 } from "../camera";
import type { Light } from "../daylight";
import type { Shrine } from "../layout";
import { C, rgb } from "../palette";
import type { Lamp } from "../render/light";
import { SHRINE_BELOW, lakeMiddle, placeOf, PIECES } from "./below";
import { lampPlaces } from "./bore";
import { atHut } from "./stage";
import { MOUTH_HEIGHT, OVER, fromFrame, isBeyond, turnFrame } from "./way";

export type Side = "valley" | "pass" | "beyond";

/** North of here the valley's road has turned the corner to the pass: from now on the knoll is seen */
const CORNER = -119;

export const sideOf = ([x, , z]: Vec3): Side =>
  isBeyond(x) ? "beyond" : z < CORNER ? "pass" : "valley";

/** How far the light is turned to the right on the mountain, in radians, as its frame lies */
const SUN_TURN = 1.12 + turnFrame(0);
/** And how much higher it stands: up here the day is brighter */
const SUN_LIFT = 1.3;

export function lightOn(side: Side, light: Light): Light {
  if (side !== "beyond") return light;
  const [x, y, z] = light.sunDir;
  const [s, c] = [Math.sin(SUN_TURN), Math.cos(SUN_TURN)];
  return { ...light, sunDir: [x * c - z * s, y * SUN_LIFT, x * s + z * c] };
}

/** A lamp under the hill burns by day as well: its halo is told from two on */
const ALWAYS = 2;

const boreLamps = (over: Vec3): Lamp[] =>
  lampPlaces().map(([x, y, z]) => ({
    at: [x + over[0], y + over[1], z + over[2]],
    reach: 9.5,
    color: C.lampWarm,
    strength: 1.25,
    halo: ALWAYS + 0.12,
  }));

/** The tunnel's lamps burn once one is on the way to it */
export const PASS_LAMPS: readonly Lamp[] = boreLamps([0, 0, 0]);

const below = (model: string, local: Vec3): Vec3 => {
  const piece = PIECES.find((one) => one.model === model);
  if (!piece) return [0, -100, 0];
  const e = placeOf(piece).elements;
  const [x, y, z] = local;
  return [
    e[0] * x + e[4] * y + e[8] * z + e[12],
    e[1] * x + e[5] * y + e[9] * z + e[13],
    e[2] * x + e[6] * y + e[10] * z + e[14],
  ];
};

/** On the mountain: three in the valley, whose light lies on the lake, the hut's, the tunnel's */
export const BEYOND_LAMPS: readonly Lamp[] = [
  { at: below("cabin-house", [0, 2.2, 6.4]), reach: 34, color: C.lampWarm, strength: 1.5, halo: 0.5 },
  { at: below("pavilion", [0, 2.6, 0]), reach: 32, color: C.lampGold, strength: 1.4, halo: 0.45 },
  { at: below("chapel", [0, 3, 7]), reach: 30, color: C.lampWarm, strength: 1.1, halo: 0.3 },
  { at: atHut([0, 2.2, -2.4]), reach: 11, color: rgb("#ffb765"), strength: 1.35, halo: 0.34 },
  { at: atHut([-3.4, 1.7, 0.7]), reach: 6, color: C.lampWarm, strength: 0.9, halo: 0.22 },
  ...boreLamps(OVER),
];

export interface Cover {
  centre: Vec3;
  /** Metres from the centre to the edge of the picture */
  radius: number;
}

const inFrame = (u: number, y: number, v: number): Vec3 => {
  const { x, z } = fromFrame(u, v);
  return [x, y, z];
};

/** What the shadow pictures cover on the mountain: the valley below, the climb, the summit */
export const BEYOND_COVERS: Readonly<Record<"close" | "wide" | "fine", Cover>> = {
  close: { centre: lakeMiddle(), radius: 206 },
  wide: { centre: inFrame(-12, MOUTH_HEIGHT + 32, 56), radius: 104 },
  fine: { centre: atHut([0, 0, 0]), radius: 21 },
};

export const BEYOND_SHRINE: Shrine = SHRINE_BELOW;

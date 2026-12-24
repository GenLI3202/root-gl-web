/**
 * The way from the valley's pass to the summit, as pure functions: a short tunnel, and beyond it
 * a road of its own up the mountain. The mountain is another stage. It lies two kilometres west of
 * the valley and higher up, so that neither is ever in the other's picture, and both have the
 * same tunnel: in its middle, where nothing of the outside is to be seen from either end, one is
 * carried over by a plain shift, without a turn.
 *
 * World coordinates as everywhere: x east, y up, z south. A heading is 0 to the north (-z) and
 * grows to the right. The mountain is laid out in a frame of its own, `u` and `v`, whose origin is
 * the tunnel's far mouth and whose west is the way one comes out of it.
 */
import type { Vec3 } from "../camera";
import { lerp, smoothstep } from "../noise";
import { ROAD_HALF_WIDTH, roadPath } from "../terrain";
import type { RoadPoint } from "../terrain";
import { Track } from "./track";
import type { TrackSpot } from "./track";

export interface Flat {
  x: number;
  z: number;
}

/**
 * From a place in the valley's tunnel to the same place in the mountain's. The paper's grain
 * repeats after 1 / 0.043 m along the ground and 1 / 0.061 m upward: whole numbers of both, so
 * that not one stroke on the tunnel's wall changes
 */
export const OVER: Vec3 = [-2000, 3 / 0.061, 0];

/** Whether a place is on the mountain's stage rather than in the valley */
export const isBeyond = (x: number): boolean => x < OVER[0] / 2;

/** Metres between two samples of the way */
const STEP = 0.8;

const ahead = (heading: number): Flat => ({ x: Math.sin(heading), z: -Math.cos(heading) });
const headingOf = (from: Flat, to: Flat): number => Math.atan2(to.x - from.x, from.z - to.z);

/** The tunnel: half its width inside, how high its walls stand upright, and its crown */
export const BORE = { half: 2.3, upright: 2, crown: 4.3 } as const;
/** It turns to the left all the way on one circle; a straight piece at either mouth */
const TURN_RADIUS = 14;
const MOUTH = 1.5;
export const TUNNEL_LENGTH = 46;
/** Metres of open road between the end of the valley's road and the tunnel's mouth */
export const FORECOURT = 2;

const roadEnd = roadPath()[roadPath().length - 1];
const roadBefore = roadPath()[roadPath().length - 2];
const intoHill = headingOf(roadBefore, roadEnd);

/** Where something stands: the middle of its foot, and which way it faces as a heading */
export interface Post {
  at: Vec3;
  heading: number;
}

/** The mouth in the valley; it faces whoever comes up the road */
export const NEAR_MOUTH: Post = {
  at: [
    roadEnd.x + ahead(intoHill).x * FORECOURT,
    roadEnd.y,
    roadEnd.z + ahead(intoHill).z * FORECOURT,
  ],
  heading: intoHill + Math.PI,
};

/** Metres to the right of the way in, and past the mouth's face, of a place in the valley */
export function fromMouth(x: number, z: number): { aside: number; depth: number } {
  const [dx, dz] = [x - NEAR_MOUTH.at[0], z - NEAR_MOUTH.at[2]];
  const into = NEAR_MOUTH.heading + Math.PI;
  const [s, c] = [Math.sin(into), Math.cos(into)];
  return { aside: dx * c + dz * s, depth: dx * s - dz * c };
}

/**
 * The stone front of either mouth is a wall from its face on to this far in. The ground before it
 * ends inside the stone, and the hill behind it begins there
 */
export const FRONT = { before: 0.1, behind: 0.55 } as const;

/**
 * How high over the road the hill lies right behind the front, so far to one side of the middle: a
 * little lower than the steps the front goes down in, and further out than the wing walls
 */
export const browAt = (aside: number): number => 5.7 - 1.35 * Math.max(0, Math.abs(aside) - 2.2);

/**
 * The hill's height `depth` metres past the face of a mouth, where it would be `hill` without it:
 * it comes down to the front's back, and to either side it meets the slope as that is
 */
export function behindFront(aside: number, depth: number, floor: number, hill: number): number {
  const brow = floor + browAt(aside);
  const low = lerp(brow, Math.max(brow, hill), smoothstep(4.4, 7.5, Math.abs(aside)));
  return lerp(low, hill, smoothstep(FRONT.behind, 6.5, depth));
}

const arcStart = {
  x: NEAR_MOUTH.at[0] + ahead(intoHill).x * MOUTH,
  z: NEAR_MOUTH.at[2] + ahead(intoHill).z * MOUTH,
};
const toCentre = ahead(intoHill - Math.PI / 2);
/** The middle of the circle the tunnel runs on, in the valley */
export const BORE_CENTRE: Flat = {
  x: arcStart.x + toCentre.x * TURN_RADIUS,
  z: arcStart.z + toCentre.z * TURN_RADIUS,
};
const swept = (TUNNEL_LENGTH - 2 * MOUTH) / TURN_RADIUS;
const outOfHill = intoHill - swept;

/** A place `s` metres into the tunnel, in the valley's coordinates */
export function inTunnel(s: number): Flat & { heading: number } {
  if (s <= MOUTH) {
    const dir = ahead(intoHill);
    return {
      x: NEAR_MOUTH.at[0] + dir.x * s,
      z: NEAR_MOUTH.at[2] + dir.z * s,
      heading: intoHill,
    };
  }
  const turned = Math.min((s - MOUTH) / TURN_RADIUS, swept);
  const heading = intoHill - turned;
  const out = ahead(heading + Math.PI / 2);
  const past = Math.max(0, s - (TUNNEL_LENGTH - MOUTH));
  const dir = ahead(heading);
  return {
    x: BORE_CENTRE.x + out.x * TURN_RADIUS + dir.x * past,
    z: BORE_CENTRE.z + out.z * TURN_RADIUS + dir.z * past,
    heading,
  };
}

const mouthInValley = inTunnel(TUNNEL_LENGTH);

/** The mouth on the mountain; it faces the way one comes out */
export const FAR_MOUTH: Post = {
  at: [mouthInValley.x + OVER[0], roadEnd.y + OVER[1], mouthInValley.z + OVER[2]],
  heading: outOfHill,
};

/** Lamps hang so far apart in the tunnel, the first and the last this far from its middle */
export const LAMP_GAP = 7;
const LAMP_ROW = [-2, -1, 0, 1, 2] as const;
/** Metres into the tunnel at which each lamp hangs */
export const LAMPS_AT: readonly number[] = LAMP_ROW.map((n) => TUNNEL_LENGTH / 2 + n * LAMP_GAP);
/**
 * Metres into the tunnel at which one is carried from one stage to the other: a little past the
 * middle, and as far before it on the way back, so that nobody flutters. The daylight that falls
 * in at the other mouth has not come round the bend yet
 */
export const CARRIED_AT = TUNNEL_LENGTH / 2 + 1.5;

/** Turning the mountain's own frame into the world: its west is the way out of the tunnel */
const FRAME_TURN = outOfHill + Math.PI / 2;
const cos = Math.cos(FRAME_TURN);
const sin = Math.sin(FRAME_TURN);

/** A place of the mountain's frame in the world, and back */
export const fromFrame = (u: number, v: number): Flat => ({
  x: FAR_MOUTH.at[0] + u * cos - v * sin,
  z: FAR_MOUTH.at[2] + u * sin + v * cos,
});
export const toFrame = (x: number, z: number): { u: number; v: number } => {
  const dx = x - FAR_MOUTH.at[0];
  const dz = z - FAR_MOUTH.at[2];
  return { u: dx * cos + dz * sin, v: -dx * sin + dz * cos };
};
/** A heading of the mountain's frame in the world */
export const turnFrame = (heading: number): number => heading + FRAME_TURN;

/** A bend: the middle of its circle in the mountain's frame, its radius, and its side (1 right) */
type Bend = readonly [u: number, v: number, radius: number, side: 1 | -1];

/** Five hairpins and a last easy bend to the hut; between two of them the road runs straight */
const BENDS: readonly Bend[] = [
  [-58, 9, 8.5, -1],
  [-16, 33, 8, 1],
  [-52, 55, 8.5, -1],
  [6, 77, 8, 1],
  [-40, 99, 8.5, -1],
  [2, 128, 24, 1],
];
/** How many of them are hairpins: each has its milestone */
export const HAIRPINS = 5;

/**
 * How near a place is to the inner side of a hairpin, 0..1: there the leg above and the leg below
 * lie so close that the ground between them has only just room to get from one to the other
 */
export function inHairpin(u: number, v: number, offRoad: number): number {
  let most = 0;
  for (const [bu, bv, radius] of BENDS.slice(0, HAIRPINS)) {
    const away = Math.hypot(u - bu, v - bv);
    // On the outer side of the bend the road is as near as its circle
    if (away > radius && Math.abs(away - radius - offRoad) < 0.6) continue;
    most = Math.max(most, 1 - smoothstep(radius + 8, radius + 24, away));
  }
  return most;
}
/** Where the road ends, on the level place before the hut */
const LAST = { u: 14, v: 105.5 } as const;

/** Metres above the lake at which one comes out of the tunnel, and those of the summit */
export const MOUTH_HEIGHT = FAR_MOUTH.at[1];
export const CLIMB = 70;
export const SUMMIT_HEIGHT = MOUTH_HEIGHT + CLIMB;

/** How steep a bend is, as a share of the straights; the ends of the climb set in gently */
const BEND_EASE = 0.62;
const SETS_IN = 10;
const LEVELS_OUT = 26;
/** The last metres before the hut are level */
const LEVEL = 9;

interface Trace extends Flat {
  /** 1 in a bend, 0 on a straight */
  bent: number;
  /** Which bend, or -1 */
  bend: number;
}

/** The centre line in the mountain's frame: round each bend in turn and straight on to the next */
function trace(): Trace[] {
  const line: Trace[] = [{ x: 0, z: 0, bent: 0, bend: -1 }];
  const all: Bend[] = [[0, 0, 0, -1], ...BENDS, [LAST.u, LAST.v, 0, 1]];
  let heading = -Math.PI / 2;
  for (let i = 0; i < all.length - 1; i += 1) {
    const [ax, az, ar, as] = all[i];
    const [bx, bz, br, bs] = all[i + 1];
    // The straight that leaves this circle and meets the next, both on their own side
    const span = Math.hypot(bx - ax, bz - az);
    const alpha = Math.asin((as * ar - bs * br) / span);
    const out = headingOf({ x: ax, z: az }, { x: bx, z: bz }) + alpha;
    if (ar > 0) {
      let turn = (out - heading) * as;
      while (turn < 0) turn += Math.PI * 2;
      while (turn >= Math.PI * 2) turn -= Math.PI * 2;
      const steps = Math.max(1, Math.round((turn * ar) / STEP));
      for (let j = 1; j <= steps; j += 1) {
        const side = ahead(heading + (as * turn * j) / steps - (as * Math.PI) / 2);
        line.push({
          x: ax + side.x * ar,
          z: az + side.z * ar,
          bent: ar < 12 ? 1 : 0.3,
          bend: i - 1,
        });
      }
    }
    heading = out;
    const from = ahead(out - (as * Math.PI) / 2);
    const to = ahead(out - (bs * Math.PI) / 2);
    const [sx, sz] = [ax + from.x * ar, az + from.z * ar];
    const [ex, ez] = [bx + to.x * br, bz + to.z * br];
    const steps = Math.max(1, Math.round(Math.hypot(ex - sx, ez - sz) / STEP));
    for (let j = 1; j <= steps; j += 1) {
      const t = j / steps;
      line.push({ x: lerp(sx, ex, t), z: lerp(sz, ez, t), bent: 0, bend: -1 });
    }
  }
  return line;
}

interface Climb {
  points: RoadPoint[];
  /** Metres along the road at the middle of each hairpin */
  bends: number[];
}

/** The road up the mountain in world coordinates; `s` counts from the tunnel's far mouth */
function climb(): Climb {
  const line = trace();
  const s = line.map(() => 0);
  for (let i = 1; i < line.length; i += 1) {
    s[i] = s[i - 1] + Math.hypot(line[i].x - line[i - 1].x, line[i].z - line[i - 1].z);
  }
  const total = s[s.length - 1];
  // Whether it bends, taken over a few metres either way: the slope eases before the wheel turns
  const reach = Math.round(6 / STEP);
  const slope = line.map((_, i) => {
    let bent = 0;
    let count = 0;
    for (let j = Math.max(0, i - reach); j <= Math.min(line.length - 1, i + reach); j += 1) {
      bent += line[j].bent;
      count += 1;
    }
    return lerp(1, BEND_EASE, bent / count) * lerp(0.12, 1, smoothstep(0, SETS_IN, s[i])) *
      smoothstep(LEVEL, LEVEL + LEVELS_OUT, total - s[i]);
  });
  const rise = slope.map(() => 0);
  for (let i = 1; i < line.length; i += 1) {
    rise[i] = rise[i - 1] + ((slope[i] + slope[i - 1]) / 2) * (s[i] - s[i - 1]);
  }
  const scale = CLIMB / rise[rise.length - 1];
  const points = line.map(({ x: u, z: v }, i) => ({
    ...fromFrame(u, v),
    y: MOUTH_HEIGHT + rise[i] * scale,
    s: s[i],
  }));
  const bends = Array.from({ length: HAIRPINS }, (_, n) => {
    const own = line.flatMap(({ bend }, i) => (bend === n ? [s[i]] : []));
    return (own[0] + own[own.length - 1]) / 2;
  });
  return { points, bends };
}

const built = climb();

const tunnelPoints = (from: number, to: number, over: Vec3): RoadPoint[] => {
  const count = Math.round((to - from) / STEP);
  return Array.from({ length: count + 1 }, (_, i) => {
    const s = lerp(from, to, i / count);
    const { x, z } = inTunnel(s);
    return { x: x + over[0], y: roadEnd.y + over[1], z: z + over[2], s };
  });
};

const joined = (parts: readonly (readonly RoadPoint[])[]): RoadPoint[] => {
  const points: RoadPoint[] = [];
  for (const part of parts) {
    const last = points[points.length - 1];
    const own = last && Math.hypot(part[0].x - last.x, part[0].z - last.z) < 1e-6 ? 1 : 0;
    for (const point of part.slice(own)) {
      const before = points[points.length - 1];
      const s = before ? before.s + Math.hypot(point.x - before.x, point.z - before.z) : 0;
      points.push({ x: point.x, y: point.y, z: point.z, s });
    }
  }
  return points;
};

/** The valley's road with its tunnel, as far as the bore goes there */
export const VALLEY_WAY = new Track(joined([roadPath(), tunnelPoints(0, TUNNEL_LENGTH, [0, 0, 0])]));
/** Metres along it at which the tunnel's mouth is passed */
export const MOUTH_AT = VALLEY_WAY.length - TUNNEL_LENGTH;

/** The mountain's road: through the same tunnel, and up to the hut */
export const CLIMB_WAY = new Track(joined([tunnelPoints(0, TUNNEL_LENGTH, OVER), built.points]));

/** The part of it under the open sky, for the ground; its metres count from the far mouth */
export const OPEN_ROAD = new Track(built.points);
/** And the part under the hill */
export const UNDER_HILL = new Track(joined([tunnelPoints(0, TUNNEL_LENGTH, OVER)]));

/** Metres along the mountain's road at the middle of each hairpin, first to last */
export const HAIRPINS_AT: readonly number[] = built.bends.map((s) => s + TUNNEL_LENGTH);

export type { TrackSpot };
export { ROAD_HALF_WIDTH };

const roadLast = CLIMB_WAY.at(CLIMB_WAY.length);

/** Between the end of the road and the hut's doorstep, in metres */
const DOORSTEP = 6.4;

/** The hut on the summit: the middle of its front doorway; it faces whoever comes up the road */
export const HUT: Post = {
  at: [
    roadLast.x + roadLast.dirX * DOORSTEP,
    roadLast.y + 0.12,
    roadLast.z + roadLast.dirZ * DOORSTEP,
  ],
  heading: Math.atan2(roadLast.dirX, -roadLast.dirZ) + Math.PI,
};

const hutAt = toFrame(HUT.at[0], HUT.at[2]);
/** The heading of whoever walks in at the hut's front door and out at its back, in the frame */
const through = HUT.heading + Math.PI - FRAME_TURN;
const inward = { u: Math.sin(through), v: -Math.cos(through) };

/** A place told from the hut's front door: metres to the right and metres on, through the hut */
export const fromDoor = (right: number, on: number): { u: number; v: number } => ({
  u: hutAt.u - inward.v * right + inward.u * on,
  v: hutAt.v + inward.u * right + inward.v * on,
});
export const toDoor = (u: number, v: number): { right: number; on: number } => {
  const [du, dv] = [u - hutAt.u, v - hutAt.v];
  return { right: -du * inward.v + dv * inward.u, on: du * inward.u + dv * inward.v };
};
/** A yaw in the frame for what looks along a way told from the door */
export const doorYaw = (right: number, on: number): number => {
  const [du, dv] = [-inward.v * right + inward.u * on, inward.u * right + inward.v * on];
  return Math.atan2(-du, -dv);
};

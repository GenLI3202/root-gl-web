/**
 * The mountain as a stage for whoever walks or rides: its road, its ground, its doors, and the
 * tunnel that joins it to the valley. The shapes are those of the valley's own stage, so that one
 * and the same walker goes over both. Plain numbers, no three.js; what is seen and stood on is
 * built in `scene.ts`.
 *
 * A heading is 0 to the north (-z) and grows to the right.
 */
import type { Vec3 } from "../camera";
import {
  BORE,
  BORE_CENTRE,
  CARRIED_AT,
  CLIMB_WAY,
  HUT,
  LAMP_GAP,
  MOUTH_AT,
  OVER,
  TUNNEL_LENGTH,
  VALLEY_WAY,
  fromFrame,
  fromMouth,
} from "./way";
import type { Flat } from "./way";
import type { Track, TrackSpot } from "./track";
import type { Door, Gate, Glance, Shift, Stage } from "../stage";
import { clamp, smoothstep } from "../noise";
import { LAKE } from "./land";

export interface Road {
  nearestRoad(x: number, z: number): { distance: number; s: number };
  roadAt(s: number): TrackSpot;
  roadLength(): number;
}

const roadOf = (way: Track): Road => ({
  nearestRoad: (x, z) => way.nearest(x, z),
  roadAt: (s) => way.at(s),
  roadLength: () => way.length,
});

/** The valley's road, through the tunnel as far as it goes there: for the valley's own stage */
export const VALLEY_ROAD: Road = roadOf(VALLEY_WAY);
/** The mountain's road, from the tunnel to the hut */
export const MOUNTAIN_ROAD: Road = roadOf(CLIMB_WAY);

/** The middle of the tunnel, where one is carried over to the other stage */
export interface TunnelGate {
  /** Whether somebody who went from `from` to `to` has just passed it, the right way round */
  passed(from: Flat, to: Flat): boolean;
  /** How a place on this stage is told on the next */
  shift: Shift;
  /**
   * While the next stage is still on its way nobody is held up: the tunnel grows longer. Whoever
   * passes the gate is set back by this shift, from one lamp to the lamp before, where everything
   * looks the same, and rides on
   */
  again: Shift;
}

/** Metres past the middle at which one is carried: the two ways apart, so that nobody flutters */
const PAST = CARRIED_AT - TUNNEL_LENGTH / 2;

/** Metres into the tunnel, or null outside it */
function depthIn(way: Track, mouth: number, { x, z }: Flat): number | null {
  const { distance, s } = way.nearest(x, z);
  const depth = s - mouth;
  return distance > BORE.half + 0.6 || depth < 0 || depth > TUNNEL_LENGTH ? null : depth;
}

/** Back by one lamp on the tunnel's circle; `way` is 1 on the way in and -1 on the way out */
function oneLampBack(way: 1 | -1, over: Vec3): Shift {
  const radius = Math.hypot(
    VALLEY_WAY.at(MOUTH_AT + TUNNEL_LENGTH / 2).x - BORE_CENTRE.x,
    VALLEY_WAY.at(MOUTH_AT + TUNNEL_LENGTH / 2).z - BORE_CENTRE.z
  );
  const turn = (way * LAMP_GAP) / radius;
  const [s, c] = [Math.sin(turn), Math.cos(turn)];
  const [x, z] = [BORE_CENTRE.x + over[0], BORE_CENTRE.z + over[2]];
  return { turn, move: [x - (x * c - z * s), 0, z - (x * s + z * c)] };
}

const crossed = (a: number | null, b: number | null, at: number, way: 1 | -1): boolean =>
  a !== null && b !== null && (way === 1 ? a < at && b >= at : a > at && b <= at);

/** How much of the climb the legs feel: it is a pass road to look at and a hill to ride */
export const LEGS_FEEL = 0.55;

const lakeAt = fromFrame(LAKE.u, LAKE.v);
/** No further aside than this, or one would no longer see where one rides */
const MOST_ASIDE = 0.52;

/**
 * Whoever rides toward the lake, going up or down, turns the head to it: on the straights that lead
 * east, and already in the bends before them
 */
export function glanceAtLake(x: number, z: number, heading: number): Glance | null {
  const { distance, s } = CLIMB_WAY.nearest(x, z);
  if (distance > 12) return null;
  const to = Math.atan2(lakeAt.x - x, z - lakeAt.z) - heading;
  const angle = Math.atan2(Math.sin(to), Math.cos(to));
  const share = smoothstep(1.5, 1.05, Math.abs(angle)) * smoothstep(TUNNEL_LENGTH + 20, TUNNEL_LENGTH + 44, s);
  return { turn: clamp(angle, -MOST_ASIDE, MOST_ASIDE), share };
}

/** Lines across the meadow before the mouth, in metres before it, on the way in and out */
const LINE_IN = -8;
const LINE_OUT = -9.5;
/** How far to either side they reach */
const LINE_HALF = 16;

const overLine = (at: number, way: 1 | -1) => (from: Flat, to: Flat): boolean => {
  const [a, b] = [fromMouth(from.x, from.z), fromMouth(to.x, to.z)];
  if (Math.min(Math.abs(a.aside), Math.abs(b.aside)) > LINE_HALF) return false;
  return crossed(a.depth, b.depth, at, way);
};

const NO_SHIFT: Shift = { turn: 0, move: [0, 0, 0] };

/** From the valley's meadow to the pass, and back: nothing moves, only the ground is another */
export const MEADOW_IN: Omit<TunnelGate, "again"> = { passed: overLine(LINE_IN, 1), shift: NO_SHIFT };
export const MEADOW_OUT: Omit<TunnelGate, "again"> = { passed: overLine(LINE_OUT, -1), shift: NO_SHIFT };

/** From the pass to the mountain */
export const TUNNEL_IN: TunnelGate = {
  passed: (from, to) =>
    crossed(
      depthIn(VALLEY_WAY, MOUTH_AT, from),
      depthIn(VALLEY_WAY, MOUTH_AT, to),
      TUNNEL_LENGTH / 2 + PAST,
      1
    ),
  shift: { turn: 0, move: OVER },
  again: oneLampBack(1, [0, 0, 0]),
};

/** And back to the valley */
export const TUNNEL_OUT: TunnelGate = {
  passed: (from, to) =>
    crossed(depthIn(CLIMB_WAY, 0, from), depthIn(CLIMB_WAY, 0, to), TUNNEL_LENGTH / 2 - PAST, -1),
  shift: { turn: 0, move: [-OVER[0], -OVER[1], -OVER[2]] },
  again: oneLampBack(-1, OVER),
};

/** A gate as the stages know it: with somewhere to lead to */
export const gateTo = (gate: Omit<Gate, "to">, to: () => Stage | null): Gate => ({ ...gate, to });

/** A place given in the hut's own frame (its front along +z) in the world */
export function atHut([x, y, z]: Vec3): Vec3 {
  // Facing south its frame is the world's; a heading grows to the right, the other way round
  const turn = HUT.heading - Math.PI;
  const [s, c] = [Math.sin(turn), Math.cos(turn)];
  return [HUT.at[0] + x * c - z * s, HUT.at[1] + y, HUT.at[2] + x * s + z * c];
}

const intoHut = HUT.heading + Math.PI;

/**
 * All over the level place before the hut one is told of both ways on: whoever has ridden up here
 * need not guess that they have to stand on the threshold
 */
const SUMMIT_REACH = 11;

export const SUMMIT_DOORS: readonly Door[] = [
  {
    // Through the open front door
    id: "snow",
    at: atHut([0, 0, 0.6]),
    within: 1.9,
    facing: 1.1,
    near: SUMMIT_REACH,
    heading: intoHut,
    back: atHut([0, 0, 3.4]),
  },
  {
    // The two boards that lean on the wall to its right
    id: "snowgame",
    at: atHut([3.7, 0, 1.9]),
    within: 1.7,
    // One comes to them along the wall as often as straight up
    facing: 1.8,
    near: SUMMIT_REACH,
    heading: intoHut,
    back: atHut([3.2, 0, 3.4]),
  },
];

/** Where the bike waits for whoever comes back: at the hut's corner, pointing down the road */
export const BIKE_REST = { at: atHut([-5.7, 0, 2.4]), heading: HUT.heading } as const;

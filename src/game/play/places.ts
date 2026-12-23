/**
 * The hoops the world does not know: the one behind the torn-paper door, the three cut in the
 * walls of the tunnel, the bowl of the Dipper, the gate on Saturn's rings and the ring between
 * the three suns. Each is judged from the path a throw will take. This is the one list of them:
 * the order a throw is tried against them, and what a basket there is called in the store and on
 * the page.
 */
import { pathCrossing, type PathCrossing } from "../sim/crossing";
import { ringHoopCrossing, threeFrom } from "../sim/ringcourt";
import type { Vec3 } from "../sim/types";
import { DANCE_HOOP, danceBurn } from "./dance-map";
import { DIPPER_HOOP } from "./dipper-map";
import { INK_HOOP } from "./portal-map";
import type { ShotKind } from "./records";
import { WALL_HOOPS, WALL_UNIVERSES, type WallUniverse } from "./tunnel-map";
import type { Universe } from "./universes";

export type PlaceId = "ink" | WallUniverse | "dipper" | "ring" | "dance";

/** The path of a throw: x y z per sample, one sample a step, the first at `startStep`. */
export interface ThrownPath {
  points: ArrayLike<number>;
  count: number;
  startStep: number;
  ballRadius: number;
}

export interface Place {
  readonly id: PlaceId;
  /** True when the hoop can be thrown at from the home sky only. */
  readonly homeOnly: boolean;
  /** The universe a basket there lands in, when it is not the one the throw was made in. */
  readonly universe: Universe | null;
  /** The kind a basket there has in the store; null when it keeps the kind of the throw. */
  readonly record: ShotKind | null;
  /** What the page calls a basket there; null when it has no word of its own. */
  readonly caption: "dipper" | "court" | "dance" | null;
  /** Where the path goes through the hoop, or null when it does not, or may not. */
  crossing(path: ThrownPath): PathCrossing | null;
  /** True when a throw made from `from` at time `t` is worth three there. */
  three?(from: Vec3, t: number): boolean;
}

/** The places in the order a throw is tried against them: the first it goes in at is its hoop. */
export const PLACES: readonly Place[] = Object.freeze([
  {
    id: "ink",
    // Only the home side of the door looks onto the hoop of the ink pool
    homeOnly: true,
    universe: "ink",
    record: null,
    caption: null,
    crossing: (path) => pathCrossing(path.points, path.count, 1, path.startStep, INK_HOOP, path.ballRadius),
  },
  // The hoops in the tunnel's walls: thrown at from home, out of the tube into the universe beyond
  ...WALL_UNIVERSES.map(
    (universe): Place => ({
      id: universe,
      homeOnly: true,
      universe,
      record: null,
      caption: null,
      crossing: (path) =>
        pathCrossing(path.points, path.count, 1, path.startStep, WALL_HOOPS[universe], path.ballRadius),
    }),
  ),
  {
    id: "dipper",
    homeOnly: true,
    universe: null,
    record: "dipper",
    caption: "dipper",
    crossing: (path) => pathCrossing(path.points, path.count, 1, path.startStep, DIPPER_HOOP, path.ballRadius),
  },
  {
    id: "ring",
    // The gate travels with the planet, in every universe: it is judged as seen from there
    homeOnly: false,
    universe: null,
    record: "court",
    caption: "court",
    crossing: (path) => ringHoopCrossing(path.points, path.count, 1, path.startStep, path.ballRadius),
    three: threeFrom,
  },
  {
    id: "dance",
    homeOnly: true,
    universe: null,
    record: "dance",
    caption: "dance",
    // The ring between the three suns counts unless the ball meets a sun before it
    crossing: (path) => {
      const eight = pathCrossing(path.points, path.count, 1, path.startStep, DANCE_HOOP, path.ballRadius);
      if (eight === null) return null;
      const burn = danceBurn(path.points, path.count, 1, path.startStep, path.ballRadius);
      return burn >= 0 && path.startStep + burn <= eight.step ? null : eight;
    },
  },
]);

/** A throw and the place it is for. */
export interface PlacedThrow {
  place: Place;
  cross: PathCrossing;
}

/**
 * The place a throw along `path` is for: the first in order that it goes in at before `first`,
 * the time it would reach the world's own hoop. Null when it is for none of them.
 */
export function placeOf(path: ThrownPath, home: boolean, first: number): PlacedThrow | null {
  for (const place of PLACES) {
    if (place.homeOnly && !home) continue;
    const cross = place.crossing(path);
    if (cross !== null && cross.scored && cross.time < first) return { place, cross };
  }
  return null;
}

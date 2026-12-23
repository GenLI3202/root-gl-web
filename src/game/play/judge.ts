/**
 * What becomes of a throw, worked out before it is made: which hoop it goes into, if any, and
 * whether one of the three suns burns it on the way. The world knows only its own hoop; the
 * other hoops and the three suns are judged here, from the path itself.
 */
import { ballRadiusOf } from "../sim/system";
import type { FlightPrediction } from "../sim/predict";
import type { Vec3 } from "../sim/types";
import { TUNING, type World } from "../sim/world";
import { danceBurn } from "./dance-map";
import { type Place, placeOf } from "./places";

/** What becomes of one throw. */
export interface Verdict {
  /** The path, one sample a step, with the crossing of the world's own hoop. */
  path: FlightPrediction;
  /** The hoop it is for when it is not the world's own. */
  place: Place | null;
  /** Where it meets the plane of its hoop; null when it reaches none. */
  cross: { step: number; time: number; pos: Vec3; scored: boolean } | null;
  /** Steps after the release at which one of the three suns burns it; 0 when none does. */
  burn: number;
  scored: boolean;
}

/** Judges the throw along `aim` at `speed` from where `world` is; `home` says in which sky. */
export function judgeThrow(world: World, aim: Vec3, speed: number, home: boolean): Verdict {
  const { step, ball } = world.state;
  const path = world.predictShot(aim, speed, TUNING.maxFlightSteps, 1);
  const ballRadius = ballRadiusOf(ball.body);
  const { points, count } = path;
  // Whichever hoop the ball reaches first is the one the throw is for
  const placed = placeOf({ points, count, startStep: step, ballRadius }, home, path.cross?.time ?? Infinity);
  const cross = placed ? placed.cross : path.cross;
  // A ball that touches one of the three suns first is burnt: it goes home from there
  const touch = home ? danceBurn(points, count, 1, step, ballRadius) : -1;
  const burnt = touch >= 0 && placed?.place.id !== "dance" && (cross === null || step + touch < cross.step);
  const burn = burnt ? Math.max(1, touch) : 0;
  return { path, place: placed?.place ?? null, cross, burn, scored: cross?.scored === true && !burnt };
}

/**
 * Flight prediction: runs `stepBallFlight` forward from a release state without touching the
 * world, so the predicted path and crossing are exactly what the real flight will do.
 */
import { cloneCrossing, createFlightResult, stepBallFlight } from "./flight";
import type { CourtDef, HoopCrossing, Prediction, PredictionEnd, Vec3 } from "./types";

/** A prediction plus the first frontal crossing of the hoop's infinite plane. */
export interface FlightPrediction extends Prediction {
  /**
   * First time the centre passes the plane of the hoop from the front, wherever on the plane;
   * null when it never does. The solver steers this point onto the centre of the hoop.
   */
  plane: HoopCrossing | null;
}

const p: Vec3 = { x: 0, y: 0, z: 0 };
const v: Vec3 = { x: 0, y: 0, z: 0 };
const result = createFlightResult();

/**
 * Predicts a flight released at the start of world step `startStep` from p0 with velocity v0.
 * Sample k of `points` is the position after k * stride steps (sample 0 is the release point).
 * `cross` is the first crossing of the hoop plane within radius + tube, with `step` the absolute
 * world step during which it happens. The prediction stops after `maxSteps` steps, or at the
 * step the ball enters the sun ("burn") or passes the far limit ("far").
 */
export function predictFlight(
  p0: Vec3,
  v0: Vec3,
  startStep: number,
  bodyIndex: number,
  hoop: CourtDef,
  maxSteps: number,
  stride: number,
): FlightPrediction {
  const every = Math.max(1, Math.floor(stride));
  const limit = Math.max(0, Math.floor(maxSteps));
  const points = new Float32Array((Math.floor(limit / every) + 1) * 3);
  p.x = p0.x;
  p.y = p0.y;
  p.z = p0.z;
  v.x = v0.x;
  v.y = v0.y;
  v.z = v0.z;
  points[0] = p.x;
  points[1] = p.y;
  points[2] = p.z;
  let count = 1;
  let cross: HoopCrossing | null = null;
  let plane: HoopCrossing | null = null;
  let end: PredictionEnd = "steps";
  let steps = 0;
  while (steps < limit) {
    stepBallFlight(p, v, startStep + steps, bodyIndex, hoop, result);
    steps += 1;
    if (steps % every === 0) {
      points[count * 3] = p.x;
      points[count * 3 + 1] = p.y;
      points[count * 3 + 2] = p.z;
      count += 1;
    }
    if (cross === null && result.crossed) cross = cloneCrossing(result.crossing);
    if (plane === null && result.planeFrontal) {
      plane = result.crossed && cross !== null && cross.step === steps - 1 + startStep
        ? cross
        : cloneCrossing(result.crossing);
    }
    if (result.burn) {
      end = "burn";
      break;
    }
    if (result.far) {
      end = "far";
      break;
    }
  }
  return { points: points.subarray(0, count * 3), count, stride: every, cross, end, steps, plane };
}

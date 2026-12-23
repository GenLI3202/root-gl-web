/**
 * What the solver's work looks like from outside: of every flight it tried, the few that each
 * came closer than any before, ending on the throw it settled on. These are the lines drawn in
 * the sky one after another and the rows of the panel beside them.
 */
import type { SolverResult, SolverTrial } from "../sim/types";

export interface SolverStep {
  /** Which of the solver's flights this was, counted from 1. */
  trial: number;
  /** How far from the centre of the hoop it passed; Infinity when it never came to the hoop. */
  miss: number;
  /** The flight, x y z per sample. */
  points: Float32Array;
  count: number;
  /** True for the throw that is made. */
  final: boolean;
}

/** Steps shown at most: enough to see the misses fall, few enough to read. */
export const SOLVER_STEPS = 6;

/** A step has to come this much closer than the one before to be worth a line. */
const GAIN = 0.8;

function step(trial: SolverTrial, index: number, final: boolean): SolverStep {
  const cross = trial.prediction.cross;
  // The throw that is made is measured where it goes through, like the others
  const miss = final && cross !== null ? cross.offset : trial.miss;
  return { trial: index + 1, miss, points: trial.prediction.points, count: trial.prediction.count, final };
}

/**
 * The flights worth showing, in the order they were tried: the first one, each later one that
 * passed clearly closer than the best before it, and last the throw the solver settled on.
 * Empty when the solver found no throw.
 */
export function solverSteps(result: SolverResult, max: number = SOLVER_STEPS): SolverStep[] {
  if (!result.converged || result.trials.length === 0) return [];
  const made = result.trials.findIndex(
    (t) => t.speed === result.speed && t.aim.x === result.aim.x && t.aim.y === result.aim.y && t.aim.z === result.aim.z,
  );
  const last = made < 0 ? result.trials.length - 1 : made;
  const steps: SolverStep[] = [];
  let best = Infinity;
  for (let i = 0; i < last; i++) {
    const trial = result.trials[i];
    if (steps.length > 0 && !(trial.miss < best * GAIN)) continue;
    if (Number.isFinite(trial.miss)) best = trial.miss;
    steps.push(step(trial, i, false));
  }
  const final = step(result.trials[last], last, true);
  // Nothing shown may look better than the throw that is made
  const before = steps.filter((s) => !(s.miss <= final.miss));
  const room = Math.max(1, max) - 1;
  const kept: SolverStep[] = [];
  for (let k = 0; k < Math.min(room, before.length); k++) {
    // Always the first, then spread evenly to the last
    const at = room === 1 ? 0 : Math.round((k * (before.length - 1)) / Math.max(1, Math.min(room, before.length) - 1));
    kept.push(before[at]);
  }
  kept.push(final);
  return kept;
}

/**
 * Heights of the convergence curve, one per step, 1 for the widest miss and 0 for the throw
 * that goes in, on a logarithmic scale so that every step shows. A flight that never came to
 * the hoop sits at the top.
 */
export function convergence(misses: readonly number[]): number[] {
  const finite = misses.filter((m) => Number.isFinite(m) && m > 0);
  if (finite.length === 0) return misses.map(() => 0);
  const top = Math.log(Math.max(...finite));
  const floor = Math.log(Math.max(1e-3, Math.min(...finite)));
  const span = Math.max(1e-6, top - floor);
  return misses.map((m) => {
    if (!Number.isFinite(m)) return 1;
    return Math.min(1, Math.max(0, (Math.log(Math.max(1e-3, m)) - floor) / span));
  });
}

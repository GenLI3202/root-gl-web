/**
 * A two-stage stochastic program with two decisions, small enough to solve by hand.
 *
 * First stage (now): reserve grid-connection capacity x at c per kW.
 * Second stage (after the peak is known): cover any shortfall y = max(d - x, 0) at q per kW.
 * The peak d takes one of a few scenario values with known probabilities.
 *
 *   min_x  c·x + Σ_s p_s · q · max(d_s − x, 0)
 *
 * The expected cost is piecewise linear and convex in x, so an optimum sits at 0 or at one
 * of the scenario peaks. From it follow the textbook quantities (Birge & Louveaux):
 *   RP   value of the recourse problem (the stochastic optimum)
 *   WS   wait-and-see value: decide after seeing d (perfect information)
 *   EEV  expected cost of the mean-value solution (plan for the average peak)
 *   EVPI = RP − WS ≥ 0   what a perfect forecast would be worth
 *   VSS  = EEV − RP ≥ 0  what thinking in scenarios is worth over planning for the average
 */

export interface Scenario {
  /** Peak demand in kW */
  peak: number;
  /** Probability, the scenarios' probabilities sum to 1 */
  prob: number;
}

export interface TwoStageInput {
  /** First-stage cost per kW reserved now */
  reserveCost: number;
  /** Second-stage cost per kW of shortfall covered later */
  recourseCost: number;
  scenarios: Scenario[];
}

export interface TwoStageResult {
  /** Stochastic optimum: capacity to reserve now */
  x: number;
  /** Mean-value solution: capacity a planner using the average peak would reserve */
  xMean: number;
  rp: number;
  ws: number;
  eev: number;
  evpi: number;
  vss: number;
  /** Probability-weighted second-stage purchases under the stochastic optimum */
  expectedShortfall: number;
}

const EPS = 1e-9;

/** Expected total cost of reserving x now */
export function expectedCost(input: TwoStageInput, x: number): number {
  const { reserveCost, recourseCost, scenarios } = input;
  const recourse = scenarios.reduce(
    (sum, s) => sum + s.prob * recourseCost * Math.max(s.peak - x, 0),
    0,
  );
  return reserveCost * x + recourse;
}

export function meanPeak(scenarios: Scenario[]): number {
  return scenarios.reduce((sum, s) => sum + s.prob * s.peak, 0);
}

/** Smallest minimiser of the expected cost over the breakpoints {0, d_1, …, d_n} */
export function bestReservation(input: TwoStageInput): number {
  const candidates = [0, ...input.scenarios.map((s) => s.peak)].sort((a, b) => a - b);
  let best = candidates[0];
  let bestCost = expectedCost(input, best);
  for (const x of candidates.slice(1)) {
    const cost = expectedCost(input, x);
    if (cost < bestCost - EPS) {
      best = x;
      bestCost = cost;
    }
  }
  return best;
}

export function solveTwoStage(input: TwoStageInput): TwoStageResult {
  const { reserveCost, recourseCost, scenarios } = input;
  const x = bestReservation(input);
  const rp = expectedCost(input, x);
  // With perfect information each scenario is met at the cheaper of the two prices
  const unitCost = Math.min(reserveCost, recourseCost);
  const ws = scenarios.reduce((sum, s) => sum + s.prob * unitCost * s.peak, 0);
  // Planning for the average peak: reserve it all if reserving is cheaper, else nothing
  const xMean = reserveCost < recourseCost ? meanPeak(scenarios) : 0;
  const eev = expectedCost(input, xMean);
  const expectedShortfall = scenarios.reduce((sum, s) => sum + s.prob * Math.max(s.peak - x, 0), 0);
  return {
    x,
    xMean,
    rp,
    ws,
    eev,
    evpi: Math.max(rp - ws, 0),
    vss: Math.max(eev - rp, 0),
    expectedShortfall,
  };
}

/** The two-scenario case the note uses: a low peak, and a high one with probability p */
export function twoScenarios(low: number, high: number, pHigh: number): Scenario[] {
  return [
    { peak: low, prob: 1 - pHigh },
    { peak: high, prob: pHigh },
  ];
}

export interface CurvePoint {
  p: number;
  vss: number;
  evpi: number;
}

/** VSS and EVPI across the probability of the high peak, for the chart */
export function valueCurves(
  reserveCost: number,
  recourseCost: number,
  low: number,
  high: number,
  steps = 100,
): CurvePoint[] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const p = i / steps;
    const r = solveTwoStage({ reserveCost, recourseCost, scenarios: twoScenarios(low, high, p) });
    return { p, vss: r.vss, evpi: r.evpi };
  });
}

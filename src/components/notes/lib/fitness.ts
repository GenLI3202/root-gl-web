/**
 * Fitness, fatigue and form from weekly riding volume: the impulse-response model of
 * Banister et al. (1975), in the exponentially weighted form most training apps use.
 *
 * Each week's training load L_w raises two quantities. Fitness forgets slowly (time constant
 * τ₁, about six weeks), fatigue forgets fast (τ₂, about one week):
 *
 *   F_w = F_{w−1}·a₁ + L_w·(1 − a₁),   a₁ = e^{−7/τ₁}
 *   G_w = G_{w−1}·a₂ + L_w·(1 − a₂),   a₂ = e^{−7/τ₂}
 *   form_w = F_w − G_w
 *
 * In this normalised form F and G are in the load's own unit (hours per week): under a
 * steady load both settle at that load and form settles at zero.
 *
 * Performance is modelled as p_w = p₀ + k₁·F_{w−1} − k₂·G_{w−1}, and k₁, k₂, p₀ are fitted
 * by ordinary least squares on the weeks that have a measurement.
 */

/** One ride as stored in src/data/cycling.json: local date, km, metres climbed, moving seconds */
export interface RideRecord {
  d: string;
  km: number;
  m: number;
  s: number;
}

/** Totals for one Monday-start week */
export interface WeekAggregate {
  /** Monday of the week, YYYY-MM-DD */
  start: string;
  /** Moving time in hours */
  hours: number;
  km: number;
  /** Metres climbed */
  climb: number;
  rides: number;
}

export interface ImpulseResponse {
  fitness: number[];
  fatigue: number[];
  form: number[];
}

export interface PerformanceFit {
  p0: number;
  k1: number;
  k2: number;
  /** Share of the variance of the measured weeks that the fit explains */
  r2: number;
  /** Number of weeks used */
  n: number;
  /** Model value for every week from the second on; null for the first */
  predicted: (number | null)[];
}

/**
 * Outcome of a fit: the fit itself, or why there is none. "too-few-weeks" means fewer than five
 * weeks with a measurement; "collinear" means fitness and fatigue move together (as when both
 * time constants are equal), so their effects cannot be told apart.
 */
export type PerformanceFitResult =
  | { ok: true; fit: PerformanceFit }
  | { ok: false; reason: "too-few-weeks" | "collinear" };

const DAY_MS = 86_400_000;
const MIN_WEEKS_TO_FIT = 5;

function dayNumber(isoDate: string): number {
  const [y, m, d] = isoDate.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / DAY_MS;
}

function isoFromDayNumber(day: number): string {
  return new Date(day * DAY_MS).toISOString().slice(0, 10);
}

/** Day number of the Monday on or before the given day */
function mondayOf(day: number): number {
  const weekday = (new Date(day * DAY_MS).getUTCDay() + 6) % 7;
  return day - weekday;
}

/** Sums rides into Monday-start weeks, from the first ride's week to the last, gaps included */
export function weeklyAggregates(rides: RideRecord[]): WeekAggregate[] {
  if (rides.length === 0) return [];
  const byWeek = new Map<number, WeekAggregate>();
  let first = Infinity;
  let last = -Infinity;
  for (const ride of rides) {
    const monday = mondayOf(dayNumber(ride.d));
    first = Math.min(first, monday);
    last = Math.max(last, monday);
    const totals = byWeek.get(monday) ?? {
      start: isoFromDayNumber(monday),
      hours: 0,
      km: 0,
      climb: 0,
      rides: 0,
    };
    byWeek.set(monday, {
      ...totals,
      hours: totals.hours + ride.s / 3600,
      km: totals.km + ride.km,
      climb: totals.climb + ride.m,
      rides: totals.rides + 1,
    });
  }
  const weeks: WeekAggregate[] = [];
  for (let monday = first; monday <= last; monday += 7) {
    weeks.push(
      byWeek.get(monday) ?? { start: isoFromDayNumber(monday), hours: 0, km: 0, climb: 0, rides: 0 },
    );
  }
  return weeks;
}

/** Training load of a week in hours: moving time plus an allowance per 1000 m climbed */
export function weeklyLoad(week: WeekAggregate, hoursPer1000m: number): number {
  return week.hours + (week.climb / 1000) * hoursPer1000m;
}

/** Weekly average moving speed in km/h, or null for weeks with less than `minHours` riding */
export function weeklySpeed(weeks: WeekAggregate[], minHours = 1): (number | null)[] {
  return weeks.map((w) => (w.hours >= minHours ? w.km / w.hours : null));
}

/** Fitness, fatigue and form for a series of weekly loads, starting from rest */
export function impulseResponse(
  loads: number[],
  tauFitnessDays: number,
  tauFatigueDays: number,
): ImpulseResponse {
  const a1 = Math.exp(-7 / tauFitnessDays);
  const a2 = Math.exp(-7 / tauFatigueDays);
  const fitness: number[] = [];
  const fatigue: number[] = [];
  let f = 0;
  let g = 0;
  for (const load of loads) {
    f = f * a1 + load * (1 - a1);
    g = g * a2 + load * (1 - a2);
    fitness.push(f);
    fatigue.push(g);
  }
  return { fitness, fatigue, form: fitness.map((value, i) => value - fatigue[i]) };
}

/**
 * Solves a 3×3 linear system by Gaussian elimination with partial pivoting; null when a pivot
 * is negligible next to the largest entry of the matrix
 */
function solve3(matrix: number[][], rhs: number[]): number[] | null {
  const a = matrix.map((row, i) => [...row, rhs[i]]);
  const scale = Math.max(...matrix.flat().map(Math.abs));
  for (let col = 0; col < 3; col++) {
    let pivot = col;
    for (let row = col + 1; row < 3; row++) {
      if (Math.abs(a[row][col]) > Math.abs(a[pivot][col])) pivot = row;
    }
    if (!(Math.abs(a[pivot][col]) > scale * 1e-12)) return null;
    [a[col], a[pivot]] = [a[pivot], a[col]];
    for (let row = col + 1; row < 3; row++) {
      const factor = a[row][col] / a[col][col];
      for (let k = col; k < 4; k++) a[row][k] -= factor * a[col][k];
    }
  }
  const x = [0, 0, 0];
  for (let row = 2; row >= 0; row--) {
    let sum = a[row][3];
    for (let k = row + 1; k < 3; k++) sum -= a[row][k] * x[k];
    x[row] = sum / a[row][row];
  }
  return x;
}

/**
 * Least-squares fit of p_w = p₀ + k₁·F_{w−1} − k₂·G_{w−1}. Weeks with a null measurement are
 * skipped; returns null with fewer than five usable weeks or when the system is singular.
 */
export function fitPerformance(
  performance: (number | null)[],
  fitness: number[],
  fatigue: number[],
): PerformanceFit | null {
  const result = fitPerformanceResult(performance, fitness, fatigue);
  return result.ok ? result.fit : null;
}

/** As fitPerformance, but says why there is no fit */
export function fitPerformanceResult(
  performance: (number | null)[],
  fitness: number[],
  fatigue: number[],
): PerformanceFitResult {
  const rows: { x1: number; x2: number; y: number }[] = [];
  for (let w = 1; w < performance.length; w++) {
    const y = performance[w];
    if (y !== null && Number.isFinite(y)) rows.push({ x1: fitness[w - 1], x2: fatigue[w - 1], y });
  }
  if (rows.length < MIN_WEEKS_TO_FIT) return { ok: false, reason: "too-few-weeks" };

  // Normal equations for [p0, k1, c2] with p = p0 + k1·x1 + c2·x2, then k2 = −c2
  const s = { n: 0, x1: 0, x2: 0, x1x1: 0, x1x2: 0, x2x2: 0, y: 0, x1y: 0, x2y: 0 };
  for (const { x1, x2, y } of rows) {
    s.n += 1;
    s.x1 += x1;
    s.x2 += x2;
    s.x1x1 += x1 * x1;
    s.x1x2 += x1 * x2;
    s.x2x2 += x2 * x2;
    s.y += y;
    s.x1y += x1 * y;
    s.x2y += x2 * y;
  }
  const coef = solve3(
    [
      [s.n, s.x1, s.x2],
      [s.x1, s.x1x1, s.x1x2],
      [s.x2, s.x1x2, s.x2x2],
    ],
    [s.y, s.x1y, s.x2y],
  );
  if (!coef) return { ok: false, reason: "collinear" };
  const [p0, k1, c2] = coef;
  const model = (w: number): number => p0 + k1 * fitness[w - 1] + c2 * fatigue[w - 1];

  const mean = s.y / s.n;
  let ssRes = 0;
  let ssTot = 0;
  for (const { x1, x2, y } of rows) {
    const fitted = p0 + k1 * x1 + c2 * x2;
    ssRes += (y - fitted) ** 2;
    ssTot += (y - mean) ** 2;
  }
  return {
    ok: true,
    fit: {
      p0,
      k1,
      k2: -c2,
      r2: ssTot > 0 ? 1 - ssRes / ssTot : 0,
      n: rows.length,
      predicted: performance.map((_, w) => (w === 0 ? null : model(w))),
    },
  };
}

/**
 * Index of the week under a pointer on a chart that spreads `count` weeks evenly from x = left
 * to x = right, all in the chart's own (viewBox) units; clamped to the first and last week
 */
export function weekAtX(x: number, left: number, right: number, count: number): number {
  if (count <= 1 || right <= left) return 0;
  const share = Math.min(Math.max((x - left) / (right - left), 0), 1);
  return Math.round(share * (count - 1));
}

/**
 * "Let the solver throw": a shooting method for the hoop. Initial guesses come from Lambert arcs
 * in the sun's field alone (the dominant force) for a ladder of flight times; each guess fixes a
 * throw speed, and damped Newton on the azimuth and elevation of the aim then steers the first
 * frontal crossing of the hoop plane onto the centre of the hoop in the full field, planets
 * included, with a finite-difference Jacobian. When no arc leads anywhere (the sun stands in the
 * way of every one), a coarse fan of throws around the direct line looks for any flight that
 * reaches the plane of the hoop, and Newton starts from the best of those. Every flight tried
 * is kept as a trial.
 */
import type { FlightPrediction } from "./predict";
import { ballRadiusOf, BODIES, bodyVelocity, DT, hoopAxes } from "./system";
import { TUNING } from "./tuning";
import { hoopCenterAt } from "./flight";
import type { CourtDef, SolverResult, SolverTrial, Vec3 } from "./types";
import { handPoint, type World } from "./world";

export interface SolverOptions {
  /** Steps each trial flight may last. */
  maxSteps?: number;
  /** Sample stride of the recorded predictions. */
  stride?: number;
  /** Newton iterations per initial guess. */
  maxIterations?: number;
  minSpeed?: number;
  maxSpeed?: number;
  /** Refining stops once a scoring crossing is this close to the centre. */
  tolerance?: number;
  /** Cap on flights predicted in total, finite-difference probes included. */
  maxEvaluations?: number;
}

type Settings = Required<SolverOptions>;

const DEFAULTS: Settings = {
  maxSteps: TUNING.maxFlightSteps,
  stride: 2,
  maxIterations: 10,
  minSpeed: TUNING.shotSpeedMin,
  maxSpeed: TUNING.shotSpeedMax,
  tolerance: 0.05,
  maxEvaluations: 420,
};

/** Flight times of the initial Lambert arcs, seconds. */
const FLIGHT_TIMES = [0.7, 1, 1.4, 1.9, 2.5, 3.2, 4, 5, 6.2, 7.6, 9.2, 11, 13];
/** Smallest share of the arrival speed that must point against the hoop normal. */
const MIN_ENTRY = 0.45;
const FD_STEP = 1e-4;
const MAX_TURN = 0.25;
const TWO_PI = Math.PI * 2;

interface Guess {
  aim: Vec3;
  speed: number;
}

interface Evaluation {
  aim: Vec3;
  prediction: FlightPrediction;
  /** In-plane offset of the first frontal plane crossing from the centre; NaN when none. */
  ru: number;
  rv: number;
  miss: number;
}

interface Context {
  world: World;
  cfg: Settings;
  trials: SolverTrial[];
  evaluations: number;
  axisU: Vec3;
  axisV: Vec3;
  /**
   * The hoop without its rim. A throw that clips the rim bounces, which makes where it crosses
   * the plane jump; Newton steers by the rimless crossing, which is smooth in the aim.
   */
  open: CourtDef;
  /** Scratch: where the hoop is when a trial reaches its plane. */
  center: Vec3;
}

function length(a: Vec3): number {
  return Math.sqrt(a.x * a.x + a.y * a.y + a.z * a.z);
}

function stumpffC(z: number): number {
  if (z > 1e-3) return (1 - Math.cos(Math.sqrt(z))) / z;
  if (z < -1e-3) return (Math.cosh(Math.sqrt(-z)) - 1) / -z;
  return 1 / 2 - z / 24 + (z * z) / 720 - (z * z * z) / 40320;
}

function stumpffS(z: number): number {
  if (z > 1e-3) {
    const s = Math.sqrt(z);
    return (s - Math.sin(s)) / (s * s * s);
  }
  if (z < -1e-3) {
    const s = Math.sqrt(-z);
    return (Math.sinh(s) - s) / (s * s * s);
  }
  return 1 / 6 - z / 120 + (z * z) / 5040 - (z * z * z) / 362880;
}

/**
 * Lambert's problem in the field of a point mass `mu` at the origin, zero revolutions, by
 * universal variables with bisection on z. Writes departure and arrival velocities; false when
 * there is no such arc (or r1 and r2 are aligned with the origin).
 */
function lambert(r1v: Vec3, r2v: Vec3, tof: number, mu: number, longWay: boolean,
  outV1: Vec3, outV2: Vec3): boolean {
  const r1 = length(r1v);
  const r2 = length(r2v);
  const cosT = Math.min(1, Math.max(-1, (r1v.x * r2v.x + r1v.y * r2v.y + r1v.z * r2v.z) / (r1 * r2)));
  const theta = longWay ? TWO_PI - Math.acos(cosT) : Math.acos(cosT);
  const a = Math.sin(theta) * Math.sqrt((r1 * r2) / (1 - cosT));
  if (!Number.isFinite(a) || Math.abs(a) < 1e-6) return false;
  const sqrtMu = Math.sqrt(mu);
  const yOf = (z: number): number => r1 + r2 + (a * (z * stumpffS(z) - 1)) / Math.sqrt(stumpffC(z));
  const timeOf = (z: number): number => {
    const y = yOf(z);
    if (y < 0) return -1;
    return ((y / stumpffC(z)) ** 1.5 * stumpffS(z) + a * Math.sqrt(y)) / sqrtMu;
  };
  let lo = -100;
  let hi = 4 * Math.PI * Math.PI - 1e-9;
  if (timeOf(lo) > tof || timeOf(hi) < tof) return false;
  for (let i = 0; i < 200 && hi - lo > 1e-13; i++) {
    const mid = 0.5 * (lo + hi);
    if (timeOf(mid) < tof) lo = mid;
    else hi = mid;
  }
  const z = 0.5 * (lo + hi);
  if (Math.abs(timeOf(z) - tof) > 1e-6 * tof) return false;
  const y = yOf(z);
  const f = 1 - y / r1;
  const g = a * Math.sqrt(y / mu);
  const gDot = 1 - y / r2;
  outV1.x = (r2v.x - f * r1v.x) / g;
  outV1.y = (r2v.y - f * r1v.y) / g;
  outV1.z = (r2v.z - f * r1v.z) / g;
  outV2.x = (gDot * r2v.x - r1v.x) / g;
  outV2.y = (gDot * r2v.y - r1v.y) / g;
  outV2.z = (gDot * r2v.z - r1v.z) / g;
  return Number.isFinite(outV1.x + outV1.y + outV1.z + outV2.x + outV2.y + outV2.z);
}

/** Throw speed the guesses are ranked against: faster from farther away. */
function preferredSpeed(distance: number): number {
  return Math.min(40, Math.max(14, 8 + 0.15 * distance));
}

/**
 * Where the hoop is at simulation time `t`, to aim at. A hoop that stays or swings is aimed at
 * where it rests; one that rides a planet, where the planet has taken it.
 */
function aimPoint(hoop: CourtDef, t: number): Vec3 {
  return hoop.rides === undefined ? hoop.center : hoopCenterAt(hoop, t, { x: 0, y: 0, z: 0 });
}

/** Sun-only Lambert arcs from the hand to the hoop that arrive through it from the front. */
function lambertGuesses(world: World, cfg: Settings): Guess[] {
  const { player } = world.state;
  const hoop = world.hoop;
  const c = aimPoint(hoop, world.time);
  const n = hoop.normal;
  const mu = BODIES[0].gm;
  const hand: Vec3 = { x: 0, y: 0, z: 0 };
  const v1: Vec3 = { x: 0, y: 0, z: 0 };
  const v2: Vec3 = { x: 0, y: 0, z: 0 };
  handPoint(player.p, { x: c.x - player.p.x, y: c.y - player.p.y, z: c.z - player.p.z }, hand);
  const distance = Math.sqrt((c.x - hand.x) ** 2 + (c.y - hand.y) ** 2 + (c.z - hand.z) ** 2);
  const preferred = preferredSpeed(distance);
  const guesses: (Guess & { rank: number })[] = [];
  const longest = cfg.maxSteps * DT - 1;
  for (const tof of FLIGHT_TIMES) {
    if (tof > longest) continue;
    // A hoop that rides a planet is met where the planet will have taken it, and entered as it moves
    const at = aimPoint(hoop, world.time + tof);
    const carry = hoop.rides === undefined ? null : bodyVelocity(hoop.rides, world.time + tof, { x: 0, y: 0, z: 0 });
    for (const longWay of [false, true]) {
      let aim: Vec3 = { x: at.x - hand.x, y: at.y - hand.y, z: at.z - hand.z };
      let speed = 0;
      let ok = true;
      // The hand moves with the aim, so solve twice: the second pass starts from the new hand.
      for (let pass = 0; pass < 2 && ok; pass++) {
        handPoint(player.p, aim, hand);
        ok = lambert(hand, at, tof, mu, longWay, v1, v2);
        const w = { x: v1.x - player.v.x, y: v1.y - player.v.y, z: v1.z - player.v.z };
        speed = length(w);
        aim = { x: w.x / speed, y: w.y / speed, z: w.z / speed };
      }
      if (!ok || speed < cfg.minSpeed || speed > cfg.maxSpeed) continue;
      if (carry) {
        v2.x -= carry.x;
        v2.y -= carry.y;
        v2.z -= carry.z;
      }
      const entry = -(v2.x * n.x + v2.y * n.y + v2.z * n.z) / length(v2);
      if (entry < MIN_ENTRY) continue;
      guesses.push({ aim, speed, rank: Math.abs(speed - preferred) });
    }
  }
  guesses.sort((p, q) => p.rank - q.rank);
  const toward = { x: c.x - hand.x, y: c.y - hand.y, z: c.z - hand.z };
  const l = length(toward);
  guesses.push({ aim: { x: toward.x / l, y: toward.y / l, z: toward.z / l }, speed: preferred, rank: 0 });
  return guesses;
}

function evaluate(ctx: Context, aim: Vec3, speed: number, record: boolean): Evaluation {
  ctx.evaluations += 1;
  const { maxSteps, stride } = ctx.cfg;
  const free = ctx.world.predictShot(aim, speed, maxSteps, stride, ctx.open);
  const prediction = record ? ctx.world.predictShot(aim, speed, maxSteps, stride) : free;
  const plane = free.plane;
  let ru = Number.NaN;
  let rv = Number.NaN;
  let miss = Number.POSITIVE_INFINITY;
  if (plane !== null) {
    const c = hoopCenterAt(ctx.world.hoop, plane.time, ctx.center);
    const dx = plane.pos.x - c.x;
    const dy = plane.pos.y - c.y;
    const dz = plane.pos.z - c.z;
    ru = dx * ctx.axisU.x + dy * ctx.axisU.y + dz * ctx.axisU.z;
    rv = dx * ctx.axisV.x + dy * ctx.axisV.y + dz * ctx.axisV.z;
    miss = plane.offset;
  }
  if (record) ctx.trials.push({ aim, speed, miss, prediction });
  return { aim, prediction, ru, rv, miss };
}

function reached(ctx: Context, e: Evaluation): boolean {
  const cross = e.prediction.cross;
  return cross !== null && cross.scored && cross.offset < ctx.cfg.tolerance;
}

/** Damped Newton from one guess; true once a scoring throw within tolerance is found. */
function refine(ctx: Context, guess: Guess): boolean {
  const f = guess.aim;
  let rx = -f.z;
  let rz = f.x;
  const rl = Math.sqrt(rx * rx + rz * rz);
  if (rl < 1e-9) {
    rx = 1;
    rz = 0;
  } else {
    rx /= rl;
    rz /= rl;
  }
  // Local frame: f forward, (rx, 0, rz) right, u = right x f up.
  const ux = -rz * f.y;
  const uy = rz * f.x - rx * f.z;
  const uz = rx * f.y;
  const aimAt = (az: number, el: number): Vec3 => {
    const ce = Math.cos(el);
    const ca = Math.cos(az) * ce;
    const sa = Math.sin(az) * ce;
    const se = Math.sin(el);
    return { x: f.x * ca + rx * sa + ux * se, y: f.y * ca + uy * se, z: f.z * ca + rz * sa + uz * se };
  };
  let az = 0;
  let el = 0;
  let cur = evaluate(ctx, aimAt(az, el), guess.speed, true);
  if (!Number.isFinite(cur.miss)) return false;
  for (let iter = 0; iter < ctx.cfg.maxIterations; iter++) {
    if (reached(ctx, cur)) return true;
    if (ctx.evaluations + 3 > ctx.cfg.maxEvaluations) return false;
    const ea = evaluate(ctx, aimAt(az + FD_STEP, el), guess.speed, false);
    const ee = evaluate(ctx, aimAt(az, el + FD_STEP), guess.speed, false);
    if (!Number.isFinite(ea.miss) || !Number.isFinite(ee.miss)) return false;
    const j00 = (ea.ru - cur.ru) / FD_STEP;
    const j10 = (ea.rv - cur.rv) / FD_STEP;
    const j01 = (ee.ru - cur.ru) / FD_STEP;
    const j11 = (ee.rv - cur.rv) / FD_STEP;
    const det = j00 * j11 - j01 * j10;
    if (!(Math.abs(det) > 1e-9)) return false;
    let da = -(j11 * cur.ru - j01 * cur.rv) / det;
    let de = -(-j10 * cur.ru + j00 * cur.rv) / det;
    const turn = Math.sqrt(da * da + de * de);
    if (turn > MAX_TURN) {
      da *= MAX_TURN / turn;
      de *= MAX_TURN / turn;
    }
    let accepted = false;
    for (let k = 0, lambda = 1; k < 6 && ctx.evaluations < ctx.cfg.maxEvaluations; k++) {
      const next = evaluate(ctx, aimAt(az + lambda * da, el + lambda * de), guess.speed, true);
      if (next.miss < cur.miss) {
        az += lambda * da;
        el += lambda * de;
        cur = next;
        accepted = true;
        break;
      }
      lambda *= 0.5;
    }
    if (!accepted) return false;
  }
  return reached(ctx, cur);
}

/** Throws fanned out around the direct line, ordered by how close they pass to the hoop. */
function fanGuesses(ctx: Context): Guess[] {
  const { player } = ctx.world.state;
  const c = aimPoint(ctx.world.hoop, ctx.world.time);
  const dx = c.x - player.p.x;
  const dy = c.y - player.p.y;
  const dz = c.z - player.p.z;
  const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
  const f: Vec3 = { x: dx / distance, y: dy / distance, z: dz / distance };
  // Two axes across the line of sight
  const pick: Vec3 = Math.abs(f.y) < 0.9 ? { x: 0, y: 1, z: 0 } : { x: 1, y: 0, z: 0 };
  const a: Vec3 = { x: f.y * pick.z - f.z * pick.y, y: f.z * pick.x - f.x * pick.z, z: f.x * pick.y - f.y * pick.x };
  const al = length(a);
  a.x /= al;
  a.y /= al;
  a.z /= al;
  const b: Vec3 = { x: f.y * a.z - f.z * a.y, y: f.z * a.x - f.x * a.z, z: f.x * a.y - f.y * a.x };
  const base = preferredSpeed(distance);
  const found: (Guess & { miss: number })[] = [];
  for (const speed of [base, base * 0.7, Math.min(ctx.cfg.maxSpeed, base * 1.5)]) {
    for (const tilt of [0.35, 0.7, 1.05]) {
      for (let k = 0; k < 8; k++) {
        if (ctx.evaluations + 40 > ctx.cfg.maxEvaluations) break;
        const turn = (k / 8) * TWO_PI;
        const ct = Math.cos(tilt);
        const sa = Math.sin(tilt) * Math.cos(turn);
        const sb = Math.sin(tilt) * Math.sin(turn);
        const aim: Vec3 = {
          x: f.x * ct + a.x * sa + b.x * sb,
          y: f.y * ct + a.y * sa + b.y * sb,
          z: f.z * ct + a.z * sa + b.z * sb,
        };
        const e = evaluate(ctx, aim, speed, false);
        if (Number.isFinite(e.miss)) found.push({ aim, speed, miss: e.miss });
      }
    }
  }
  found.sort((p, q) => p.miss - q.miss);
  return found.slice(0, 4);
}

/** Scoring trials first, closest to the centre; then the smallest miss. */
function better(a: SolverTrial, b: SolverTrial): boolean {
  const sa = a.prediction.cross?.scored === true;
  const sb = b.prediction.cross?.scored === true;
  if (sa !== sb) return sa;
  if (sa && a.prediction.cross !== null && b.prediction.cross !== null) {
    return a.prediction.cross.offset < b.prediction.cross.offset;
  }
  return a.miss < b.miss;
}

/** Finds an aim and speed that throw the held ball through the hoop from the current state. */
export function solveShot(world: World, opts: SolverOptions = {}): SolverResult {
  const cfg: Settings = { ...DEFAULTS, ...opts };
  const axisU: Vec3 = { x: 0, y: 0, z: 0 };
  const axisV: Vec3 = { x: 0, y: 0, z: 0 };
  hoopAxes(world.hoop, axisU, axisV);
  const open: CourtDef = { ...world.hoop, tube: -1e6 };
  const center: Vec3 = { x: 0, y: 0, z: 0 };
  const ctx: Context = { world, cfg, trials: [], evaluations: 0, axisU, axisV, open, center };
  let solved = false;
  for (const guess of lambertGuesses(world, cfg)) {
    if (ctx.evaluations >= cfg.maxEvaluations * 0.4) break;
    solved = refine(ctx, guess);
    if (solved) break;
  }
  if (!solved) {
    for (const guess of fanGuesses(ctx)) {
      if (ctx.evaluations >= cfg.maxEvaluations) break;
      if (refine(ctx, guess)) break;
    }
  }
  let best: SolverTrial | null = null;
  for (const trial of ctx.trials) if (best === null || better(trial, best)) best = trial;
  if (best === null) {
    return { converged: false, aim: { ...world.state.player.aim }, speed: 0, trials: ctx.trials };
  }
  const limit = 0.35 * (world.hoop.radius - ballRadiusOf(world.state.ball.body));
  const cross = best.prediction.cross;
  const converged = cross !== null && cross.scored && cross.offset < limit;
  return { converged, aim: best.aim, speed: best.speed, trials: ctx.trials };
}

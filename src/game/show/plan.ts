/**
 * The schedule of a scoring show, as plain numbers: when each phase runs, how slow time is, how
 * often the picture and the figure's pose update, and how bright the screen is. Nothing here
 * touches rendering, so the flicker limits can be checked by unit tests.
 */

/** "boom" is a dunk: orange, loud. "swish" is a clean shot from range: bare paper, quiet. */
export type ShowKind = "boom" | "swish";

export type PhaseName = "freeze" | "flatten" | "impact" | "print" | "tear";

export interface ShowOptions {
  /** Drops impact frames and frame stepping; the print fades in instead. */
  reducedFlash: boolean;
  /** Softens camera moves and layer animation. */
  reducedMotion: boolean;
  /** Halves the show: used when the same kind of shot has already been shown this game. */
  short: boolean;
}

export interface Phase {
  name: PhaseName;
  start: number;
  end: number;
}

/** Which two-tone picture replaces the frame: 0 none, 1 white on black, 2 orange on white, 3 blue on black. */
export type ImpactMode = 0 | 1 | 2 | 3;

export interface ImpactStep {
  mode: ImpactMode;
  start: number;
  end: number;
}

export interface ShowPlan {
  kind: ShowKind;
  options: ShowOptions;
  phases: Phase[];
  impacts: ImpactStep[];
  /** Seconds from the start of the show to its end. */
  total: number;
  /** Seconds of the freeze a dunk leaps for; after them it hangs still at the top. */
  leap: number;
  /** Simulated seconds that pass during the freeze: the show must start this long before the ball crosses. */
  lead: number;
}

/** Share of real time the simulation runs at while the picture is frozen. */
export const FREEZE_SCALE = 1 / 20;
const HOLD_SCALE = 1 / 500;

/** Limits every show is built to respect. */
export const FLICKER_LIMITS = {
  /** Most luminance jumps allowed inside any one-second window. */
  jumpsPerSecond: 3,
  /** A change in mean luminance smaller than this is not a jump. */
  jumpSize: 0.1,
  /** A change slower than this (luminance per second) is a fade, not a jump. */
  jumpRate: 0.4,
  /** Shortest time a full-screen hue change (such as the red of a pluck) may take. */
  hueRamp: 0.3,
  /** Longest fade rate allowed when flashes are reduced, in luminance per second. */
  reducedRate: 2,
} as const;

/**
 * Mean screen luminance (0..1) of each picture the show can put up, as `scripts/game-flicker.mjs`
 * measures them.
 */
export const LUMINANCE = {
  night: 0.2,
  /** The leap of a dunk, with the sun in the picture. */
  leap: 0.32,
  /** A dunk hanging still, white line on the night, until the ball is in. */
  still: 0.12,
  flat: 0.35,
  impact1: 0.09,
  impact2: 0.86,
  impact3: 0.09,
  boom: 0.45,
  swish: 0.77,
} as const;

/** Impact frame colours as [background, shapes], display RGB 0..1. Kept here so tests can inspect them. */
export const IMPACT_COLORS: Record<1 | 2 | 3, [number[], number[]]> = {
  1: [
    [0.05, 0.03, 0.08],
    [1.0, 0.98, 0.94],
  ],
  2: [
    [1.0, 0.98, 0.94],
    [0.96, 0.48, 0.11],
  ],
  3: [
    [0.05, 0.03, 0.08],
    [0.1, 0.5, 0.92],
  ],
};

/** Seconds the print takes to fade in when flashes are reduced. */
export const REDUCED_FADE = 0.6;
/** Seconds the sheet takes to leave when flashes are reduced. */
const REDUCED_TEAR = 1;

export function planShow(kind: ShowKind, options: ShowOptions): ShowPlan {
  const k = options.short ? 0.5 : 1;
  // A dunk leaps, and hangs in the air for half a second before the ball goes in
  const leap = (kind === "boom" ? 0.42 : 0.5) * k;
  const freeze = kind === "boom" ? leap + 0.5 * k : leap;
  const flatten = (kind === "boom" ? 0.36 : 0.5) * k;
  const impactFrame = 0.06;
  // One frame of the negative, white on black, and the print: the screen brightens once
  const impactModes: ImpactMode[] = kind === "boom" && !options.reducedFlash && !options.reducedMotion ? [1] : [];
  // With flashes reduced the print fades in and out, and a fade is never hurried
  const print = options.reducedFlash ? Math.max(0.8 * k, REDUCED_FADE + 0.1) : 0.8 * k;
  const tear = options.reducedFlash ? REDUCED_TEAR : 0.6 * k;

  const phases: Phase[] = [];
  let t = 0;
  const push = (name: PhaseName, length: number): void => {
    phases.push({ name, start: t, end: t + length });
    t += length;
  };
  push("freeze", freeze);
  push("flatten", flatten);
  const impactStart = t;
  push("impact", impactFrame * impactModes.length);
  push("print", print);
  push("tear", tear);

  const impacts = impactModes.map((mode, i) => ({
    mode,
    start: impactStart + i * impactFrame,
    end: impactStart + (i + 1) * impactFrame,
  }));
  return { kind, options, phases, impacts, total: t, leap, lead: freeze * FREEZE_SCALE };
}

export function phaseAt(plan: ShowPlan, t: number): Phase {
  for (const phase of plan.phases) {
    if (t < phase.end && phase.end > phase.start) return phase;
  }
  return plan.phases[plan.phases.length - 1];
}

/** Progress 0..1 through the named phase at time `t`. */
export function phaseProgress(plan: ShowPlan, name: PhaseName, t: number): number {
  const phase = plan.phases.find((p) => p.name === name);
  if (!phase) return 0;
  if (phase.end <= phase.start) return t >= phase.end ? 1 : 0;
  return Math.min(1, Math.max(0, (t - phase.start) / (phase.end - phase.start)));
}

export function impactAt(plan: ShowPlan, t: number): ImpactMode {
  for (const step of plan.impacts) if (t >= step.start && t < step.end) return step.mode;
  return 0;
}

/** Simulation seconds per real second at time `t` of the show. */
export function timeScaleAt(plan: ShowPlan, t: number): number {
  const phase = phaseAt(plan, t);
  if (phase.name === "freeze") return FREEZE_SCALE;
  if (phase.name === "tear") {
    const p = phaseProgress(plan, "tear", t);
    return HOLD_SCALE + (1 - HOLD_SCALE) * p * p;
  }
  return HOLD_SCALE;
}

/** How many times per second the whole picture is redrawn; 0 means every display frame. */
export function pictureRateAt(plan: ShowPlan, t: number): number {
  if (plan.options.reducedFlash) return 0;
  return phaseAt(plan, t).name === "flatten" ? 8 : 0;
}

/** How many times per second the figure changes pose. */
export function poseRateAt(plan: ShowPlan, t: number): number {
  const name = phaseAt(plan, t).name;
  if (name === "freeze") return 8;
  if (name === "flatten") return 4;
  return 12;
}

/** Seconds the colours take to run out at the top of a dunk. */
export const DRAIN = 0.14;

/** Luminance of a dunk until the ball is in; null after that, and for any other show. */
function beforeSlam(plan: ShowPlan, t: number): number | null {
  const name = phaseAt(plan, t).name;
  if (plan.kind !== "boom" || (name !== "freeze" && name !== "flatten")) return null;
  const up = Math.min(1, t / plan.leap);
  const leapt = LUMINANCE.night + (LUMINANCE.leap - LUMINANCE.night) * up;
  // With flashes reduced the colours stay
  if (plan.options.reducedFlash || plan.options.reducedMotion) return leapt;
  const drained = Math.min(1, Math.max(0, (t - plan.leap) / DRAIN));
  return leapt + (LUMINANCE.still - leapt) * drained;
}

/** Mean screen luminance at time `t` of the show. */
export function luminanceAt(plan: ShowPlan, t: number): number {
  const printLum = plan.kind === "boom" ? LUMINANCE.boom : LUMINANCE.swish;
  const impact = impactAt(plan, t);
  if (impact === 1) return LUMINANCE.impact1;
  if (impact === 2) return LUMINANCE.impact2;
  if (impact === 3) return LUMINANCE.impact3;
  const phase = phaseAt(plan, t);
  const before = beforeSlam(plan, t);
  if (before !== null) return before;
  if (phase.name === "freeze") return LUMINANCE.night;
  if (phase.name === "flatten") {
    const p = phaseProgress(plan, "flatten", t);
    return LUMINANCE.night + (LUMINANCE.flat - LUMINANCE.night) * p;
  }
  if (phase.name === "print" || phase.name === "impact") {
    if (!plan.options.reducedFlash) return printLum;
    const p = Math.min(1, (t - phase.start) / REDUCED_FADE);
    const from = plan.kind === "boom" ? LUMINANCE.leap : LUMINANCE.flat;
    return from + (printLum - from) * p;
  }
  // Tear: the sheet keeps the print's brightness until it starts to shrink away
  const p = phaseProgress(plan, "tear", t);
  const leave = Math.min(1, Math.max(0, (p - 0.3) / 0.7));
  return printLum + (LUMINANCE.night - printLum) * leave * leave * (3 - 2 * leave);
}

export interface LuminanceJump {
  /** Middle of the jump, in seconds. */
  time: number;
  /** Signed change in luminance. */
  change: number;
}

/**
 * Finds the luminance jumps in a track sampled every `dt` seconds: monotonic runs that change
 * the mean luminance by at least `jumpSize` at a rate of at least `jumpRate` per second.
 */
export function findJumps(samples: ArrayLike<number>, dt: number): LuminanceJump[] {
  const jumps: LuminanceJump[] = [];
  const wiggle = 0.004;
  let runStart = 0;
  let direction = 0;
  const close = (end: number): void => {
    const change = samples[end] - samples[runStart];
    const seconds = Math.max(dt, (end - runStart) * dt);
    const big = Math.abs(change) >= FLICKER_LIMITS.jumpSize;
    if (big && Math.abs(change) / seconds >= FLICKER_LIMITS.jumpRate) {
      jumps.push({ time: ((runStart + end) / 2) * dt, change });
    }
  };
  for (let i = 1; i < samples.length; i++) {
    const step = samples[i] - samples[i - 1];
    const dir = step > wiggle * dt ? 1 : step < -wiggle * dt ? -1 : 0;
    if (dir === 0) {
      if (direction !== 0) close(i - 1);
      direction = 0;
      runStart = i;
    } else if (dir !== direction) {
      if (direction !== 0) close(i - 1);
      direction = dir;
      runStart = i - 1;
    }
  }
  if (direction !== 0) close(samples.length - 1);
  return jumps;
}

/** The largest number of jumps that fall inside any window of `windowSeconds`. */
export function maxJumpsPerWindow(jumps: LuminanceJump[], windowSeconds = 1): number {
  let most = 0;
  for (let i = 0; i < jumps.length; i++) {
    let count = 0;
    for (let k = i; k < jumps.length && jumps[k].time - jumps[i].time < windowSeconds; k++) count++;
    most = Math.max(most, count);
  }
  return most;
}

/** Samples the luminance of a whole show, with `before` and `after` seconds of night around it. */
export function luminanceTrack(plan: ShowPlan, dt: number, before = 0.5, after = 0.5): number[] {
  const samples: number[] = [];
  for (let t = -before; t < plan.total + after; t += dt) {
    samples.push(t < 0 || t >= plan.total ? LUMINANCE.night : luminanceAt(plan, t));
  }
  return samples;
}

/**
 * Runtime guard: counts the jumps actually put on screen and refuses another one once the
 * one-second budget is spent, whatever asked for it.
 */
export class FlashGovernor {
  private readonly times: number[] = [];

  /** Asks to show a jump at `now` (seconds). Returns false when it must be skipped. */
  request(now: number): boolean {
    while (this.times.length > 0 && now - this.times[0] >= 1) this.times.shift();
    if (this.times.length >= FLICKER_LIMITS.jumpsPerSecond) return false;
    this.times.push(now);
    return true;
  }
}

/**
 * Decides how much of the world a device gets: the live scene at full quality, a lighter
 * live scene, or only the still cover picture. Pure functions over a plain description of the
 * device, so the rules are unit-tested.
 */

export type Tier = "still" | "pixel" | "light" | "full";

export interface DeviceInfo {
  webgl2: boolean;
  /** WebGL is drawn on the processor: no graphics card, or one the browser will not use */
  softwareRenderer?: boolean;
  /** The visitor asked the system for less motion */
  reducedMotion: boolean;
  /** The browser's data-saver flag */
  saveData: boolean;
  /** Viewport width in CSS pixels */
  width: number;
  /** navigator.deviceMemory in GB, when the browser tells */
  memory?: number;
  /** navigator.hardwareConcurrency */
  cores?: number;
  /** Touch is the main pointer */
  coarsePointer: boolean;
}

export interface TierSettings {
  live: boolean;
  /** Upper limit for the device pixel ratio */
  maxPixelRatio: number;
  /** Start in the pixel style, which draws the picture small */
  pixelFirst: boolean;
  /** Foliage sway and the redrawn-line flicker */
  motion: boolean;
}

export const SMALL_SCREEN = 560;

/** Names browsers give a WebGL the processor draws: its shaders alone take seconds to compile */
const SOFTWARE_RENDERER =
  /swiftshader|llvmpipe|softpipe|lavapipe|swrast|software rasterizer|basic render driver/i;

/** Whether a renderer name, as `WEBGL_debug_renderer_info` gives it, is a software one */
export function isSoftwareRenderer(name: string): boolean {
  return SOFTWARE_RENDERER.test(name);
}

export function decideTier(device: DeviceInfo): Tier {
  if (!device.webgl2 || device.saveData || device.softwareRenderer) return "still";
  const weak = (device.memory ?? 8) <= 2 || (device.cores ?? 8) <= 2;
  if (weak) return "still";
  const modest =
    device.width < SMALL_SCREEN ||
    device.coarsePointer ||
    (device.memory ?? 8) <= 4 ||
    (device.cores ?? 8) <= 4;
  return modest ? "light" : "full";
}

export function tierSettings(tier: Tier, reducedMotion: boolean): TierSettings {
  const motion = !reducedMotion;
  switch (tier) {
    case "still":
      return { live: false, maxPixelRatio: 1, pixelFirst: false, motion: false };
    case "pixel":
      return { live: true, maxPixelRatio: 1.5, pixelFirst: true, motion };
    case "light":
      return { live: true, maxPixelRatio: 1.5, pixelFirst: false, motion };
    case "full":
      return { live: true, maxPixelRatio: 2, pixelFirst: false, motion };
  }
}

/**
 * One step down when frames stay slow; `null` when there is nothing lower to try. The pixel tier
 * is never stepped to: it is a style of its own, and a style is the visitor's to choose.
 */
export function lowerTier(tier: Tier): Tier | null {
  if (tier === "full") return "light";
  if (tier === "light" || tier === "pixel") return "still";
  return null;
}

export interface Governor {
  /** Smoothed frame time in milliseconds, each frame counted for a quarter second at most */
  average: number;
  /** Seconds the average has stayed above `SLOW_FRAME_MS` */
  slowFor: number;
  /** Smoothed frame time in milliseconds, each frame counted for a second at most */
  stallAverage: number;
  /** Seconds that average has stayed above `HOPELESS_FRAME_MS` */
  stalledFor: number;
}

export interface GovernorVerdict {
  next: Governor;
  /** Frames have been slow for a few seconds: a lower tier may keep up */
  drop: boolean;
  /**
   * Frames have taken longer than `HOPELESS_FRAME_MS` for a few seconds: the scene cannot be
   * drawn here at any tier. WebGL drawn in software under a renderer whose name is kept back
   * looks so.
   */
  hopeless: boolean;
}

export const SLOW_FRAME_MS = 42;
export const SLOW_SECONDS = 3;
/** The most one frame counts for: anything longer is a gap (a hidden tab), not a frame */
const LONGEST_FRAME_MS = 250;
/** Frames slower than this, under ten a second, leave no tier of the scene worth drawing */
export const HOPELESS_FRAME_MS = 100;
/** The most one frame counts for in telling that: a longer gap is a hidden tab */
const LONGEST_STALL_MS = 1000;

export function createGovernor(): Governor {
  return { average: 16, slowFor: 0, stallAverage: 16, stalledFor: 0 };
}

/**
 * Feed one frame's duration. Returns the updated governor, whether the world should drop a
 * tier now (frames have been slower than about 24 per second for three seconds), and whether
 * it should give the scene up (slower than ten per second for three seconds).
 */
export function governorStep(governor: Governor, frameMs: number): GovernorVerdict {
  const stall = Math.min(frameMs, LONGEST_STALL_MS);
  const stallAverage = governor.stallAverage + (stall - governor.stallAverage) * 0.08;
  const stalledFor =
    stallAverage > HOPELESS_FRAME_MS ? governor.stalledFor + stall / 1000 : 0;
  if (stalledFor >= SLOW_SECONDS) return { next: createGovernor(), drop: true, hopeless: true };
  const counted = Math.min(frameMs, LONGEST_FRAME_MS);
  const average = governor.average + (counted - governor.average) * 0.08;
  const slowFor = average > SLOW_FRAME_MS ? governor.slowFor + counted / 1000 : 0;
  const next = { average, slowFor, stallAverage, stalledFor };
  if (slowFor >= SLOW_SECONDS) {
    return { next: { ...next, average: 16, slowFor: 0 }, drop: true, hopeless: false };
  }
  return { next, drop: false, hopeless: false };
}

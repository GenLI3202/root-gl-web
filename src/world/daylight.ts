/**
 * The valley's light. There is one sky, one sun and one hour for both banks. On a light page
 * the valley always has fine daylight, and the clock over the cabin only chooses which: the
 * clear morning, the high noon or the gold of the afternoon. On a dark page it is the blue
 * hour, with a moon and the lamps burning on both banks. Pure functions with no three.js, so
 * the rules are tested.
 */
import type { Vec3 } from "./camera";
import { rgb } from "./palette";
import type { RGB } from "./palette";

/** The zone whose wall clock the cabin keeps */
export const CABIN_ZONE = "Europe/Berlin";

/** The hour on the wall clock of a zone, 0..24 with minutes as a fraction */
export function clockHour(date: Date, zone: string = CABIN_ZONE): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: zone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const read = (type: string): number =>
    Number(parts.find((part) => part.type === type)?.value ?? 0);
  return read("hour") + read("minute") / 60;
}

export const HOURS = ["morning", "noon", "afternoon", "night"] as const;
export type Hour = (typeof HOURS)[number];

export function isHour(value: unknown): value is Hour {
  return typeof value === "string" && (HOURS as readonly string[]).includes(value);
}

/** One state of the light over the whole valley */
export interface Light {
  /** Direction to the light that shades the valley and throws its shadows: +x east, +y up */
  sunDir: Vec3;
  /** What the light does to a colour it falls on, and what the shade does to it */
  sun: RGB;
  shade: RGB;
  /** The sky from the top of the sheet to the horizon */
  skyTop: RGB;
  skyMid: RGB;
  skyLow: RGB;
  /** A cloud's lit side, its belly and its shaded side */
  cloudLit: RGB;
  cloudWarm: RGB;
  cloudShade: RGB;
  /** The mist between the peaks and the haze over far ground */
  mist: RGB;
  /** Laid over the finished drawing: white by day, deep blue by night */
  grade: RGB;
  /** 0 by day, 1 when the stars and the moon are out */
  night: number;
  /** 0..1, how bright windows and lanterns burn */
  lamps: number;
}

const direction = (x: number, y: number, z: number): Vec3 => {
  const length = Math.hypot(x, y, z);
  return [x / length, y / length, z / length];
};

export const LIGHTS: Readonly<Record<Hour, Light>> = {
  morning: {
    sunDir: direction(-0.62, 0.5, 0.52),
    sun: rgb("#fff3dc"),
    shade: rgb("#7f8dbd"),
    skyTop: rgb("#8db2e6"),
    skyMid: rgb("#cfdff0"),
    skyLow: rgb("#fbe3bd"),
    cloudLit: rgb("#fff6e6"),
    cloudWarm: rgb("#fbd9b4"),
    cloudShade: rgb("#b9c1de"),
    mist: rgb("#f7ebde"),
    grade: [1, 1, 1],
    night: 0,
    lamps: 0.12,
  },
  noon: {
    sunDir: direction(-0.42, 0.74, 0.5),
    sun: rgb("#fffaf0"),
    shade: rgb("#7d92c4"),
    skyTop: rgb("#7eaae8"),
    skyMid: rgb("#b4d2f0"),
    skyLow: rgb("#f4ead2"),
    cloudLit: rgb("#fffaf0"),
    cloudWarm: rgb("#f8e6cf"),
    cloudShade: rgb("#b3c2e0"),
    mist: rgb("#f7f0e6"),
    grade: [1, 1, 1],
    night: 0,
    lamps: 0.08,
  },
  afternoon: {
    sunDir: direction(-0.55, 0.58, 0.6),
    sun: rgb("#fff0d2"),
    shade: rgb("#7f86bb"),
    skyTop: rgb("#86a8e4"),
    skyMid: rgb("#bfcfea"),
    skyLow: rgb("#fbdcab"),
    cloudLit: rgb("#fdeed4"),
    cloudWarm: rgb("#f8c07c"),
    cloudShade: rgb("#c9b9d2"),
    mist: rgb("#f7ebdd"),
    grade: [1, 1, 1],
    night: 0,
    lamps: 0.2,
  },
  night: {
    sunDir: direction(-0.45, 0.7, 0.55),
    sun: rgb("#f2f4ff"),
    shade: rgb("#6f7fc0"),
    skyTop: rgb("#3a5596"),
    skyMid: rgb("#566fab"),
    skyLow: rgb("#8f8fb4"),
    cloudLit: rgb("#97a4cc"),
    cloudWarm: rgb("#8887b4"),
    cloudShade: rgb("#51639b"),
    mist: rgb("#7d8fbb"),
    grade: rgb("#7388bf"),
    night: 1,
    lamps: 1,
  },
};

/** Which light the valley has at `date`; a dark page always has the blue hour */
export function hourAt(date: Date, dark: boolean): Hour {
  if (dark) return "night";
  const hour = clockHour(date);
  if (hour >= 5 && hour < 10.5) return "morning";
  if (hour >= 10.5 && hour < 15) return "noon";
  return "afternoon";
}

const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
const mix3 = (a: RGB | Vec3, b: RGB | Vec3, t: number): [number, number, number] => [
  mix(a[0], b[0], t),
  mix(a[1], b[1], t),
  mix(a[2], b[2], t),
];

/** Part of the way from one light to another */
export function blendLights(from: Light, to: Light, t: number): Light {
  return {
    sunDir: direction(...mix3(from.sunDir, to.sunDir, t)),
    sun: mix3(from.sun, to.sun, t),
    shade: mix3(from.shade, to.shade, t),
    skyTop: mix3(from.skyTop, to.skyTop, t),
    skyMid: mix3(from.skyMid, to.skyMid, t),
    skyLow: mix3(from.skyLow, to.skyLow, t),
    cloudLit: mix3(from.cloudLit, to.cloudLit, t),
    cloudWarm: mix3(from.cloudWarm, to.cloudWarm, t),
    cloudShade: mix3(from.cloudShade, to.cloudShade, t),
    mist: mix3(from.mist, to.mist, t),
    grade: mix3(from.grade, to.grade, t),
    night: mix(from.night, to.night, t),
    lamps: mix(from.lamps, to.lamps, t),
  };
}

/** Where the light comes from before it has risen: low, from the picture's left */
const BEFORE_RISING = direction(-0.93, 0.17, 0.33);

/**
 * A light on its way up, `risen` 0..1: its shadows start long and from the side and end where
 * the hour puts them, and the lamps come on with it
 */
export function risingLight(light: Light, risen: number): Light {
  if (risen >= 1) return light;
  return {
    ...light,
    sunDir: direction(...mix3(BEFORE_RISING, light.sunDir, risen)),
    lamps: light.lamps * risen,
  };
}

const DAWN: Light = {
  sunDir: LIGHTS.morning.sunDir,
  sun: rgb("#ffe6d0"),
  shade: rgb("#8591c6"),
  skyTop: rgb("#96b0e4"),
  skyMid: rgb("#e4cfe2"),
  skyLow: rgb("#ffd2b4"),
  cloudLit: rgb("#fff0e2"),
  cloudWarm: rgb("#fbc2b2"),
  cloudShade: rgb("#bdb4dc"),
  mist: rgb("#f7e3e2"),
  grade: [0.97, 0.94, 0.99],
  night: 0.04,
  lamps: 0.4,
};

const DUSK: Light = {
  sunDir: LIGHTS.afternoon.sunDir,
  sun: rgb("#ffcf9c"),
  shade: rgb("#7478b4"),
  skyTop: rgb("#5f77c0"),
  skyMid: rgb("#c9a0ba"),
  skyLow: rgb("#ffb268"),
  cloudLit: rgb("#ffd9a8"),
  cloudWarm: rgb("#f7935c"),
  cloudShade: rgb("#8d80b4"),
  mist: rgb("#ecc3b0"),
  grade: [0.95, 0.86, 0.89],
  night: 0.22,
  lamps: 0.85,
};

/** The hour on the dial at which each light rests */
export const REST_HOUR: Readonly<Record<Hour, number>> = {
  morning: 8.5,
  noon: 12.5,
  afternoon: 16,
  night: 22,
};

/** The day as it goes round: what the light is like at some hours, in order */
const ROUND_THE_CLOCK: readonly (readonly [number, Light])[] = [
  [4.6, LIGHTS.night],
  [6, DAWN],
  [REST_HOUR.morning, LIGHTS.morning],
  [REST_HOUR.noon, LIGHTS.noon],
  [REST_HOUR.afternoon, LIGHTS.afternoon],
  [18.4, DUSK],
  [20.2, LIGHTS.night],
  [REST_HOUR.night, LIGHTS.night],
];

const aroundClock = (hour: number): number => ((hour % 24) + 24) % 24;

/** How high the sun (or, at night, the moon) stands at an hour, 0..1 */
function heightAt(hour: number): number {
  const h = aroundClock(hour);
  const day = Math.sin((Math.PI * (h - 5)) / 14.4);
  const night = Math.sin((Math.PI * (aroundClock(h - 19.4))) / 9.6);
  return Math.max(0.16, h > 5 && h < 19.4 ? day : night * 0.85);
}

/**
 * How far the light goes round for each hour, in radians: a good way as the day goes on, and
 * little toward the morning, where it would come round behind the cabin
 */
const TURN_AN_HOUR = { on: 0.2, back: 0.06 } as const;

/**
 * The light at any hour of the dial, reached by turning the day on from where it rests: the
 * colours go through dawn, day, dusk and night, and the shadows swing round and grow long
 * with the sun, starting from where they lie at rest.
 */
export function lightAtHour(rest: Hour, hour: number): Light {
  const h = aroundClock(hour);
  const next = ROUND_THE_CLOCK.findIndex(([at]) => at > h);
  const [fromAt, from] = ROUND_THE_CLOCK[(next < 0 ? ROUND_THE_CLOCK.length : next) - 1] ?? [
    ROUND_THE_CLOCK[ROUND_THE_CLOCK.length - 1][0] - 24,
    LIGHTS.night,
  ];
  const [toAt, to] = next < 0 ? [ROUND_THE_CLOCK[0][0] + 24, LIGHTS.night] : ROUND_THE_CLOCK[next];
  const tone = blendLights(from, to, (h - fromAt) / (toAt - fromAt));
  const [x, y, z] = LIGHTS[rest].sunDir;
  const past = hour - REST_HOUR[rest];
  const turn = past * (past > 0 ? TURN_AN_HOUR.on : TURN_AN_HOUR.back);
  const cos = Math.cos(turn);
  const sin = Math.sin(turn);
  const height = y * (heightAt(hour) / heightAt(REST_HOUR[rest]));
  return { ...tone, sunDir: direction(x * cos + z * sin, height, z * cos - x * sin) };
}

/** Where the sun or the moon is drawn while the day rests: over the gap between the ranges */
const ORB_AZIMUTH = 0.054;
const ORB_HEIGHT = 0.134;
/** Radians across the sky for one hour of the dial: the picture is some fifteen hours wide */
const ORB_AN_HOUR = 1 / 15;

/** Which way the drawn sun or moon lies when the day has been turned on by `shift` hours */
export function orbAt(shift: number): Vec3 {
  const azimuth = ORB_AZIMUTH + shift * ORB_AN_HOUR;
  // It rises and sets a little toward the picture's sides
  const height = Math.max(0.045, ORB_HEIGHT - 0.42 * (shift * ORB_AN_HOUR) ** 2);
  return direction(Math.sin(azimuth), height, -Math.cos(azimuth));
}

/** Hours the day is turned on when the orb is held at this azimuth */
export function shiftAt(azimuth: number): number {
  const shift = (azimuth - ORB_AZIMUTH) / ORB_AN_HOUR;
  return Math.min(8, Math.max(-9, shift));
}

/** Whether the stove is lit: mornings and evenings, and all day when it is cold out */
export function stoveLit(hour: number, celsius?: number): boolean {
  if (hour < 5.5 || hour >= 23) return false;
  if (celsius !== undefined && celsius < 4) return true;
  return (hour >= 6 && hour < 9) || (hour >= 17 && hour < 22.5);
}

/**
 * A clock that starts at the moment named by `?clock=` in an address (anything `Date` can
 * read, such as 2026-12-10T17:30:00+01:00) and runs on from there; `undefined` when the
 * address names none. For looking at the valley at another hour.
 */
export function clockFromAddress(search: string): (() => Date) | undefined {
  const asked = new URLSearchParams(search).get("clock");
  if (!asked) return undefined;
  const start = new Date(asked).getTime();
  if (!Number.isFinite(start)) return undefined;
  const opened = Date.now();
  return () => new Date(start + (Date.now() - opened));
}

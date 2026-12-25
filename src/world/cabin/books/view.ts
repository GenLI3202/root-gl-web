/**
 * How a case is looked at from close by: near enough for the titles on the spines to be read, all
 * of the case where the screen has room for it, and else a part that is moved along by a finger.
 * Plain arithmetic.
 */
import type { Pose } from "../../camera";
import { clamp } from "../../noise";
import { fovForAspect } from "../../views";
import { caseInValley } from "./plan";
import type { BookCase } from "./plan";
import type { Volume } from "./shelve";

/** How far out from the wall the spines stand in a row, in metres */
export const SPINES = 0.29;
/** Points of the screen to a metre of the shelf: no fewer, or nobody reads a spine; about as many on a large one */
const SCALE = { least: 460, most: 620, ofHeight: 0.84 } as const;
/** What is seen over and under the rows, and beside the case, in metres */
const ABOUT = { over: 0.28, under: 0.27, beside: 0.12 } as const;
const LENS = 34;
const WIDEST = 60;
/** The eye stands so much higher than what it looks at */
const EYE_OVER = 0.07;

/** What of a case is looked at: its rows from the lowest foot to the highest head */
export interface Rows {
  low: number;
  high: number;
  /** Where its books begin */
  first: number;
}

export function rowsOf(volumes: readonly Volume[]): Rows {
  if (volumes.length === 0) return { low: 1.1, high: 1.4, first: 0 };
  return {
    low: Math.min(...volumes.map(({ y }) => y)),
    high: Math.max(...volumes.map(({ y, high }) => y + high)),
    first: volumes[0].u,
  };
}

export interface Pan {
  u: number;
  y: number;
}

export interface Framing {
  pose: Pose;
  /** Points of the screen to a metre at the spines */
  scale: number;
  /** How far one can move along the case to either side, and up and down it */
  most: Pan;
}

export function framing(one: BookCase, rows: Rows, screen: { wide: number; high: number }, pan: Pan): Framing {
  const tall = rows.high - rows.low + ABOUT.over + ABOUT.under;
  const scale = clamp(
    Math.min(screen.high / tall, screen.wide / (one.wide + 2 * ABOUT.beside)),
    SCALE.least,
    Math.max(SCALE.most, screen.high * SCALE.ofHeight)
  );
  const [seenWide, seenHigh] = [screen.wide / scale, screen.high / scale];
  const most: Pan = {
    u: Math.max(0, one.wide / 2 + 0.09 - seenWide / 2),
    y: Math.max(0, tall / 2 - seenHigh / 2),
  };
  const fov = fovForAspect(LENS, screen.wide / screen.high, WIDEST);
  const far = seenHigh / 2 / Math.tan((fov * Math.PI) / 360);
  const u = clamp(pan.u, -most.u, most.u);
  const y = (rows.low - ABOUT.under + rows.high + ABOUT.over) / 2 + clamp(pan.y, -most.y, most.y);
  return {
    pose: {
      position: caseInValley(one, u, y + EYE_OVER, SPINES + far),
      target: caseInValley(one, u, y, SPINES),
      fov: LENS,
      widest: WIDEST,
    },
    scale,
    most,
  };
}

/** Where one begins: with the first book in the picture, when not all of the case is */
export const firstPan = (one: BookCase, rows: Rows, screen: { wide: number; high: number }): Pan => {
  const { most } = framing(one, rows, screen, { u: 0, y: 0 });
  return { u: rows.first < 0 ? -most.u : most.u, y: most.y };
};

/** Moved just as far as it takes for a book to stand well inside the picture */
export function panTo(
  one: BookCase, rows: Rows, screen: { wide: number; high: number }, pan: Pan, { u, y, high }: Volume
): Pan {
  const { most, scale } = framing(one, rows, screen, pan);
  const half = { u: screen.wide / scale / 2 - 0.09, y: screen.high / scale / 2 - 0.12 };
  const middle = (rows.low - ABOUT.under + rows.high + ABOUT.over) / 2;
  const near = (now: number, low: number, up: number, within: number): number =>
    clamp(now, up - within, Math.max(up - within, low + within));
  return {
    u: clamp(near(pan.u, u, u, half.u), -most.u, most.u),
    y: clamp(near(pan.y, y - middle, y + high - middle, half.y), -most.y, most.y),
  };
}

/**
 * Sharing the main thread. Building the valley is a few hundred milliseconds of work on a fast
 * machine and several times that on a phone; done in one go it would hold up scrolling and
 * taps. Long work calls `await pace()` between its steps, and gives way to the page whenever
 * the current stretch has run for its slice. No three.js here.
 */

/** Resolves once the page has had its turn; does nothing while the slice has time left */
export type Pace = () => Promise<void>;

/** A stretch of work this long is followed by a turn for the page, in milliseconds */
export const SLICE_MS = 8;

interface Yielding {
  scheduler?: { yield?: () => Promise<void> };
}

/** Give the page one turn: input, scrolling and painting come before the rest of the work */
export function giveWay(): Promise<void> {
  const scheduler = (globalThis as Yielding).scheduler;
  if (typeof scheduler?.yield === "function") return scheduler.yield();
  return new Promise((resolve) => setTimeout(resolve, 0));
}

/** A pace for one job; `now` and `rest` are replaceable so that tests need no clock */
export function createPace(
  sliceMs: number = SLICE_MS,
  now: () => number = () => performance.now(),
  rest: () => Promise<void> = giveWay
): Pace {
  let began = now();
  return async (): Promise<void> => {
    if (now() - began < sliceMs) return;
    await rest();
    began = now();
  };
}

/** A pace that never waits, for work that may run in one go */
export const unpaced: Pace = () => Promise.resolve();

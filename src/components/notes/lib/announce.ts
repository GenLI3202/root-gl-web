/**
 * Polite screen-reader announcements for widgets driven by sliders. The visible readouts update
 * on every input event; the live region gets one sentence once the value has stayed put for
 * `delayMs`, so dragging a slider or holding an arrow key does not queue a stream of sentences.
 */

/** Anything with text content: a live-region element in the page, a plain object in tests */
export interface TextTarget {
  textContent: string | null;
}

export interface Announcer {
  /** Schedules `text` for the live region, replacing anything still waiting */
  say: (text: string) => void;
  /** Drops a pending announcement */
  cancel: () => void;
}

/** Delay after the last change before the live region is written (ms) */
export const ANNOUNCE_DELAY_MS = 600;

export function createAnnouncer(
  target: TextTarget,
  delayMs: number = ANNOUNCE_DELAY_MS,
): Announcer {
  let timer: ReturnType<typeof setTimeout> | null = null;
  const cancel = (): void => {
    if (timer !== null) clearTimeout(timer);
    timer = null;
  };
  const say = (text: string): void => {
    cancel();
    timer = setTimeout(() => {
      timer = null;
      target.textContent = text;
    }, delayMs);
  };
  return { say, cancel };
}

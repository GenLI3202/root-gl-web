/**
 * Keeps the sound of a page awake. A phone puts it to sleep by itself: in the background, behind a
 * locked screen, during a call, which Safari calls "interrupted" and not "suspended". And Safari
 * lets it begin or go on only out of a tap that has ended, not of one that has begun.
 */

/** What counts as a tap for every browser */
const TAPS = ["touchend", "pointerup", "click", "keydown"] as const;

export interface Awake {
  /** Now, whether anybody wants it or not; out of a click or a key press */
  wake(): void;
  /** No longer looks after it */
  stop(): void;
}

/** `wanted`: whether the sound is on. While the page is hidden there is none */
export function keepAwake(ctx: AudioContext, wanted: () => boolean): Awake {
  const wake = (): void => {
    if (ctx.state === "running" || ctx.state === "closed") return;
    // Refused outside of a tap: the next tap asks again
    void ctx.resume().catch(() => undefined);
  };
  const tapped = (): void => {
    if (wanted()) wake();
  };
  const shown = (): void => {
    if (document.hidden) void ctx.suspend().catch(() => undefined);
    else tapped();
  };
  // Before anybody can keep the tap for themselves
  for (const type of TAPS) window.addEventListener(type, tapped, { capture: true, passive: true });
  document.addEventListener("visibilitychange", shown);
  return {
    wake,
    stop(): void {
      for (const type of TAPS) window.removeEventListener(type, tapped, { capture: true });
      document.removeEventListener("visibilitychange", shown);
    },
  };
}

/**
 * Brings the cover of the valley to life and takes it down again. The code of the valley is asked
 * for only here, when the cover is really shown: the plain home page fetches none of it.
 */
import type { CoverHooks } from "./ui";

/** The cover as it was before the valley moved in, and the way out for the valley */
let shown: { root: HTMLElement; blank: HTMLElement; unmount: () => void } | null = null;
/** Counts what was asked for: a valley that comes too late is not wanted any more */
let asked = 0;

export async function raiseCover(root: HTMLElement, hooks: CoverHooks = {}): Promise<void> {
  lowerCover();
  asked += 1;
  const mine = asked;
  const { mountWorld } = await import("./ui");
  if (mine !== asked || !root.isConnected) return;
  const blank = root.cloneNode(true) as HTMLElement;
  shown = { root, blank, unmount: mountWorld(root, hooks) };
}

/** Takes the valley down and leaves the cover as if it had never been there */
export function lowerCover(): void {
  asked += 1;
  if (!shown) return;
  const { root, blank, unmount } = shown;
  shown = null;
  unmount();
  if (root.isConnected) root.replaceWith(blank);
}

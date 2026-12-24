/**
 * Brings the cover of the valley to life and takes it down again. The code of the valley is asked
 * for only here, when the cover is really shown: the plain home page fetches none of it.
 */
import type { CoverHooks } from "./ui";

/** The way out for the valley that is shown */
let shown: (() => void) | null = null;
/** Counts what was asked for: a valley that comes too late is not wanted any more */
let asked = 0;

const fetchCode = (): Promise<typeof import("./ui")> => import("./ui");
// Where the page opens on the valley its code comes while the page is still loading
if (document.documentElement.classList.contains("in-valley")) fetchCode().catch(() => undefined);

export async function raiseCover(root: HTMLElement, hooks?: CoverHooks): Promise<void> {
  lowerCover();
  const mine = asked;
  const { showWorld } = await fetchCode();
  if (mine === asked && root.isConnected) shown = showWorld(root, hooks);
}

/** Takes the valley down and leaves the cover as if it had never been there */
export function lowerCover(): void {
  asked += 1;
  const leave = shown;
  shown = null;
  leave?.();
}

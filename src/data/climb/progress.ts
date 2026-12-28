import { parseProgress, type SnowProgress } from "@/data/snow/progress";

/**
 * Which climbing lessons a visitor ticked off and which one they opened last, kept in this browser
 * only (localStorage "climb-progress"). The shape and its checks are the snow school's.
 */
export type ClimbProgress = SnowProgress;

export const PROGRESS_KEY = "climb-progress";

export function readProgress(lessons: readonly string[]): ClimbProgress {
  try {
    return parseProgress(localStorage.getItem(PROGRESS_KEY), lessons);
  } catch {
    return { done: [], last: null };
  }
}

export function writeProgress(p: ClimbProgress): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(p));
  } catch {
    /* private mode: the ticks last until the page closes */
  }
}

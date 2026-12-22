/**
 * Where a visitor is on the run, kept in this browser only (localStorage "snow-progress"): the
 * lessons they ticked off and the one they opened last.
 */
export interface SnowProgress {
  done: string[];
  last: string | null;
}

export const PROGRESS_KEY = "snow-progress";
const EMPTY: SnowProgress = { done: [], last: null };

/** Reads what was stored, dropping anything that is not a lesson of the course */
export function parseProgress(raw: string | null, lessons: readonly string[]): SnowProgress {
  if (!raw) return { ...EMPTY };
  try {
    const v: unknown = JSON.parse(raw);
    if (!v || typeof v !== "object") return { ...EMPTY };
    const { done, last } = v as { done?: unknown; last?: unknown };
    const known = Array.isArray(done) ? lessons.filter((id) => done.includes(id)) : [];
    return { done: known, last: typeof last === "string" && lessons.includes(last) ? last : null };
  } catch {
    return { ...EMPTY };
  }
}

export function toggleDone(p: SnowProgress, id: string, done: boolean): SnowProgress {
  const rest = p.done.filter((d) => d !== id);
  return { ...p, done: done ? [...rest, id] : rest };
}

/** The lesson to do next: the first one after the furthest ticked lesson that is not ticked itself, else the first open one */
export function nextLesson(p: SnowProgress, lessons: readonly string[]): string | null {
  const furthest = Math.max(-1, ...p.done.map((id) => lessons.indexOf(id)));
  return (
    lessons.find((id, i) => i > furthest && !p.done.includes(id)) ??
    lessons.find((id) => !p.done.includes(id)) ??
    null
  );
}

export function readProgress(lessons: readonly string[]): SnowProgress {
  try {
    return parseProgress(localStorage.getItem(PROGRESS_KEY), lessons);
  } catch {
    return { ...EMPTY };
  }
}

export function writeProgress(p: SnowProgress): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(p));
  } catch {
    /* private mode: the ticks last until the page closes */
  }
}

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

/**
 * The lesson to do next, in a course that branches (`groups`: the main way, then every branch). One
 * goes on along the way one was on last, after the furthest lesson ticked there; where that ends, with
 * the first lesson left out on the main way, and then with the branches one after the other.
 */
export function nextLesson(p: SnowProgress, groups: readonly (readonly string[])[]): string | null {
  const left = (ids: readonly string[]): string | undefined => ids.find((id) => !p.done.includes(id));
  const begun = groups.filter((ids) => ids.some((id) => p.done.includes(id)));
  const way = begun.find((ids) => p.last && ids.includes(p.last)) ?? begun.at(-1) ?? [];
  const furthest = way.findLastIndex((id) => p.done.includes(id));
  return left(way.slice(furthest + 1)) ?? left(groups.flat()) ?? null;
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

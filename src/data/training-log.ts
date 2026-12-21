/**
 * The training log. It lives only in the visitor's browser (localStorage); nothing here is sent
 * anywhere. The functions are pure: they take a log and
 * return a new one, so the session pages and the log page share one set of rules.
 *
 * A session page records each set that runs to its end (the engine's "follow-set") into the
 * day's open entry for that session, and closes the entry when the session ends ("follow-done").
 */

export interface LogEntry {
  /** unique: the session and the moment the entry was opened */
  id: string;
  /** session id, as in the manifest (IRON_LEGS, ROCK_PULL …) */
  session: string;
  /** the visitor's local date of the first finished set, YYYY-MM-DD */
  day: string;
  /** when the last set finished or the session ended (ms since 1970) */
  at: number;
  /** exercise id → sets finished */
  sets: Record<string, number>;
  /** the session ran to its end */
  done: boolean;
}

export const LOG_KEY = "training-log";
const DAY_MS = 86_400_000;

/** The local calendar date of a moment, YYYY-MM-DD */
export function localDay(t: number): string {
  const d = new Date(t);
  const pad = (n: number): string => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** The Monday that starts the week of a YYYY-MM-DD date */
export function weekOf(day: string): string {
  const [y, m, d] = day.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  const back = (date.getUTCDay() + 6) % 7;
  return new Date(date.getTime() - back * DAY_MS).toISOString().slice(0, 10);
}

/** The Monday a number of weeks before or after another Monday */
export function shiftWeek(monday: string, weeks: number): string {
  const [y, m, d] = monday.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d) + weeks * 7 * DAY_MS)
    .toISOString()
    .slice(0, 10);
}

/** How long after its last set a session still counts as the same sitting (one past midnight included) */
export const OPEN_FOR_MS = 6 * 60 * 60 * 1000;

/** The session's latest unfinished entry from the last few hours, if any */
function openEntry(
  log: readonly LogEntry[],
  session: string,
  now: number,
): LogEntry | undefined {
  return log
    .filter(
      (e) =>
        e.session === session &&
        !e.done &&
        now - e.at < OPEN_FOR_MS &&
        e.at <= now,
    )
    .reduce<LogEntry | undefined>(
      (a, e) => (!a || e.at > a.at ? e : a),
      undefined,
    );
}

/** Record a finished set into the session's open entry, opening one (dated today) if needed */
export function recordSet(
  log: readonly LogEntry[],
  session: string,
  ex: string,
  set: number,
  now: number,
): LogEntry[] {
  const day = localDay(now);
  const open = openEntry(log, session, now);
  if (!open) {
    return [
      ...log,
      {
        id: `${session}-${now}`,
        session,
        day,
        at: now,
        sets: { [ex]: Math.max(1, set) },
        done: false,
      },
    ];
  }
  return log.map((e) =>
    e === open
      ? {
          ...e,
          at: now,
          sets: { ...e.sets, [ex]: Math.max(e.sets[ex] ?? 0, set) },
        }
      : e,
  );
}

/** Close the session's open entry (it keeps the date it was opened on); no finished set, no entry */
export function recordDone(
  log: readonly LogEntry[],
  session: string,
  now: number,
): LogEntry[] {
  const open = openEntry(log, session, now);
  return log.map((e) => (e === open ? { ...e, at: now, done: true } : e));
}

/** Sets finished in an entry */
export function setsIn(entry: LogEntry): number {
  return Object.values(entry.sets).reduce((s, n) => s + n, 0);
}

/** Days with a finished set in the week of `today` */
export function daysInWeek(log: readonly LogEntry[], today: string): number {
  const monday = weekOf(today);
  return new Set(log.filter((e) => weekOf(e.day) === monday).map((e) => e.day))
    .size;
}

/** Weeks in a row with training, counted back from this week (or from last week when this one is still empty) */
export function weeksInARow(log: readonly LogEntry[], today: string): number {
  const weeks = new Set(log.map((e) => weekOf(e.day)));
  let monday = weekOf(today);
  if (!weeks.has(monday)) monday = shiftWeek(monday, -1);
  let n = 0;
  while (weeks.has(monday)) {
    n += 1;
    monday = shiftWeek(monday, -1);
  }
  return n;
}

/** Limits for a log read from storage or an imported file */
export const MAX_ENTRIES = 5000;
const ID = /^[A-Za-z0-9_-]{1,80}$/;
const MOVE_ID = /^[a-z0-9_]{1,40}$/;
const NOT_A_MOVE = new Set(["__proto__", "constructor", "prototype"]);

/** Exercise id → sets, keeping only plain move ids (never an Object.prototype name) and sane counts */
function cleanSets(raw: unknown): Record<string, number> | null {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw))
    return null;
  const pairs = Object.entries(raw);
  if (pairs.length === 0 || pairs.length > 60) return null;
  const out: Record<string, number> = {};
  for (const [k, n] of pairs) {
    if (!MOVE_ID.test(k) || NOT_A_MOVE.has(k)) return null;
    if (typeof n !== "number" || !Number.isInteger(n) || n < 0 || n >= 100)
      return null;
    out[k] = n;
  }
  return out;
}

/** Read a log from untrusted JSON (storage or an imported file), keeping only well-formed entries */
export function parseLog(raw: unknown): LogEntry[] {
  if (!Array.isArray(raw)) return [];
  const entries: LogEntry[] = [];
  for (const e of raw.slice(0, MAX_ENTRIES)) {
    if (typeof e !== "object" || e === null) continue;
    const x = e as Record<string, unknown>;
    const sets = cleanSets(x.sets);
    if (
      sets &&
      typeof x.id === "string" &&
      ID.test(x.id) &&
      typeof x.session === "string" &&
      ID.test(x.session) &&
      typeof x.day === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(x.day) &&
      typeof x.at === "number" &&
      Number.isFinite(x.at) &&
      typeof x.done === "boolean"
    ) {
      entries.push({
        id: x.id,
        session: x.session,
        day: x.day,
        at: x.at,
        sets,
        done: x.done,
      });
    }
  }
  return entries;
}

/** Add imported entries to a log; an entry already there (same id) is kept as it is */
export function mergeLogs(
  log: readonly LogEntry[],
  extra: readonly LogEntry[],
): LogEntry[] {
  const have = new Set(log.map((e) => e.id));
  const fresh = extra.filter((e) => !have.has(e.id) && have.add(e.id));
  return [...log, ...fresh].sort((a, b) => a.at - b.at);
}

/** Read and write the browser's copy; storage may be unavailable (private mode), which reads as empty */
export function readLog(): LogEntry[] {
  try {
    return parseLog(JSON.parse(localStorage.getItem(LOG_KEY) ?? "[]"));
  } catch {
    return [];
  }
}

/** Store the log; false when storage is full or blocked (the session still runs, unrecorded) */
export function writeLog(log: readonly LogEntry[]): boolean {
  try {
    localStorage.setItem(LOG_KEY, JSON.stringify(log));
    return true;
  } catch {
    return false;
  }
}

/** The visitor can pause recording; the session pages then leave the log alone */
export const LOG_OFF_KEY = "training-log-off";

export function readLogOff(): boolean {
  try {
    return localStorage.getItem(LOG_OFF_KEY) === "1";
  } catch {
    return false;
  }
}

export function writeLogOff(off: boolean): void {
  try {
    if (off) localStorage.setItem(LOG_OFF_KEY, "1");
    else localStorage.removeItem(LOG_OFF_KEY);
  } catch {
    /* blocked storage: nothing is recorded anyway */
  }
}

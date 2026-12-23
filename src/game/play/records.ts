/**
 * The record of made shots, kept in this browser only: nothing is uploaded. It is an interface
 * to the rest of the site (the lake of the valley adds a star for every entry), so its format
 * only ever grows: fields may be added, the meaning of an existing field never changes.
 *
 * Storage: localStorage key `zhaixing.shots.v1`, a JSON array, oldest entry first. Every made
 * shot appends one object:
 *
 *   t  number   when it went in, milliseconds since the epoch (`Date.now()`)
 *   k  string   how it went in, one of `SHOT_KINDS`:
 *                 "swish"     a clean shot from range
 *                 "dunk"      released next to the hoop
 *                 "alleyoop"  caught and put in by the player's own echo
 *                 "dipper"    dropped into the bowl of the Dipper
 *                 "court"     thrown through the gate on Saturn's rings
 *                 "dance"     through the ring in the middle of the three suns
 *   u  string   optional: the universe whose hoop it went into, one of `SHOT_UNIVERSES`.
 *               Absent means "home". A shot thrown in one universe through a torn-paper door
 *               into the hoop of another is recorded with the universe of the hoop.
 *   b  number   optional: the body that was thrown, 1 (Mercury) to 9 (Pluto)
 *
 * At most `SHOTS_LIMIT` (500) entries are kept: when one more is appended, the oldest are cut.
 * Readers skip what they do not understand: an entry without a numeric `t` and a string `k` is
 * not a shot, an unknown `k` or `u` is a kind of shot that came later, unknown fields are left
 * alone. Writers keep entries they did not write as they found them.
 */

export const SHOTS_KEY = "zhaixing.shots.v1";
export const SHOTS_LIMIT = 500;

/** Every way a shot is recorded as having gone in. */
export const SHOT_KINDS = ["swish", "dunk", "alleyoop", "dipper", "court", "dance"] as const;
export type ShotKind = (typeof SHOT_KINDS)[number];

/** Every universe a hoop can be in. */
export const SHOT_UNIVERSES = ["home", "ink", "pixel", "neon", "scrap"] as const;
export type ShotUniverse = (typeof SHOT_UNIVERSES)[number];

export interface ShotRecord {
  /** Milliseconds since the epoch. */
  t: number;
  /** A `ShotKind`, or a kind written by a later version of the game. */
  k: string;
  /** A `ShotUniverse`; absent means "home". */
  u?: string;
  /** Body thrown, 1..9. */
  b?: number;
}

/** What the game knows about a shot it is about to record. */
export interface NewShot {
  kind: ShotKind;
  universe: ShotUniverse;
  /** Body thrown, 1..9. */
  body: number;
}

/** Where the records are kept: the browser's localStorage, or a stand-in in tests. */
export interface Store {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function isRecord(value: unknown): value is ShotRecord {
  if (typeof value !== "object" || value === null) return false;
  const entry = value as { t?: unknown; k?: unknown };
  return typeof entry.t === "number" && Number.isFinite(entry.t) && typeof entry.k === "string" && entry.k !== "";
}

/** Reads the list; a missing, broken or foreign value reads as empty. */
export function readShots(store: Store): ShotRecord[] {
  try {
    const parsed: unknown = JSON.parse(store.getItem(SHOTS_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter(isRecord) : [];
  } catch {
    return [];
  }
}

/** Appends one made shot. Returns false when the browser refuses to store it. */
/** Takes back the newest record made at time `t`: its basket was run back over by a rewind. */
export function removeShot(store: Store, t: number): boolean {
  const shots = readShots(store);
  const at = shots.map((shot) => shot.t).lastIndexOf(t);
  if (at < 0) return false;
  shots.splice(at, 1);
  try {
    store.setItem(SHOTS_KEY, JSON.stringify(shots));
    return true;
  } catch {
    return false;
  }
}

export function appendShot(store: Store, shot: NewShot, now: number): boolean {
  const shots = readShots(store);
  const entry: ShotRecord = { t: now, k: shot.kind };
  // "home" is what an entry without `u` means, so it is not written
  if (shot.universe !== "home") entry.u = shot.universe;
  if (shot.body >= 1) entry.b = shot.body;
  shots.push(entry);
  try {
    store.setItem(SHOTS_KEY, JSON.stringify(shots.slice(-SHOTS_LIMIT)));
    return true;
  } catch {
    return false;
  }
}

/** How many shots are recorded for each kind and each universe; unknown ones are counted too. */
export function countShots(shots: readonly ShotRecord[]): { total: number; kinds: Record<string, number>; universes: Record<string, number> } {
  const kinds: Record<string, number> = {};
  const universes: Record<string, number> = {};
  for (const shot of shots) {
    kinds[shot.k] = (kinds[shot.k] ?? 0) + 1;
    const universe = shot.u ?? "home";
    universes[universe] = (universes[universe] ?? 0) + 1;
  }
  return { total: shots.length, kinds, universes };
}

/** The browser's store, or null where it is not available (private modes, blocked storage). */
export function browserStore(): Store | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

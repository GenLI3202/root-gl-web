/**
 * The stars a visitor has plucked in the game, as stars in the sky under the lake. The game
 * keeps a record of made shots in this browser's localStorage (`zhaixing.shots.v1`, read
 * through the game's own reader: a missing, broken or foreign value reads as empty). Each shot
 * is one star with a fixed place of its own; the kind of shot decides the kind of star.
 * Nothing is uploaded. No three.js here.
 */
import { browserStore, readShots } from "../game/play/records";
import type { ShotRecord } from "../game/play/records";
import type { Vec3 } from "./camera";
import { LAKE_MIDDLE } from "./layout";
import { lakeSdf } from "./terrain";

export interface LakeStar {
  at: Vec3;
  /** The shot's `ShotKind`, or a kind written by a later version of the game */
  kind: string;
}

/** About this point, a few metres under the open water, the stars gather */
const LAKE_HEART: Vec3 = [-9, -4.5, 7];

/** The lake shows this many stars at most: the newest */
export const LAKE_STARS_MAX = 120;
/** At most this many new stars are seen to fall in on the way back from the game */
export const FALLING_MAX = 3;

/** The time of the newest shot whose star has already been shown in the lake */
const SEEN_KEY = "shanye.lake.seen.v1";

/** A small seeded generator (mulberry32): the same shot always gives the same place */
function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * A number from the shot's own record (FNV-1a over its fields), so its star's place does
 * not depend on how many shots are kept before it
 */
function shotSeed(shot: ShotRecord): number {
  const text = `${shot.t}|${shot.k}|${shot.u ?? ""}|${shot.b ?? ""}`;
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
  }
  return hash >>> 0;
}

/** Where a shot's star hangs: under open water about the middle of the system */
export function starPlace(shot: ShotRecord): Vec3 {
  const random = seeded(shotSeed(shot));
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const x = LAKE_HEART[0] - 30 + random() * 62;
    const z = LAKE_HEART[2] - 15 + random() * 36;
    const depth = 1.2 + random() * 3.6;
    if (lakeSdf(x, z) < -3) return [x, -depth, z];
  }
  return [LAKE_MIDDLE[0], -2, LAKE_MIDDLE[2]];
}

/** One star per shot, oldest first; only the newest `LAKE_STARS_MAX` are kept */
export function lakeStars(shots: readonly ShotRecord[]): LakeStar[] {
  const first = Math.max(0, shots.length - LAKE_STARS_MAX);
  return shots.slice(first).map((shot) => ({ at: starPlace(shot), kind: shot.k }));
}

/** How many of the shots, counted from the newest, were made after `seen` */
export function freshCount(shots: readonly ShotRecord[], seen: number): number {
  let fresh = 0;
  for (let i = shots.length - 1; i >= 0 && shots[i].t > seen; i -= 1) fresh += 1;
  return fresh;
}

export interface LakeShots {
  stars: LakeStar[];
  /** How many of the last stars are new since the lake was last looked at */
  fresh: number;
}

/**
 * Reads the record and notes that its stars have now been shown. Where the browser has no
 * storage, or the record is empty or unreadable, the lake simply has no plucked stars.
 */
export function readLakeShots(): LakeShots {
  const store = browserStore();
  if (!store) return { stars: [], fresh: 0 };
  const shots = readShots(store);
  if (shots.length === 0) return { stars: [], fresh: 0 };
  let seen = 0;
  try {
    seen = Number(store.getItem(SEEN_KEY) ?? 0) || 0;
    store.setItem(SEEN_KEY, String(shots[shots.length - 1].t));
  } catch {
    // Storage that cannot be written: every visit sees the stars as new, which is harmless
  }
  const stars = lakeStars(shots);
  return { stars, fresh: Math.min(freshCount(shots, seen), stars.length) };
}

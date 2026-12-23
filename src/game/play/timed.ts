/**
 * The timed game: sixty seconds, as many baskets as will go in. The clock is the visitor's own
 * clock: slow time near the black hole or in bullet time does not slow it, which is the price of
 * both. The best count is kept in this browser only.
 */

import { SHOT_KINDS, type ShotKind } from "./records";

export const TIMED_SECONDS = 60;
export const TIMED_KEY = "zhaixing.timed.v1";

interface Store {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface KindCount {
  kind: ShotKind;
  made: number;
}

/** What the page at the end of a game shows. */
export interface TimedResult {
  made: number;
  seconds: number;
  kinds: KindCount[];
  /** The best count this browser keeps, or this game's count when it is higher and could not be kept. */
  best: number;
  /** True when this game beat what the browser had kept, and is kept in its place. */
  record: boolean;
}

export class TimedGame {
  /** Seconds left on the clock; 0 when no game runs. */
  left = 0;
  /** Baskets of the running game, or of the last one once it is over. */
  made = 0;
  running = false;
  /** Which game this is: one more each time a game starts. */
  round = 0;
  /** How many of those baskets went in each way. */
  private readonly tally = new Map<ShotKind, number>();
  /** The first step of the world a ball can be thrown at and count in the running game. */
  private from = 0;

  /** Starts a game at step `step` of the world. */
  start(step = 0): void {
    this.from = step;
    this.left = TIMED_SECONDS;
    this.made = 0;
    this.tally.clear();
    this.running = true;
    this.round += 1;
  }

  /** Gives the game up: nothing is kept. */
  stop(): void {
    this.left = 0;
    this.running = false;
  }

  /**
   * Counts a basket that went in as `kind`, thrown at step `released`, if a game runs and the
   * ball left the hand while it ran; true when it was counted.
   */
  score(kind: ShotKind = "swish", released = Infinity): boolean {
    if (!this.running || released < this.from) return false;
    this.made += 1;
    this.tally.set(kind, (this.tally.get(kind) ?? 0) + 1);
    return true;
  }

  /**
   * A basket counted as `kind` in game `round` was run back over by a rewind. Only a basket of the
   * game that runs is taken off its count: one of the game before stays with that game.
   */
  takeBack(kind: ShotKind = "swish", round = this.round): void {
    if (!this.running || round !== this.round || this.made === 0) return;
    this.made -= 1;
    this.tally.set(kind, Math.max(0, (this.tally.get(kind) ?? 0) - 1));
  }

  /**
   * Time was run back to `step` while the game runs: a ball thrown from there on is thrown in it,
   * since the clock of the game does not run back.
   */
  rewindTo(step: number): void {
    if (this.running && step < this.from) this.from = step;
  }

  /** The ways the baskets of the game went in, each with its count, in the order of the record. */
  kinds(): KindCount[] {
    return SHOT_KINDS.map((kind) => ({ kind, made: this.tally.get(kind) ?? 0 })).filter((entry) => entry.made > 0);
  }

  /** Runs the clock by `dt` seconds of real time; true on the call that ends the game. */
  tick(dt: number): boolean {
    if (!this.running) return false;
    this.left = Math.max(0, this.left - dt);
    if (this.left > 0) return false;
    this.running = false;
    return true;
  }
}

/**
 * What the button of the timed game says: the seconds left and the count while a game runs, how
 * the last one went for a while after it, and otherwise how to start one.
 */
export function timedLabel(
  game: TimedGame,
  showResult: boolean,
  best: number,
  words: { timedResult: string; timedStart: string },
): string {
  if (game.running) return `${Math.ceil(game.left)} s · ${game.made}`;
  if (showResult) return words.timedResult.replace("{n}", String(game.made)).replace("{best}", String(best));
  return words.timedStart;
}

/** The best count kept so far; 0 when there is none or the entry cannot be read. */
export function readBest(store: Store): number {
  try {
    const value: unknown = JSON.parse(store.getItem(TIMED_KEY) ?? "null");
    const best = (value as { best?: unknown } | null)?.best;
    return typeof best === "number" && Number.isFinite(best) && best > 0 ? Math.floor(best) : 0;
  } catch {
    return 0;
  }
}

/** Keeps `made` if it beats the best so far, and returns the best the store holds after that. */
export function keepBest(store: Store, made: number): number {
  const best = Math.max(readBest(store), Math.floor(made));
  try {
    store.setItem(TIMED_KEY, JSON.stringify({ best }));
  } catch {
    // A full or closed store keeps the best it had: that is the one to show
  }
  return readBest(store);
}

/** Closes a game: keeps its count if it is the best, and says what the page at its end shows. */
export function closeGame(game: TimedGame, store: Store | null): TimedResult {
  const before = store ? readBest(store) : 0;
  const kept = store ? keepBest(store, game.made) : 0;
  return {
    made: game.made,
    seconds: TIMED_SECONDS,
    kinds: game.kinds(),
    // The page never shows a best below the count it has just shown
    best: Math.max(kept, game.made),
    // A best the store would not keep is no record: the next game would not know it
    record: store !== null && game.made > before && kept >= game.made,
  };
}

/**
 * The twelve cards: great moments to make happen somewhere in the sky, in no order and with no
 * failing. Each one made is kept in this browser and puts its seal on the page of the round it
 * was made in. What makes each card is judged here from plain facts about a basket or about
 * the moment; nothing is uploaded.
 */
import { BODIES, BODY_COUNT, bodyPosition, DT } from "../sim/system";
import type { Vec3 } from "../sim/types";
import type { PlaceId } from "./places";
import type { ShotRecord, Store } from "./records";

export const CARD_IDS = [
  "string",
  "sling",
  "dipper",
  "echo",
  "hole",
  "nine",
  "door",
  "ring",
  "dance",
  "wall",
  "flip",
  "timed",
] as const;
export type CardId = (typeof CARD_IDS)[number];

/** The character on each card's seal. */
export const CARD_SEALS: Record<CardId, string> = {
  string: "弦",
  sling: "借",
  dipper: "斗",
  echo: "影",
  hole: "洞",
  nine: "九",
  door: "门",
  ring: "环",
  dance: "舞",
  wall: "墙",
  flip: "倒",
  timed: "十",
};

/** Bounces in a row on an orbit line that make the string card. */
export const STRING_ROW = 30;
/** Baskets in one timed game that make its card. */
export const TIMED_COUNT = 10;
/** How slow time must run where the ball leaves the hand, by the black hole, for its card. */
export const HOLE_SLOW = 0.7;
/** A flight passes a planet when it comes within this many of the planet's radii. */
export const FLYBY_RADII = 4;
const JUPITER = 5;
const PLANETS = 9;

/** What is known about a basket when it counts. */
export interface Basket {
  /** The hoop it went through when not the world's own. */
  place: PlaceId | null;
  /** The ball. */
  body: number;
  three: boolean;
  /** Put in by the player's own echo. */
  oop: boolean;
  /** Gravity was turned over when the ball went through. */
  flipped: boolean;
  /** Thrown in the ink pool, with time there running at this rate where it left the hand. */
  holeTime: number | null;
  /** The flight passed close by a planet on its way. */
  flyby: boolean;
}

/** The cards a basket makes. */
export function cardsOfBasket(basket: Basket): CardId[] {
  const made: CardId[] = [];
  const place = basket.place;
  if (place === null && basket.flyby) made.push("sling");
  if (place === "dipper" && basket.body === JUPITER) made.push("dipper");
  if (basket.oop) made.push("echo");
  if (basket.holeTime !== null && basket.holeTime <= HOLE_SLOW) made.push("hole");
  if (place === "ink") made.push("door");
  if (place === "ring" && basket.three) made.push("ring");
  if (place === "dance") made.push("dance");
  if (place === "pixel" || place === "neon" || place === "scrap") made.push("wall");
  if (basket.flipped) made.push("flip");
  return made;
}

/** The cards the moment makes: a row of bounces, a timed game going well. */
export function cardsOfMoment(combo: number, timedMade: number): CardId[] {
  const made: CardId[] = [];
  if (combo >= STRING_ROW) made.push("string");
  if (timedMade >= TIMED_COUNT) made.push("timed");
  return made;
}

/** True once every one of the nine planets has gone in, over all the baskets kept here. */
export function allNine(shots: readonly ShotRecord[]): boolean {
  const seen = new Set<number>();
  for (const shot of shots) if (shot.b !== undefined && shot.b >= 1 && shot.b <= PLANETS) seen.add(shot.b);
  return seen.size === PLANETS;
}

/**
 * True when a flight, `count` samples `stride` steps apart from `start` seconds, comes within
 * FLYBY_RADII radii of a planet other than the ball itself before `until`.
 */
export function passesPlanet(
  points: Float32Array,
  count: number,
  stride: number,
  start: number,
  until: number,
  own: number,
): boolean {
  const at: Vec3 = { x: 0, y: 0, z: 0 };
  for (let k = 0; k < count; k++) {
    const t = start + k * stride * DT;
    if (t > until) return false;
    for (let i = 1; i < BODY_COUNT; i++) {
      if (i === own) continue;
      bodyPosition(i, t, at);
      const near = BODIES[i].radius * FLYBY_RADII;
      const dx = points[k * 3] - at.x;
      const dy = points[k * 3 + 1] - at.y;
      const dz = points[k * 3 + 2] - at.z;
      if (dx * dx + dy * dy + dz * dz < near * near) return true;
    }
  }
  return false;
}

// ---------------------------------------------------------------- kept in the browser

export const CARDS_KEY = "zhaixing.cards.v1";

/** Reads the cards made here, each with when; a missing, broken or foreign value reads as none. */
export function readCards(store: Store): Map<CardId, number> {
  const made = new Map<CardId, number>();
  let value: unknown;
  try {
    value = JSON.parse(store.getItem(CARDS_KEY) ?? "null");
  } catch {
    return made;
  }
  if (typeof value !== "object" || value === null) return made;
  const done = (value as { done?: unknown }).done;
  if (typeof done !== "object" || done === null) return made;
  for (const id of CARD_IDS) {
    const t = (done as Record<string, unknown>)[id];
    if (typeof t === "number" && Number.isFinite(t)) made.set(id, t);
  }
  return made;
}

/** The cards made here, and the ones made in the round being played. */
export class CardBook {
  readonly made: Map<CardId, number>;
  /** Made in this round, in order: their seals go on its page. */
  readonly round: CardId[] = [];
  /** The ids of the cards made, in the order of the list, joined with commas. */
  ids = "";

  constructor(private readonly store: Store | null) {
    this.made = store ? readCards(store) : new Map();
    this.ids = this.list();
  }

  /**
   * Marks `ids` made at `now`; returns those that were not made before, here or in another tab
   * open at the same time, whose cards are read back first so this tab's write keeps them.
   */
  earn(ids: readonly CardId[], now: number): CardId[] {
    // Already made here: nothing to read or write, as a long row of bounces asks every frame
    if (ids.every((id) => this.made.has(id))) return [];
    if (this.store) {
      for (const [id, t] of readCards(this.store)) {
        const mine = this.made.get(id);
        if (mine === undefined || t < mine) this.made.set(id, t);
      }
    }
    const fresh = ids.filter((id) => !this.made.has(id));
    if (fresh.length === 0) {
      this.ids = this.list();
      return fresh;
    }
    for (const id of fresh) {
      this.made.set(id, now);
      this.round.push(id);
    }
    this.ids = this.list();
    if (this.store) {
      const done: Record<string, number> = {};
      for (const [id, t] of this.made) done[id] = t;
      try {
        this.store.setItem(CARDS_KEY, JSON.stringify({ done }));
      } catch {
        // A full or blocked store: the cards stay made for this visit
      }
    }
    return fresh;
  }

  /** A new page begins: the seals so far stay on the page that was kept. */
  newRound(): void {
    this.round.length = 0;
  }

  private list(): string {
    return CARD_IDS.filter((id) => this.made.has(id)).join(",");
  }
}

/**
 * Taking a book and putting it back, as plain numbers. Every book that is out of its row has a
 * `way` of its own, 0 in the row to 1 open before the eye, and a goal; whatever is asked for turns
 * its way round at once, so a second press never waits for the first. No clock and no three.js.
 */
import { clamp } from "../../noise";
import type { Volume } from "./shelve";

/** Seconds of the whole way, there and back */
export const SECONDS = { out: 0.74, back: 0.62 } as const;

export interface Flight {
  /** The book's place in the library's list */
  index: number;
  way: number;
  goal: 0 | 1;
}

export interface Hand {
  /** Books that are not in their row, or on the way */
  flights: readonly Flight[];
  /** The one that is wanted open */
  open: number | null;
}

export const EMPTY: Hand = { flights: [], open: null };

/** Take a book; the one that is out goes back at the same time */
export function take({ flights }: Hand, index: number): Hand {
  const others = flights.map((flight): Flight => ({ ...flight, goal: flight.index === index ? 1 : 0 }));
  const known = flights.some((flight) => flight.index === index);
  return { flights: known ? others : [...others, { index, way: 0, goal: 1 }], open: index };
}

export function putBack({ flights }: Hand): Hand {
  return { flights: flights.map((flight): Flight => ({ ...flight, goal: 0 })), open: null };
}

/** A press on a book: out with it, or back again if it is the one that is wanted */
export const press = (hand: Hand, index: number): Hand =>
  hand.open === index ? putBack(hand) : take(hand, index);

/** `dt` seconds on; with `flies` false, where motion is to be reduced, every book is where it is wanted */
export function goOn(hand: Hand, dt: number, flies = true): Hand {
  if (hand.flights.length === 0) return hand;
  const flights = hand.flights
    .map((flight): Flight => {
      if (!flies) return { ...flight, way: flight.goal };
      const by = flight.goal === 1 ? dt / SECONDS.out : -dt / SECONDS.back;
      return { ...flight, way: clamp(flight.way + by, 0, 1) };
    })
    .filter(({ way, goal }) => way > 0 || goal === 1);
  return { flights, open: hand.open };
}

/** Whether any book is still on its way */
export const onTheWay = ({ flights }: Hand): boolean => flights.some(({ way, goal }) => way !== goal);

export const wayOf = ({ flights }: Hand, index: number): number =>
  flights.find((flight) => flight.index === index)?.way ?? 0;

const smooth = (from: number, to: number, x: number): number => {
  const t = clamp((x - from) / (to - from), 0, 1);
  return t * t * (3 - 2 * t);
};

/** The parts of the way: they run into each other, as a hand does it */
export interface Moment {
  /** Out of the row along the shelf: it sticks for a moment, then gives */
  pull: number;
  /** From before the case into the hands */
  carry: number;
  /** Round from its spine by its cover to its pages */
  turn: number;
  /** Up before the eye, as large as it is read */
  near: number;
  /** Its covers apart */
  open: number;
}

export function momentAt(way: number): Moment {
  const slides = smooth(0.12, 0.4, way);
  return {
    pull: slides ** 1.35,
    carry: smooth(0.28, 0.62, way),
    turn: smooth(0.3, 0.86, way),
    near: smooth(0.48, 0.95, way),
    open: smooth(0.56, 0.96, way),
  };
}

/** How far a book has to be out for its neighbours to lose their hold: the gap it leaves, 0..1 */
export const gapAt = (way: number): number => smooth(0.3, 0.52, way);

/** The share of a gap a neighbour leans over into, and the steepest it leans, in radians */
const LEANS = { share: 0.34, most: 0.085 } as const;

/**
 * How far each book leans, by its place in the library's list: over to the right positive, in
 * radians, about the foot it leans over. Only those right beside a gap do
 */
export function leans(volumes: readonly Volume[], gap: (index: number) => number): Map<number, number> {
  const found = new Map<number, number>();
  volumes.forEach((volume, n) => {
    if (gap(volume.index) > 0) return;
    const over = (other: Volume | undefined): number =>
      other && other.row === volume.row
        ? Math.min(LEANS.most, (LEANS.share * other.thick) / volume.high) * gap(other.index)
        : 0;
    const lean = over(volumes[n + 1]) - over(volumes[n - 1]);
    if (lean !== 0) found.set(volume.index, lean);
  });
  return found;
}

/**
 * The holds of the three boards as their makers shape and turn them. A model is written down once,
 * in centimetres; where it sits and which way its mark points is the maker's own table. Looked at
 * and modelled by hand: no picture, mark, number or sign of a maker is taken over.
 */
import type { HoldKind, Place } from "../types";

/** which way the mark on a hold points once it hangs, as the makers' tables say it */
export const WAYS = {
  E: 0, "E/NE": 22.5, NE: 45, "N/NE": 67.5, N: 90, "N/NW": 112.5, NW: 135, "W/NW": 157.5,
  W: 180, "W/SW": 202.5, SW: 225, "S/SW": 247.5, S: 270, "S/SE": 292.5, SE: 315, "E/SE": 337.5,
} as const;
export type Way = keyof typeof WAYS;

/** the same in degrees, with the clock from straight up, as the Kilter Board's table has it */
export type Clock = number;
/** degrees against the clock from the right, as everything else here is measured */
export const wayOf = (way: Way | Clock): number => (typeof way === "number" ? 90 - way : WAYS[way]);

/** what it is made of, which is also its colour: the MoonBoard's three sets, the Tension Board's two woods and its plastic, the Kilter Board's */
export type Stuff = "yellow" | "white" | "black" | "birch" | "pale" | "resin" | "grip";
export const WOODS: readonly Stuff[] = ["birch", "pale"];

/**
 * A corner as seen from the front: to the right and up from the bolt; how high the face begins above
 * it; and how much further in than the corner it begins. Below 0 the side cuts in under the face.
 */
export type Corner = readonly [x: number, y: number, high: number, slope?: number];

export interface Hole {
  at: readonly [number, number];
  /** half its width and half its height, and how far it is turned, degrees */
  r: readonly [number, number];
  turn?: number;
  /** without it the hole goes right through to the wood */
  deep?: number;
}

/** from one place on the hold to another, seen from the front */
export type Line = readonly [readonly [number, number], readonly [number, number]];
/**
 * A smooth, glossy patch on a hold that is rough elsewhere: its sides from one corner to another,
 * against the clock, by their place in the list; or all that lies to the left of every one of some lines.
 */
export type Patch = { sides: readonly [from: number, to: number] } | { within: readonly Line[] };

/** where the fingers go */
export interface Grip {
  kind: HoldKind;
  /** the middle of the edge they pull on */
  at: readonly [number, number];
  /** the way out over that edge, degrees: 0 right, 90 up */
  to: number;
  /** how long that edge is */
  wide: number;
  /** a pinch: how far across it the thumb presses from the other side */
  thick?: number;
}

export interface HoldModel {
  stuff: Stuff;
  /** the way the mark points in these numbers; up if it is not said */
  drawn?: Way | Clock;
  /** against the clock, all of them in sight of the bolt */
  rim: readonly Corner[];
  /** how high the face stands at the bolt */
  top: number;
  /** how far from a corner its rounding begins */
  round?: number;
  /** 0 a flat side with an edge, 1 a side that bends over into the face */
  soft?: number;
  holes?: readonly Hole[];
  /** where its screws are, if it is held by screws: then the middle is a lamp under a cap, not a bolt */
  screws?: readonly (readonly [number, number])[];
  /** where it is smooth on purpose: nothing holds there */
  slick?: readonly Patch[];
  /** its smooth patches could not be seen in any public picture */
  slickUnseen?: true;
  grip: Grip;
  /** what could not be seen well enough, and was made as near as it can be told */
  unsure?: string;
}

/** a model's name in its set, and the way its mark points */
export type Mount = readonly [model: string, way: Way | Clock];

export interface HoldSet {
  models: Readonly<Record<string, HoldModel>>;
  mounts: Readonly<Record<Place, Mount>>;
  /** where both were read */
  from: readonly { url: string; shows: string; read: string }[];
}

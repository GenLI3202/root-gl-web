/** What goes into a ride and what comes out of it. */
import type { Sheet } from "./ice";
import type { Trick } from "./tricks";

export interface Controls {
  /** -1 left … 1 right */
  steer: number;
  /** 0 … 1: low and hard on the edge */
  crouch: number;
  /** 0 … 1: tall and flat, letting it run */
  tall: number;
}

export type Side = -1 | 1;
export type Mode = "ride" | "air" | "fall" | "rise";
export type Verdict = "perfect" | "clean" | "late" | "early" | "shaky";
export type Tumble = "front" | "back";
/** What stands beside the pistes besides the trees */
export type Thing = "tower" | "hut" | "net" | "sign";
export type Why = "edge" | "flat" | "tree" | "tower" | "hut" | "people" | "landing" | "ice";

/** Not round yet as one landed, on an edge, or too fast for it */
export type Waver = "late" | "edge" | "fast";

export type RideEvent =
  /** `round`: how far the nose had come round before it, in degrees */
  | { kind: "change"; verdict: Verdict; side: Side; flow: number; round: number }
  | { kind: "swing"; count: number }
  | { kind: "caught"; edge: Side; angle: number }
  | { kind: "fall"; how: Tumble; why: Why }
  /** Rolled off in time, or not */
  | { kind: "saved" }
  | { kind: "hurt" }
  | { kind: "bump" }
  /** Held by one of the nets where two pistes part */
  | { kind: "net" }
  /** Too fast on a flat base: it begins to shake; it swerves and has cost speed */
  | { kind: "chatter" }
  | { kind: "swerve" }
  /** Braking or steering on ice: the edge begins to slip */
  | { kind: "slips" }
  /** `hopped`: up on one's own legs, not over a roll */
  | { kind: "land"; hard: number; hopped: boolean }
  | { kind: "up" }
  /** Onto the edge alone, and off it again; the other foot in front */
  | { kind: "carve" }
  | { kind: "carved" }
  | { kind: "swap" }
  /** Over onto the other edge as the bend was round: so many in a row */
  | { kind: "link"; count: number }
  /** Off the tail into the air; turned round and rode on; landed crooked and wavered */
  | { kind: "ollie" }
  | { kind: "trick"; trick: Trick }
  | { kind: "waver"; why: Waver }
  /** Into a log that lies across the way */
  | { kind: "stumble" };

export interface Tree {
  x: number;
  z: number;
  r: number;
  /** One only bounces off it */
  soft?: boolean;
  /** Nothing at all: a tree, or the ice of a cave */
  what?: Thing;
  /** Half of something long, as a way from its middle to one end */
  along?: { x: number; z: number };
  /** How high it reaches; without it nobody meets it in the air */
  top?: number;
}

export interface RideOptions {
  /** The left foot in front, or the right one */
  goofy?: boolean;
  /** Whether the edge change has been learned */
  turns?: boolean;
  pardons?: number;
  /** How hard the piste is frozen, 0 … 1 */
  hard?: number;
  /** Other moves learned: braking on the edge, the full leaf, rolling off a fall, getting up */
  slip?: boolean;
  leaf?: boolean;
  save?: boolean;
  rise?: boolean;
  /** From the later lessons: a firm toe edge, the leaf on it as well, across the hill without losing way, calm on ice */
  slipToe?: boolean;
  leafToe?: boolean;
  traverse?: boolean;
  ice?: boolean;
  /** The edge alone, and either foot in front */
  carve?: boolean;
  switch?: boolean;
  /** What comes after them: linked carves, a jump, turning round in the air, on the base, on the tail */
  link?: boolean;
  ollie?: boolean;
  half?: boolean;
  slide?: boolean;
  butter?: boolean;
  /** Trees near a point */
  trees?: (x: number, z: number) => readonly Tree[];
  /** Sheets of ice on which this rider's edges slip */
  sheets?: readonly Sheet[];
}

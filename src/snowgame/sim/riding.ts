/** What goes into a ride and what comes out of it. */
import type { Sheet } from "./ice";

export interface Controls {
  /** -1 left … 1 right */
  steer: number;
  /** 0 … 1: low and hard on the edge */
  crouch: number;
  /** 0 … 1: tall and flat, letting it run */
  tall: number;
}

/** What one sees of a body that the keys move directly, each 0 … 1 */
export interface Stance {
  /** How cleanly the edge cuts along its own line: 1 is a carve, nothing slides aside any more */
  cut: number;
  /** How far the board has been put across the way */
  across: number;
  /** How low one is */
  low: number;
  /** Springing up out of a turn, on to the next one */
  rise: number;
}

export type Side = -1 | 1;
export type Mode = "ride" | "air" | "fall" | "rise";
export type Verdict = "perfect" | "clean" | "late" | "early" | "shaky";
export type Tumble = "front" | "back";
/** What stands beside the pistes besides the trees */
export type Thing = "tower" | "hut" | "net" | "sign";
export type Why = "edge" | "flat" | "tree" | "tower" | "hut" | "people" | "landing" | "ice";

export type RideEvent =
  /** `round`: how far the nose had come round before it, in degrees */
  | { kind: "change"; verdict: Verdict; side: Side; flow: number; round: number }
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
  /** Off the snow on one's own legs; landed crooked and wavered */
  | { kind: "ollie" }
  | { kind: "waver" }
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
  pardons?: number;
  /** How hard the piste is frozen, 0 … 1 */
  hard?: number;
  /** What somebody can do: rolling off a fall, getting up quickly, a firm toe edge, across the hill
   *  without losing way, calm on ice */
  save?: boolean;
  rise?: boolean;
  toe?: boolean;
  across?: boolean;
  ice?: boolean;
  /** Trees near a point */
  trees?: (x: number, z: number) => readonly Tree[];
  /** Sheets of ice on which this rider's edges slip */
  sheets?: readonly Sheet[];
}

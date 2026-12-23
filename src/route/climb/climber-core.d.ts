/** The part of the training engine that moves the climbing course's climber (scripts/route-climber.mjs) */

export interface CoreHold {
  id: string;
  kind: "jug" | "edge" | "sloper" | "pinch" | "pocket" | "foot";
  /** metres to the right and up along the wall */
  u: number;
  v: number;
  /** the way its good edge faces on the wall, degrees: 0 right, 90 up */
  open: number;
  size: number;
  w: number;
  d: number;
  deep: number;
  tone: "route" | "other" | "plain" | "blue" | "green" | "yellow";
}

export interface CoreMoment {
  /** links [ax ay az bx by bz ra rb], first the body's (LINKS), then the hands' (FINE), then the trunk's four corners, then the waist: its middle, and which way right, up and back are */
  bones: Float32Array;
  /** holds that turn on their bolt: which way they face now */
  open: Record<string, number>;
}

export interface CoreMove {
  /** seconds */
  length: number;
  /** the moment that shows the lesson best */
  still: number;
  holds: CoreHold[];
  /** what they sit or stand on: the low corner and the high one, metres, in the climber's own frame */
  boxes: [[number, number, number], [number, number, number]][];
  /** its own wall from the foot up: [degrees of overhang, centimetres], … */
  wall: [number, number][];
  /** how fast time runs at each moment */
  pace(t: number): number;
  at(t: number): CoreMoment;
}

/** what each link of the body is painted as */
export const LINKS: readonly string[];
/** how many links the two hands have together */
export const FINE: number;
export function scenes(): string[];
/** a lesson by its name in the engine, or a scene in the engine's own terms (its run.js) */
export function moveOf(scene: string | object): CoreMove;

/** What stands on the two keys now, which of them is asked for, and which would make one fall. */
import type { Ride } from "../sim/ride";
import type { StanceRide } from "../sim/stance";
import type { Encounter, Press } from "./encounter";
import { MOVES } from "./input";
import type { Hands, Move } from "./input";
import { perils } from "./moments";

/** What a key does just now: low and up again, rolling off a fall, getting up; the brake */
export type Face = Move | "roll" | "rise";

export interface Key {
  /** It is there at all: where a move is practised only its own keys are */
  known: boolean;
  /** It would do something */
  ready: boolean;
  /** It is the one that is asked for */
  now: boolean;
  held: boolean;
  /** Pressed now it would make one fall */
  bad: boolean;
  face: Face;
  /** How far it has got, 0 … 1: how deep the edge bites, or how much spring there is for the jump */
  fill: number;
}

const faceOf = (move: Move, { mode, saving }: Ride): Face => {
  const down = mode === "fall" || mode === "rise";
  return move === "low" && down ? (saving > 0 ? "roll" : "rise") : move;
};

/** `asks`: what is asked for in words or on the snow; that key is lit, and no other */
export function movesOf(ride: StanceRide, hands: Pick<Hands, "holds">, riding: boolean, met: Encounter | null, asks: Press | null): Record<Move, Key> {
  const down = ride.mode === "fall" || ride.mode === "rise";
  const bad = riding || met ? perils(ride) : null;
  const wants = met ? (met.beat === "do" ? met.due : null) : riding ? asks : null;
  // Down in the snow there is only the one key
  const lit = riding && down ? "low" : wants && wants.how !== "off" ? wants.key : null;
  const key = (move: Move): Key => ({
    known: !met || met.asks.includes(move),
    ready: met ? met.beat !== "see" : riding && !(down && move === "across"),
    now: move === lit && !bad?.has(move),
    held: hands.holds(move),
    bad: bad?.has(move) ?? false,
    face: faceOf(move, ride),
    fill: move === "low" ? ride.pressure : ride.stance.across,
  });
  return Object.fromEntries(MOVES.map((move) => [move, key(move)])) as Record<Move, Key>;
}

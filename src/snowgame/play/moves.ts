/** Which moves have keys, which are still locked, which would do something, and the one that is asked for now. */
import type { Ride } from "../sim/ride";
import type { Skill } from "../sim/skills";
import { follows } from "../sim/tricks";
import { KEY_OF } from "./hints";
import type { Chained, Hint } from "./hints";
import type { Hands, Move } from "./input";
import type { Encounter, Press } from "./encounter";
import { hinders } from "./hinders";
import { perils } from "./moments";

/** The skill that opens each key; braking and what a cave has given need none */
export const LOCKS: Partial<Record<Move, Skill>> = {
  leaf: "leaf",
  turn: "turn",
  help: "fall",
  carve: "carve",
  switch: "switch",
};

/** The names a key can bear */
export type Face = Move | "rise" | "link" | "ollie" | "half" | "slide" | "butter";

const MOVES: readonly Move[] = ["help", "turn", "carve", "switch", "leaf", "slip"];

export interface Key {
  /** It is there at all */
  known: boolean;
  /** … but the move is not the player's yet */
  locked: boolean;
  ready: boolean;
  now: boolean;
  held: boolean;
  /** Pressed now it would make one fall */
  bad?: boolean;
  /** What stands on it: the move it does now, or the one it goes on to */
  face: Face;
  /** Pressed again now it goes on from the move before */
  again: boolean;
  /** How much is saved up for it, 0 … 1: it can be used all the same */
  fill?: number;
}

export function movesOf(
  ride: Ride,
  hands: Hands,
  riding: boolean,
  knows: (skill: Skill) => boolean,
  met: Encounter | null,
  /** The key that is asked for in words or on the snow: that one is lit, and no other */
  asks: Hint | Press["key"] | null = null,
): { moves: Record<Move, Key>; lying: boolean } {
  if (met) return asked(met, hands);
  const down = ride.mode === "fall" || ride.mode === "rise";
  const lying = down && ride.saving <= 0;
  const helps = riding && down && (ride.saving > 0 || (lying && knows("rise")));
  const held = (move: Move): boolean => hands.held.has(move);
  // What this key opens with, and whether that is missing
  const shut = (move: Move): boolean => {
    const skill = LOCKS[move];
    return skill !== undefined && !knows(skill);
  };
  // Upright the key for falls is there to jump
  const jumps = !down && knows("ollie");
  const goesOn = (move: Move): Face | null => {
    if (!riding || down || (move !== "carve" && move !== "switch" && move !== "help")) return null;
    // In the air the key for the other foot turns one round as well; one of the two says so
    const next = follows(ride, move);
    return move === "switch" && next === "half" ? null : next;
  };
  // While it goes on to something else the key is not simply down
  const key = (move: Move, on = held(move)): Key => ({
    face: goesOn(move) ?? (move === "help" ? (lying ? "rise" : jumps ? "ollie" : "help") : move),
    again: goesOn(move) !== null,
    known: true,
    locked: shut(move),
    ready: riding && !shut(move) && hinders(move, ride, knows) === null,
    now: false,
    held: goesOn(move) ? held(move) : on,
  });
  const moves: Record<Move, Key> = {
    slip: key("slip"),
    leaf: key("leaf"),
    turn: key("turn", ride.changing),
    help: { ...key("help"), locked: shut("help") && !(lying && knows("rise")) && !jumps, ready: helps || (jumps && riding && hinders("help", ride, knows) === null) },
    hop: { ...key("hop"), known: ride.moon !== null, ready: riding && ride.mode === "ride" },
    carve: { ...key("carve", ride.carving > 0), fill: ride.charge },
    switch: key("switch", ride.switched),
  };
  // Down in the snow there is only the one key
  const lit = helps ? "help" : asks === "brake" ? "slip" : asks && asks in KEY_OF ? KEY_OF[asks as Chained] : asks;
  const bad = riding ? perils(ride) : null;
  for (const move of MOVES) {
    moves[move].bad = !!bad?.has(move) && !moves[move].locked;
    moves[move].now = riding && move === lit && !moves[move].locked && !moves[move].bad;
  }
  return { moves, lying };
}

/** Where a move is practised only its own keys are there; the one that is due now is lit */
function asked(met: Encounter, hands: Hands): { moves: Record<Move, Key>; lying: boolean } {
  const { ride } = met;
  const upright = ride.mode === "ride" || ride.mode === "air";
  const face = (move: Move): Face => {
    if (move === "help" && !upright) return ride.saving > 0 ? "help" : "rise";
    const next = move === "carve" || move === "switch" || move === "help" ? follows(ride, move) : null;
    return next ?? (move === "help" && ride.can.ollie ? "ollie" : move);
  };
  const key = (move: Move): Key => ({
    face: face(move),
    again: upright && (move === "carve" || move === "switch" || move === "help") && follows(ride, move) !== null,
    known: met.asks.includes(move),
    locked: false,
    ready: met.beat !== "see",
    now: met.beat === "do" && met.due?.key === move,
    held: hands.held.has(move),
  });
  const moves = { slip: key("slip"), leaf: key("leaf"), turn: key("turn"), help: key("help") } as Record<Move, Key>;
  Object.assign(moves, { hop: key("hop"), carve: key("carve"), switch: key("switch") });
  return { moves, lying: (ride.mode === "fall" || ride.mode === "rise") && ride.saving <= 0 };
}

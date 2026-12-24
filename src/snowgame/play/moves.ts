/** Which moves have keys, which are still locked, which would do something, and which one is asked for now. */
import type { Ride } from "../sim/ride";
import type { Skill } from "../sim/skills";
import type { Hint } from "./hints";
import type { Hands, Move } from "./input";
import type { Encounter, Press } from "./encounter";
import { perils } from "./moments";

/** The skill that opens each key; braking and what a cave has given need none */
export const LOCKS: Partial<Record<Move, Skill>> = {
  leaf: "leaf",
  turn: "turn",
  help: "fall",
  carve: "carve",
  switch: "switch",
};

/** Of several keys whose moment has come only the first is lit */
const FIRST: readonly Move[] = ["help", "turn", "carve", "switch", "leaf", "slip"];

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
  /** How far it is saved up for, 0 … 1 */
  fill?: number;
}

export function movesOf(
  ride: Ride,
  hands: Hands,
  riding: boolean,
  knows: (skill: Skill) => boolean,
  met: Encounter | null,
  hint: Hint | Press["key"] | null = null,
): { moves: Record<Move, Key>; lying: boolean } {
  if (met) return asked(met, hands);
  const down = ride.mode === "fall" || ride.mode === "rise";
  const lying = down && ride.saving <= 0;
  const up = riding && !down;
  const helps = riding && down && (ride.saving > 0 || (lying && knows("rise")));
  const held = (move: Move): boolean => hands.held.has(move);
  const full = ride.charge >= 1 && ride.carving === 0;
  const drifts = ride.leafing && knows("leafToe");
  // What this key opens with, and whether that is missing
  const shut = (move: Move): boolean => {
    const skill = LOCKS[move];
    return skill !== undefined && !knows(skill);
  };
  const key = (move: Move, ready: boolean, now = false, on = held(move)): Key => ({
    known: true,
    locked: shut(move),
    ready: ready && !shut(move),
    now: now && !shut(move),
    held: on,
  });
  const moves: Record<Move, Key> = {
    slip: key("slip", up && ride.speed > 2),
    leaf: key("leaf", up && ride.turns && ride.speed < 9),
    turn: key("turn", up, (riding && ride.ripe) || drifts, ride.changing),
    help: { ...key("help", helps, helps), locked: shut("help") && !(lying && knows("rise")), ready: helps, now: helps },
    hop: { ...key("hop", riding && ride.mode === "ride"), known: ride.moon !== null },
    carve: { ...key("carve", up && full, up && full, ride.carving > 0), fill: ride.charge },
    switch: key("switch", up, false, ride.switched),
  };
  const asks = hint === "brake" ? "slip" : hint;
  const lit = asks && asks in moves ? (asks as Move) : FIRST.find((move) => moves[move].now);
  const bad = riding ? perils(ride) : null;
  for (const move of FIRST) {
    moves[move].now = move === lit && !bad?.has(move);
    moves[move].bad = !!bad?.has(move) && !moves[move].locked;
  }
  return { moves, lying };
}

/** Where a move is practised only its own keys are there; the one that is due now is lit */
function asked(met: Encounter, hands: Hands): { moves: Record<Move, Key>; lying: boolean } {
  const { ride } = met;
  const key = (move: Move): Key => ({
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

/** Which moves have keys now, which of them would do something, and for which this is the moment. */
import type { Ride } from "../sim/ride";
import type { Skill } from "../sim/skills";
import type { Hands, Move } from "./input";
import type { Trainer } from "./trainer";

export interface Key {
  known: boolean;
  ready: boolean;
  now: boolean;
  held: boolean;
  /** How far it is saved up for, 0 … 1 */
  fill?: number;
}

export function movesOf(
  ride: Ride,
  hands: Hands,
  riding: boolean,
  knows: (skill: Skill) => boolean,
  trainer: Trainer | null,
): { moves: Record<Move, Key>; lying: boolean } {
  const down = ride.mode === "fall" || ride.mode === "rise";
  const lying = down && ride.saving <= 0;
  const up = riding && !down;
  const helps = trainer
    ? trainer.lit === "F"
    : riding && down && (ride.saving > 0 || (lying && knows("rise")));
  const held = (move: Move): boolean => hands.held.has(move);
  const taught = (skill: Skill): boolean => (trainer ? trainer.skill === skill : ride.turns && knows(skill));
  const full = ride.charge >= 1 && ride.carving === 0;
  const drifts = ride.leafing && knows("leafToe");
  const moves: Record<Move, Key> = {
    slip: { known: true, ready: up && ride.speed > 2, now: false, held: held("slip") },
    leaf: { known: ride.turns && knows("leaf"), ready: up && ride.speed < 9, now: false, held: held("leaf") },
    turn: { known: ride.turns, ready: up, now: (riding && ride.ripe) || drifts, held: ride.changing },
    help: {
      known: trainer !== null || knows("fall") || (lying && knows("rise")),
      ready: helps,
      now: helps,
      held: held("help"),
    },
    hop: {
      known: ride.moon !== null && !trainer,
      ready: riding && ride.mode === "ride",
      now: false,
      held: held("hop"),
    },
    carve: {
      known: taught("carve"),
      ready: trainer ? trainer.lit === "C" : up && full,
      now: trainer ? trainer.lit === "C" : up && full,
      held: ride.carving > 0,
      fill: ride.charge,
    },
    switch: {
      known: taught("switch"),
      ready: trainer ? trainer.lit === "X" : up,
      now: trainer?.lit === "X",
      held: ride.switched,
    },
  };
  return { moves, lying };
}

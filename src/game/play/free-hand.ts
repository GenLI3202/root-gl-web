/**
 * When the next planet may be plucked. The world plucks only once the last ball is back on its
 * orbit; for the player the hand is free as soon as that ball has scored or is on its way home,
 * and plucking then puts it back at once.
 */
import { bodyPosition } from "../sim/system";
import { BALL_MODE, type BallState } from "../sim/types";
import type { World } from "../sim/world";

/** True when a press plucks a planet; `scored` says that the ball in the air has gone in. */
export function handFree(ball: Pick<BallState, "mode" | "scored">, scored: boolean): boolean {
  if (ball.mode === BALL_MODE.orbit || ball.mode === BALL_MODE.home) return true;
  return ball.mode === BALL_MODE.flight && (ball.scored === 1 || scored);
}

/** Puts the last ball back on its orbit at once. A rewind goes back through it like any step. */
export function putHome(world: World): void {
  const { ball } = world.state;
  if (ball.mode === BALL_MODE.orbit) return;
  bodyPosition(ball.body, world.time, ball.p);
  ball.mode = BALL_MODE.orbit;
  ball.body = 0;
  ball.clock = 0;
  ball.v.x = 0;
  ball.v.y = 0;
  ball.v.z = 0;
}

/**
 * Time run backward. As a rewind begins, a throw that missed stays in the sky as an echo of its
 * path, and the stretch about to be undone flies on as an echo of the player. As it goes, a
 * basket time is now before is taken back, time going on back to where its picture began, and
 * the throw in play becomes the throw it was at that moment.
 */
import type { World } from "../sim/world";
import { ECHO_MIN_STEPS, type EchoTrack, type SelfTrack } from "./alleyoop";
import type { Shot } from "./shot";

/** Time runs back at twice its speed. */
export const REWIND_SCALE = -2;

/** What a rewind leaves in the sky as it begins. */
export interface RewindStart {
  /** The path of a missed throw, to hang in the sky; null when there is none. */
  echo: Float32Array | null;
  /** The echo of the player that flies from now on. */
  ghost: EchoTrack | null;
}

/**
 * A rewind begins at `step`, able to go back `available` steps, with `shot` in play, `ghost`
 * the echo of the player still flying, if any, and `track` the player's path so far.
 */
export function beginRewind(
  step: number,
  available: number,
  shot: Shot | null,
  ghost: EchoTrack | null,
  track: SelfTrack,
): RewindStart {
  let echo: Float32Array | null = null;
  if (shot && !shot.scored && !shot.echoed) {
    shot.echoed = true;
    echo = shot.points;
  }
  // The stretch about to be undone stays as an echo of the player, unless one still flies
  const alive = ghost !== null && step < ghost.start + ghost.count;
  const cut = alive ? null : track.cut(step - available + 1, step);
  return { echo, ghost: cut && cut.count >= ECHO_MIN_STEPS ? cut : ghost };
}

/** Runs `world` back by `steps`, a count below zero as the clock gives it, as far as it goes. */
export function runBack(world: World, steps: number): void {
  for (let i = 0; i > steps; i--) {
    if (!world.rewind()) break;
  }
}

/** Runs `world` on back to where the picture of `shot` began, its basket being taken back. */
export function backToPicture(world: World, shot: Shot): void {
  const stop = Math.max(shot.showStep, shot.releaseStep + 1);
  while (world.state.step > stop && world.rewind());
}

/** The throw in play with time back at `step`: null when it was an echo's catch, now undone. */
export function shotAt(shot: Shot | null, step: number): Shot | null {
  if (!shot) return null;
  // A show that was already played may play again if the throw is let run a second time
  if (step < shot.showStep) shot.shown = false;
  if (step <= shot.releaseStep) shot.scored = false;
  // Back before the catch, the ball is the throw it was: the echo may catch it again
  return shot.oopAt && step <= shot.releaseStep ? null : shot;
}

/** Seconds time stands at the moment before a throw while the rewind is held on. */
const STOP_SECONDS = 0.5;

/**
 * Where a rewind stops by itself: at the moment before the throw, the ball back in hand. Held on
 * for half a second more, or asked for again, it goes further.
 */
export class RewindStop {
  private left = 0;

  /** True while time stands at a throw. */
  get waiting(): boolean {
    return this.left > 0;
  }

  /**
   * The steps to go back this frame, zero or below: `wanted` as the clock gives them, from
   * `step`, with the last throw before it made at `release` (null: none).
   */
  steps(step: number, wanted: number, release: number | null, dt: number): number {
    if (this.waiting) {
      this.left -= dt;
      return 0;
    }
    if (release === null || step + wanted > release) return wanted;
    this.left = STOP_SECONDS;
    return release - step;
  }

  /** The rewind was let go. */
  end(): void {
    this.left = 0;
  }
}

/**
 * Which hint the line at the foot of the screen gives: what to do next, from what the player is
 * doing now.
 */
import { BALL_MODE } from "../sim/types";
import type { HintKey } from "./hud";
import type { SlowRefusal } from "./ink";

/** What the hint is chosen from. */
export interface HintState {
  rewinding: boolean;
  /** The mode of the ball, one of `BALL_MODE`. */
  ball: number;
  /** Steps the ball has been in its present mode. */
  ballClock: number;
  /** The next planet can be plucked, though the last ball may still be out. */
  free: boolean;
  /** The player is high enough to be near the lake overhead. */
  nearLake: boolean;
  /** A planet is in the crosshair. */
  target: boolean;
  /** That planet is off screen: an arrow points to it. */
  targetAway: boolean;
  /** Seconds of play so far. */
  wall: number;
  charging: boolean;
  inRing: boolean;
  /** In front of the hoop with the ball: a press dunks it. */
  dunk: boolean;
  onCourt: boolean;
  /** An echo of the player is flying. */
  echo: boolean;
  /** The ball is being bounced, or a row of bounces is still counted. */
  dribbling: boolean;
  wantsString: boolean;
  nearString: boolean;
  /** A throw that goes in can be found from here. */
  assistFound: boolean;
  /** Seconds the ball has been held. */
  heldFor: number;
  /** Baskets made in this visit, and how many of them were dunks. */
  made: number;
  dunks: number;
  /** The last throw is known to miss. */
  missed: boolean;
  /** Slow time was asked for and did not come: for want of ink, or of a ball. */
  refused: SlowRefusal | null;
  /** The solver is showing its work before it throws. */
  solving: boolean;
}

/** Seconds a ball in hand says how to fly to the hoop, until the first dunk. */
const NEAR_SECONDS = 9;

/** How to pluck: the planet in its ring, or the one the arrow points to. */
function pluckOf(s: HintState): HintKey {
  return s.targetAway ? "hintPluckAway" : "hintPluck";
}

export function hintOf(s: HintState): HintKey | null {
  if (s.rewinding) return null;
  // Nothing is aimed while the solver shows its tries: say what it does, and how to skip it
  if (s.solving) return "hintSolving";
  if (s.refused) return s.refused === "ink" ? "hintNoInk" : "hintNoBall";
  switch (s.ball) {
    case BALL_MODE.orbit:
      if (s.nearLake) return "hintLake";
      return s.target || s.wall > 14 ? pluckOf(s) : "hintFly";
    case BALL_MODE.held:
      if (s.dunk) return "hintDunk";
      if (s.charging) return s.inRing ? "hintShoot" : "hintFree";
      if (s.onCourt) return "hintCourt";
      // A newcomer who has just rewound a miss needs the circle, not a trick with their own echo
      if (s.echo && s.made >= 2) return "hintEcho";
      if (s.dribbling) return "hintDribble";
      // One basket from afar is made: the hoop is there to fly to
      if (s.made > 0 && s.dunks === 0 && s.heldFor < NEAR_SECONDS) return "hintNear";
      if (s.inRing) return "hintAim";
      if (s.wantsString) return "hintString";
      if (s.nearString) return "hintDribble";
      if (!s.assistFound) return "hintNear";
      return s.heldFor > 14 ? "hintSolver" : "hintRing";
    case BALL_MODE.flight:
      if (s.free) return pluckOf(s);
      return s.missed && s.ballClock > 90 ? "hintRewind" : null;
    case BALL_MODE.home:
      return s.missed ? "hintRewind" : pluckOf(s);
    default:
      return null;
  }
}

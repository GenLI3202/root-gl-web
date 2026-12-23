/**
 * The picture of play from moment to moment. Where the player and the ball are drawn between two
 * steps of the world, and how the camera follows them; and the look: the hue of what the player
 * is doing, blended in as a ramp and dressed with speed, and past a door the way of drawing of
 * the universe there, with the scrapbook's sheet turned over while its gravity is.
 */
import type { Vector3 } from "three";
import { blendLook, cloneLook, type Look, LOOKS } from "../render/look";
import { BALL_MODE, type WorldState } from "../sim/types";
import type { CameraMode } from "./camera";
import { clamp01 } from "./aim";
import type { Shot } from "./shot";

/** Seconds, at least, between two passes drawn as a cut: no faster flicker than that. */
const CUT_GAP = 0.4;
/** Seconds the pluck keeps its red before the picture goes back; half as strong with reduced flashing. */
const PLUCK_PULSE = 0.3;
/** Steps the camera leans toward a thrown ball when the throw never reaches the hoop. */
const FOLLOW_STEPS = 300;

/**
 * Puts the player and the ball where they are drawn: `ahead` seconds on from the last whole step.
 * A ball in hand moves with the drawn figure.
 */
export function placeAhead(state: WorldState, ahead: number, playerAt: Vector3, ballAt: Vector3): void {
  const p = state.player;
  const ball = state.ball;
  playerAt.set(p.p.x + p.v.x * ahead, p.p.y + p.v.y * ahead, p.p.z + p.v.z * ahead);
  const k = ball.mode === BALL_MODE.flight ? ahead : 0;
  ballAt.set(ball.p.x + ball.v.x * k, ball.p.y + ball.v.y * k, ball.p.z + ball.v.z * k);
  if (ball.mode === BALL_MODE.held) {
    // The hand moves with the drawn figure, not with the last whole step
    ballAt.set(ballAt.x + p.v.x * ahead, ballAt.y + p.v.y * ahead, ballAt.z + p.v.z * ahead);
  }
}

/** How the camera follows this frame, and what it leans toward. */
export interface Follow {
  mode: CameraMode;
  lean: Vector3 | null;
}

/**
 * The view leans toward a thrown ball until the throw is decided; while the ball is bounced it
 * steps back to frame the player and the string (`string`, where it looks then).
 */
export function followOf(state: WorldState, shot: Shot | null, ballAt: Vector3, string: Vector3 | null): Follow {
  const ball = state.ball;
  const held = ball.mode === BALL_MODE.held;
  const undecided =
    ball.mode === BALL_MODE.flight &&
    (shot && shot.crossStep > 0 ? state.step <= shot.crossStep : ball.clock < FOLLOW_STEPS);
  const lean = held ? string : null;
  return {
    mode: lean ? "dribble" : held ? "shoulder" : "chase",
    lean: undecided ? ballAt : lean,
  };
}

export type LookName = "cruise" | "pluck" | "aim" | "rewind" | "bullet";

/** What the look of this frame is made from. */
export interface LookMoment {
  rewinding: boolean;
  /** A throw is being wound up, or the solver shows its work. */
  aiming: boolean;
  /** Bullet time. */
  slow: boolean;
  reduced: boolean;
  reduceFlashing: boolean;
  /** Speed of the player. */
  speed: number;
  /** Echoes of missed throws hang in the sky. */
  echoes: boolean;
  /** The player is in a universe drawn its own way. */
  away: boolean;
  /** The scrapbook has its gravity turned over. */
  flipped: boolean;
  timeScale: number;
}

export class LookMix {
  /** The look drawn this frame. */
  readonly shown: Look = LOOKS.cruise();
  private readonly look: Look = LOOKS.cruise();
  private from: Look = LOOKS.cruise();
  private to: Look = LOOKS.cruise();
  private name: LookName = "cruise";
  private t = 1;
  /** Seconds of red left after a pluck. */
  private pulse = 0;
  /** 0 draws the home comic, 1 the universe past the door; moves as a ramp. */
  private inkT = 0;
  private readonly inkLook = LOOKS.inkCruise();
  private readonly inkShown = LOOKS.inkCruise();
  /** The moment's look in the home comic, before the way of drawing past a door is put on. */
  private readonly home: Look = LOOKS.cruise();
  /** The moment's look in another universe, for what is drawn across a door. */
  private readonly acrossLook = LOOKS.inkCruise();
  private readonly acrossShown = LOOKS.inkCruise();
  private moment: LookMoment | null = null;
  /** 0 shows the front of the scrapbook's sheet, 1 its back. */
  private flipT = 0;
  private readonly scrapBack = LOOKS.scrapBack();
  /** Seconds since a pass through a door was drawn as a cut. */
  private sinceCut = CUT_GAP;

  /** A planet was plucked: the picture goes red for a moment. */
  pluck(): void {
    this.pulse = PLUCK_PULSE;
  }

  /** The picture was cut to from one all in the red of a pluck: it starts there and fades. */
  fromRed(): void {
    const red = LOOKS.pluck();
    blendLook(red, red, 0, this.look);
    this.pulse = 0;
    this.name = "pluck";
  }

  /** The hue of the moment is taken up at once, as after the picture of a basket. */
  settle(): void {
    this.t = 1;
  }

  /**
   * A door was passed into a universe drawn as `look` (null: home). `fresh` draws it in from
   * nothing, as from one way of drawing straight to another; `flipped` turns the sheet over.
   * With `cut` the picture is drawn that way at once, as the limbs already through the door
   * were, unless the last pass was a cut a moment ago.
   */
  enter(look: Look | null, fresh: boolean, flipped: boolean, cut = false): void {
    if (look) {
      blendLook(look, look, 0, this.inkLook);
      if (fresh) this.inkT = 0;
    }
    this.flipT = flipped ? 1 : 0;
    if (cut && this.sinceCut >= CUT_GAP) {
      this.inkT = look ? 1 : 0;
      this.sinceCut = 0;
    }
  }

  /** Which hue the moment wants, the most pressing first. */
  private wanted(m: LookMoment): LookName {
    if (m.rewinding) return "rewind";
    if (this.pulse > 0) return "pluck";
    if (m.aiming) return "aim";
    if (m.slow) return "bullet";
    return "cruise";
  }

  /** Blends toward the look of the moment and dresses it with speed. */
  compose(dt: number, m: LookMoment): Look {
    const wanted = this.wanted(m);
    this.pulse = Math.max(0, this.pulse - dt);
    this.sinceCut += dt;
    if (wanted !== this.name) {
      this.name = wanted;
      this.from = cloneLook(this.look);
      this.to = LOOKS[wanted]();
      // The red of a pluck is a tint that comes and goes, never the whole of the picture
      if (wanted === "pluck") blendLook(LOOKS.cruise(), this.to, m.reduceFlashing ? 0.3 : 0.6, this.to);
      this.t = 0;
    }
    // A change of hue is a ramp, never a cut
    const ramp = wanted === "pluck" ? 0.3 : m.reduceFlashing ? 0.5 : 0.4;
    this.t = Math.min(1, this.t + dt / ramp);
    const shown = this.shown;
    blendLook(this.from, this.to, this.t, this.look);
    blendLook(this.look, this.look, 0, shown);
    if (!m.reduced) shown.lines = Math.max(shown.lines, 0.5 * clamp01((m.speed - 26) / 30));
    shown.misreg += Math.min(3, (m.speed / 34) * 1.6);
    if (m.echoes) shown.ghost = Math.max(shown.ghost, 0.7);
    if (m.slow) {
      // Bullet time, whatever its hue: afterimages, and the plates a little apart
      shown.ghost = 1;
      shown.misreg += 1.2;
    }
    blendLook(shown, shown, 0, this.home);
    this.moment = m;
    // Past the door the same moment is drawn in ink; the hue of a state stays as a wash over it
    const turn = dt / (m.reduceFlashing ? 1.2 : 0.45);
    this.flipT += Math.max(-turn, Math.min(turn, (m.flipped ? 1 : 0) - this.flipT));
    this.inkT += Math.max(-dt / ramp, Math.min(dt / ramp, (m.away ? 1 : 0) - this.inkT));
    if (this.inkT > 0) {
      const ink = this.dress(this.inkLook, m, this.flipT, this.inkShown);
      blendLook(shown, ink, this.inkT, shown);
    }
    return shown;
  }

  /**
   * The look of the moment last composed, in the universe drawn as `look` (null: the home
   * comic): for the parts of the figure already through a door, or not yet.
   */
  across(look: Look | null): Look {
    if (!look || !this.moment) return this.home;
    blendLook(look, look, 0, this.acrossLook);
    return this.dress(this.acrossLook, this.moment, 0, this.acrossShown);
  }

  /** `way`, a universe's way of drawing, dressed with the hue and speed of the moment, in `out`. */
  private dress(way: Look, m: LookMoment, flip: number, out: Look): Look {
    const home = this.home;
    const ink = blendLook(way, home, this.name === "cruise" ? 0 : 0.35 * this.t, out);
    ink.lines = home.lines;
    // Plates that slip would tear every square into colours of its own
    ink.misreg = way.pixel > 1 ? 0 : home.misreg;
    ink.ghost = home.ghost;
    // What makes the way of drawing is not thinned by the hue of the moment
    ink.flatInk = way.flatInk;
    ink.pixel = way.pixel;
    ink.grid = way.grid;
    ink.scrap = way.scrap;
    if (flip > 0) blendLook(ink, this.scrapBack, flip, ink);
    // Slow time thickens the picture: heavier lines on rougher paper
    const slow = m.rewinding ? 0 : 1 - m.timeScale;
    ink.lineWidth += slow * 1.6;
    ink.grain += slow * 0.3;
    return ink;
  }
}

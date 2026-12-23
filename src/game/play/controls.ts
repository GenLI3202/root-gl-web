/**
 * The player's hands on the ball: the wind-up of a throw, and what the next step of the
 * simulation is asked to do with what was pressed: thrust and brake, pluck a planet, throw at a
 * speed, call the ball home.
 */
import { Vector3 } from "three";
import { BALL_MODE, type BallMode, type StepInput, type Vec3 } from "../sim/types";
import { TUNING } from "../sim/world";
import { speedOf } from "./aim";
import type { Intent } from "./input";

/** Seconds the wind-up takes from empty to full. */
const CHARGE_SECONDS = 1.6;
const UP = new Vector3(0, 1, 0);

/** What the hands need to know of the game, read as they act. */
export interface HandScene {
  readonly ballMode: BallMode;
  /** The planet in the crosshair, 0 for none. */
  readonly target: number;
  /** The hand is free for the next planet, though the last ball may still be out. */
  readonly free: boolean;
  /** In front of the hoop with the ball: whatever throw is asked for is a dunk. */
  readonly dunk: boolean;
  /** True while the view is turned to a dribble, away from the aim. */
  leaning(): boolean;
  /** How fast the wind-up runs; in bullet time it crawls. */
  windRate(): number;
  /** Catches a ball being dribbled, so a wind-up can start. */
  catchBall(): void;
  readonly solver: {
    /** Asked to throw: true when it took the throw over. */
    ask(): boolean;
    /** True when a wind-up let go at `charge` is the solver's throw. */
    inZone(charge: number): boolean;
    /** Makes the solver's throw from here; false when it has none. */
    solve(): boolean;
    misses: number[] | null;
  };
}

export class Controls {
  /** The wind-up is running. */
  charging = false;
  /** The throw button is down and a wind-up starts as soon as the view allows. */
  windupAsked = false;
  chargeClock = 0;
  /** Where the wind-up is, 0..1. */
  charge = 0;
  /** The planet to pluck on the next step, 0 for none. */
  queuedPluck = 0;
  /** The speed to throw at on the next step the ball is in hand, 0 for none. */
  queuedSpeed = 0;
  /** The way that throw goes when it is the solver's; null for a throw along the view. */
  queuedAim: Vec3 | null = null;
  /** The ball is to be dunked on the next step. */
  queuedDunk = false;
  queuedRecall = false;
  private readonly side = new Vector3();

  /** Turns what the player pressed into what the next simulation step is asked to do. */
  read(dt: number, intent: Intent, hand: HandScene): void {
    const mode = hand.ballMode;
    if (hand.free) {
      if ((intent.pluckPressed || intent.actionPressed) && hand.target > 0) this.queuedPluck = hand.target;
      this.charging = false;
      if (mode === BALL_MODE.flight && intent.recallPressed) this.queuedRecall = true;
    } else if (mode === BALL_MODE.held) {
      if (hand.dunk && (intent.actionPressed || intent.solverPressed || (this.charging && !intent.action))) {
        // A tap is enough, and a wind-up begun further out ends in the same dunk
        hand.catchBall();
        this.charging = false;
        this.windupAsked = false;
        this.queuedDunk = true;
        return;
      }
      if (intent.solverPressed && hand.solver.ask()) return;
      if (intent.actionPressed && !this.charging) this.windupAsked = true;
      if (!intent.action) this.windupAsked = false;
      if (this.windupAsked && !this.charging) {
        // The ball is caught first, and the wind-up starts once the view is back on the aim
        hand.catchBall();
        if (!hand.leaning()) {
          this.windupAsked = false;
          this.charging = true;
          this.chargeClock = 0;
        }
      }
      if (this.charging && intent.action) {
        // In bullet time the bar crawls: the yellow stretch is easy to stop in
        this.chargeClock += dt * hand.windRate();
        // Up, then back down, so a throw can be timed without letting go
        const wave = (this.chargeClock / CHARGE_SECONDS) % 2;
        this.charge = wave <= 1 ? wave : 2 - wave;
      } else if (this.charging) {
        this.charging = false;
        // Let go in the yellow with the crosshair in the ring, and the throw is the solver's;
        // anywhere else it is exactly what the hand did
        if (!(hand.solver.inZone(this.charge) && hand.solver.solve())) {
          this.queueThrow(speedOf(this.charge));
          hand.solver.misses = null;
        }
      }
    } else {
      this.charging = false;
      if (mode === BALL_MODE.flight && intent.recallPressed) this.queuedRecall = true;
    }
  }

  /**
   * Fills the steering of `input` from what is pressed, along the view `aim`; the thrust given,
   * 0..1, and more with a boost.
   */
  steer(intent: Intent, aim: Vector3, autoBrake: boolean, input: StepInput): number {
    this.side.crossVectors(aim, UP).normalize();
    const tx = this.side.x * intent.moveX + aim.x * intent.moveZ;
    const ty = intent.moveY + aim.y * intent.moveZ;
    const tz = this.side.z * intent.moveX + aim.z * intent.moveZ;
    const amount = Math.min(1, Math.hypot(tx, ty, tz));
    input.thrust.x = tx;
    input.thrust.y = ty;
    input.thrust.z = tz;
    input.boost = intent.boost;
    input.brake = autoBrake;
    input.aim.x = aim.x;
    input.aim.y = aim.y;
    input.aim.z = aim.z;
    input.charge = this.charging ? this.charge : 0;
    return amount * (intent.boost ? TUNING.boostFactor : 1);
  }

  /** Asks the next step for a throw at `speed`, along `aim` or, without one, along the view. */
  queueThrow(speed: number, aim: Vec3 | null = null): void {
    this.queuedSpeed = speed;
    this.queuedAim = aim;
  }

  unqueueThrow(): void {
    this.queuedSpeed = 0;
    this.queuedAim = null;
  }

  /** Time went back: the wind-up stops and nothing asked of the next step still holds. */
  clear(): void {
    this.charging = false;
    this.charge = 0;
    this.queuedPluck = 0;
    this.unqueueThrow();
    this.queuedDunk = false;
    this.queuedRecall = false;
  }
}

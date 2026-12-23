import { type PerspectiveCamera, Vector2, Vector3 } from "three";
import type { Vec3 } from "../sim/types";
import type { GameAudio } from "./audio";
import { Dribble, inkForBounce } from "./dribble";
import type { Hud } from "./hud";
import { InkPots, type SlowRefusal, SlowSwitch } from "./ink";
import type { Intent } from "./input";
import { onScreen, type ScreenPoint } from "./screen";
import type { Sky, StringPoint } from "./sky";

/** How far from the player an orbit line may be and still be dribbled on. */
export const STRING_REACH = 16;
/** Speed of time while bullet time is on. */
export const BULLET_SCALE = 1 / 7;
/** Seconds of bullet time one pot of ink pays for. */
export const BULLET_SECONDS = 3;
/** The wind-up bar runs this much slower in bullet time, so the yellow stretch is easy to hit. */
export const BULLET_WIND = 0.4;
/** Ink for a made shot, and for one thrown from far away. */
const INK_SHOT = 0.5;
const INK_FAR_SHOT = 1;
const FAR_SHOT = 60;
/** Seconds the hint says why slow time did not come. */
const REFUSED_SECONDS = 2.4;

/**
 * What a player does with the ball in hand besides throwing it: bounce it on an orbit line to
 * a beat, which fills the four pots of ink, and spend that ink on bullet time.
 */
export class Skills {
  readonly ink = new InkPots();
  readonly dribble = new Dribble();
  /** True while an orbit line is close enough to dribble on. */
  nearString = false;
  /** Why slow time did not come, for a moment after it was asked for. */
  refused: SlowRefusal | null = null;
  /** Ink was earned in this visit: by then the pots are worth a word. */
  earned = false;
  private readonly slowKey = new SlowSwitch();
  private refusedFor = 0;
  /** Bounces that struck a string since the game began. */
  bounces = 0;
  /** Seconds left of the hint that says where to dribble. */
  private askedFor = 0;
  private readonly found: StringPoint = { body: 0, index: 0, distance: Infinity };
  private readonly stringAt = new Vector3();
  private readonly scratch = new Vector3();
  private readonly toward = new Vector3();
  private readonly mark: ScreenPoint = { x: 0, y: 0, away: false };

  constructor(
    private readonly sky: Sky,
    private readonly audio: GameAudio,
    private readonly hud: Hud,
  ) {}

  /** True for a moment after the bounce button was pressed with no string in reach. */
  get wantsString(): boolean {
    return this.askedFor > 0;
  }

  /** True while bullet time is on. */
  get slow(): boolean {
    return this.slowKey.on;
  }

  /** The point the view should lean to: the string, while the ball is bounced on it. */
  get viewLean(): Vector3 | null {
    return this.dribble.bouncing || this.dribble.combo > 0 ? this.stringAt : null;
  }

  /** How fast time runs for the world: slow in bullet time. */
  get timeScale(): number {
    return this.slow ? BULLET_SCALE : 1;
  }

  /** How fast the wind-up bar runs. */
  get windRate(): number {
    return this.slow ? BULLET_WIND : 1;
  }

  /**
   * One frame with time running forward. `held` says whether the ball is in the hand, `charging`
   * whether a throw is being wound up, `player` where the player is.
   */
  update(dt: number, intent: Intent, held: boolean, charging: boolean, player: Vec3): void {
    this.askedFor = Math.max(0, this.askedFor - dt);
    this.askSlow(dt, intent.slow, held);
    if (!held) {
      this.rest();
      return;
    }
    this.sky.nearestString(player, this.stringAt, this.found);
    this.nearString = this.found.body > 0 && this.found.distance <= STRING_REACH;
    this.sky.lightString(this.nearString && !charging ? this.found.body : 0);

    if (charging || !this.nearString) {
      if (this.dribble.bouncing || this.dribble.combo > 0) this.dribble.cancel();
      if (intent.dribblePressed && !charging) this.askedFor = 3;
    } else if (intent.dribblePressed) {
      this.dribble.press();
    }
    // The beat is kept in real time: bullet time slows the world, not the hand
    const events = this.dribble.update(dt);
    if (events.struck) {
      this.bounces += 1;
      this.sky.strikeString(this.found.body, this.found.index);
      this.audio.bounce(this.found.body, this.dribble.combo);
      this.ink.add(inkForBounce(this.dribble.combo));
      this.earned = true;
    }
    if (this.slow) this.ink.spend(dt / BULLET_SECONDS);
  }

  /** The key of slow time this frame: where it does not come, the pots shake and the hint says why. */
  private askSlow(dt: number, asked: boolean, held: boolean): void {
    this.refusedFor -= dt;
    if (this.refusedFor <= 0) this.refused = null;
    const refusal = this.slowKey.update(asked, held, this.ink.total);
    if (refusal === null) return;
    this.refused = refusal;
    this.refusedFor = REFUSED_SECONDS;
    this.hud.shakeInk();
  }

  /** The ball comes back to the hand at once: a throw is about to be wound up. */
  catchBall(): void {
    if (this.dribble.bouncing || this.dribble.combo > 0) this.dribble.cancel();
  }

  /** Nothing in hand, or time is running backward: the ball is not out and time is not slowed. */
  rest(): void {
    if (this.dribble.bouncing || this.dribble.combo > 0) this.dribble.cancel();
    this.nearString = false;
    this.slowKey.on = false;
    this.sky.lightString(0);
  }

  /** Moves the held ball from the hand toward the string while it is being bounced. */
  placeBall(ballAt: Vector3): void {
    const reach = this.dribble.reach;
    if (reach > 0) ballAt.lerp(this.stringAt, reach);
  }

  /** A shot went in from `distance` away; returns the ink it paid. */
  madeShot(distance: number): number {
    this.earned = true;
    return this.ink.add(distance >= FAR_SHOT ? INK_FAR_SHOT : INK_SHOT);
  }

  /** The basket that paid `amount` of ink was run back over by a rewind. */
  takeBack(amount: number): void {
    this.ink.spend(amount);
  }

  /** Draws the pots, the mark on the string in reach and the count of the row. */
  draw(camera: PerspectiveCamera, screen: Vector2, held: boolean, charging: boolean): void {
    const hud = this.hud;
    hud.setInk(this.ink.levels, this.slow, this.earned);
    if (!held || charging || !this.nearString) {
      hud.setString(null, 0);
      return;
    }
    // Off screen, the mark waits at the edge the string lies beyond
    const toward = this.toward.copy(this.stringAt).sub(camera.position);
    hud.setString(onScreen(camera, toward, screen, this.scratch, this.mark), this.dribble.combo);
  }
}

/**
 * The short shot before the way home. Without a cut the view drops from the game's own seat to
 * low behind the player, who sends the last ball made up out of an open hand; the ball grows back
 * into its planet, the view rushes after it, and the lake overhead fills the picture. The valley
 * takes over there, with a star falling into its lake.
 */
import { MathUtils, Matrix4, Quaternion, Vector3 } from "three";
import { LAKE } from "./sky";

/** Seconds the shot lasts: the view drops, the ball leaves the hand, the view goes after it. */
export const FAREWELL_SECONDS = 1.9;
const DROPPED = 0.42;
const SENT = 0.5;
const CHASE = 0.88;

/** The low seat, from the player: behind, below and aside, in scene units. */
const SEAT = { back: 2.35, below: 1.45, aside: 1.15 } as const;
/** How far the view looks over the way to the lake, and how wide, wide and upright. */
const TILT = { wide: 27, tall: 20 } as const;
const FOV = { wide: 74, tall: 88 } as const;
/** Where the ball is held, over and beside the player's middle: at the hip, and with the arm up. */
const HIP = { over: 0.5, beside: 1.05 } as const;
const HAND = { over: 2.2, beside: 0.42 } as const;
/** How near the water the view comes: the lake is wider than the picture from there. */
const STOP = 27;

/** Where the game's camera was when the shot began. */
export interface SeatView {
  position: Vector3;
  quaternion: Quaternion;
  fov: number;
}

const ease = (t: number): number => t * t * (3 - 2 * t);
const part = (from: number, to: number, t: number): number =>
  MathUtils.clamp((t - from) / (to - from), 0, 1);

export class Farewell {
  /** Where the ball is now, and which way it flies: straight to the middle of the lake. */
  readonly ball = new Vector3();
  readonly up = new Vector3();
  readonly cameraPosition = new Vector3();
  readonly cameraTurn = new Quaternion();
  cameraFov = 60;
  /** How the figure stands at the end of the drop: upright to the lake, its back to the view. */
  readonly stance = new Quaternion();
  /** How far the arm is up, 0..1. */
  raised = 0;
  /** 0 while the ball is in the hand, 1 when it has reached the water. */
  progress = 0;
  private readonly player = new Vector3();
  private readonly lake = new Vector3(LAKE.x, LAKE.y, LAKE.z);
  private readonly facing = new Vector3();
  private readonly side = new Vector3();
  private readonly start0: SeatView = {
    position: new Vector3(),
    quaternion: new Quaternion(),
    fov: 60,
  };
  private readonly low: SeatView = {
    position: new Vector3(),
    quaternion: new Quaternion(),
    fov: FOV.wide,
  };
  private readonly end: SeatView = {
    position: new Vector3(),
    quaternion: new Quaternion(),
    fov: FOV.wide,
  };
  private clock = 0;

  /** Begins the shot from where the player floats and the game's camera is. */
  start(player: Vector3, aim: Vector3, from: SeatView, aspect: number): void {
    this.clock = 0;
    this.player.copy(player);
    this.up.copy(this.lake).sub(player);
    // Right under the water there is no way left to rise: the shot looks straight up
    if (this.up.lengthSq() < 1) this.up.set(0, 1, 0);
    this.up.normalize();
    this.facing.copy(aim).addScaledVector(this.up, -aim.dot(this.up));
    if (this.facing.lengthSq() < 1e-4) this.facing.set(this.up.y, -this.up.x, 0.01);
    this.facing.normalize();
    this.side.crossVectors(this.facing, this.up).normalize();
    this.stance.setFromRotationMatrix(
      new Matrix4().makeBasis(this.side.clone().negate(), this.up, this.facing),
    );
    this.start0.position.copy(from.position);
    this.start0.quaternion.copy(from.quaternion);
    this.start0.fov = from.fov;
    this.placeSeats(aspect);
    this.update(0);
  }

  /** Moves the shot on by `dt` seconds. True once it is over. */
  update(dt: number): boolean {
    this.clock += dt;
    const t = Math.min(this.clock, FAREWELL_SECONDS);
    this.raised = ease(part(0, DROPPED, t));
    const p = part(SENT, FAREWELL_SECONDS - 0.06, t);
    // The ball lifts off slowly and is gone fast
    this.progress = p * p * (0.55 + 0.45 * p);
    const hand = this.scratch
      .copy(this.player)
      .addScaledVector(this.up, MathUtils.lerp(HIP.over, HAND.over, this.raised))
      .addScaledVector(this.side, MathUtils.lerp(HIP.beside, HAND.beside, this.raised));
    this.ball.lerpVectors(hand, this.lake, this.progress);
    this.view(t);
    return this.clock >= FAREWELL_SECONDS;
  }

  private view(t: number): void {
    const drop = ease(part(0, DROPPED, t));
    const chase = part(CHASE, FAREWELL_SECONDS - 0.05, t) ** 1.8;
    const [a, b, k] = chase > 0 ? [this.low, this.end, chase] : [this.start0, this.low, drop];
    this.cameraPosition.lerpVectors(a.position, b.position, k);
    this.cameraTurn.slerpQuaternions(a.quaternion, b.quaternion, k);
    this.cameraFov = MathUtils.lerp(a.fov, b.fov, k);
    // The low seat never quite stands still: it sinks a little while the arm goes up
    if (chase === 0) this.cameraPosition.addScaledVector(this.up, -0.25 * part(DROPPED, CHASE, t));
    else this.cameraPosition.addScaledVector(this.up, -0.25 * (1 - chase));
  }

  private placeSeats(aspect: number): void {
    const upright = aspect < 0.8;
    const { low, end, up, facing, side } = this;
    low.fov = upright ? FOV.tall : FOV.wide;
    low.position
      .copy(this.player)
      .addScaledVector(facing, -SEAT.back)
      .addScaledVector(up, -SEAT.below)
      .addScaledVector(side, upright ? SEAT.aside * 0.35 : SEAT.aside);
    // The lake stands over the middle of the picture by the tilt, the figure under it
    const tilt = ((upright ? TILT.tall : TILT.wide) * Math.PI) / 180;
    const ahead = up.clone().multiplyScalar(Math.cos(tilt)).addScaledVector(facing, Math.sin(tilt));
    lookAlong(ahead, up, low.quaternion);
    end.fov = low.fov;
    end.position.copy(this.lake).addScaledVector(up, -STOP);
    lookAlong(up.clone().addScaledVector(facing, 0.02), up, end.quaternion);
  }

  private readonly scratch = new Vector3();
}

/** The turn of a camera that looks along `ahead` with `above` up in the picture. */
function lookAlong(ahead: Vector3, above: Vector3, out: Quaternion): Quaternion {
  const back = ahead.clone().normalize().negate();
  const right = new Vector3().crossVectors(above, back).normalize();
  const up = new Vector3().crossVectors(back, right);
  return out.setFromRotationMatrix(new Matrix4().makeBasis(right, up, back));
}

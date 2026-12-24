import { PerspectiveCamera, Vector3 } from "three";

const WORLD_UP = new Vector3(0, 1, 0);

/** Where the camera sits relative to the player and the way it looks: behind, above, right. */
interface Seat {
  distance: number;
  height: number;
  right: number;
  fov: number;
}

/**
 * Close behind and hardly above, through a wide lens: the figure takes half the picture, and
 * the boots it trails come at the lens. It stands left of the middle, clear of the crosshair.
 */
const CHASE: Seat = { distance: 4.2, height: 0.75, right: 1.8, fov: 64 };
/** A ball in hand: further to the side, so the ball does not hide what the crosshair is on. */
const SHOULDER: Seat = { distance: 3.8, height: 1.05, right: 2.1, fov: 55 };
/** Back and wide, so the player and the orbit line the ball is bounced on are both in the frame. */
const DRIBBLE: Seat = { distance: 13, height: 2.6, right: 0, fov: 58 };
const SEATS: Record<CameraMode, Seat> = { chase: CHASE, shoulder: SHOULDER, dribble: DRIBBLE };
/**
 * The same on an upright phone: the figure low in the middle, what it aims at above it. With the
 * ball it stands left enough for the largest one to be clear of the buttons under the right thumb.
 */
const UPRIGHT: Record<CameraMode, Seat> = {
  chase: { distance: 5, height: 2.3, right: 0.55, fov: 74 },
  shoulder: { distance: 5, height: 2.6, right: 0.95, fov: 70 },
  dribble: { distance: 17, height: 3, right: 0, fov: 70 },
};
/**
 * How the camera looks compared with the player: this much to the left and down for each unit
 * ahead. The same from every seat, so changing seats never moves the aim.
 */
const LOOK_LEFT = 0.09;
const LOOK_DOWN = 0.012;
/** How far ahead of the camera its target is. */
const LOOK_AHEAD = 16.5;
/** Width over height below which the picture is upright. */
const UPRIGHT_BELOW = 0.8;
/** How far a throw throws the lens open, in degrees, and how much nearer the camera drops. */
const KICK_FOV = 15;
const KICK_CLOSER = 0.7;
const KICK_LOWER = 0.8;

/** Share of the way the view turns toward a ball in flight. */
const FOLLOW = 0.5;

export type CameraMode = "chase" | "shoulder" | "dribble";

/** Where the camera is and what it looks at, through which lens. */
export interface CameraRest {
  position: Vector3;
  target: Vector3;
  fov: number;
}

const side = new Vector3();
const over = new Vector3();

/** Puts a camera in `seat` behind a player at `p` looking along `aim`, and its target ahead. */
function sit(p: Vector3, aim: Vector3, seat: Seat, position: Vector3, target: Vector3): void {
  side.crossVectors(aim, WORLD_UP);
  if (side.lengthSq() < 1e-6) side.set(1, 0, 0);
  side.normalize();
  over.crossVectors(side, aim).normalize();
  position.copy(p).addScaledVector(aim, -seat.distance);
  position.addScaledVector(over, seat.height).addScaledVector(side, seat.right);
  target.copy(position).addScaledVector(aim, LOOK_AHEAD);
  target.addScaledVector(side, -LOOK_LEFT * LOOK_AHEAD);
  target.addScaledVector(over, -LOOK_DOWN * LOOK_AHEAD);
}

/**
 * The game's camera: chases the astronaut, moves over the shoulder while a ball is in hand and
 * leans toward the ball once it is thrown.
 */
export class CameraRig {
  readonly camera = new PerspectiveCamera(CHASE.fov, 1, 0.1, 4000);
  private readonly seat: Seat = { ...CHASE };
  /** The seat of this frame, the jolt of a throw in it. */
  private readonly sitting: Seat = { ...CHASE };
  private readonly target = new Vector3();
  private readonly toBall = new Vector3();
  private readonly framed = new Vector3();
  private follow = 0;
  /** How far the view has turned to frame a dribble, 0..1. */
  private frame = 0;
  /** What is left of the jolt of a throw, 0..1. */
  private kicked = 0;
  private upright = false;

  /** True while the view is turned to a dribble: the crosshair is then not where the aim is. */
  get leaning(): boolean {
    return this.frame > 0.05;
  }

  /**
   * Camera position, look target and lens for a player at `p` looking along `aim`, from the
   * chase seat of a picture `aspect` wide for its height.
   */
  static rest(p: Vector3, aim: Vector3, aspect: number, out: CameraRest): void {
    const seat = aspect < UPRIGHT_BELOW ? UPRIGHT.chase : CHASE;
    sit(p, aim, seat, out.position, out.target);
    out.fov = seat.fov;
  }

  /** A throw or a leap: the lens opens wide and the camera drops, then both settle. */
  kick(): void {
    this.kicked = 1;
  }

  resize(aspect: number): void {
    this.upright = aspect < UPRIGHT_BELOW;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
  }

  /** Puts the camera somewhere outright, as the opening does. */
  place(position: Vector3, target: Vector3, fov: number): void {
    this.camera.position.copy(position);
    this.camera.up.copy(WORLD_UP);
    this.camera.lookAt(target);
    this.setFov(fov);
    this.camera.updateMatrixWorld();
  }

  /**
   * Follows a player at `p` looking along `aim`. `ball` is a ball still on its way to lean
   * toward, or null; in the dribble mode it is the point of the orbit line the ball is bounced
   * on, and the view frames the player and that point together. `speed` widens the view a little.
   */
  update(dt: number, p: Vector3, aim: Vector3, mode: CameraMode, ball: Vector3 | null, speed: number): void {
    const goal = (this.upright ? UPRIGHT : SEATS)[mode];
    const dribbling = mode === "dribble" && ball !== null;
    if (dribbling) this.framed.copy(ball);
    this.frame += ((dribbling ? 1 : 0) - this.frame) * (1 - Math.exp(-dt * 6));
    const k = 1 - Math.exp(-dt * 7);
    const seat = this.seat;
    seat.distance += (goal.distance - seat.distance) * k;
    seat.height += (goal.height - seat.height) * k;
    seat.right += (goal.right - seat.right) * k;
    seat.fov += (goal.fov + Math.min(9, speed * 0.2) - seat.fov) * k;
    this.kicked *= Math.exp(-dt * 3.2);
    this.follow += ((ball && !dribbling ? FOLLOW : 0) - this.follow) * (1 - Math.exp(-dt * 3));

    const camera = this.camera;
    const jolt = this.kicked;
    const now = this.sitting;
    now.distance = seat.distance - KICK_CLOSER * jolt;
    now.height = seat.height - KICK_LOWER * jolt;
    now.right = seat.right;
    sit(p, aim, now, camera.position, this.target);
    if (this.frame > 0.001) {
      // Halfway between the player and the string, so neither leaves the frame
      this.toBall.copy(p).lerp(this.framed, 0.5);
      this.target.lerp(this.toBall, this.frame);
    }
    if (ball && !dribbling && this.follow > 0.001) {
      // Turn toward the ball without letting a far ball pull the target away from the player
      this.toBall.subVectors(ball, camera.position).normalize().multiplyScalar(19.5);
      this.toBall.add(camera.position);
      this.target.lerp(this.toBall, this.follow);
    }
    camera.up.copy(WORLD_UP);
    camera.lookAt(this.target);
    this.setFov(seat.fov + KICK_FOV * jolt);
    camera.updateMatrixWorld();
  }

  private setFov(fov: number): void {
    if (Math.abs(this.camera.fov - fov) < 0.01) return;
    this.camera.fov = fov;
    this.camera.updateProjectionMatrix();
  }
}

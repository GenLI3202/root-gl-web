import { Matrix4, Quaternion, Vector3 } from "three";
import { FIGURE_HEIGHT, type Figure } from "../render/figure";
import { blendPose, clonePose, type FigurePose, type PoseName, POSES } from "../render/poses";
import type { TrailPoint } from "../show/score-show";

/** Centimetres of the rig per scene unit. */
const RIG_PER_UNIT = 176 / FIGURE_HEIGHT;
/** Poses change this many times a second: animation on twos. */
const POSE_RATE = 12;
const TRAIL_EVERY = 0.12;
const TRAIL_LENGTH = 4;

const WORLD_UP = new Vector3(0, 1, 0);

/** Rotation that stands a figure along `up`, facing `facing` as nearly as `up` allows. */
export function standing(up: Vector3, facing: Vector3, out: Quaternion): Quaternion {
  const y = scratchY.copy(up).normalize();
  const z = scratchZ.copy(facing).addScaledVector(y, -facing.dot(y));
  if (z.lengthSq() < 1e-8) z.set(y.y, -y.x, 0);
  z.normalize();
  const x = scratchX.crossVectors(y, z);
  return out.setFromRotationMatrix(scratchM.makeBasis(x, y, z));
}

const scratchX = new Vector3();
const scratchY = new Vector3();
const scratchZ = new Vector3();
const scratchM = new Matrix4();

/** What the astronaut is doing, as far as the pose cares. */
export interface ActorState {
  position: Vector3;
  /** Unit vector the player looks along. */
  aim: Vector3;
  pose: PoseName;
  /** Jet strength: 0 idle, 1 full thrust, more when boosting. */
  thrust: number;
  /** Where the right hand has to be, in world space; null leaves it to the pose. */
  hand: Vector3 | null;
}

/**
 * Stands the astronaut in the world and animates it on twos: the body follows the player every
 * frame, the pose only changes on the beat.
 */
export class Actor {
  readonly up = new Vector3(0, 1, 0);
  readonly facing = new Vector3(0, 0, -1);
  readonly pose: FigurePose = POSES.hover();
  private readonly target: FigurePose = POSES.hover();
  private readonly quaternion = new Quaternion();
  private readonly inverse = new Quaternion();
  private readonly side = new Vector3();
  private readonly lean = new Vector3();
  private readonly local = new Vector3();
  private readonly trailPoints: TrailPoint[] = [];
  private poseName: PoseName = "hover";
  private beatClock = 0;
  private trailClock = 0;

  constructor(private readonly figure: Figure) {
    figure.setPose(this.pose);
  }

  /** Where the figure was a moment ago, oldest first. */
  get trail(): TrailPoint[] {
    return this.trailPoints.map((p) => ({
      position: p.position.clone(),
      quaternion: p.quaternion.clone(),
    }));
  }

  /** A copy of the pose on screen. */
  snapshot(): FigurePose {
    return clonePose(this.pose);
  }

  /** Places the figure; `orientation` overrides the stance the aim would give. */
  update(dt: number, state: ActorState, orientation?: Quaternion): void {
    const group = this.figure.group;
    group.position.copy(state.position);
    if (orientation) {
      this.quaternion.copy(orientation);
      this.up.set(0, 1, 0).applyQuaternion(orientation);
      this.facing.set(0, 0, 1).applyQuaternion(orientation);
    } else {
      this.stance(state.aim, this.quaternion);
    }
    group.quaternion.copy(this.quaternion);

    this.trailClock += dt;
    if (this.trailClock >= TRAIL_EVERY) {
      this.trailClock = 0;
      const point = this.trailPoints.length >= TRAIL_LENGTH ? this.trailPoints.shift() : undefined;
      const next = point ?? { position: new Vector3(), quaternion: new Quaternion() };
      next.position.copy(state.position);
      next.quaternion.copy(this.quaternion);
      this.trailPoints.push(next);
    }

    if (state.pose !== this.poseName) {
      this.poseName = state.pose;
      const fresh = POSES[state.pose]();
      blendPose(fresh, fresh, 0, this.target);
    }
    this.beatClock += dt;
    if (this.beatClock < 1 / POSE_RATE) return;
    this.beatClock %= 1 / POSE_RATE;
    blendPose(this.pose, this.target, 0.6, this.pose);
    this.pose.jet = 0.2 + state.thrust;
    if (state.hand) {
      this.inverse.copy(this.quaternion).invert();
      this.local.copy(state.hand).sub(state.position).applyQuaternion(this.inverse);
      this.pose.handR.copy(this.local).multiplyScalar(RIG_PER_UNIT);
    }
    this.figure.setPose(this.pose);
  }

  /** Stance for a player looking along `aim`: upright, leaning a little with the pitch. */
  stance(aim: Vector3, out: Quaternion): Quaternion {
    this.side.crossVectors(aim, WORLD_UP);
    if (this.side.lengthSq() < 1e-6) this.side.set(1, 0, 0);
    this.side.normalize();
    this.lean.crossVectors(this.side, aim).normalize();
    this.up.copy(WORLD_UP).lerp(this.lean, 0.6).normalize();
    this.facing.copy(aim).addScaledVector(this.up, -aim.dot(this.up)).normalize();
    return standing(this.up, this.facing, out);
  }
}

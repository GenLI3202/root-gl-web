/**
 * The skeleton of the astronaut: turns a pose into where every joint is and how every part that
 * hangs on it is turned. Plain geometry in centimetres, figure space (y up, z the way the figure
 * faces, x its left), so it can be tested without a picture. The parts follow the joint table in
 * `tools/models/README.md`: at rest every frame is the plain axes of the figure.
 */
import { Matrix4, Vector3 } from "three";
import type { FigurePose } from "./poses";

/** Bone lengths in centimetres, the proportions of the training-room figure. */
export const BONE = {
  shank: 42,
  thigh: 44,
  torso: 46,
  upperArm: 28,
  forearm: 26,
  hip: 9.5,
  shoulder: 19,
} as const;

export type Side = "L" | "R";

export const JOINTS = [
  "hips",
  "waist",
  "torso",
  "neck",
  "helmet",
  "upperArmL",
  "upperArmR",
  "elbowL",
  "elbowR",
  "forearmL",
  "forearmR",
  "handL",
  "handR",
  "thighL",
  "thighR",
  "kneeL",
  "kneeR",
  "shankL",
  "shankR",
  "shoeL",
  "shoeR",
] as const;

export type JointName = (typeof JOINTS)[number];

/** A joint: where it is, and the axes of the part on it (left, up along the limb, front). */
export interface Frame {
  at: Vector3;
  x: Vector3;
  y: Vector3;
  z: Vector3;
}

export type Rig = Record<JointName, Frame>;

const X = new Vector3(1, 0, 0);
const Y = new Vector3(0, 1, 0);
const Z = new Vector3(0, 0, 1);

export function makeRig(): Rig {
  const frame = (): Frame => ({ at: new Vector3(), x: X.clone(), y: Y.clone(), z: Z.clone() });
  return Object.fromEntries(JOINTS.map((name) => [name, frame()])) as Rig;
}

/** The matrix of a part modelled in metres round its joint; a right limb is a left one mirrored. */
export function partMatrix({ at, x, y, z }: Frame, mirrored: boolean, out: Matrix4): Matrix4 {
  out.makeBasis(x, y, z).scale(scratch.set(mirrored ? -100 : 100, 100, 100));
  return out.setPosition(at);
}

const scratch = new Vector3();

/** Places the elbow or knee of a two-bone chain; returns the reachable end point in `end`. */
export function solveTwoBone(
  root: Vector3,
  target: Vector3,
  upper: number,
  lower: number,
  pole: Vector3,
  joint: Vector3,
  end: Vector3,
): void {
  const dir = target.clone().sub(root);
  const wanted = dir.length();
  const dist = Math.min(Math.max(wanted, Math.abs(upper - lower) + 0.5), upper + lower - 0.3);
  if (wanted < 1e-6) dir.set(0, -1, 0);
  else dir.multiplyScalar(1 / wanted);
  const along = (upper * upper - lower * lower + dist * dist) / (2 * dist);
  const height = Math.sqrt(Math.max(0, upper * upper - along * along));
  const bend = square(pole, dir, new Vector3());
  joint.copy(root).addScaledVector(dir, along).addScaledVector(bend, height);
  end.copy(root).addScaledVector(dir, dist);
}

/** `v` made square to the unit vector `axis` and one long, written to `out`. */
function square(v: Vector3, axis: Vector3, out: Vector3): Vector3 {
  out.copy(v).addScaledVector(axis, -v.dot(axis));
  if (out.lengthSq() < 1e-8) {
    const spare = new Vector3(axis.y, axis.z, axis.x);
    out.copy(spare).addScaledVector(axis, -spare.dot(axis));
  }
  return out.normalize();
}

/** Turns `frame` so that y runs along `up` and x lies as near `left` as that allows. */
function aimFrame(frame: Frame, at: Vector3, up: Vector3, left: Vector3): void {
  frame.at.copy(at);
  frame.y.copy(up).normalize();
  square(left, frame.y, frame.x);
  frame.z.crossVectors(frame.x, frame.y);
}

/**
 * The three frames of a limb of two bones. Both bones and the joint between them turn about the
 * same axis, the one the limb bends round: `front` is +1 when it bends with its joint to the
 * front, as a knee does, and -1 for an elbow.
 */
function limb(
  root: Vector3,
  joint: Vector3,
  end: Vector3,
  pole: Vector3,
  front: 1 | -1,
  frames: [Frame, Frame, Frame],
): void {
  const down = end.clone().sub(root).normalize();
  const bend = square(pole, down, new Vector3());
  const left = bend.cross(down).multiplyScalar(front);
  const upper = root.clone().sub(joint).normalize();
  const lower = joint.clone().sub(end).normalize();
  aimFrame(frames[0], root, upper, left);
  aimFrame(frames[1], joint, upper.clone().add(lower), left);
  aimFrame(frames[2], joint, lower, left);
}

/** The least angle between the way one looks and the spine: a neck tips back only so far. */
const NECK_BACK = (50 * Math.PI) / 180;

/** The way the head looks, no nearer to the `spine` than the neck lets it tip back. */
export function heldGaze(head: Vector3, spine: Vector3, front: Vector3): Vector3 {
  const gaze = head.clone().normalize();
  if (gaze.dot(spine) <= Math.cos(NECK_BACK)) return gaze;
  const level = gaze.addScaledVector(spine, -gaze.dot(spine));
  // Looking straight along the spine: the chin comes down toward the chest's side
  if (level.lengthSq() < 0.02) level.copy(front);
  level.normalize().multiplyScalar(Math.sin(NECK_BACK));
  return level.addScaledVector(spine, Math.cos(NECK_BACK));
}

/** The trunk: hips that keep still, a torso that twists on the spine, a head that looks. */
function solveTrunk(pose: FigurePose, rig: Rig): { spine: Vector3; side: Vector3; chest: Vector3 } {
  const spine = pose.spine.clone().normalize();
  const chest = pose.pelvis.clone().addScaledVector(spine, BONE.torso);
  const level = square(X, spine, new Vector3());
  const ahead = new Vector3().crossVectors(level, spine);
  const side = level
    .clone()
    .multiplyScalar(Math.cos(pose.twist))
    .addScaledVector(ahead, -Math.sin(pose.twist));
  aimFrame(rig.hips, pose.pelvis, spine, X);
  aimFrame(rig.waist, pose.pelvis, spine, level.clone().add(side));
  aimFrame(rig.torso, pose.pelvis, spine, side);

  const gaze = heldGaze(pose.head, spine, new Vector3().crossVectors(side, spine));
  const headSide = new Vector3().crossVectors(spine, gaze);
  if (headSide.lengthSq() < 1e-6) headSide.copy(side);
  headSide.normalize();
  const headUp = new Vector3().crossVectors(gaze, headSide).normalize();
  const headAt = chest.clone().addScaledVector(spine, 20).addScaledVector(gaze, 1.5);
  aimFrame(rig.helmet, headAt, headUp, headSide);
  const neckAt = chest.clone().addScaledVector(spine, 6);
  const neckUp = headAt.clone().sub(neckAt).normalize().addScaledVector(spine, 1);
  aimFrame(rig.neck, neckAt, neckUp, side.clone().add(headSide));
  return { spine, side, chest };
}

/** A hand on its wrist: in line with the forearm, its palm turned toward `palm` when given. */
function solveHand(frame: Frame, forearm: Frame, wrist: Vector3, palm: Vector3 | undefined, s: 1 | -1): void {
  const left = palm ? palm.clone().multiplyScalar(-s) : forearm.x;
  aimFrame(frame, wrist, forearm.y, left);
}

function solveShoe(frame: Frame, ankle: Vector3, shank: Frame, toe: Vector3): void {
  frame.at.copy(ankle);
  frame.z.copy(toe).normalize();
  square(shank.y, frame.z, frame.y);
  frame.x.crossVectors(frame.y, frame.z);
}

/** Where every joint of the figure is in `pose`, written to `rig`. */
export function solveRig(pose: FigurePose, rig: Rig): Rig {
  const { spine, side, chest } = solveTrunk(pose, rig);
  const joint = new Vector3();
  const end = new Vector3();
  for (const [s, sign] of [["L", 1], ["R", -1]] as const) {
    const shoulder = chest.clone().addScaledVector(side, BONE.shoulder * sign).addScaledVector(spine, -1);
    const elbowPole = pose[`elbow${s}`];
    solveTwoBone(shoulder, pose[`hand${s}`], BONE.upperArm, BONE.forearm, elbowPole, joint, end);
    limb(shoulder, joint, end, elbowPole, -1, [rig[`upperArm${s}`], rig[`elbow${s}`], rig[`forearm${s}`]]);
    solveHand(rig[`hand${s}`], rig[`forearm${s}`], end, pose[`palm${s}`], sign);

    const hip = pose.pelvis.clone().addScaledVector(X, BONE.hip * sign).addScaledVector(spine, -5);
    const kneePole = pose[`knee${s}`];
    solveTwoBone(hip, pose[`foot${s}`], BONE.thigh, BONE.shank, kneePole, joint, end);
    limb(hip, joint, end, kneePole, 1, [rig[`thigh${s}`], rig[`knee${s}`], rig[`shank${s}`]]);
    solveShoe(rig[`shoe${s}`], end, rig[`shank${s}`], pose[`toe${s}`]);
  }
  return rig;
}

/**
 * The little figure of the valley, the same one that trains in the training room: a round
 * skin head, a lavender capsule for the torso, lavender upper arms and skin forearms, indigo
 * legs, ink feet, all in flat paint and of one width from end to end. `addFigure` adds one in
 * a given pose to a geometry; the boat's rower and diver and the people on the bank are all
 * this figure.
 */
import { SphereGeometry, Vector3 } from "three";
import { Geo, MAT } from "../kit";
import type { Vec3 } from "../kit";
import { FIGURE } from "../palette";
import type { RGB } from "../palette";

/** Upper arm and forearm, thigh and shin, about 1.72 m standing */
const ARM: readonly [number, number] = [0.3, 0.26];
const LEG: readonly [number, number] = [0.43, 0.41];
/** Wrist to the middle of the hand */
export const HAND_REACH = 0.07;

/**
 * Half widths in metres, from the training room's drawing, where one unit of stroke width is
 * a centimetre of this body: torso 17, hip line 10, shoulder line 9, thigh 11.5, shin 8.5,
 * upper arm 6.5, forearm 5.8, foot 5, and a head 9.5 in radius.
 */
const R = {
  torso: 0.085,
  hips: 0.05,
  shoulders: 0.045,
  thigh: 0.0575,
  shin: 0.0425,
  upperArm: 0.0325,
  forearm: 0.029,
  foot: 0.025,
  head: 0.095,
} as const;
/** Where the joints sit: rise along the torso from the hips, and half the breadth */
const SHOULDER_RISE = 0.5;
const SHOULDER_HALF = 0.15;
const HIP_HALF = 0.085;
const HEAD_RISE = 0.685;
const FOOT_LENGTH = 0.15;

/** A symmetric pose; points and hints are given for the +x side and mirrored for the other */
export interface Pose {
  hip: Vector3;
  /** Along the torso, hips to neck */
  up: Vector3;
  /** The way the chest faces */
  front: Vector3;
  /** Centre of the hand, and the way it points from the wrist */
  hand: Vector3;
  handDir: Vector3;
  ankle: Vector3;
  elbowHint: Vector3;
  kneeHint: Vector3;
  toes: Vector3;
  /** The other arm and leg as they really are, when the pose is not symmetric */
  other?: Side;
}

/** One arm and one leg of a pose */
export type Side = Pick<Pose, "hand" | "handDir" | "ankle" | "elbowHint" | "kneeHint" | "toes">;

export const vec = (p: Vector3): Vec3 => [p.x, p.y, p.z];
const mirror = (p: Vector3, sign: number): Vector3 => new Vector3(p.x * sign, p.y, p.z);

/** The middle joint of a two-bone limb from `root` toward `target`, bending toward `hint` */
function midJoint(root: Vector3, target: Vector3, a: number, b: number, hint: Vector3): Vector3 {
  const axis = target.clone().sub(root);
  const d = Math.min(axis.length(), (a + b) * 0.999);
  axis.normalize();
  const along = (a * a - b * b + d * d) / (2 * d);
  const out = hint.clone().addScaledVector(axis, -hint.dot(axis)).normalize();
  return root.clone().addScaledVector(axis, along)
    .addScaledVector(out, Math.sqrt(Math.max(0, a * a - along * along)));
}

/** One capsule of the figure, in flat paint */
function capsule(geo: Geo, from: Vector3, to: Vector3, radius: number, color: RGB): void {
  geo.bar(vec(from), vec(to), radius, { color, mat: MAT.cloth, seg: 9 });
  for (const end of [from, to]) {
    geo.add(new SphereGeometry(radius, 9, 6).translate(end.x, end.y, end.z), {
      color,
      mat: MAT.cloth,
    });
  }
}

/** Both bones of a limb; returns the middle and end joints */
function limb(geo: Geo, root: Vector3, target: Vector3, hint: Vector3,
  bones: readonly [number, number], radii: readonly [number, number],
  colors: readonly [RGB, RGB]
): [Vector3, Vector3] {
  const middle = midJoint(root, target, bones[0], bones[1], hint);
  const end = middle.clone().addScaledVector(target.clone().sub(middle).normalize(), bones[1]);
  capsule(geo, root, middle, radii[0], colors[0]);
  capsule(geo, middle, end, radii[1], colors[1]);
  return [middle, end];
}

export function addFigure(geo: Geo, pose: Pose): void {
  const { hip, up, front } = pose;
  const side = new Vector3().crossVectors(front, up);
  const at = (rise: number, across: number): Vector3 =>
    hip.clone().addScaledVector(up, rise).addScaledVector(side, across);
  capsule(geo, at(0, 0), at(SHOULDER_RISE, 0), R.torso, FIGURE.top);
  capsule(geo, at(0, -HIP_HALF), at(0, HIP_HALF), R.hips, FIGURE.top);
  capsule(geo, at(SHOULDER_RISE, -SHOULDER_HALF), at(SHOULDER_RISE, SHOULDER_HALF),
    R.shoulders, FIGURE.top);
  const head = at(HEAD_RISE, 0);
  geo.add(new SphereGeometry(R.head, 18, 14).translate(head.x, head.y, head.z),
    { color: FIGURE.skin, mat: MAT.skin });
  for (const sign of [-1, 1]) {
    const own = sign === -1 ? pose.other : undefined;
    const part = (key: Exclude<keyof Side, "toes">): Vector3 =>
      own ? own[key] : mirror(pose[key], sign);
    const toes = own ? own.toes : pose.toes;
    const shoulder = at(SHOULDER_RISE, sign * SHOULDER_HALF);
    const handDir = part("handDir");
    const hand = part("hand");
    const [, wrist] = limb(geo, shoulder, hand.clone().addScaledVector(handDir, -HAND_REACH),
      part("elbowHint"), ARM, [R.upperArm, R.forearm], [FIGURE.top, FIGURE.skin]);
    // No hand of its own: the forearm runs on to where the hand holds
    capsule(geo, wrist, hand, R.forearm, FIGURE.skin);

    const [, ankle] = limb(geo, at(0, sign * HIP_HALF), part("ankle"),
      part("kneeHint"), LEG, [R.thigh, R.shin], [FIGURE.leg, FIGURE.leg]);
    capsule(geo, ankle, ankle.clone().addScaledVector(toes, FOOT_LENGTH), R.foot, FIGURE.ink);
  }
}

/**
 * The little figure of the valley, the same one that trains in the training room: a round
 * head with dark hair and a free face, a lavender capsule for the torso, lavender upper arms and skin forearms, indigo
 * legs, ink feet, all in flat paint and of one width from end to end. `addFigure` adds one in
 * a given pose to a geometry; the boat's rower and diver and the people on the bank are all
 * this figure.
 */
import { Quaternion, SphereGeometry, Vector3 } from "three";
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

/** The face: how far under the way they look its middle lies, and half its width, as the training room draws it */
const FACE = { low: 0.5, wide: (76 * Math.PI) / 180 } as const;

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

/** One round-ended piece of the body; the head is one without a length */
export interface Limb {
  name: "torso" | "hips" | "shoulders" | "head" | "upper arm" | "forearm" | "hand" | "thigh" | "shin" | "foot";
  /** Which side of the pose it belongs to; 0 in the middle */
  side: -1 | 0 | 1;
  from: Vector3;
  to: Vector3;
  radius: number;
  color: RGB;
}

/** The whole body of a pose, piece by piece */
export function limbsOf(pose: Pose): Limb[] {
  const { hip, up, front } = pose;
  const across = new Vector3().crossVectors(front, up);
  const at = (rise: number, aside: number): Vector3 =>
    hip.clone().addScaledVector(up, rise).addScaledVector(across, aside);
  const limbs: Limb[] = [];
  const add = (name: Limb["name"], side: Limb["side"], from: Vector3, to: Vector3, radius: number, color: RGB): void => {
    limbs.push({ name, side, from, to, radius, color });
  };
  /** Both bones of an arm or a leg; returns where it ends */
  const pair = (names: readonly [Limb["name"], Limb["name"]], side: -1 | 1, root: Vector3, target: Vector3,
    hint: Vector3, bones: readonly [number, number], radii: readonly [number, number], colors: readonly [RGB, RGB]
  ): Vector3 => {
    const middle = midJoint(root, target, bones[0], bones[1], hint);
    const end = middle.clone().addScaledVector(target.clone().sub(middle).normalize(), bones[1]);
    add(names[0], side, root, middle, radii[0], colors[0]);
    add(names[1], side, middle, end, radii[1], colors[1]);
    return end;
  };
  add("torso", 0, at(0, 0), at(SHOULDER_RISE, 0), R.torso, FIGURE.top);
  add("hips", 0, at(0, -HIP_HALF), at(0, HIP_HALF), R.hips, FIGURE.top);
  add("shoulders", 0, at(SHOULDER_RISE, -SHOULDER_HALF), at(SHOULDER_RISE, SHOULDER_HALF), R.shoulders, FIGURE.top);
  add("head", 0, at(HEAD_RISE, 0), at(HEAD_RISE, 0), R.head, FIGURE.skin);
  for (const sign of [-1, 1] as const) {
    const own = sign === -1 ? pose.other : undefined;
    const part = (key: Exclude<keyof Side, "toes">): Vector3 =>
      own ? own[key] : mirror(pose[key], sign);
    const toes = own ? own.toes : pose.toes;
    const hand = part("hand");
    const wrist = pair(["upper arm", "forearm"], sign, at(SHOULDER_RISE, sign * SHOULDER_HALF),
      hand.clone().addScaledVector(part("handDir"), -HAND_REACH), part("elbowHint"),
      ARM, [R.upperArm, R.forearm], [FIGURE.top, FIGURE.skin]);
    // No hand of its own: the forearm runs on to where the hand holds
    add("hand", sign, wrist, hand, R.forearm, FIGURE.skin);
    const ankle = pair(["thigh", "shin"], sign, at(0, sign * HIP_HALF), part("ankle"), part("kneeHint"),
      LEG, [R.thigh, R.shin], [FIGURE.leg, FIGURE.leg]);
    add("foot", sign, ankle, ankle.clone().addScaledVector(toes, FOOT_LENGTH), R.foot, FIGURE.ink);
  }
  return limbs;
}

export function addFigure(geo: Geo, pose: Pose): void {
  for (const { name, from, to, radius, color } of limbsOf(pose)) {
    if (name !== "head") capsule(geo, from, to, radius, color);
    else addHead(geo, pose, from, radius);
  }
}

/** The head is one ball in two pieces: the face, a round window a little under the way they look, and hair over the rest */
function addHead(geo: Geo, { up, front }: Pose, at: Vector3, radius: number): void {
  const look = front.clone().addScaledVector(up, -front.dot(up)).normalize();
  const face = look.addScaledVector(up, -FACE.low).normalize();
  const turned = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), face);
  const piece = (rows: number, from: number, reach: number): SphereGeometry =>
    new SphereGeometry(radius, 18, rows, 0, Math.PI * 2, from, reach);
  for (const [ball, color, mat] of [
    [piece(6, 0, FACE.wide), FIGURE.skin, MAT.skin],
    [piece(8, FACE.wide, Math.PI - FACE.wide), FIGURE.hair, MAT.cloth],
  ] as const) {
    geo.add(ball.applyQuaternion(turned).translate(at.x, at.y, at.z), { color, mat });
  }
}

/** A figure on its own */
export function figureOf(pose: Pose): Geo {
  const geo = new Geo();
  addFigure(geo, pose);
  return geo;
}

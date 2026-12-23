import { Vector3 } from "three";

/**
 * A pose of the astronaut in figure space: centimetres, origin at the pelvis of the neutral
 * stance, +y up, +z the way the figure faces, +x its left. Limbs are given as targets and solved
 * by two-bone inverse kinematics, so any pose keeps the bone lengths.
 */
export interface FigurePose {
  pelvis: Vector3;
  /** Direction from the pelvis to the chest. */
  spine: Vector3;
  /** Rotation of the shoulders about the spine, in radians; positive turns the left shoulder back. */
  twist: number;
  /** Direction the visor points at. */
  head: Vector3;
  handL: Vector3;
  handR: Vector3;
  /** Directions the elbows and knees bend toward. */
  elbowL: Vector3;
  elbowR: Vector3;
  footL: Vector3;
  footR: Vector3;
  kneeL: Vector3;
  kneeR: Vector3;
  /** Directions from ankle to toe. */
  toeL: Vector3;
  toeR: Vector3;
  /** Directions the palms face; without them they face where the bend of the arm turns them. */
  palmL?: Vector3;
  palmR?: Vector3;
  /** What the hands do; loose when a pose does not say. */
  graspL?: Grasp;
  graspR?: Grasp;
  /** Length of the jet flames, 0 for none. */
  jet: number;
}

/** The hands there are: spread, closing round something, loose, a fist, a finger that points. */
export type Grasp = "open" | "grip" | "relax" | "fist" | "point";

const v = (x: number, y: number, z: number): Vector3 => new Vector3(x, y, z);

const VECTOR_KEYS = [
  "pelvis",
  "spine",
  "head",
  "handL",
  "handR",
  "elbowL",
  "elbowR",
  "footL",
  "footR",
  "kneeL",
  "kneeR",
  "toeL",
  "toeR",
] as const;

export function blendPose(a: FigurePose, b: FigurePose, t: number, out: FigurePose): FigurePose {
  for (const key of VECTOR_KEYS) out[key].lerpVectors(a[key], b[key], t);
  out.twist = a.twist + (b.twist - a.twist) * t;
  out.jet = a.jet + (b.jet - a.jet) * t;
  // Hands change from one drawing to the next, they are never half of each
  const hands = t < 0.5 ? a : b;
  const { palmL, palmR, graspL, graspR } = hands;
  out.palmL = palmL?.clone();
  out.palmR = palmR?.clone();
  out.graspL = graspL;
  out.graspR = graspR;
  return out;
}

export function clonePose(pose: FigurePose): FigurePose {
  const copy = { ...pose };
  for (const key of VECTOR_KEYS) copy[key] = pose[key].clone();
  copy.palmL = pose.palmL?.clone();
  copy.palmR = pose.palmR?.clone();
  return copy;
}

/** The same pose the other way round: left for right, and turned the other way. */
function mirrored(pose: FigurePose): FigurePose {
  const flip = (a: Vector3): Vector3 => v(-a.x, a.y, a.z);
  return {
    pelvis: flip(pose.pelvis),
    spine: flip(pose.spine),
    twist: -pose.twist,
    head: flip(pose.head),
    handL: flip(pose.handR),
    handR: flip(pose.handL),
    elbowL: flip(pose.elbowR),
    elbowR: flip(pose.elbowL),
    footL: flip(pose.footR),
    footR: flip(pose.footL),
    kneeL: flip(pose.kneeR),
    kneeR: flip(pose.kneeL),
    toeL: flip(pose.toeR),
    toeR: flip(pose.toeL),
    palmL: pose.palmR && flip(pose.palmR),
    palmR: pose.palmL && flip(pose.palmL),
    graspL: pose.graspR,
    graspR: pose.graspL,
    jet: pose.jet,
  };
}

/** A running step: left foot reaching ahead, right one pushing off, arms swung against the legs. */
function runStep(): FigurePose {
  return {
    pelvis: v(0, -3, 0),
    spine: v(0, 1, 0.24),
    twist: 0.22,
    head: v(0, 0.1, 1),
    handL: v(24, 18, -22),
    handR: v(-14, 30, 32),
    elbowL: v(0.2, -0.3, -1),
    elbowR: v(-0.3, -1, -0.2),
    footL: v(10, -80, 28),
    footR: v(-10, -58, -38),
    kneeL: v(0.1, 0.1, 1),
    kneeR: v(-0.1, -0.3, 1),
    toeL: v(0, -0.25, 0.97),
    toeR: v(0, -0.85, -0.5),
    graspL: "fist",
    graspR: "fist",
    jet: 0,
  };
}

export const POSES = {
  /** A dive: the body one straight line, hands together ahead of the head, toes pointed. */
  dive: (): FigurePose => ({
    pelvis: v(0, 0, 0),
    spine: v(0, 0.1, 1),
    twist: 0,
    head: v(0, 0.3, 1),
    handL: v(4, 10, 104),
    handR: v(-4, 10, 104),
    elbowL: v(1, 0.2, 0),
    elbowR: v(-1, 0.2, 0),
    footL: v(6, -8, -84),
    footR: v(-6, -8, -84),
    kneeL: v(0.1, -1, 0.1),
    kneeR: v(-0.1, -1, 0.1),
    toeL: v(0, -0.15, -1),
    toeR: v(0, -0.15, -1),
    graspL: "point",
    graspR: "point",
    jet: 0,
  }),
  /** Floating upright, arms loose. */
  hover: (): FigurePose => ({
    pelvis: v(0, 0, 0),
    spine: v(0.04, 1, 0.1),
    twist: 0.18,
    head: v(0.05, 0.05, 1),
    handL: v(43, 14, 4),
    handR: v(-41, 12, 16),
    elbowL: v(0.5, -0.5, -1),
    elbowR: v(-0.6, -0.4, -1),
    footL: v(16, -76, -26),
    footR: v(-15, -58, 14),
    kneeL: v(0.25, 0, 1),
    kneeR: v(-0.35, 0.2, 1),
    toeL: v(0.15, -0.95, 0.1),
    toeR: v(-0.2, -0.85, 0.45),
    palmL: v(-0.3, -0.7, 0.6),
    palmR: v(0.3, -0.7, 0.6),
    graspL: "relax",
    graspR: "relax",
    jet: 0.25,
  }),
  /** Standing on a floor: upright, feet on it, arms down, the jets off. */
  stand: (): FigurePose => ({
    pelvis: v(0, 0, 0),
    spine: v(0, 1, 0.04),
    twist: 0,
    head: v(0, 0.05, 1),
    handL: v(24, -6, 6),
    handR: v(-24, -6, 6),
    elbowL: v(0.4, 0, -1),
    elbowR: v(-0.4, 0, -1),
    footL: v(11, -82, 2),
    footR: v(-11, -82, -2),
    kneeL: v(0.1, 0, 1),
    kneeR: v(-0.1, 0, 1),
    toeL: v(0.15, -0.3, 0.95),
    toeR: v(-0.15, -0.3, 0.95),
    graspL: "relax",
    graspR: "relax",
    jet: 0,
  }),
  /** The two steps of a run on a floor, one foot ahead and then the other. */
  runA: runStep,
  runB: (): FigurePose => mirrored(runStep()),
  /** Flying forward, body laid out, one arm leading. */
  fly: (): FigurePose => ({
    pelvis: v(0, 0, 0),
    spine: v(0, 0.42, 0.9),
    twist: 0.25,
    head: v(0, 0.25, 1),
    handL: v(24, 2, -30),
    handR: v(-14, 62, 62),
    elbowL: v(1, 0, -0.4),
    elbowR: v(-1, -0.4, 0),
    footL: v(12, -52, -62),
    footR: v(-10, -30, -66),
    kneeL: v(0.1, -0.6, 0.8),
    kneeR: v(-0.2, -0.8, 0.6),
    toeL: v(0, -0.5, -0.85),
    toeR: v(0, -0.35, -0.95),
    graspL: "relax",
    graspR: "fist",
    jet: 1,
  }),
  /** Reaching out to pluck: left hand thrown far forward, fingers at the target. */
  reach: (): FigurePose => ({
    pelvis: v(0, 0, 0),
    spine: v(0.1, 0.8, 0.6),
    twist: -0.6,
    head: v(0.15, 0.2, 1),
    handL: v(16, 44, 70),
    handR: v(-34, 6, -26),
    elbowL: v(1, -0.5, 0),
    elbowR: v(-1, 0, -0.6),
    footL: v(14, -70, -40),
    footR: v(-12, -56, 30),
    kneeL: v(0.2, -0.3, 1),
    kneeR: v(-0.2, 0, 1),
    toeL: v(0, -0.7, -0.7),
    toeR: v(0, -0.6, 0.8),
    graspL: "open",
    graspR: "fist",
    jet: 0.5,
  }),
  /** Ball held at the right hip, ready. */
  hold: (): FigurePose => ({
    pelvis: v(0, 0, 0),
    spine: v(0, 1, 0.12),
    twist: 0.2,
    head: v(0, 0.1, 1),
    handL: v(26, 10, 14),
    handR: v(-24, 14, 26),
    elbowL: v(0.8, 0, -1),
    elbowR: v(-1, -0.2, -0.6),
    footL: v(12, -78, -12),
    footR: v(-11, -72, 10),
    kneeL: v(0.1, 0, 1),
    kneeR: v(-0.1, 0, 1),
    toeL: v(0.1, -0.7, 0.6),
    toeR: v(-0.1, -0.6, 0.8),
    graspL: "relax",
    graspR: "open",
    jet: 0.3,
  }),
  /** Shot wound up: ball above the head, knees bent. */
  windup: (): FigurePose => ({
    pelvis: v(0, -4, -2),
    spine: v(0, 1, -0.08),
    twist: 0.1,
    head: v(0, 0.3, 1),
    handL: v(10, 78, 14),
    handR: v(-12, 84, 8),
    elbowL: v(1, 0, 0.5),
    elbowR: v(-1, 0, 0.6),
    footL: v(12, -62, -22),
    footR: v(-11, -58, 0),
    kneeL: v(0.2, 0, 1),
    kneeR: v(-0.2, 0, 1),
    toeL: v(0, -0.8, 0.5),
    toeR: v(0, -0.7, 0.7),
    graspL: "open",
    graspR: "open",
    jet: 0.2,
  }),
  /** Follow-through of a jump shot: shooting arm long toward the target, body stretched. */
  release: (): FigurePose => ({
    pelvis: v(0, 0, 0),
    spine: v(0, 0.97, 0.26),
    twist: 0.35,
    head: v(0, 0.42, 1),
    handL: v(36, 12, -18),
    handR: v(-10, 92, 50),
    elbowL: v(1, 0, -0.6),
    elbowR: v(-1, -0.3, -0.2),
    footL: v(10, -82, -20),
    footR: v(-9, -84, -8),
    kneeL: v(0.1, 0, 1),
    kneeR: v(-0.1, 0, 1),
    toeL: v(0, -0.95, -0.2),
    toeR: v(0, -0.97, -0.1),
    graspL: "open",
    graspR: "relax",
    jet: 0.15,
  }),
  /** Dunk at the top of the jump: right hand through the ring, legs split. */
  dunk: (): FigurePose => ({
    pelvis: v(0, 0, 0),
    spine: v(-0.1, 0.96, 0.16),
    twist: 0.5,
    head: v(-0.12, 0.62, 0.75),
    handL: v(54, 22, -4),
    handR: v(-14, 104, 22),
    elbowL: v(0.4, -1, -0.3),
    elbowR: v(-1, 0, -0.5),
    footL: v(16, -64, -46),
    footR: v(-14, -46, 34),
    kneeL: v(0.3, -0.2, 1),
    kneeR: v(-0.25, 0.2, 1),
    toeL: v(0.1, -0.8, -0.55),
    toeR: v(-0.1, -0.75, 0.65),
    graspL: "open",
    graspR: "grip",
    jet: 1.2,
  }),
  /** Falling head first with arms spread: one hand reaches out ahead, the legs trail apart. */
  plunge: (): FigurePose => ({
    pelvis: v(0, 0, 0),
    spine: v(0.06, 0.22, 1),
    twist: -0.4,
    head: v(0.05, 0.12, 1),
    handL: v(26, 18, 92),
    handR: v(-66, 20, 40),
    elbowL: v(1, 0.3, -0.2),
    elbowR: v(-0.3, 1, -0.6),
    footL: v(34, -4, -72),
    footR: v(-32, 22, -44),
    kneeL: v(0.5, -1, 0.1),
    kneeR: v(-0.7, -1, 0.2),
    toeL: v(0.3, 0.1, -1),
    toeR: v(-0.3, 0.6, -0.75),
    palmL: v(0, -0.5, 0.85),
    palmR: v(-0.2, -0.8, 0.5),
    graspL: "open",
    graspR: "open",
    jet: 0,
  }),
  /** Shooting off with the jets on: a fist ahead, one knee drawn up, the soles turned back. */
  soar: (): FigurePose => ({
    pelvis: v(0, 0, 0),
    spine: v(0, 0.6, 0.8),
    twist: 0.4,
    head: v(0, 0.2, 1),
    handL: v(44, 8, -14),
    handR: v(-16, 66, 66),
    elbowL: v(1, 0.2, -0.6),
    elbowR: v(-1, -0.4, 0),
    footL: v(22, -62, -52),
    footR: v(-20, -40, -18),
    kneeL: v(0.4, -0.4, 1),
    kneeR: v(-0.6, 0.1, 1),
    toeL: v(0.15, -1, -0.15),
    toeR: v(-0.15, -1, 0.1),
    graspL: "open",
    graspR: "fist",
    jet: 1,
  }),
  /** Letting a ball go upward: one arm straight up, the hand open under it, the body one curve. */
  send: (): FigurePose => ({
    pelvis: v(0, 0, 0),
    spine: v(-0.08, 1, -0.06),
    twist: -0.32,
    head: v(-0.08, 0.86, 0.5),
    handL: v(52, 6, -14),
    handR: v(-16, 100, 6),
    elbowL: v(0.4, -0.6, -1),
    elbowR: v(-1, 0, 0.2),
    footL: v(14, -72, -46),
    footR: v(-14, -86, -4),
    kneeL: v(0.4, 0, 1),
    kneeR: v(-0.2, 0, 1),
    toeL: v(0.2, -0.75, -0.6),
    toeR: v(-0.1, -1, 0.12),
    palmL: v(0.2, -0.9, 0.3),
    palmR: v(0.05, 0.75, -0.65),
    graspL: "open",
    graspR: "open",
    jet: 0.5,
  }),
} as const;

export type PoseName = keyof typeof POSES;

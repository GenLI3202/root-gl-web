/**
 * The rider on the board: a whole posture worked out from a few numbers. The snow pushes back
 * along `push`, straight up at a steady speed, leaning into the turn when the path bends. The hips
 * are moved until the centre of mass stands on the line from the biting edge along that push,
 * while the knees keep the bend asked for. The snow school's animations use the same rules, so a
 * lesson and the game show one and the same body.
 */
import { ANKLE, BOARD, bootOn } from "./board";
import type { Board, Boot, Slope } from "./board";
import { DEG, add, along, clamp, cross, dot, flat, len, lerp, mix, mul, norm, sub } from "./vec";
import type { V3 } from "./vec";

/** Bone lengths in centimetres, the training room's figure */
export const BONES = {
  shank: 42,
  thigh: 44,
  torso: 52,
  uarm: 28,
  farm: 26,
  hipW: 9,
  shW: 18,
} as const;

export interface Limb {
  hip: V3;
  knee: V3;
  ankle: V3;
  toe: V3;
  heel: V3;
  sh: V3;
  elbow: V3;
  hand: V3;
  boot: Boot;
  /** How far the boot is from where the leg reaches */
  off: number;
}

export interface Pose {
  pel: V3;
  sc: V3;
  head: V3;
  gaze: V3;
  headUp: V3;
  L: Limb;
  R: Limb;
  mass: V3;
  /** Along the trunk, and the way the chest faces */
  T: V3;
  chest: V3;
}

/** Two bones: the joint between them bends toward `pole`; an end out of reach is pulled in */
export function twoBones(root: V3, end: V3, s: number, t: number, pole: V3): { mid: V3; end: V3 } {
  const d = sub(end, root);
  const L = Math.min(len(d), s + t - 0.01);
  const u = norm(d);
  const a = (s * s - t * t + L * L) / (2 * L);
  const h = Math.sqrt(Math.max(0, s * s - a * a));
  const n = norm(along(pole, u, -dot(pole, u)));
  const mid = along(along(root, u, a), n, h);
  return { mid, end: along(mid, norm(sub(end, mid)), t) };
}

export interface LimbInput {
  boot: Boot;
  /** Which way the knee and the elbow point */
  kp: V3;
  ep: V3;
  hand: V3;
}

export interface FigureInput {
  pel: V3;
  sc: V3;
  head: V3;
  gaze: V3;
  headUp: V3;
  /** From the left to the right hip and shoulder */
  hipLat: V3;
  shLat: V3;
  L: LimbInput;
  R: LimbInput;
}

export type Figure = Omit<Pose, "mass" | "T" | "chest">;

export function figure(o: FigureInput): Figure {
  const limb = (side: LimbInput, sg: 1 | -1): Limb => {
    const { boot } = side;
    const hip = along(o.pel, o.hipLat, sg * BONES.hipW);
    const sh = along(o.sc, o.shLat, sg * BONES.shW);
    const leg = twoBones(hip, boot.ankle, BONES.thigh, BONES.shank, side.kp);
    const arm = twoBones(sh, side.hand, BONES.uarm, BONES.farm, side.ep);
    return {
      hip,
      knee: leg.mid,
      ankle: boot.ankle,
      toe: boot.toe,
      heel: boot.heel,
      sh,
      elbow: arm.mid,
      hand: arm.end,
      boot,
      off: len(sub(leg.end, boot.ankle)),
    };
  };
  const { pel, sc, head, gaze, headUp } = o;
  return { pel, sc, head, gaze, headUp, L: limb(o.L, -1), R: limb(o.R, 1) };
}

/** The centre of mass, from the usual share of each part of the body */
export function massOf(P: Figure): V3 {
  let c = add(mul(P.head, 0.08), mul(mix(P.pel, P.sc, 0.5), 0.5));
  for (const s of [P.L, P.R]) {
    c = along(c, mix(s.hip, s.knee, 0.43), 0.1);
    c = along(c, mix(s.knee, s.ankle, 0.5), 0.06);
    c = along(c, mix(s.sh, s.hand, 0.45), 0.05);
  }
  return c;
}

/** The length of a leg whose knee is bent by `bend` degrees */
export const legFor = (bend: number): number =>
  Math.sqrt(
    BONES.thigh ** 2 + BONES.shank ** 2 + 2 * BONES.thigh * BONES.shank * Math.cos(bend * DEG),
  );

/** Where a hand is held from its shoulder: outward, forward, down */
export interface Arm {
  out: number;
  fwd: number;
  down: number;
}

export interface Riding {
  /** The front foot's share of the weight, 0..1 */
  w: number;
  /** How far the knees bend, in degrees */
  knee: number;
  /** The trunk's lean toward the toes and toward the nose */
  lean: number;
  side: number;
  /** How far hips and shoulders open toward the nose, from facing the toe edge */
  hips: number;
  sh: number;
  /** Where the eyes go on the snow, an angle from the fall line, and how far they drop */
  look: number | null;
  down: number;
  /** Pushes the centre of mass off its line on purpose: toward the toes, toward the nose */
  off: readonly [number, number];
  chin: number;
  arms?: Partial<Arm> & { front?: Partial<Arm>; rear?: Partial<Arm> };
}

export const REST: Riding = {
  w: 0.5,
  knee: 62,
  lean: 14,
  side: 0,
  hips: 8,
  sh: 12,
  look: null,
  down: 6,
  off: [0, 0],
  chin: 0,
};

/** A neck turns so far from the chest and no further, in degrees */
const NECK = 94;
const ARM: Arm = { out: 33, fwd: 17, down: 27 };

export interface RidingPose extends Pose {
  /** Where the push goes through the snow, the point of the biting edge, and the push itself */
  foot: V3;
  edge: V3;
  push: V3;
}

export function ride(
  sl: Slope,
  b: Board,
  push: V3,
  input: Partial<Riding>,
  boots: { F?: Boot; R?: Boot } = {},
): RidingPose {
  const p: Riding = { ...REST, ...input };
  const e = norm(push);
  const bite = Math.sin(Math.min(1, Math.abs(b.phi) / 7) * 90 * DEG) * Math.sign(b.phi);
  const base = b.at(lerp(-BOARD.foot, BOARD.foot, p.w), bite * BOARD.waist, 0);
  const foot = add(base, add(mul(b.t0, p.off[0]), mul(b.f0, p.off[1])));
  const F = boots.F ?? bootOn(b, 1);
  const R = boots.R ?? bootOn(b, -1);
  const fw = flat(b.f, e);
  const tw = flat(b.t0, e);
  const T = norm(
    add(
      mul(e, Math.cos(p.lean * DEG)),
      add(mul(tw, Math.sin(p.lean * DEG)), mul(fw, Math.sin(p.side * DEG))),
    ),
  );
  const chestAt = (y: number): V3 =>
    flat(add(mul(b.t0, Math.cos(y * DEG)), mul(b.f, Math.sin(y * DEG))), T);
  const hipLat = cross(chestAt(p.hips), T);
  const front = chestAt(p.sh);
  const shLat = cross(front, T);

  const toward = (v: V3): V3 => {
    if (Math.acos(clamp(dot(v, front), -1, 1)) / DEG <= NECK) return v;
    const side = norm(along(v, front, -dot(v, front)));
    return add(mul(front, Math.cos(NECK * DEG)), mul(side, Math.sin(NECK * DEG)));
  };
  const look =
    p.look === null ? flat(add(mul(b.t0, 0.5), mul(b.f0, 0.87)), sl.N) : sl.dir(p.look);
  const gaze = toward(
    norm(add(mul(look, Math.cos(p.down * DEG)), mul(sl.N, -Math.sin(p.down * DEG)))),
  );
  const want = legFor(p.knee);
  const arm: Arm = { ...ARM, ...p.arms };
  const armF: Arm = { ...arm, ...p.arms?.front };
  const armR: Arm = { ...arm, ...p.arms?.rear };
  const kneeF = along(F.d, e, 0.15);
  const kneeR = along(R.d, e, 0.15);
  const elbow = add(mul(front, -0.7), mul(T, -1));
  const headDir = norm(add(along(T, front, Math.sin(p.chin * DEG)), mul(sl.N, 0.15)));

  let pel = along(foot, e, want + ANKLE);
  let P: Figure | null = null;
  for (let i = 0, reach = 0; i < 14 + reach; i++) {
    const sc = along(pel, T, BONES.torso);
    const hand = (sg: 1 | -1, a: Arm): V3 =>
      add(along(sc, shLat, sg * (BONES.shW + a.out)), add(mul(front, a.fwd), mul(T, -a.down)));
    P = figure({
      pel,
      sc,
      head: along(sc, headDir, 19),
      gaze,
      headUp: headDir,
      hipLat,
      shLat,
      L: { boot: F, kp: kneeF, hand: hand(-1, armF), ep: elbow },
      R: { boot: R, kp: kneeR, hand: hand(1, armR), ep: elbow },
    });
    const m = sub(massOf(P), foot);
    const miss = along(m, e, -dot(m, e));
    const legs = [P.L, P.R].filter((s) => s.boot.on).map((s) => len(sub(s.hip, s.ankle)));
    const got = legs.reduce((x, y) => x + y, 0) / legs.length;
    // A leg is as long as it is: when one would have to stretch, the hips come down
    const over = Math.max(0, Math.max(...legs) - (BONES.thigh + BONES.shank - 0.8));
    if (over) reach = 16;
    const rise = over ? -1.8 * over - 0.3 : reach ? 0 : (want - got) * 0.9;
    pel = add(pel, add(mul(miss, -1.15), mul(e, rise)));
  }
  const done = P as Figure;
  return { ...done, mass: massOf(done), foot, edge: base, push: e, T, chest: front };
}

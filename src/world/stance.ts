/**
 * How the walker holds themself: every pose as the place of the pelvis and the way each part of
 * the body points, so that poses can be blended without a limb growing or shrinking. Pure
 * arithmetic, in the body's own frame: the ground under it is y = 0, it faces +z, its left is +x.
 */
import type { Vec3 } from "./camera";
import { clamp, lerp } from "./noise";

/** A left and a right */
export type Pair<T> = readonly [T, T];

export interface Stance {
  /** Middle of the pelvis */
  pelvis: Vec3;
  /** Up along pelvis, chest and head, and the way each faces */
  hipsUp: Vec3;
  hipsFront: Vec3;
  chestUp: Vec3;
  chestFront: Vec3;
  headUp: Vec3;
  headFront: Vec3;
  /** Along each bone, away from the body */
  upperArm: Pair<Vec3>;
  forearm: Pair<Vec3>;
  hand: Pair<Vec3>;
  thigh: Pair<Vec3>;
  shin: Pair<Vec3>;
  /** Heel to toe, and square to the sole */
  foot: Pair<Vec3>;
  footUp: Pair<Vec3>;
}

/** The body's measures in metres, as `tools/models/src/world/wanderer.mjs` builds it */
export const BODY = {
  hipHalf: 0.085,
  shoulderHalf: 0.147,
  /** Pelvis to the bend of the back, from there to the shoulders and to the neck */
  waist: 0.15,
  shoulderRise: 0.296,
  neckRise: 0.39,
  shoulderBack: -0.008,
  thigh: 0.43,
  shin: 0.41,
  upperArm: 0.276,
  forearm: 0.241,
  /** Wrist to the middle of the closed hand */
  grip: 0.075,
  /** Ankle over the sole, and from it to the ball of the foot */
  ankle: 0.09,
  ball: 0.11,
  heel: 0.06,
  standing: 0.925,
} as const;

const add = (a: Vec3, b: Vec3, k = 1): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub = (a: Vec3, b: Vec3): Vec3 => add(a, b, -1);
const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const unit = (a: Vec3): Vec3 => {
  const size = Math.hypot(...a) || 1;
  return [a[0] / size, a[1] / size, a[2] / size];
};

const UP: Vec3 = [0, 1, 0];
const FRONT: Vec3 = [0, 0, 1];
const DOWN: Vec3 = [0, -1, 0];
const SIDES = [1, -1] as const;

/** Up leaned forward by `lean` and over to the left by `over`, in radians */
export const leaned = (lean: number, over = 0): Vec3 =>
  unit([Math.sin(over), Math.cos(lean) * Math.cos(over), Math.sin(lean)]);
/** The front that goes with an up, turned to the left by `turn` */
export const facing = (up: Vec3, turn = 0): Vec3 => {
  const f: Vec3 = [Math.sin(turn), 0, Math.cos(turn)];
  return unit(add(f, up, -dot(f, up)));
};
/** A limb hanging down, swung forward by `swing` and out to its own side by `out` */
const hanging = (swing: number, side: number, out = 0): Vec3 =>
  unit([side * Math.sin(out), -Math.cos(swing) * Math.cos(out), Math.sin(swing) * Math.cos(out)]);

/** Both bones from `root` to `target`, the joint between them bending toward `hint` */
export function reachTo(root: Vec3, target: Vec3, a: number, b: number, hint: Vec3): Pair<Vec3> {
  const way = sub(target, root);
  const size = Math.hypot(...way) || 1e-6;
  const d = clamp(size, Math.abs(a - b) * 1.02 + 1e-4, (a + b) * 0.9995);
  const axis = unit(way);
  const along = (a * a - b * b + d * d) / (2 * d);
  const out = unit(add(hint, axis, -dot(hint, axis)));
  const joint = add(add(root, axis, along), out, Math.sqrt(Math.max(0, a * a - along * along)));
  const end = add(root, axis, d);
  return [unit(sub(joint, root)), unit(sub(end, joint))];
}

/** Where a hip, a shoulder and the neck are in a stance */
export function hipOf(s: Stance, k: 0 | 1): Vec3 {
  return add(s.pelvis, cross(s.hipsUp, s.hipsFront), SIDES[k] * BODY.hipHalf);
}
export function waistOf(s: Stance): Vec3 {
  return add(s.pelvis, s.hipsUp, BODY.waist);
}
export function shoulderOf(s: Stance, k: 0 | 1): Vec3 {
  const at = add(add(waistOf(s), s.chestUp, BODY.shoulderRise), s.chestFront, BODY.shoulderBack);
  return add(at, cross(s.chestUp, s.chestFront), SIDES[k] * BODY.shoulderHalf);
}
export function neckOf(s: Stance): Vec3 {
  return add(waistOf(s), s.chestUp, BODY.neckRise);
}
export function ankleOf(s: Stance, k: 0 | 1): Vec3 {
  return add(add(hipOf(s, k), s.thigh[k], BODY.thigh), s.shin[k], BODY.shin);
}
export function wristOf(s: Stance, k: 0 | 1): Vec3 {
  return add(add(shoulderOf(s, k), s.upperArm[k], BODY.upperArm), s.forearm[k], BODY.forearm);
}

export const pairOf = <T>(make: (k: 0 | 1, side: number) => T): Pair<T> => [make(0, 1), make(1, -1)];

/** Legs of a stance set so that the ankles come to `ankles`, knees toward `knee` and `apart` */
export function withFeet(s: Stance, ankles: Pair<Vec3>, knee: Vec3 = FRONT, apart = 0.12): Stance {
  const legs = pairOf((k, side) =>
    reachTo(hipOf(s, k), ankles[k], BODY.thigh, BODY.shin, add(knee, [side * apart, 0, 0]))
  );
  return { ...s, thigh: [legs[0][0], legs[1][0]], shin: [legs[0][1], legs[1][1]] };
}

/** Arms of a stance set so that the grips come to `grips`, elbows toward `elbow` (left; mirrored) */
export function withHands(s: Stance, grips: Pair<Vec3>, hands: Pair<Vec3>, elbow: Vec3): Stance {
  const arms = pairOf((k, side) =>
    reachTo(
      shoulderOf(s, k),
      add(grips[k], hands[k], -BODY.grip),
      BODY.upperArm,
      BODY.forearm,
      [elbow[0] * side, elbow[1], elbow[2]]
    )
  );
  return { ...s, upperArm: [arms[0][0], arms[1][0]], forearm: [arms[0][1], arms[1][1]], hand: hands };
}

/** How far the ground under the left and the right foot lies above the ground under the body */
export type Footing = Pair<number>;
const LEVEL: Footing = [0, 0];
/** How far an ankle can go ahead of the body and behind it, in metres */
export interface Room {
  ahead: number;
  back: number;
}
export const OPEN: Room = { ahead: Infinity, back: Infinity };

/** At ease: the weight on one leg, the other a little ahead, arms loose; `tilt` as in `striding` */
export function standing(footing: Footing = LEVEL, tilt: Pair<number> = LEVEL): Stance {
  const drop = Math.min(0, footing[0], footing[1]);
  const base: Stance = {
    pelvis: [0.012, BODY.standing - 0.004 + drop, 0],
    hipsUp: leaned(0.01, 0.02),
    hipsFront: FRONT,
    chestUp: leaned(0.02, -0.02),
    chestFront: FRONT,
    headUp: leaned(0, 0.02),
    headFront: FRONT,
    // Off the thick clothes at the elbow, and in again to the hand: loose, and in nothing
    upperArm: pairOf((k, side) => hanging(k === 0 ? 0.06 : 0.02, side, 0.3)),
    forearm: pairOf((k, side) => hanging(k === 0 ? 0.32 : 0.24, side, 0)),
    hand: pairOf((k, side) => hanging(k === 0 ? 0.36 : 0.28, side, -0.05)),
    thigh: [DOWN, DOWN],
    shin: [DOWN, DOWN],
    foot: pairOf((k, side) => unit([side * 0.2, Math.tan(tilt[k]), 1])),
    footUp: pairOf((k) => unit([0, 1, -Math.tan(tilt[k])])),
  };
  return withFeet(base, pairOf((k, side) => [side * 0.1, BODY.ankle + footing[k], k === 0 ? 0.05 : -0.04]));
}

/** Metres one full cycle of two steps covers at a stroll and at a run */
export const CYCLE = { walk: 1.42, run: 2.55 } as const;
export const cycleLength = (run: number): number => lerp(CYCLE.walk, CYCLE.run, run);

interface FootAt {
  ankle: Vec3;
  /** The sole's tilt: toes up is positive */
  pitch: number;
}

const smooth = (t: number): number => {
  const k = clamp(t, 0, 1);
  return k * k * (3 - 2 * k);
};

/**
 * One foot at `phase` of its cycle, 0 where the heel comes down: it stays where it is on the
 * ground while the body goes over it, rolls off over the ball and swings through.
 */
export function footAt(phase: number, run: number, side: number): FootAt {
  const p = phase - Math.floor(phase);
  const down = lerp(0.6, 0.36, run);
  const reach = cycleLength(run) * down;
  const from = reach * lerp(0.5, 0.4, run);
  const x = side * lerp(0.075, 0.05, run);
  const { ankle, ball, heel } = BODY;
  if (p < down) {
    const u = p / down;
    const flat = from - reach * u;
    const strike = lerp(0.3, 0.1, run) * (1 - smooth(u / 0.22));
    const off = -lerp(0.75, 0.95, run) * smooth((u - lerp(0.58, 0.5, run)) / 0.42);
    const pitch = strike + off;
    // Turning about the heel at first, about the ball of the foot at the end
    const pivot = pitch >= 0 ? -heel : ball;
    const [s, c] = [Math.sin(pitch), Math.cos(pitch)];
    // The pivot on the ground, and the ankle over it as the sole tilts
    const y = pivot * -s + ankle * c;
    const z = flat + pivot - (pivot * c + ankle * s);
    return { ankle: [x, y, z], pitch };
  }
  const u = (p - down) / (1 - down);
  const start = footAt(down - 1e-6, run, side);
  const land: Vec3 = footAt(0, run, side).ankle;
  const go = smooth(u);
  const lift = lerp(0.05, 0.3, run) * Math.sin(Math.PI * clamp(u * 1.15, 0, 1)) * (1 - 0.35 * u);
  const pitch = u < 0.35 ? lerp(start.pitch, start.pitch * lerp(1, 1.25, run), smooth(u / 0.35))
    : lerp(start.pitch * lerp(1, 1.25, run), lerp(0.3, 0.1, run), smooth((u - 0.35) / 0.65));
  return {
    ankle: [x, lerp(start.ankle[1], land[1], go) + lift, lerp(start.ankle[2], land[2], go)],
    pitch,
  };
}

/**
 * Where along the ground one foot stands at `phase` of its cycle, and, on its way through the air,
 * where it left the ground and comes down again: metres ahead of the body as it is now, and how far
 * through the air it is, 0..1; `now` is where it is
 */
export function treadsAt(phase: number, run: number): { from: number; to: number; now: number; way: number } {
  const p = phase - Math.floor(phase);
  const down = lerp(0.6, 0.36, run);
  const cycle = cycleLength(run);
  const front = cycle * down * lerp(0.5, 0.4, run);
  const from = front - cycle * p;
  if (p < down) return { from, to: from, now: from, way: 0 };
  const way = (p - down) / (1 - down);
  return { from, to: front + cycle * (1 - p), now: lerp(front - cycle * down, front, smooth(way)), way };
}

/** Longest a leg gets while it carries */
export const LEG = (BODY.thigh + BODY.shin) * 0.994;

/**
 * Walking (`run` 0) to running (1) at `phase` of the cycle, the left heel coming down at 0. `climb`
 * is the slope ahead, rise over run; `footing` how the ground lies under either foot; where there is
 * no `room` the steps get shorter. `tilt` is how far the ground under either foot rises ahead, in
 * radians: the sole lies on it.
 */
export function striding(
  phase: number, run: number, climb = 0, footing: Footing = LEVEL, room: Room = OPEN,
  tilt: Pair<number> = LEVEL
): Stance {
  const feet = pairOf((k, side) => footAt(phase + (k === 0 ? 0 : 0.5), run, side));
  const turn = Math.PI * 2 * phase;
  const bounce = Math.cos(turn * 2 - lerp(0.5, 0.2, run));
  const lean = lerp(0.05, 0.2, run) + clamp(climb, -0.3, 0.4) * 0.35;
  const swing = Math.cos(turn);
  const twist = lerp(0.12, 0.2, run) * swing;
  const ankles = pairOf((k): Vec3 => {
    const [x, y, z] = feet[k].ankle;
    if (tilt[k] === 0) return [x, y + footing[k], clamp(z, -room.back, room.ahead)];
    // Turned with the ground about the place the foot stands on; in the air that comes to nothing
    const { from, way } = treadsAt(phase + (k === 0 ? 0 : 0.5), run);
    const [s, c] = [Math.sin(tilt[k]), Math.cos(tilt[k])];
    const on = (z - from) * (way === 0 ? 1 : Math.max(0, 1 - way * 3));
    return [x, y * c + on * s + footing[k], clamp(z - on * (1 - c) - y * s, -room.back, room.ahead)];
  });
  const pitch = pairOf((k) => feet[k].pitch + tilt[k]);
  let height = lerp(BODY.standing + 0.004, BODY.standing - 0.05, run) - lerp(0.008, 0.034, run) * bounce;
  // Over a leg that carries, the body goes no higher than the leg is long
  for (const k of [0, 1] as const) {
    const [x, y, z] = ankles[k];
    const carried = phase + (k === 0 ? 0 : 0.5);
    if (carried - Math.floor(carried) > lerp(0.6, 0.36, run)) continue;
    const flat = Math.hypot(x - SIDES[k] * BODY.hipHalf, z);
    height = Math.min(height, y + Math.sqrt(Math.max(0.2, LEG * LEG - flat * flat)));
  }
  const hipsUp = leaned(lean * 0.5, lerp(0.03, 0.02, run) * Math.sin(turn));
  const chestUp = leaned(lean * 1.15);
  const bend = lerp(0.25, 1.5, run);
  const arm = lerp(0.42, 0.72, run);
  const base: Stance = {
    pelvis: [lerp(0.016, 0.008, run) * Math.sin(turn), height, 0],
    hipsUp,
    hipsFront: facing(hipsUp, -twist * 0.6),
    chestUp,
    chestFront: facing(chestUp, twist),
    headUp: leaned(lean * 0.4),
    headFront: facing(leaned(lean * 0.4)),
    // Each arm goes with the other side's leg
    upperArm: pairOf((_, side) => hanging(-side * swing * arm - run * 0.12, side, lerp(0.3, 0.4, run))),
    forearm: pairOf((_, side) => {
      const own = -side * swing;
      return hanging(own * arm - run * 0.12 + bend + 0.22 * own, -side, lerp(0, 0.06, run));
    }),
    hand: pairOf((_, side) => hanging(-side * swing * arm + bend + 0.08, -side, lerp(0.05, 0.06, run))),
    thigh: [DOWN, DOWN],
    shin: [DOWN, DOWN],
    foot: pairOf((k) => [0, Math.sin(pitch[k]), Math.cos(pitch[k])]),
    footUp: pairOf((k) => [0, Math.cos(pitch[k]), -Math.sin(pitch[k])]),
  };
  return withFeet(base, ankles);
}

/** In the air: `rise` 1 on the way up, 0 at the top, -1 coming down; `run` how fast one goes */
export function airborne(rise: number, run: number): Stance {
  const up = Math.max(0, rise);
  const fall = Math.max(0, -rise);
  const tuck = 1 - Math.abs(rise);
  const chestUp = leaned(0.1 + 0.12 * run + 0.1 * tuck);
  const base: Stance = {
    pelvis: [0, BODY.standing - 0.02 - 0.03 * tuck, 0],
    hipsUp: leaned(0.05 + 0.08 * tuck),
    hipsFront: FRONT,
    chestUp,
    chestFront: facing(chestUp),
    headUp: leaned(0.05),
    headFront: FRONT,
    upperArm: pairOf((k, side) => hanging(0.5 + 0.9 * up + (k === 0 ? 0.3 : -0.2) * run, side, 0.45 + 0.45 * fall)),
    forearm: pairOf((_, side) => hanging(1.25 + 0.7 * up, side, 0.3 + 0.3 * fall)),
    hand: pairOf((_, side) => hanging(1.4 + 0.6 * up, side, 0.3)),
    thigh: [DOWN, DOWN],
    shin: [DOWN, DOWN],
    foot: pairOf(() => unit([0, -0.55 * up - 0.25 * tuck + 0.12 * fall, 1])),
    footUp: pairOf(() => unit([0, 1, 0.55 * up + 0.25 * tuck - 0.12 * fall])),
  };
  const gather = 0.12 * up + 0.3 * tuck + 0.06 * fall;
  return withFeet(base, pairOf((k, side): Vec3 => [
    side * 0.1,
    BODY.ankle + gather + (k === 0 ? 0.1 : 0) * run * (tuck + up * 0.4),
    (k === 0 ? 0.2 : -0.26) * run * (0.5 + 0.5 * tuck) - 0.06 * up,
  ]));
}

/** Knees giving under a landing, or gathered for a leap: `deep` 0..1 */
export function crouching(deep: number): Stance {
  const chestUp = leaned(0.1 + 0.5 * deep);
  const base: Stance = {
    ...standing(),
    pelvis: [0, BODY.standing - 0.02 - 0.3 * deep, -0.1 * deep],
    hipsUp: leaned(0.05 + 0.35 * deep),
    hipsFront: facing(leaned(0.05 + 0.35 * deep)),
    chestUp,
    chestFront: facing(chestUp),
    upperArm: pairOf((_, side) => hanging(-0.5 * deep, side, 0.3 + 0.1 * deep)),
    forearm: pairOf((_, side) => hanging(0.3 + 0.4 * deep, side, 0.1)),
    hand: pairOf((_, side) => hanging(0.4 + 0.4 * deep, side, 0)),
  };
  return withFeet(base, pairOf((_, side): Vec3 => [side * 0.11, BODY.ankle, 0.01]));
}

/** Head first: straight from the hands to the toes */
export function diving(): Stance {
  const base = standing();
  return {
    ...base,
    pelvis: [0, BODY.standing, 0],
    hipsUp: UP, hipsFront: FRONT, chestUp: UP, chestFront: FRONT,
    headUp: leaned(0.15), headFront: facing(leaned(0.15)),
    // Past the ears, and together over the head
    upperArm: pairOf((_, side) => unit([side * 0.1, 1, 0.06])),
    forearm: pairOf((_, side) => unit([-side * 0.5, 1, 0.12])),
    hand: pairOf((_, side) => unit([-side * 0.22, 1, 0.08])),
    thigh: [DOWN, DOWN], shin: [DOWN, DOWN],
    foot: pairOf(() => unit([0, -1, 0.35])),
    footUp: pairOf(() => unit([0, 0.35, 1])),
  };
}

/** One hand laid on the rock overhead, the other on its way, eyes up the wall: `far` 0..1 */
export function reachingUp(far: number): Stance {
  const from = standing();
  const chestUp = leaned(-0.05 * far);
  const base: Stance = {
    ...from,
    pelvis: [0, BODY.standing - 0.01, 0.02 * far],
    chestUp,
    chestFront: facing(chestUp, -0.12 * far),
    headUp: leaned(-0.55 * far),
    headFront: facing(leaned(-0.55 * far)),
  };
  const at = withHands(
    withFeet(base, pairOf((_, side): Vec3 => [side * 0.1, BODY.ankle, 0.02])),
    [[0.17, 1.5, 0.4], [-0.16, 1.92, 0.34]],
    [unit([0, 0.8, 0.5]), unit([0, 1, 0.3])],
    [0.6, -1, 0.1]
  );
  return blendStances(from, at, smooth(far));
}

/** The points of the bike a rider holds on to, in the bike's own frame (+x ahead, +z its right) */
export interface Fit {
  saddle: Vec3;
  bottomBracket: Vec3;
  crank: number;
  /** Half the way between the pedals' middles, and between the hoods */
  pedalHalf: number;
  hood: Vec3;
}

/** Out of the saddle: how far up and forward the hips come, and how low one leans over the bars */
const STOOD = { up: 0.07, on: 0.24, hips: 0.62, chest: 1.1 } as const;

/**
 * On the bike, in the frame of the bike turned to the body's: +z ahead. `crank` is the angle of
 * the left crank from straight ahead, growing as it goes round forward; `stood` 0..1 out of the
 * saddle; `steer` turns the bars to the left. `rock` is how far the bike is tipped to its right
 * under a rider who does not tip with it, in radians: hands and feet go with the bike.
 */
export function riding(
  fit: Fit, crank: number, stood: number, steer: number, steerAxis: Vec3, rock = 0
): Stance {
  const saddle = fromBike(fit.saddle);
  const seat: Vec3 = [0, saddle[1] + 0.103, saddle[2] + 0.036];
  const beat = Math.sin(crank);
  const over: Vec3 = [0.03 * beat, seat[1] + STOOD.up, seat[2] + STOOD.on];
  const pelvis: Vec3 = [lerp(seat[0], over[0], stood), lerp(seat[1], over[1], stood), lerp(seat[2], over[2], stood)];
  const hipsUp = leaned(lerp(0.72, STOOD.hips, stood));
  const chestUp = leaned(lerp(1.02, STOOD.chest, stood));
  const headUp = leaned(0.38);
  const pedals = pairOf((k, side): Vec3 => {
    const turn = crank + (k === 0 ? 0 : Math.PI);
    return [
      side * fit.pedalHalf,
      fit.bottomBracket[1] - Math.sin(turn) * fit.crank,
      fit.bottomBracket[0] + Math.cos(turn) * fit.crank,
    ];
  });
  // Heel a little lower at the front of the turn, higher at the back
  const pitch = pairOf((k) => -0.22 - 0.2 * Math.cos(crank + (k === 0 ? 0 : Math.PI) + 0.7 + Math.PI));
  const foot = pairOf((k): Vec3 => [0, Math.sin(pitch[k]), Math.cos(pitch[k])]);
  const footUp = pairOf((k): Vec3 => [0, Math.cos(pitch[k]), -Math.sin(pitch[k])]);
  // The ball of the foot lies on the pedal
  const ankles = pairOf((k): Vec3 =>
    add(add(pedals[k], footUp[k], BODY.ankle + 0.012), foot[k], -BODY.ball)
  );
  const upright = (v: Vec3): Vec3 => tippedLeft(v, rock);
  const base: Stance = {
    ...standing(),
    pelvis: upright(pelvis),
    hipsUp: upright(hipsUp), hipsFront: upright(facing(hipsUp)),
    chestUp: upright(chestUp), chestFront: upright(facing(chestUp)),
    headUp: upright(headUp), headFront: upright(facing(headUp)),
    foot, footUp,
  };
  return onBars(withFeet(base, ankles, [0, 0.4, 1], 0.36), fit, steer, steerAxis);
}

/** A place or a way tipped over to the left about the line the wheels stand on */
const tippedLeft = ([x, y, z]: Vec3, by: number): Vec3 => {
  const [s, c] = [Math.sin(by), Math.cos(by)];
  return [x * c + y * s, y * c - x * s, z];
};

/** The bike's frame turned to the body's: its front ahead, its left where the body's left is */
const fromBike = ([x, y, z]: Vec3): Vec3 => [-z, y, x];

/** The middle of a hand over the hood it lies on */
const HOLD = 0.036;

/** Both hands on the hoods, wherever the bars point */
function onBars(s: Stance, fit: Fit, steer: number, steerAxis: Vec3): Stance {
  const axis = fromBike(steerAxis);
  const grips = pairOf((_, side): Vec3 => {
    const at = fromBike([fit.hood[0], fit.hood[1] + HOLD, -side * fit.hood[2]]);
    const [dx, dz] = [at[0] - axis[0], at[2] - axis[2]];
    const [s, c] = [Math.sin(steer), Math.cos(steer)];
    return [axis[0] + dx * c + dz * s, at[1], axis[2] - dx * s + dz * c];
  });
  return withHands(s, grips, pairOf(() => unit([Math.sin(steer), -0.18, Math.cos(steer)])), [0.55, -0.7, -0.35]);
}

/** Waiting astride: off the saddle, the left foot on the ground, the other on its pedal */
export function astride(fit: Fit, crank: number, steer: number, steerAxis: Vec3): Stance {
  const seated = riding(fit, crank, 0, steer, steerAxis);
  const hipsUp = leaned(0.3, 0.1);
  const chestUp = leaned(0.62, 0.06);
  const pelvis: Vec3 = [0.018, BODY.standing - 0.035, 0.06];
  const base: Stance = {
    ...seated,
    pelvis, hipsUp, hipsFront: facing(hipsUp), chestUp, chestFront: facing(chestUp),
    headUp: leaned(0.12), headFront: facing(leaned(0.12)),
    foot: [unit([0.25, 0, 1]), seated.foot[1]],
    footUp: [UP, seated.footUp[1]],
  };
  const pedal = add(add(hipOf(seated, 1), seated.thigh[1], BODY.thigh), seated.shin[1], BODY.shin);
  // The leg on the pedal keeps off the crank
  return onBars(withFeet(base, [[0.27, BODY.ankle, 0.02], pedal], [-0.3, 0.3, 1]), fit, steer, steerAxis);
}

const blend = (a: Vec3, b: Vec3, t: number): Vec3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
/** Two directions blended; from one to its opposite by way of the front */
function turnToward(a: Vec3, b: Vec3, t: number): Vec3 {
  const at = blend(a, b, t);
  return Math.hypot(...at) < 0.15 ? unit(add(at, FRONT, 0.4)) : unit(at);
}

/** `t` 0..1 of the way from one stance to another */
export function blendStances(a: Stance, b: Stance, t: number): Stance {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const one = (x: Vec3, y: Vec3): Vec3 => turnToward(x, y, t);
  const two = (x: Pair<Vec3>, y: Pair<Vec3>): Pair<Vec3> => [one(x[0], y[0]), one(x[1], y[1])];
  return {
    pelvis: blend(a.pelvis, b.pelvis, t),
    hipsUp: one(a.hipsUp, b.hipsUp),
    hipsFront: one(a.hipsFront, b.hipsFront),
    chestUp: one(a.chestUp, b.chestUp),
    chestFront: one(a.chestFront, b.chestFront),
    headUp: one(a.headUp, b.headUp),
    headFront: one(a.headFront, b.headFront),
    upperArm: two(a.upperArm, b.upperArm),
    forearm: two(a.forearm, b.forearm),
    hand: two(a.hand, b.hand),
    thigh: two(a.thigh, b.thigh),
    shin: two(a.shin, b.shin),
    foot: two(a.foot, b.foot),
    footUp: two(a.footUp, b.footUp),
  };
}

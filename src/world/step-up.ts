/**
 * One step on to something higher, down from it or over something low: how the body and either foot
 * go, from the ground on this side of the edge to the ground on the other. A foot goes first, the
 * weight follows, the other foot comes after; on to what is higher than the knee the hands help. Pure
 * arithmetic: `rover.ts` moves the body by it, `stroll.ts` dresses it.
 */
import type { Vec3 } from "./camera";
import { clamp, lerp, smoothstep } from "./noise";
import { BODY, LEG, ankleOf, blendStances, facing, hipOf, leaned, pairOf, standing, striding, unit, withFeet, withHands } from "./stance";
import type { Pair, Stance } from "./stance";
import type { Ledge, Step } from "./walk";
import { KNEE } from "./walk";

export interface Climb {
  from: Step;
  y0: number;
  to: Step;
  y1: number;
  /** The way over the ground as a unit vector, and how long it is */
  way: Step;
  far: number;
  /** Where along it the edge is, and how high the highest thing on it */
  edge: number;
  lip: number;
  t: number;
  seconds: number;
  /** The foot that goes first: 0 the left */
  lead: 0 | 1;
  /** With the hands on the edge */
  hop: boolean;
  /** Metres a second before and after; at 0 one stands there in the end */
  enter: number;
  leave: number;
  /** How high what either foot comes to stand on lies */
  lands: Pair<number>;
}

/** Seconds a low and a knee-high step take, and one with the hands */
const TAKES = { low: 0.5, high: 0.72, hop: 0.9 } as const;
/** What one goes up by, on to something or over it; and down */
const rises = ({ y0, y1, lip }: Climb): number => Math.max(0, y1 - y0, lip - Math.max(y0, y1));
const drops = ({ y0, y1 }: Climb): number => Math.max(0, y0 - y1);
/** How much of a push off the ground there is in a step up: none on to a porch, all of it with the hands */
const push = (c: Climb): number => smoothstep(0.5, KNEE + 0.02, rises(c));

type Window = readonly [from: number, to: number];
/** When either foot is on its way, the first and the second, and when the body rises or sinks, as shares */
function timing(c: Climb): { feet: readonly [Window, Window]; body: Window } {
  if (c.hop && c.y1 < c.y0) return { feet: [[0, 0.52], [0.1, 0.64]], body: [0.14, 0.64] };
  if (c.y1 < c.y0) return { feet: [[0, 0.44], [0.42, 0.96]], body: [0.12, 0.66] };
  if (c.hop) return { feet: [[0.32, 0.7], [0.44, 0.98]], body: [0.16, 0.66] };
  const k = push(c);
  return { feet: [[0, 0.44 + 0.08 * k], [0.46 - 0.12 * k, 1]], body: [0.3 - 0.1 * k, 0.88 - 0.16 * k] };
}
/** So near the edge the body comes for the hands, by which share of the whole, and from when it goes on */
const CLOSE = 0.24;
const ON = { near: 0.26, from: 0.4 } as const;
/** No nearer than this an ankle comes to its hip: the hips go up to make room for it */
const FOLDED = 0.45;
/** How long the body waits for the first foot, as a share of the whole */
const WAITS = 0.2;
/** The cycle of steps goes on where the second foot comes down: by the foot that went first */
export const GOES_ON = [0.5, 0] as const;

/**
 * From where one is over an edge that was found; `phase` is where in the cycle of steps one is, and
 * `sole` how high whatever lies at a place there is
 */
export function climbOver(
  from: Step, y0: number, ledge: Ledge, phase: number, enter: number, leave: number,
  sole: (x: number, z: number) => number = () => ledge.y
): Climb {
  const { to, y: y1, edge, lip } = ledge;
  const [dx, dz] = [to.x - from.x, to.z - from.z];
  const far = Math.hypot(dx, dz) || 1e-3;
  const high = Math.max(Math.abs(y1 - y0), lip - Math.min(y0, y1));
  const hop = high > KNEE;
  const steady = hop ? TAKES.hop : lerp(TAKES.low, TAKES.high, smoothstep(0.3, KNEE, high));
  // At a run it is taken in one's stride
  const seconds = Math.max(steady * lerp(1, 0.72, smoothstep(2.4, 4.6, enter)), far / 2.6);
  const p = phase - Math.floor(phase);
  const way = { x: dx / far, z: dz / far };
  // Whichever foot is off the ground anyway, or about to leave it
  const lead = p > 0.1 && p <= 0.6 ? 1 : 0;
  const last = lastOf(lead, leave);
  const lands = pairOf((k) => {
    const [left, , on] = ankleOf(last, k);
    const high = sole(to.x + way.x * on + way.z * left, to.z + way.z * on - way.x * left);
    return Number.isNaN(high) ? y1 : high;
  });
  return { from, y0, to, y1, way, far, edge, lip, t: 0, seconds, lead, hop, enter, leave, lands };
}

/** How much a step asks of one: 0 level ground, 1 up to the knee, more with the hands */
const effort = (c: Climb): number => clamp((rises(c) + drops(c) * 0.5) / KNEE, 0, 1.6);

/** Where the body is and how high its soles' ground */
export function climbAt(c: Climb, t: number): { at: Step; y: number } {
  const { from, to, y0, y1, far, edge, lip, seconds, enter, leave } = c;
  // As fast at both ends as one goes there, without a halt between; on the way up on to something
  // high the body waits a little for the foot that goes first
  const [a, b] = timing(c).body;
  // Over something low the body hardly rises
  const over = Math.max(0, lip - Math.max(y0, y1)) * 0.3 * Math.sin(Math.PI * t);
  const y = lerp(y0, y1, smoothstep(a, b, t)) + over;
  const at = (s: number): { at: Step; y: number } => ({ at: { x: lerp(from.x, to.x, s), z: lerp(from.z, to.z, s) }, y });
  if (c.hop && y1 > y0) {
    // Close up to the edge, for the hands to get hold of it, and then over it
    const near = clamp((edge - CLOSE) / far, 0, 0.7);
    const u = clamp((t - ON.from) / (1 - ON.from), 0, 1);
    const m1 = clamp((leave * seconds * (1 - ON.from)) / (far * (1 - near)), 0, 2);
    return at(near * smoothstep(0, ON.near, t) + (1 - near) * (u * u * (3 - 2 * u) - m1 * u * u * (1 - u)));
  }
  const [m0, m1] = [clamp((enter * seconds) / far, 0, 2), clamp((leave * seconds) / far, 0, 2)];
  const waits = rises(c) > 0 ? WAITS * Math.min(1, effort(c)) : 0;
  const u = t - waits * Math.sin(Math.PI * t) ** 2;
  const s = u * u * (3 - 2 * u) + m0 * u * (1 - u) ** 2 - m1 * u * u * (1 - u);
  return at(s);
}

/** A sole on its way over the edge, from `a` to `b`: along the way, up, and to the left of it */
function soleBetween(c: Climb, a: Vec3, b: Vec3, u: number): Vec3 {
  if (u <= 0) return a;
  if (u >= 1) return b;
  const top = Math.max(c.lip, a[1], b[1]) + 0.05;
  const aside = lerp(a[2], b[2], smoothstep(0.1, 0.9, u));
  const down = c.y1 < c.y0 && c.lip < c.y0 + 0.1;
  // Before the edge the toes stay behind it until they are over it; down from it the heel clears it first
  const by = down ? Math.min(b[0], c.edge + 0.12) : Math.min(b[0], c.edge - 0.25);
  const along = a[0] + (by - a[0]) * smoothstep(0, 0.5, u) + (b[0] - by) * smoothstep(0.38, 1, u);
  const up = down
    ? a[1] + (top - a[1]) * smoothstep(0, 0.3, u) + (b[1] - top) * smoothstep(0.42, 1, u)
    : a[1] + (top - a[1]) * smoothstep(0, 0.46, u) + (b[1] - top) * smoothstep(0.74, 1, u);
  return [along, up, aside];
}

/** The stance a step ends in: going on, or standing there */
const lastOf = (lead: 0 | 1, leave: number): Stance =>
  blendStances(standing(), striding(GOES_ON[lead], 0), smoothstep(0.12, 1, leave));

/** How the soles stand in the end, along the way and to the left of it, from where the body is */
function standsAt(c: Climb): { last: Stance; soles: Pair<Vec3> } {
  const last = lastOf(c.lead, c.leave);
  const soles = pairOf((k): Vec3 => {
    const [x, , z] = ankleOf(last, k);
    return [c.far + z, c.lands[k], x];
  });
  return { last, soles };
}

/** Where a step began: the stance one was in, and either sole along the way, up and left of it */
export interface Setting {
  first: Stance;
  soles: Pair<Vec3>;
}

/** A sole of a stance at a place, told along the way of a climb */
export function setOut(c: Climb, first: Stance, at: Step, y: number, heading: number): Setting {
  const [s, k0] = [Math.sin(heading), Math.cos(heading)];
  const soles = pairOf((k): Vec3 => {
    const [x, up, z] = ankleOf(first, k);
    const [px, pz] = [at.x + s * z - k0 * x - c.from.x, at.z - k0 * z - s * x - c.from.z];
    // What was in the air stays there: it only goes on from where it is
    return [px * c.way.x + pz * c.way.z, y + up - BODY.ankle, px * c.way.z - pz * c.way.x];
  });
  return { first, soles };
}

/** Both soles `t` of the way through, along the way, up in the world, and to the left of the way */
export function solesAt(c: Climb, from: Setting, t: number): Pair<Vec3> {
  const { soles } = standsAt(c);
  const windows = timing(c).feet;
  return pairOf((k) => {
    const [a, b] = windows[k === c.lead ? 0 : 1];
    return soleBetween(c, from.soles[k], soles[k], clamp((t - a) / (b - a), 0, 1));
  });
}

/** What the body looks like `c.t` of the way through; its frame looks along `heading` */
export function climbing(c: Climb, from: Setting, heading: number): Stance {
  const { t, lead } = c;
  const here = climbAt(c, t);
  const { last } = standsAt(c);
  const rise = rises(c);
  const hard = effort(c);
  const [s, k0] = [Math.sin(heading), Math.cos(heading)];
  /** A place told along the way, in the body's own frame */
  const own = ([along, up, left]: Vec3): Vec3 => {
    const x = c.from.x + c.way.x * along + c.way.z * left - here.at.x;
    const z = c.from.z + c.way.z * along - c.way.x * left - here.at.z;
    return [-k0 * x - s * z, up - here.y, s * x - k0 * z];
  };
  const soles = solesAt(c, from, t);
  // Upright while the knee comes up, and then over the foot that has gone first
  const bends = c.hop && c.y1 > c.y0 ? 0.42 * smoothstep(0.02, 0.2, t) * (1 - smoothstep(0.3, 0.46, t)) : 0;
  const lean = rise > 0
    ? bends + 0.06 + (0.12 + 0.22 * hard) * smoothstep(0.4, 0.62, t) * (1 - smoothstep(0.7, 1, t))
    : (0.1 + 0.1 * hard) * Math.sin(Math.PI * t);
  const walked = blendStances(from.first, last, smoothstep(0.1, 0.9, t));
  const hipsUp = leaned(lean * 0.6);
  const chestUp = leaned(lean * 1.2);
  const much = smoothstep(0, 0.25, t) * (1 - smoothstep(0.72, 1, t));
  const bent: Stance = {
    ...walked,
    hipsUp, hipsFront: facing(hipsUp), chestUp, chestFront: facing(chestUp),
    headUp: leaned(lean * 0.5), headFront: facing(leaned(lean * 0.5)),
    // The arm on the other side comes forward with the leg that goes first, for balance
    upperArm: pairOf((k, side) => unit([side * (0.4 + 0.2 * hard), -1, k === lead ? -0.2 : 0.4])),
    forearm: pairOf((k, side) => unit([side * 0.2, -0.75, k === lead ? 0.35 : 0.8])),
    hand: pairOf((k, side) => unit([side * 0.1, -0.6, k === lead ? 0.5 : 1])),
  };
  const body = blendStances(walked, bent, much);
  const windows = timing(c).feet;
  // Up on the toes of the foot that is still below, for the other to come over the edge
  const [leaves, comes] = windows[1];
  const tips = rise > 0 ? 0.75 * Math.min(1, hard) * smoothstep(leaves - 0.26, leaves, t) * (1 - smoothstep(leaves, (leaves + comes) / 2, t)) : 0;
  const ankles = pairOf((k): Vec3 => {
    const [x, y, z] = own(soles[k]);
    const tip = k === lead ? 0 : tips;
    return [x, y + BODY.ankle * Math.cos(tip) + BODY.ball * Math.sin(tip), z + BODY.ball * (1 - Math.cos(tip)) + BODY.ankle * Math.sin(tip)];
  });
  // Over a leg that carries, the hips are no higher than it is long; between, the knees give a little
  let height = lerp(walked.pelvis[1], BODY.standing - (rise > 0 ? 0 : 0.05 + 0.05 * hard), much) + BODY.ball * Math.sin(tips);
  pairOf((k) => {
    const [a, b] = windows[k === lead ? 0 : 1];
    if (t > a && t < b) return;
    const [x, y, z] = ankles[k];
    const flat = Math.hypot(x - (k === 0 ? 1 : -1) * BODY.hipHalf, z - body.pelvis[2]);
    height = Math.min(height, y + Math.sqrt(Math.max(0.12, LEG * LEG - flat * flat)));
  });
  // And no knee comes up into the belly
  pairOf((k) => {
    const [x, y, z] = ankles[k];
    const flat = Math.hypot(x - (k === 0 ? 1 : -1) * BODY.hipHalf, z - body.pelvis[2]);
    height = Math.max(height, y + Math.sqrt(Math.max(0, FOLDED * FOLDED - flat * flat)) * much);
  });
  const flat = 1 - 0.35 * Math.sin(Math.PI * t);
  const placed: Stance = {
    ...body, pelvis: [body.pelvis[0], height, body.pelvis[2]],
    foot: pairOf((k) => {
      const [x, y, z] = unit([body.foot[k][0], body.foot[k][1] * flat, body.foot[k][2]]);
      const tip = k === lead ? 0 : tips;
      return unit([x, y - Math.tan(tip) * z, z]);
    }),
    footUp: pairOf((k) => {
      const [x, y, z] = body.footUp[k];
      return unit([x, y, z + Math.tan(k === lead ? 0 : tips) * y]);
    }),
  };
  // A knee that comes up high goes a little to its own side, past the belly
  return offTheBody(helped(c, withFeet(placed, ankles, [0, 0.2, 1], 0.12 + 0.4 * Math.min(1, hard) * much), own, much), much);
}

/** The hands: on the edge of what is high, on the knee that rises on to a step that is not low */
function helped(c: Climb, s: Stance, own: (p: Vec3) => Vec3, much: number): Stance {
  const up = c.y1 - c.y0;
  const { t, lead } = c;
  if (c.hop) {
    const holds = smoothstep(0.04, 0.24, t) * (1 - smoothstep(0.56, 0.76, t));
    if (holds <= 0) return s;
    const grips = pairOf((_, side): Vec3 => own([c.edge + 0.06, Math.max(c.y0, c.y1, c.lip) + 0.05, side * 0.26]));
    const flat = pairOf((_, side): Vec3 => unit([-side * 0.25, -0.35, 1]));
    const at = withHands(s, grips, flat, [0.8, 0.3, -0.7]);
    return armsOf(s, at, holds);
  }
  const helps = smoothstep(0.36, 0.46, up) * (1 - push(c)) * much;
  if (helps <= 0) return s;
  // On the thigh, just above the knee
  const thigh = s.thigh[lead];
  const side = lead === 0 ? 1 : -1;
  const hip = hipOf(s, lead);
  const over: Vec3 = unit([side * 0.25, 1, -thigh[1]]);
  const knee: Vec3 = [0, 1, 2].map((n) => hip[n] + thigh[n] * BODY.thigh * 0.8 + over[n] * 0.135) as unknown as Vec3;
  const lies = unit([-side * 0.3, thigh[1] * 0.6, 1]);
  const at = withHands(s, [knee, knee], [lies, lies], [1, 0, -0.5]);
  const other = (a: Pair<Vec3>, b: Pair<Vec3>): Pair<Vec3> => (lead === 0 ? [b[0], a[1]] : [a[0], b[1]]);
  return armsOf(s, {
    ...at, upperArm: other(s.upperArm, at.upperArm), forearm: other(s.forearm, at.forearm), hand: other(s.hand, at.hand),
  }, helps);
}

const armsOf = (s: Stance, to: Stance, much: number): Stance => {
  const { upperArm, forearm, hand } = blendStances(s, to, much);
  return { ...s, upperArm, forearm, hand };
};

/** Neither elbow nor hand comes nearer to the body than the thick clothes let them */
function offTheBody(s: Stance, much: number): Stance {
  const [u, f] = [s.chestUp, s.chestFront];
  const left: Vec3 = [u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]];
  const outward = (way: Vec3, side: number, least: number): Vec3 => {
    const out = side * (way[0] * left[0] + way[1] * left[1] + way[2] * left[2]);
    if (out >= least) return way;
    const more = side * (least - out);
    return unit([way[0] + left[0] * more, way[1] + left[1] * more, way[2] + left[2] * more]);
  };
  return {
    ...s,
    upperArm: pairOf((k, side) => outward(s.upperArm[k], side, 0.29 + 0.08 * much)),
    forearm: pairOf((k, side) => outward(s.forearm[k], side, 0.03 * much - 0.01)),
  };
}

/**
 * The bones are thinner than the clothes on them. A pose worked out for bones is given the room
 * the clothes need here: knees and elbows swing aside and hands move off, no further than it takes,
 * until nothing lies in the jacket, the helmet, a leg, the board or the snow.
 */
import { BOARD } from "./board";
import type { Board, Slope } from "./board";
import { BONES, twoBones } from "./rider";
import type { Limb, Pose } from "./rider";
import {
  SIDES, beyond, chinOf, headOf, hoodOf, offBlock, offStick, offTrunk, seatOf, stickOf, trunkOf,
} from "./solid";
import type { Block, Off, Stick } from "./solid";
import { add, along, clamp, dot, len, mix, mul, norm, sub } from "./vec";
import type { V3 } from "./vec";

/** What there is about the body besides itself */
export interface Around {
  sl: Slope | null;
  board: Board | null;
}

/** Clothes give this much, in centimetres */
const SOFT = 0.8;
const ROUNDS = 18;
/** Below the lap the thigh is the jacket's own; so much of the sleeve is its shoulder's */
const LAP = 29;
const SLEEVE = 19;
/** Loose cloth gives more on its like: the trousers on the jacket over the lap, a sleeve on its side */
const LAPS = 1.7;
const SLEEVES = 1.4;
/** Of whatever pushes a knee it takes so much to its own side, for legs go apart, not together */
const BIAS = 0.7;
const NONE: V3 = { x: 0, y: 0, z: 0 };

export function boardBlock(b: Board): Block {
  return {
    at: add(b.c, mul(b.n, BOARD.thick / 2)),
    ways: [b.f, b.t, b.n],
    half: [BOARD.eff + 6, BOARD.waist + 0.6, BOARD.thick / 2],
  };
}

interface Body {
  off(p: V3): Off;
  /** Farther than this from its middle there is nothing of it */
  at?: V3;
  reach?: number;
  /** How much it gives, when not as much as other clothes */
  soft?: number;
}

/** The furthest a piece of a limb has to go to be out of everything */
function pushed(p: V3, r: number, bodies: readonly Body[]): V3 {
  let most = 0;
  let way = NONE;
  for (const { off, at, reach = 0, soft = SOFT } of bodies) {
    if (at) {
      const [x, y, z] = [p.x - at.x, p.y - at.y, p.z - at.z];
      if (x * x + y * y + z * z > (reach + r) ** 2) continue;
    }
    const { far, out } = off(p);
    const deep = r - far - soft;
    if (deep <= most) continue;
    most = deep;
    way = mul(out, deep + SOFT * 0.25);
  }
  return way;
}

const longer = (a: V3, b: V3): V3 => (dot(a, a) >= dot(b, b) ? a : b);
const still = (v: V3): boolean => dot(v, v) < 1e-6;

/** `push` as it can turn a joint about the line it sits on, always some of it to the joint's own side:
 *  a knee then keeps to one way out and does not jump from one to the other */
function turning(at: V3, middle: V3, push: V3, aside: V3): V3 {
  const out = norm(sub(at, middle));
  const back = -dot(push, out);
  // The straighter back it is pushed, the more it gives way to its own side
  return along(push, aside, Math.max(0, back) + Math.sqrt(dot(push, push)) * BIAS);
}

/** The knee goes round the line from hip to ankle until thigh and shin are free */
function knee(s: Limb, aside: V3, bodies: readonly Body[], board: readonly Body[]): Limb {
  const over = [...bodies, ...board];
  let { knee: at } = s;
  const middle = mix(s.hip, s.ankle, 0.5);
  for (let i = 0; i < ROUNDS; i++) {
    let push = NONE;
    for (const u of [LAP / BONES.thigh, 0.83, 1]) push = longer(push, mul(pushed(mix(s.hip, at, u), 12.6, over), 1 / u));
    for (const u of [0.35, 0.6]) push = longer(push, mul(pushed(mix(at, s.ankle, u), 12, bodies), 1 / (1 - u)));
    if (still(push)) break;
    at = twoBones(s.hip, s.ankle, BONES.thigh, BONES.shank, sub(add(at, turning(at, middle, push, aside)), middle)).mid;
  }
  return at === s.knee ? s : { ...s, knee: at };
}

function arm(s: Limb, aside: V3, bodies: readonly Body[]): Limb {
  let { elbow, hand } = s;
  let moved = false;
  for (let i = 0; i < ROUNDS; i++) {
    let atHand = NONE;
    let atElbow = NONE;
    const way = norm(sub(hand, elbow));
    for (const far of [6, 15, 20, 25, 31]) {
      const r = far > 22 ? 6 : far > 15 ? 8.6 : 9.8;
      const push = pushed(along(elbow, way, far), r, bodies);
      const u = Math.min(1, far / BONES.farm);
      atHand = longer(atHand, mul(push, u));
      atElbow = longer(atElbow, mul(push, 1 - u));
    }
    for (const u of [SLEEVE / BONES.uarm, 0.84, 1]) {
      const push = mul(pushed(mix(s.sh, elbow, u), 9.8, bodies), 1 / Math.max(u, 0.6));
      // Off the chest an elbow goes out to its side
      atElbow = longer(atElbow, along(push, aside, 0.8 * Math.sqrt(dot(push, push))));
    }
    if (still(atHand) && still(atElbow)) break;
    moved = true;
    // An arm nearly straight has no elbow to swing: then the hand goes along
    const bent = len(sub(elbow, mix(s.sh, hand, 0.5)));
    const target = add(hand, longer(atHand, mul(atElbow, clamp(1.1 - bent / 14, 0.25, 0.8))));
    const pole = sub(add(elbow, atElbow), mix(s.sh, target, 0.5));
    const next = twoBones(s.sh, target, BONES.uarm, BONES.farm, pole);
    [elbow, hand] = [next.mid, next.end];
  }
  return moved ? { ...s, elbow, hand } : s;
}

const stick = (s: Stick): Body => ({
  off: (p) => offStick(s, p),
  at: mix(s.a, s.b, 0.5),
  reach: len(sub(s.b, s.a)) / 2 + Math.max(s.ra, s.rb),
});

/** Whoever leans so far that the seat would drag through the snow holds it a little higher */
function lifted<T extends Pose>(P: T, sl: Slope): T {
  const deep = Math.max(...[seatOf(P), hoodOf(trunkOf(P))].map((s) => s.ra - Math.min(sl.high(s.a), sl.high(s.b)))) - SOFT * 0.5;
  if (deep <= 0) return P;
  const up = (v: V3): V3 => along(v, sl.N, deep);
  const limb = (s: Limb): Limb => {
    const hip = up(s.hip);
    const pole = sub(s.knee, mix(s.hip, s.ankle, 0.5));
    const { mid } = twoBones(hip, s.ankle, BONES.thigh, BONES.shank, pole);
    return { ...s, hip, knee: mid, sh: up(s.sh), elbow: up(s.elbow), hand: up(s.hand) };
  };
  return { ...P, pel: up(P.pel), sc: up(P.sc), head: up(P.head), L: limb(P.L), R: limb(P.R) };
}

/** The same pose with room for the clothes */
export function roomy<T extends Pose>(thin: T, { sl, board }: Around): T {
  const P = sl ? lifted(thin, sl) : thin;
  const trunk = trunkOf(P);
  // From the hem to the shoulders, corner to corner
  const jacket: Body = { off: (p) => offTrunk(trunk, p), at: along(trunk.at, trunk.up, 23), reach: 46 };
  const world: Body[] = [];
  if (sl) world.push({ off: (p) => ({ far: sl.high(p), out: sl.N }) });
  const left = norm(sub(P.L.hip, P.R.hip));
  const legs = [{ ...jacket, soft: LAPS }, ...world];
  const under: Body[] = [];
  if (board) {
    const block = boardBlock(board);
    under.push({ off: (p) => offBlock(block, p), at: block.at, reach: Math.hypot(...block.half) });
  }
  let next: T = { ...P, L: knee(P.L, left, legs, under), R: knee(P.R, mul(left, -1), legs, under) };
  // Wide trousers need their room beside each other too
  for (const [side, other, aside] of [["L", "R", left], ["R", "L", mul(left, -1)]] as const) {
    const beside = (["thigh", "shin"] as const).map((part) => stick(beyond(stickOf(next, other, part), part === "thigh" ? LAP : 0) as Stick));
    next = { ...next, [side]: knee(next[side], aside, [...legs, ...beside], under) };
  }
  const own: Body[] = [{ ...jacket, soft: SLEEVES }, stick(seatOf(P)), stick(hoodOf(trunk)), stick(headOf(P)), stick(chinOf(P)), ...world, ...under];
  for (const side of SIDES) {
    own.push(stick(stickOf(next, side, "thigh")), stick(stickOf(next, side, "shin")));
  }
  next = { ...next, L: arm(next.L, left, own) };
  const other = [stick(stickOf(next, "L", "forearm")), stick(stickOf(next, "L", "mitten"))];
  return { ...next, R: arm(next.R, mul(left, -1), [...own, ...other]) };
}

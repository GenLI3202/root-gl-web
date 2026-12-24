/**
 * Poses set by hand, for falling, sitting, kneeling and getting up. A key gives places as
 * [p, q, h]: p the way the toes point, q toward the nose, h off the snow, in centimetres from
 * where the board was. The board has its own place in the key and the legs are worked out from it,
 * so the boots stay on it.
 */
import { boardIn, bootFree, bootOn } from "./board";
import type { Board, BoardInput, BoardKey, Slope } from "./board";
import { BONES, figure, massOf, twoBones } from "./rider";
import type { Limb, Pose } from "./rider";
import { track } from "./track";
import { DEG, add, along, cross, dot, flat, mix, mul, norm, spin, sub } from "./vec";
import type { V3 } from "./vec";

export type Triple = readonly [number, number, number];

/** Hips, chest, head; hands, elbows' and knees' directions front and rear; where the eyes go */
export const TRIPLES = [
  "pel",
  "sc",
  "head",
  "hF",
  "hR",
  "eF",
  "eR",
  "kF",
  "kR",
  "gz",
] as const;
export type TripleName = (typeof TRIPLES)[number];

export interface PoseKey extends Record<TripleName, Triple> {
  /** The shoulders' turn about the spine, for rolling over */
  roll: number;
  /** How far hips and shoulders are turned from the toes toward the nose, in degrees */
  face: number;
  board: BoardKey;
}

/** A moment of a hand-set stretch; what it leaves out stays as in the key before */
export type TimedKey = { t: number; roll?: number; face?: number; board?: Partial<BoardKey> } & Partial<
  Record<TripleName, Triple>
>;

const BOARD_KEYS = ["p", "q", "h", "turn", "phi", "th", "spin"] as const;
const FLAT_BOARD: BoardKey = { p: 0, q: 0, h: 0, turn: 0, phi: 0, th: 0, spin: 0 };
const NOWHERE: Triple = [0, 0, 0];

/** The poses between the keys, at any time */
export function poseKeys(keys: readonly TimedKey[]): (t: number) => PoseKey {
  const T = keys[keys.length - 1].t;
  type Full = Omit<TimedKey, "board"> & { board: BoardKey };
  const full: Full[] = [];
  let last: Full = { t: 0, roll: 0, board: FLAT_BOARD };
  for (const k of keys) {
    last = { ...last, ...k, board: { ...last.board, ...k.board } };
    full.push(last);
  }
  const curve = (get: (k: Full) => number): ((t: number) => number) =>
    track(
      full.map((k) => [k.t, get(k)] as const),
      T,
      false,
    );
  const places = TRIPLES.map(
    (name) => [name, [0, 1, 2].map((i) => curve((k) => (k[name] ?? NOWHERE)[i]))] as const,
  );
  const roll = curve((k) => k.roll ?? 0);
  const face = curve((k) => k.face ?? 0);
  const board = BOARD_KEYS.map((name) => [name, curve((k) => k.board[name])] as const);
  return (t) => ({
    ...(Object.fromEntries(
      places.map(([name, f]) => [name, [f[0](t), f[1](t), f[2](t)] as const]),
    ) as Record<TripleName, Triple>),
    roll: roll(t),
    face: face(t),
    board: Object.fromEntries(board.map(([name, f]) => [name, f(t)])) as unknown as BoardKey,
  });
}

/**
 * The figure and the board of such a pose; `o` is where the ride's board was. With `rear` the rear
 * boot is out of its binding: where its ankle is and the way it points.
 */
export function posed(
  sl: Slope,
  o: BoardInput,
  key: PoseKey,
  rear?: { at: Triple; way: Triple },
): { P: Pose; b: Board } {
  const f0 = sl.dir(o.psi);
  const t0 = cross(f0, sl.N);
  const at0 = sl.at(o.a, o.c);
  const at = ([p, q, h]: Triple): V3 => add(add(at0, mul(t0, p)), add(mul(f0, q), mul(sl.N, h)));
  const way = ([p, q, h]: Triple): V3 =>
    norm(add(add(mul(t0, p), mul(f0, q)), mul(sl.N, h)));
  const b = boardIn(sl, o, key.board, spin);
  const pel = at(key.pel);
  const sc = at(key.sc);
  const head = at(key.head);
  const T = norm(sub(sc, pel));
  const F = bootOn(b, 1);
  const R = rear ? bootFree(at(rear.at), way(rear.way), sl.N) : bootOn(b, -1);
  const facing = (toes: V3): V3 =>
    flat(add(mul(norm(toes), Math.cos(key.face * DEG)), mul(t0, Math.sin(key.face * DEG))), T);
  const shLat = key.roll
    ? flat(spin(mul(f0, -1), t0, key.roll * DEG), T)
    : facing(add(mul(f0, -1), mul(b.f, -0.4)));
  const P = figure({
    pel,
    sc,
    head,
    gaze: way(key.gz),
    headUp: norm(sub(head, sc)),
    hipLat: facing(mul(b.f, -1)),
    shLat,
    L: { boot: F, kp: way(key.kF), hand: at(key.hF), ep: way(key.eF) },
    R: { boot: R, kp: way(key.kR), hand: at(key.hR), ep: way(key.eR) },
  });
  // A knee that would sink into the snow lifts off it instead
  const lift = (s: Limb, kp: Triple): Limb => {
    let knee = s.knee;
    for (let up = 0; sl.high(knee) < 5 && up < 3; ) {
      up += 0.12;
      const pole = along(way(kp), sl.N, up);
      knee = twoBones(s.hip, s.boot.ankle, BONES.thigh, BONES.shank, pole).mid;
    }
    return { ...s, knee };
  };
  const stood = { ...P, L: lift(P.L, key.kF), R: lift(P.R, key.kR) };
  return { P: { ...stood, mass: massOf(stood), T, chest: cross(T, shLat) }, b };
}

/** A riding pose as a key, so that a fall starts from exactly where the ride was */
export function keyOf(sl: Slope, o: BoardInput, P: Pose, b: Board): PoseKey {
  const f0 = sl.dir(o.psi);
  const t0 = cross(f0, sl.N);
  const at0 = sl.at(o.a, o.c);
  const way = (v: V3): Triple => [dot(v, t0), dot(v, f0), dot(v, sl.N)];
  const at = (v: V3): Triple => way(sub(v, at0));
  const elbow = (s: Limb): Triple => way(norm(sub(s.elbow, mix(s.sh, s.hand, 0.5))));
  const knee = (s: Limb): Triple => way(norm(sub(s.knee, mix(s.hip, s.ankle, 0.5))));
  return {
    roll: 0,
    face: 0,
    board: { ...FLAT_BOARD, phi: b.phi },
    pel: at(P.pel),
    sc: at(P.sc),
    head: at(P.head),
    hF: at(P.L.hand),
    hR: at(P.R.hand),
    eF: elbow(P.L),
    eR: elbow(P.R),
    kF: knee(P.L),
    kR: knee(P.R),
    gz: way(P.gaze),
  };
}

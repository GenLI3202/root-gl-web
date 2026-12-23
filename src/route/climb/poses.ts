/**
 * What the climber shows at each lesson of the wall: the lesson's own animation, or a part of it.
 * Two lessons have moves of their own here, given in the engine's terms (docs/app/climb/src/run.js
 * there: centimetres and degrees, x toward the wall): the hook, which the engine shows on another
 * wall, and the rest, which is taken sitting on the edge. The engine works out the posture either
 * way, so nobody hangs in a way a body could not.
 */
import { moveOf, scenes } from "./climber-core.js";
import type { CoreHold, CoreMove } from "./climber-core.js";
import { engineWall } from "./wall";
import type { P3 } from "./wall";

export interface Faces {
  turn: number;
  out: number;
}

export interface Role {
  /** the animation, by its name in the engine */
  scene: string;
  /** the stretch of it that is repeated here, in seconds; all of it when left out */
  part?: readonly [number, number];
  /** the moment that shows it best here, when it is another than in the lesson */
  still?: number;
  /** plays the moves below instead of the engine's */
  own?: true;
  /** turned round to the hall: by how many degrees, about a point so many metres in front of the engine's wall */
  faces?: Faces;
  /** only the holds of these colours; all of them when left out */
  tones?: readonly CoreHold["tone"][];
}

const ROLES: Readonly<Record<string, Role>> = {
  /* sits down, puts the shoes on and stands up */
  "ground-gear": { scene: "gear", part: [0, 7.2], still: 2.2, tones: [], faces: { turn: 142, out: 0.85 } },
  /* reads the wall, then climbs the one route that is theirs */
  "ground-map": { scene: "map", part: [0, 18.4], still: 2.4, tones: ["route"] },
  "ground-down": { scene: "fall" },
  /* what one does on the mat; the easy climbing comes in the lesson */
  "ground-warmup": { scene: "warmup", part: [0, 10.8], still: 0.7, tones: [] },
  "feet-toes": { scene: "toes", still: 7.1 },
  "feet-arms": { scene: "arms", still: 11.1 },
  "feet-hips": { scene: "hips", still: 6.4 },
  "feet-stand": { scene: "stand", still: 9 },
  "holds-edges": { scene: "edges" },
  "holds-slopers": { scene: "slopers" },
  "holds-direction": { scene: "direction" },
  /* the lesson begins on the mat; up here only its hard step */
  "holds-route": { scene: "route", part: [21.7, 23.6], still: 22.9 },
  "holds-shake": { scene: "shake", still: 6 },
  "balance-door": { scene: "door", still: 10.8 },
  "balance-turn": { scene: "turnin", still: 6.9 },
  "balance-high": { scene: "high", still: 6.9 },
  /* the lesson tilts its wall; here it is as steep as it gets */
  "steep-angle": { scene: "steep", part: [9, 21], still: 14.6 },
  "steep-hooks": { scene: "hooks", own: true },
  "steep-lock": { scene: "lock", still: 6.6 },
  "top-deadpoint": { scene: "deadpoint" },
  "top-dyno": { scene: "dyno", still: 2.97 },
  "top-mantle": { scene: "mantle", still: 10.4 },
  "top-recovery": { scene: "recovery", own: true, faces: { turn: 180, out: 1.6 } },
  "top-fingerboard": { scene: "board", part: [6, 20], still: 14.4 },
};

const AHEAD: Faces = { turn: 0, out: 0 };
const jug = (u: number, v: number, size = 1): object => ({ kind: "jug", u, v, size });
const foot = (u: number, v: number, size = 1): object => ({ kind: "foot", u, v, size });

/** by the engine's name of the lesson's animation; `v`: where on the wall it hangs */
const POSES: Readonly<Record<string, (v: number) => object>> = {
  /* under the roof, one heel up beside the hands */
  hooks: (v) => ({
    wall: engineWall(v, 5), dur: 9,
    holds: { a: jug(-30, 236, 1.2), b: jug(26, 246, 1.2), c: jug(78, 196, 1.2), d: foot(-26, 84, 1.3), e: foot(26, 80, 1.3) },
    start: { LH: "a", RH: "b", LF: "d", RF: "e" },
    moves: [{ t: 1, dur: 1.5, limb: "RF", to: { hold: "c", turn: 74 }, arc: 20 }, { t: 6.2, dur: 1.4, limb: "RF", to: "e", arc: 18 }],
    keys: { u: [[0, 0], [1, -4], [2.6, 10], [4, 14], [6, 12], [7.6, 0], [9, 0]], v: [[0, 146], [1, 146], [2.6, 154], [4, 160], [6, 158], [7.6, 146], [9, 146]],
      out: [[0, 52], [2.5, 52], [4, 40], [6, 42], [7.6, 52], [9, 52]], twist: [[0, 0], [2.6, -6], [4, -10], [6, -8], [7.6, 0], [9, 0]], armL: 1, armR: 1, chin: 0.2 },
  }),
  /* sits on the edge and lets the arms hang */
  recovery: () => ({
    wall: 0, holds: {}, dur: 10,
    start: { LH: { rel: [12, -40, 20] }, RH: { rel: [12, -40, 20] }, LF: { rel: [5, -46, 48] }, RF: { rel: [5, -46, 48] } },
    moves: [[1, "LF", 34], [2.2, "RF", 34], [2.2, "LF", 50], [3.6, "LF", 36], [3.6, "RF", 50], [5, "LF", 48], [5, "RF", 38], [6.4, "RF", 48]].map(([t, limb, out]) => ({ t, dur: 1.2, limb, to: { rel: [5, -46, out] }, arc: 0 })),
    keys: { v: 13, out: 160, lean: 4, stiff: 16, shake: [[0, 0], [1, 0], [1.6, 1], [5.6, 1], [6.4, 0], [10, 0]], chin: [[0, -0.1], [3, -0.2], [7, 0.2], [10, -0.1]], nod: [[0, 0], [3, 0.25], [7, -0.25], [10, 0]] },
  }),
};

export interface Act extends CoreMove {
  /** plays; otherwise it holds its pose */
  live: boolean;
  part: readonly [number, number];
  faces: Faces;
  /** where (u, v) of its own wall is, seen from the wall's foot, and how far the wall leans out there */
  place(u: number, v: number): P3;
  angle(v: number): number;
}

function angleOn(rows: readonly (readonly [number, number])[], v: number): number {
  let left = v * 100;
  for (const [over, long] of rows) {
    if (left < long) return over;
    left -= long;
  }
  return rows[rows.length - 1][0];
}

/** along a wall that is one stretch, or several */
function placeOn(rows: readonly (readonly [number, number])[], u: number, v: number): P3 {
  let [y, z, left] = [0, 0, v * 100];
  for (const [i, [over, long]] of rows.entries()) {
    const a = (over * Math.PI) / 180;
    const d = i === rows.length - 1 ? left : Math.min(left, long);
    y += (Math.cos(a) * d) / 100;
    z += (Math.sin(a) * d) / 100;
    left -= d;
    if (left <= 0) break;
  }
  return [u, y, z];
}

/** what the climber of a lesson does at its place on the wall */
export function actOf(lesson: string, v: number): Act | null {
  const role = ROLES[lesson];
  if (!role) return null;
  if (scenes().includes(role.scene) && !role.own) {
    const move = moveOf(role.scene);
    const holds = move.holds.filter((h) => !role.tones || role.tones.includes(h.tone));
    return { ...move, holds, faces: role.faces ?? AHEAD, still: role.still ?? move.still, live: true, part: role.part ?? [0, move.length], place: (a, b) => placeOn(move.wall, a, b), angle: (b) => angleOn(move.wall, b) };
  }
  const pose = POSES[role.scene];
  if (!pose) return null;
  /* a pose with a length of its own moves too */
  const move = moveOf({ dur: 1, start: {}, ...pose(v) });
  const live = move.length > 1;
  return { ...move, faces: role.faces ?? AHEAD, still: live ? move.length / 2 : 0.5, live, part: [0, move.length], place: (a, b) => placeOn(move.wall, a, b), angle: (b) => angleOn(move.wall, b) };
}

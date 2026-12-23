/**
 * How a stag stands and gallops, worked out in the plane it runs in: where every joint is and how
 * far each bone has turned. The hooves come first. On the ground a hoof goes back under the body
 * exactly as fast as the body goes forward, so it never slips; the legs are bent to reach it. In
 * between, the back rounds as the legs gather and stretches as they fly apart. No three.js.
 *
 * Model units: metres of a stag 1.2 m high at the withers, the nose along +x, y up.
 */
export interface Stance {
  /** Whole strides run; the hind feet land at a whole one, the forefeet half a stride later */
  stride: number;
  /** How much of a gallop there is in the legs: 0 standing … 1 */
  gallop: number;
  /** How far the body goes in one stride, in model units */
  bound: number;
  /** Seconds, for the breath of one that stands */
  time: number;
  /** How much the snow rises ahead against the body, metres in a metre */
  slope?: number;
}

/** A joint now, and how far the bone that begins there has turned: positive lifts what is ahead */
export interface Bone {
  x: number;
  y: number;
  turn: number;
}

/** Larger than life, as it is in a tale: 2.4 metres at the withers */
export const STAG = 2;

type P = readonly [number, number];

/** The trunk: middle of the back, pelvis, chest, neck, nape, head, tail */
export const TRUNK = {
  middle: [-0.04, 1.02],
  pelvis: [-0.24, 1.05],
  chest: [0.14, 1.05],
  neck: [0.46, 1.1],
  nape: [0.63, 1.37],
  head: [0.715, 1.575],
  tail: [-0.71, 1.1],
} as const satisfies Record<string, P>;
/** The joints of a leg from the trunk down, and where the hoof touches the snow */
export const LEGS = {
  fore: [[0.42, 0.98], [0.385, 0.74], [0.425, 0.42], [0.41, 0.125], [0.455, 0]],
  hind: [[-0.5, 1], [-0.355, 0.755], [-0.595, 0.49], [-0.545, 0.125], [-0.5, 0]],
} as const satisfies Record<string, readonly P[]>;
export type End = keyof typeof LEGS;

/** The bones in the order the skin knows them: the trunk, then four to each leg */
export const TRUNK_BONES = ["middle", "pelvis", "chest", "neck", "nape", "head", "tail"] as const;
export const LEG_ORDER: readonly { end: End; side: 1 | -1 }[] = [
  { end: "fore", side: 1 },
  { end: "fore", side: -1 },
  { end: "hind", side: 1 },
  { end: "hind", side: -1 },
];
export const REST: readonly P[] = [
  ...TRUNK_BONES.map((name) => TRUNK[name]),
  ...LEG_ORDER.flatMap(({ end }): readonly P[] => (LEGS[end] as readonly P[]).slice(0, 4)),
];

/**
 * The gallop, as shares of a stride: when each foot comes down, how long it stays. Hind, hind, a
 * long flight stretched out, fore, fore, a short flight gathered up.
 */
export const GAIT = {
  stays: 0.16,
  lands: [0.63, 0.52, 0, 0.09],
  /** Under which place of the body a foot stands in the middle of its time on the ground */
  under: { fore: 0.355, hind: -0.42 },
  /** How high a hoof is carried forward, and when in its flight it is highest */
  high: { fore: 0.225, hind: 0.23 },
  /** And how much of that it keeps while it reaches ahead */
  carry: { fore: 0.1, hind: 0 },
  /** The hind legs trail behind through the long flight and fold late; the forelegs fold at once
   *  and are stretched ahead long before they land */
  peak: { fore: 0.33, hind: 0.56 },
  hurries: { fore: 0.82, hind: 1.3 },
  /** How far it is flung on behind as it leaves, and reaches out ahead before it lands */
  flung: { fore: 0.35, hind: 0.75 },
  reach: { fore: 0.95, hind: 0.35 },
} as const;

const TAU = Math.PI * 2;
const frac = (x: number): number => x - Math.floor(x);
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
const turned = ([x, y]: P, a: number): [number, number] => {
  const [c, s] = [Math.cos(a), Math.sin(a)];
  return [x * c - y * s, x * s + y * c];
};
const from = (a: P, b: P): P => [b[0] - a[0], b[1] - a[1]];
const angle = ([x, y]: P): number => Math.atan2(y, x);
const wrap = (a: number): number => a - TAU * Math.round(a / TAU);

interface Foot {
  x: number;
  y: number;
  /** How far the hoof is folded back, 0 … 1 */
  fold: number;
  down: boolean;
}

/** Where a hoof is, `leg` of LEG_ORDER, at this share of the stride */
export function hoof(leg: number, stride: number, bound: number): Foot {
  const { end } = LEG_ORDER[leg];
  const t = frac(stride - GAIT.lands[leg]);
  const half = (GAIT.stays * bound) / 2;
  const middle = GAIT.under[end];
  if (t < GAIT.stays) return { x: middle + half - t * bound, y: 0, fold: 0, down: true };
  const u = (t - GAIT.stays) / (1 - GAIT.stays);
  // It leaves and arrives with the speed of the snow under it
  const pace = -bound * (1 - GAIT.stays);
  const u2 = u * u;
  const w = u ** GAIT.hurries[end];
  const [w2, w3] = [w * w, w * w * w];
  const x =
    (2 * w3 - 3 * w2 + 1) * (middle - half) +
    (w3 - 2 * w2 + w) * pace * GAIT.flung[end] +
    (3 * w2 - 2 * w3) * (middle + half) +
    (w3 - w2) * pace * GAIT.reach[end];
  // Fast up, folded, then reaching out low and long
  const rise = Math.sin(Math.PI * u ** (Math.log(0.5) / Math.log(GAIT.peak[end])));
  const carried = GAIT.carry[end] * u2 * (1 - u) * 6.75;
  return { x, y: GAIT.high[end] * rise ** 1.25 + carried, fold: rise ** 1.8, down: false };
}

/** The knee between two bones of a leg that has to reach `to`; `way`: to which side it bends */
function knee(at: P, to: P, a: number, b: number, way: 1 | -1): { at: P; to: P } {
  const d = from(at, to);
  const far = Math.hypot(d[0], d[1]);
  const reach = Math.min(a + b - 0.002, Math.max(Math.abs(a - b) + 0.02, far));
  const end: P = [at[0] + (d[0] / far) * reach, at[1] + (d[1] / far) * reach];
  const open = Math.acos((a * a + reach * reach - b * b) / (2 * a * reach));
  const out = angle(d) + way * open;
  return { at: [at[0] + a * Math.cos(out), at[1] + a * Math.sin(out)], to: end };
}

export interface Pose {
  bones: Bone[];
  /** The soles, in the order of LEG_ORDER */
  hooves: { x: number; y: number; down: boolean }[];
}

export function pose({ stride, gallop: g, bound, time, slope = 0 }: Stance): Pose {
  const p = frac(stride);
  const wave = (peak: number, times = 1): number => Math.cos(TAU * times * (p - peak));
  /** 1 stretched out in the long flight, -1 gathered */
  const out = wave(0.38);
  const breath = Math.sin(time * 1.6) * (1 - g);
  const bones: Bone[] = [];
  const joint = (parent: Bone, a: P, b: P, turn: number): Bone => {
    const [x, y] = turned(from(a, b), parent.turn);
    return { x: parent.x + x, y: parent.y + y, turn: parent.turn + turn };
  };
  const { middle: m, pelvis: v, chest: c, neck: n, nape: k, head: h, tail: t } = TRUNK;
  const pitch = g * 0.12 * wave(0.29);
  const middle: Bone = {
    x: m[0],
    y: m[1] + g * (0.04 * out + 0.075 * wave(0.365, 2) - 0.045) + 0.004 * breath - 0.44 * Math.abs(slope),
    turn: pitch,
  };
  // The loins tuck under as the hind legs swing in, and open as they push off
  const pelvis = joint(middle, m, v, g * (0.05 - 0.2 * out));
  const chest = joint(middle, m, c, g * (-0.02 + 0.1 * out) + 0.006 * breath);
  // The head stays where it is and lets the body work below it
  const level = -(chest.turn - 0.02 * g);
  const neck = joint(chest, c, n, g * (-0.2 - 0.07 * out) + level * 0.5 + 0.008 * breath);
  const nape = joint(neck, n, k, g * (-0.1 - 0.05 * out) + level * 0.3);
  const head = joint(nape, k, h, g * (0.17 + 0.1 * out) + level * 0.15);
  const tail = joint(pelvis, v, t, g * (-0.75 + 0.2 * wave(0.1)));
  bones.push(middle, pelvis, chest, neck, nape, head, tail);

  const hooves = LEG_ORDER.map(({ end }, leg) => {
    const rest = LEGS[end];
    const step = hoof(leg, stride, bound);
    const ahead = mix(rest[4][0], step.x, g);
    const own: P = [ahead, mix(0, step.y, g) + ahead * slope];
    const fold = step.fold * g;
    const fore = end === "fore";
    const root = joint(fore ? chest : pelvis, fore ? c : v, rest[0], 0);
    // The hoof lies flat while it stands, its toe hangs while it is carried
    const toe = Math.atan(slope) - fold * (fore ? 1.1 : 0.75) - (step.down ? 0 : 0.35 * g * Math.min(1, step.y / 0.12));
    const [px, py] = turned(from(rest[4], rest[3]), toe);
    const fetlock: P = [own[0] + px, own[1] + py];
    // Shoulder and thigh swing along with the leg and shorten it as it folds
    const lean = Math.atan2(own[0] - root.x - (rest[4][0] - rest[0][0]), root.y - own[1]);
    const [a, b] = [from(rest[1], rest[2]), from(rest[2], rest[3])];
    const long = (q: P): number => Math.hypot(q[0], q[1]);
    const most = (long(a) + long(b)) * 0.992;
    // Shoulder or thigh swing on until the rest of the leg can reach the hoof
    let upper = lean * (fore ? 0.62 : 0.66) + fold * (fore ? 0.22 : 0.2);
    let second: P = [0, 0];
    for (let i = 0; i < 14; i++) {
      const [ex, ey] = turned(from(rest[0], rest[1]), upper);
      second = [root.x + ex, root.y + ey];
      if (long(from(second, fetlock)) <= most) break;
      upper += 0.05 * Math.sign(lean);
    }
    // The knee in front bends ahead, the hock bends back
    const bent = knee(second, fetlock, long(a), long(b), fore ? 1 : -1);
    bones.push(
      { x: root.x, y: root.y, turn: upper },
      { x: second[0], y: second[1], turn: wrap(angle(from(second, bent.at)) - angle(a)) },
      { x: bent.at[0], y: bent.at[1], turn: wrap(angle(from(bent.at, bent.to)) - angle(b)) },
      { x: bent.to[0], y: bent.to[1], turn: toe },
    );
    const [sx, sy] = turned(from(rest[3], rest[4]), toe);
    return { x: bent.to[0] + sx, y: bent.to[1] + sy, down: step.down };
  });
  return { bones, hooves };
}

/** The angle inside a joint of a leg, degrees, 180 when it is straight: 1 elbow or stifle, 2 knee or
 *  hock, 3 fetlock */
export function bend(at: Pose, leg: number, joint: 1 | 2 | 3): number {
  const first = TRUNK_BONES.length + leg * 4;
  const sole = at.hooves[leg];
  const points: P[] = [...at.bones.slice(first, first + 4).map((b): P => [b.x, b.y]), [sole.x, sole.y]];
  const [a, b, c] = points.slice(joint - 1, joint + 2);
  const [u, v] = [from(b, a), from(b, c)];
  const cos = (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v));
  return (Math.acos(Math.min(1, Math.max(-1, cos))) * 180) / Math.PI;
}

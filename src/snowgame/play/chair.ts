/**
 * The way back up. The rider glides to the line, a chair comes from behind, and three quiet
 * pictures follow one another: off the ground, over the lines ridden before, into the summit
 * station. Meanwhile the sun does the hours. Getting on is timing, getting off is holding still.
 */
import type { PerspectiveCamera } from "three";
import { Vector3 } from "three";
import type { Figure } from "../body/present";
import { BOARD, boardAt, boardIn, bootFree, rocker, slope } from "../body/board";
import type { Board, Slope } from "../body/board";
import { keyOf, poseKeys, posed } from "../body/poses";
import type { PoseKey, TimedKey, Triple } from "../body/poses";
import { ride as riding } from "../body/rider";
import type { Pose } from "../body/rider";
import { roomy } from "../body/room";
import { DEG, V, add, clamp01, ease, lerp, mul, norm, spin } from "../body/vec";
import type { Rope } from "../sim/lift";
import type { Mountain } from "../sim/mountain";

/** Seconds from the arrival at the lodge */
export const CHAIR = {
  line: 1.6,
  sit: 2.6,
  /** The next lesson is offered here, off the ground */
  lesson: 4.2,
  over: 6.4,
  top: 10.2,
  stand: 13.2,
  done: 14.7,
  /** A press this near to the touch of the seat is a good one */
  near: 0.32,
} as const;

/** Metres per second of the rope, and the shares of the way the two later pictures begin at */
const SPEED = 5.6;
const OVER = { first: 0.2, later: 0.455 } as const;
/** The eye's way round the chair, from the rider's side to behind: angles from the way it goes */
const AT_SIDE = 1.12;
const BEHIND = 2.75;
/** The cut between two pictures: seconds to white and back */
const CUT = 0.3;

/**
 * On the chair, in centimetres about the place under it: [to the toes' side, up the hill, off the
 * snow]. The seat's top is at 44, its front edge at 34 up the hill, the back's face at -13 … -22.
 */
const SEATED: TimedKey = {
  t: 0,
  face: 90,
  // The board hangs from the front boot, its nose swung out of the way
  board: { p: 11, q: 31, h: 0, turn: -40, phi: 0, th: 0 },
  pel: [-4, 4, 58],
  sc: [-4, -1, 109.5],
  head: [-4, 2, 128.5],
  // Both hands in the lap
  hF: [-15, 31, 78],
  hR: [12, 32, 77],
  eF: [-1, -0.2, -0.3],
  eR: [1, -0.4, -0.5],
  kF: [-0.1, 1, 0.9],
  kR: [0.1, 1, 0.9],
  gz: [0.25, 1, -0.25],
};
/** The seat has come under the hips: they go back on to it while the feet leave the snow */
const SINKING: Partial<TimedKey> = {
  face: 70,
  board: { p: 5, q: 47, turn: -18, th: 0, h: 0 },
  pel: [-2, 33, 64],
  sc: [-2, 40, 115],
  head: [-1, 45, 133],
  hF: [-30, 62, 84],
  hR: [32, 50, 84],
  kF: [0, 1, 0.6],
  kR: [0.1, 1, 0.6],
};
/** Board on the snow, weight forward over the feet, and off the seat */
const RISING: Partial<TimedKey> = {
  face: 70,
  board: { p: 2, q: 50, turn: -6 },
  pel: [-2, 26, 63],
  sc: [-1, 49, 109],
  head: [0, 60, 124],
  hF: [-28, 74, 82],
  hR: [30, 66, 82],
  kF: [-0.3, 1, 0.5],
  kR: [0.4, 1, 0.5],
  gz: [0, 1, -0.1],
};
/** Seconds sitting down takes, and standing up */
const SITS = 0.9;
const STANDS = 0.95;
/** Whoever waits for the chair stands so far up the hill of it that it touches their legs, metres */
const AHEAD = 0.64;
/** The free boot: beside the board, or on it behind the front one */
const FREE: { at: Triple; way: Triple } = { at: [17, 44, 15.5], way: [0.15, 1, -0.12] };
const PAD: { at: Triple; way: Triple } = { at: [0, -12, 12], way: [0.95, 0.2, 0] };
/** From the rope down to the snow the poses are measured from: the seat hangs 2.6 m below it */
const HANGS = 2.6 + 0.44;
/** How far hips and shoulders of the one who glides are open to the nose, in degrees */
const OPEN = 22;

const between = (a: Triple, b: Triple, u: number): Triple => [
  lerp(a[0], b[0], u),
  lerp(a[1], b[1], u),
  lerp(a[2], b[2], u),
];

/** How the snow lies under the board: nose up, and down toward the toes, in degrees */
interface Lie {
  up: number;
  toes: number;
  /** Metres it stands higher under the board than at its middle */
  over: number;
}
const LEVEL = { a: 0, c: 0, psi: 0, phi: 0 };
const HALF = [BOARD.waist, BOARD.eff] as const;

/** Gliding on the front foot, the rear one loose on the board; `back` 0 … 1 over the shoulder */
function gliding(back: number, { up, toes }: Omit<Lie, "over">): { P: Pose; b: Board; sl: Slope } {
  const sl = slope(0);
  // The whole base lies on the snow, whichever way that leans
  const lift = -HALF[0] * Math.abs(Math.sin(toes * DEG)) - HALF[1] * Math.abs(Math.sin(up * DEG));
  const b = { ...boardAt(sl, { ...LEVEL, phi: toes, th: up, lift }), phi: 0 };
  const [p, q, h] = PAD.at;
  const [wp, wq] = PAD.way;
  const R = bootFree(b.at(q, p, h), norm(add(mul(b.t, wp), mul(b.f, wq))), b.n);
  const P = riding(
    sl,
    b,
    V(0, 1, 0),
    { w: 0.6, knee: 50, lean: 12, sh: OPEN + 4, hips: OPEN - 4, look: 118 * back, down: 6 + 14 * back },
    { R },
  );
  return { P: roomy(P, { sl: null, board: b }), b, sl };
}

/**
 * The gliding pose as a key, as far ahead of the chair as whoever waits for it stands, and so many
 * centimetres higher than the snow under the chair
 */
function upright(back: number, lie: Omit<Lie, "over">, high: number): Omit<TimedKey, "t"> {
  const { P, b, sl } = gliding(back, lie);
  const key = keyOf(sl, LEVEL, P, b);
  const on = ([p, q, h]: Triple): Triple => [p, q + AHEAD * 100, h + high];
  return {
    ...key,
    face: OPEN,
    board: { ...key.board, th: lie.up, q: AHEAD * 100, h: high - HALF[1] * Math.abs(Math.sin(lie.up * DEG)) },
    ...{ pel: on(key.pel), sc: on(key.sc), head: on(key.head), hF: on(key.hF), hR: on(key.hR) },
  };
}

const smooth = (t: number): number => ease(clamp01(t));

export type ChairEvent = "seated" | "well" | "off";

export class ChairRide {
  t = 0;
  /** Stands still while a lesson is being looked at */
  hold = false;
  /** Whoever has missed the seat lies where they stood, before the chair */
  missed: (() => { figure: Figure; x: number; y: number; z: number }) | null = null;
  private pressed = false;
  private readonly from = { x: 0, z: 0, yaw: 0 };
  private readonly at = new Vector3();
  private readonly look = new Vector3();
  /** On to the seat, and off it: the poses over the share of the time each takes */
  private readonly on: (u: number) => PoseKey;
  private readonly off: (u: number) => PoseKey;

  constructor(
    private readonly mountain: Mountain,
    private readonly rope: Rope,
    private readonly goofy: boolean,
    /** Where the next run begins */
    private readonly to: { x: number; z: number; yaw: number },
  ) {
    this.on = poseKeys([
      { ...this.stood(0, 1), t: 0 },
      { ...SINKING, t: 0.36 },
      { ...SEATED, t: 1 },
    ]);
    this.off = poseKeys([
      { ...SEATED, t: 0 },
      { ...RISING, t: 0.5 },
      { ...this.stood(1, 0), t: 1 },
    ]);
  }

  /** After the first run there are lines on the lowest slope only */
  first = true;

  begin(x: number, z: number, yaw: number): void {
    this.t = 0;
    this.pressed = false;
    this.missed = null;
    Object.assign(this.from, { x, z, yaw });
  }

  /** How far the sun has come, 0 … 1 */
  get hours(): number {
    const u = (this.t - CHAIR.sit) / (CHAIR.stand - CHAIR.sit);
    return Math.min(1, Math.max(0, u));
  }

  /** The white between two pictures, 0 … 1 */
  get white(): number {
    const near = Math.min(Math.abs(this.t - CHAIR.over), Math.abs(this.t - CHAIR.top));
    return Math.max(0, 1 - near / CUT);
  }

  /** The ring round the seat closes as the chair comes: 1 far off, 0 at the touch */
  get ring(): number | null {
    if (this.t < CHAIR.line - 0.3 || this.t > CHAIR.sit) return null;
    return (CHAIR.sit - this.t) / (CHAIR.sit - CHAIR.line + 0.3);
  }

  get seated(): boolean {
    return this.t >= CHAIR.sit && this.t < CHAIR.stand;
  }

  /** Any key while the chair comes; true when it was the right moment */
  press(): boolean {
    if (this.pressed || this.t < CHAIR.line - 0.3 || this.t > CHAIR.sit) return false;
    this.pressed = true;
    return CHAIR.sit - this.t < CHAIR.near;
  }

  /** Lets time pass; says what has just happened */
  step(dt: number): ChairEvent | null {
    if (this.hold) return null;
    const before = this.t;
    this.t += dt;
    if (before < CHAIR.sit && this.t >= CHAIR.sit) return "seated";
    if (before < CHAIR.done && this.t >= CHAIR.done) return "off";
    return null;
  }

  /** The share of the way the rider's chair has come, for each of the three pictures */
  get way(): number {
    const { t } = this;
    const metres = (seconds: number): number => (seconds * SPEED) / this.rope.length;
    if (t < CHAIR.over) return Math.max(0, metres(t - CHAIR.sit));
    if (t < CHAIR.top) return OVER[this.first ? "first" : "later"] + metres(t - CHAIR.over);
    return Math.min(1, 1 - metres(CHAIR.stand - t));
  }

  /** Metres the rider's chair has come along the rope; less than 0 while it still comes from behind */
  get metres(): number {
    // The lift stops when somebody has been knocked over, and the chair swings back from them
    if (this.missed) return -0.32 * (1 - Math.exp(-(this.t - CHAIR.sit) * 8));
    return this.t < CHAIR.sit ? (this.t - CHAIR.sit) * SPEED : this.way * this.rope.length;
  }

  /** How far one looks round for the chair that comes, 0 … 1 */
  private get glance(): number {
    return smooth((this.t - CHAIR.line + 0.55) / 0.35);
  }

  /** Where the rider is: standing on the line, on the chair, gliding off */
  private place(): { x: number; y: number; z: number; yaw: number; ahead: number } {
    const { t } = this;
    if (this.seated) {
      // On the left half of the seat, facing up the hill
      const grip = this.rope.at(this.way, 1);
      return { x: grip.x + 0.3, y: grip.y - HANGS, z: grip.z, yaw: Math.PI, ahead: 0 };
    }
    const up = t >= CHAIR.stand;
    const seat = this.rope.at(up ? 1 : 0, 1);
    const u = up
      ? Math.min(1, (t - CHAIR.stand) / (CHAIR.done - CHAIR.stand))
      : Math.min(1, t / CHAIR.line);
    const e = up ? u * (2 - u) : u * u * (3 - 2 * u);
    const line = { x: seat.x + 0.3, z: seat.z, yaw: Math.PI };
    const [a, b] = up ? [line, this.to] : [this.from, line];
    const turn = Math.atan2(Math.sin(b.yaw - a.yaw), Math.cos(b.yaw - a.yaw));
    const x = a.x + (b.x - a.x) * e;
    const z = a.z + (b.z - a.z) * e;
    const ahead = AHEAD * (up ? 1 - e : e);
    return { x, y: this.mountain.height(x, z), z, yaw: a.yaw + turn * e, ahead };
  }

  /** How the snow lies at a place under a board that points along `yaw` */
  private lie(x: number, z: number, yaw: number): Lie {
    const { mountain } = this;
    const { gx, gz } = mountain.ground(x, z, { y: 0, gx: 0, gz: 0 });
    const [sin, cos] = [Math.sin(yaw), Math.cos(yaw)];
    const at = (s: number): number => mountain.height(x + sin * s, z - cos * s);
    const half = BOARD.eff / 100;
    const rise = (at(half) - at(-half)) / (2 * half);
    // Over an edge in the snow the board rests on it, not in it
    const over = [-half, -half / 2, 0, half / 2, half].map((s) => at(s) - at(0) - rise * s);
    return {
      up: Math.atan(rise) / DEG,
      toes: (-Math.atan(gx * cos + gz * sin) / DEG) * (this.goofy ? -1 : 1),
      over: Math.max(...over),
    };
  }

  /** Standing before the chair at the lodge (0) or at the top (1), measured from the chair */
  private stood(u: 0 | 1, back: number): Omit<TimedKey, "t"> {
    const grip = this.rope.at(u, 1);
    const [x, z] = [grip.x + 0.3, grip.z + AHEAD];
    const lie = this.lie(x, z, Math.PI);
    const high = (this.mountain.height(x, z) + lie.over - (grip.y - HANGS)) * 100;
    return upright(back, { up: lie.up, toes: 0 }, high);
  }

  /** The rider, and where in the world they are drawn */
  figure(): { figure: Figure; x: number; y: number; z: number } {
    const { t } = this;
    if (this.missed) return this.missed();
    const mirror = this.goofy ? -1 : 1;
    const { x, y, z, yaw, ahead } = this.place();
    const [downX, downZ] = [Math.sin(yaw), -Math.cos(yaw)];
    if (!this.seated) {
      const on = z + ahead;
      const lie = this.lie(x, on, yaw);
      const figure = {
        ...gliding(t < CHAIR.sit ? this.glance : 0, lie),
        ...({ downX, downZ, mirror } as const),
      };
      return { figure, x, y: this.mountain.height(x, on) + lie.over, z: on };
    }
    const sat = (t - CHAIR.sit) / SITS;
    const rise = 1 - (CHAIR.stand - t) / STANDS;
    const key = rise > 0 ? this.off(rise) : this.on(Math.min(1, sat));
    const loose = rise > 0 ? 1 - smooth(rise / 0.55) : smooth((sat - 0.15) / 0.7);
    const { board } = key;
    // Hanging in the air board and boot swing a little
    const sway = Math.sin(t * 1.1) * 1.2 * loose;
    const tilt = Math.sin(board.th * DEG);
    const flatTo = board.h + HALF[1] * Math.abs(tilt);
    const pad: Triple = [PAD.at[0] + board.p, PAD.at[1] + board.q, PAD.at[2] + flatTo + PAD.at[1] * tilt];
    const free: Triple = [FREE.at[0], FREE.at[1] + sway, FREE.at[2]];
    const boot: { at: Triple; way: Triple } = { at: between(pad, free, loose), way: between(PAD.way, FREE.way, loose) };
    const [p, q, h] = key.gz;
    const gz: Triple = [p + 0.3 * loose * Math.sin(t * 0.7), q, h];
    const sl = slope(0);
    // Over a rise in the snow the feet are lifted until the board is clear of it
    const hung = boardIn(sl, LEVEL, { ...board, phi: sway }, spin);
    const low = [-70, -35, 0, 35, 70].map((s) => {
      const at = hung.at(s, 0, rocker(s));
      return (this.mountain.height(x - at.z * mirror * 0.01, z + at.x * 0.01) - y) * 100 - at.y;
    });
    const up = Math.max(0, ...low);
    boot.at = between(boot.at, [boot.at[0], boot.at[1], boot.at[2] + up], 1);
    const { P, b } = posed(sl, LEVEL, { ...key, gz, board: { ...board, phi: sway, h: board.h + up } }, boot);
    const figure = { P: roomy(P, { sl: null, board: b }), b, sl, downX, downZ, mirror } as const;
    return { figure, x, y, z };
  }

  /** The eye of each picture */
  see(camera: PerspectiveCamera, calm: boolean): void {
    const { t } = this;
    const tall = camera.aspect < 0.9;
    const lens = tall ? 66 : 50;
    const { x, y, z } = this.place();
    // Who waits stands before the chair: an upright screen has to hold them both
    const behind = tall ? 0.5 : 1.7;
    if (t < CHAIR.sit || this.missed) {
      // From the side and a little ahead, so that the chair is seen coming from behind
      const u = Math.min(1, t / CHAIR.line);
      this.at.set(x + 5.4, y + 2.1, z + 2.6 + (1 - u) * 1.5);
      this.look.set(x - 0.5, y + 1.15, z - behind);
    } else if (t < CHAIR.over) {
      // Out of the station the eye stays at the rider's side, then swings round behind the chair:
      // the whole rider first, the way ahead after that
      const u = (t - CHAIR.sit) / (CHAIR.over - CHAIR.sit);
      const swing = Math.min(1, Math.max(0, (t - CHAIR.sit - 0.35) / 2.4));
      const e = swing * swing * (3 - 2 * swing);
      const round = AT_SIDE + (BEHIND - AT_SIDE) * e;
      const far = 5.9 + 0.9 * e + 0.5 * u;
      this.at.set(x + Math.sin(round) * far, y + 2.1 + 0.35 * u, z + Math.cos(round) * far);
      this.look.set(x - 0.5 - 1.6 * e, y + 1.15 + 1.2 * e, z - behind + (5.2 + behind) * e);
    } else if (t < CHAIR.top) {
      // Over the shoulder and down: the lines on the snow
      const u = (t - CHAIR.over) / (CHAIR.top - CHAIR.over);
      this.at.set(x + 4.4, y + 3.1, z - 2.6 - 0.9 * u);
      this.look.set(x - 9 - 2 * u, y - 4.4, z + 4.5 + 3 * u);
    } else {
      const u = Math.min(1, (t - CHAIR.top) / (CHAIR.done - CHAIR.top));
      this.at.set(x + 2.6, y + 1.7, z - 6.6 + 0.8 * u);
      this.look.set(x - 0.8, y + 2.2, z + 6);
    }
    const under = this.mountain.height(this.at.x, this.at.z) + 1.4;
    this.at.y = Math.max(this.at.y, under);
    camera.position.copy(this.at);
    if (!calm) camera.position.y += Math.sin(t * 1.3) * 0.03;
    if (Math.abs(camera.fov - lens) > 0.01) {
      camera.fov = lens;
      camera.updateProjectionMatrix();
    }
    camera.lookAt(this.look);
    camera.updateMatrixWorld();
  }
}

/**
 * The way back up. The rider glides to the line, a chair comes from behind, and three quiet
 * pictures follow one another: off the ground, over the lines ridden before, into the summit
 * station. Meanwhile the sun does the hours. Getting on is timing, getting off is holding still.
 */
import type { PerspectiveCamera } from "three";
import { Vector3 } from "three";
import type { Figure } from "../body/present";
import { boardAt, slope } from "../body/board";
import { poseKeys, posed } from "../body/poses";
import type { TimedKey, Triple } from "../body/poses";
import { ride as riding } from "../body/rider";
import { V } from "../body/vec";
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

const SEATED: TimedKey = {
  t: 0,
  board: { p: 0, q: 0, h: 0, turn: 0, phi: 3, th: 4 },
  pel: [-4, -24, 53],
  sc: [-1, -27, 105],
  head: [1, -25, 124],
  hF: [24, 2, 72],
  hR: [20, -46, 66],
  eF: [-0.5, 0.4, -1],
  eR: [-0.5, -0.4, -1],
  kF: [0.3, 1, 0.9],
  kR: [0.3, 1, 0.9],
  gz: [0.35, 1, -0.35],
};
const LOW: TimedKey = { ...SEATED, t: 0, pel: [-4, -30, 54], sc: [2, -18, 104], head: [6, -14, 122] };
const LEAN: TimedKey = {
  ...SEATED,
  t: 1,
  board: { p: 0, q: 0, h: 0, turn: 0, phi: 0, th: 0 },
  sc: [2, -10, 105],
  head: [5, -5, 123],
  gz: [0, 1, -0.1],
};
/** The free boot: beside the board, pointing ahead */
const FREE: { at: Triple; way: Triple } = { at: [20, -14, 12], way: [0.15, 1, 0] };
const PAD: { at: Triple; way: Triple } = { at: [0, -13, 12], way: [0.95, 0.12, 0] };

export type ChairEvent = "seated" | "well" | "off";

export class ChairRide {
  t = 0;
  /** Stands still while a lesson is being looked at */
  hold = false;
  /** Whoever has missed the seat stays where they were, while the chair goes on without them */
  missed: (() => { figure: Figure; x: number; y: number; z: number }) | null = null;
  private pressed = false;
  private readonly from = { x: 0, z: 0, yaw: 0 };
  private readonly at = new Vector3();
  private readonly look = new Vector3();

  constructor(
    private readonly mountain: Mountain,
    private readonly rope: Rope,
    private readonly goofy: boolean,
    /** Where the next run begins */
    private readonly to: { x: number; z: number; yaw: number },
  ) {}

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
    return this.t < CHAIR.sit ? (this.t - CHAIR.sit) * SPEED : this.way * this.rope.length;
  }

  /** The rider: standing on the line, on the chair, gliding off */
  figure(): { figure: Figure; x: number; y: number; z: number } {
    const { t } = this;
    if (this.missed) return this.missed();
    const mirror = this.goofy ? -1 : 1;
    if (t < CHAIR.sit || t >= CHAIR.stand) {
      const up = t >= CHAIR.stand;
      const seat = this.rope.at(up ? 1 : 0, 1);
      const u = up
        ? Math.min(1, (t - CHAIR.stand) / (CHAIR.done - CHAIR.stand))
        : Math.min(1, t / CHAIR.line);
      const e = up ? u * (2 - u) : u * u * (3 - 2 * u);
      const [a, b] = up ? [{ ...seat, yaw: Math.PI }, this.to] : [this.from, { ...seat, yaw: Math.PI }];
      const turn = Math.atan2(Math.sin(b.yaw - a.yaw), Math.cos(b.yaw - a.yaw));
      const x = a.x + (b.x - a.x) * e;
      const z = a.z + (b.z - a.z) * e;
      const yaw = a.yaw + turn * e;
      const sl = slope(0);
      const b0 = boardAt(sl, { a: 0, c: 0, psi: 0, phi: 0 });
      const P = riding(sl, b0, V(0, 1, 0), { w: 0.6, knee: 50, lean: 12, sh: 26, hips: 18, look: 0 });
      const figure = { P, b: b0, sl, downX: Math.sin(yaw), downZ: -Math.cos(yaw), mirror } as const;
      return { figure, x, y: this.mountain.height(x, z), z };
    }
    const grip = this.rope.at(this.way, 1);
    const sway = Math.sin(t * 1.1) * 0.7;
    const rest = Math.min(1, (t - CHAIR.sit) / 0.7);
    const rise = Math.max(0, 1 - (CHAIR.stand - t) / 0.8);
    const keys = rise > 0 ? [SEATED, LEAN] : [LOW, { ...SEATED, t: 1 }];
    const key = poseKeys(keys)(rise > 0 ? rise : rest);
    const boots = rise > 0 ? PAD : FREE;
    const o = { a: 0, c: 0, psi: 0, phi: 0 };
    const { P, b } = posed(slope(0), o, { ...key, board: { ...key.board, phi: sway } }, boots);
    // On the left half of the seat, facing up the hill
    const figure = { P, b, sl: slope(0), downX: 0, downZ: 1, mirror } as const;
    return { figure, x: grip.x + 0.3, y: grip.y - 2.6 - 0.44, z: grip.z };
  }

  /** The eye of each picture */
  see(camera: PerspectiveCamera, calm: boolean): void {
    const { t } = this;
    const tall = camera.aspect < 0.9;
    const lens = tall ? 66 : 50;
    const { x, y, z } = this.figure();
    if (t < CHAIR.sit || this.missed) {
      // From the side and a little ahead, so that the chair is seen coming from behind
      const u = Math.min(1, t / CHAIR.line);
      this.at.set(x + 5.4, y + 2.1, z + 2.6 + (1 - u) * 1.5);
      this.look.set(x - 0.5, y + 1.15, z - 1.7);
    } else if (t < CHAIR.over) {
      // Out of the station the eye stays at the rider's side, then swings round behind the chair:
      // the whole rider first, the way ahead after that
      const u = (t - CHAIR.sit) / (CHAIR.over - CHAIR.sit);
      const swing = Math.min(1, Math.max(0, (t - CHAIR.sit - 0.35) / 2.4));
      const e = swing * swing * (3 - 2 * swing);
      const round = AT_SIDE + (BEHIND - AT_SIDE) * e;
      const far = 5.9 + 0.9 * e + 0.5 * u;
      this.at.set(x + Math.sin(round) * far, y + 2.1 + 0.35 * u, z + Math.cos(round) * far);
      this.look.set(x - 0.5 - 1.6 * e, y + 1.15 + 1.2 * e, z - 1.7 + 6.9 * e);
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

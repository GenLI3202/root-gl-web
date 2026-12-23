/**
 * The ride of the training grounds. The body and the snow are the game's, but the player's hands
 * reach further into them: one hand tips the board from edge to edge and bends the knees, the other
 * turns the head, and the weight follows the eyes. An edge stays as it was set.
 */
import { Ride } from "./ride";
import type { RideOptions, Side } from "./ride";
import type { Mountain } from "./mountain";
import { STEP } from "./tuning";

export interface FineHands {
  /** 1 presses the toe edge, -1 the heel edge */
  toe: number;
  /** 1 stands tall, -1 crouches */
  high: number;
  /** Where the eyes go: -1 left, 1 right */
  look: number;
}

const DEG = Math.PI / 180;
/** Full edge takes so many seconds of pressing, about */
const TIP = 1.25;
/** Across the hill: this much edge stands still, less slips, none lets the nose fall */
export const HOLDS = 0.62;
const FLAT = 0.13;
/** So much of an edge is left on ice */
const ICY = 0.35;
const SLIP = 4.6;
const DRIFT = 4.6;
/** The new edge trips when the nose is still so far from the fall line, at more than a walk */
const EARLY = 32;
const WALK = 1.1;

const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x));
const toward = (from: number, to: number, by: number): number =>
  from < to ? Math.min(to, from + by) : Math.max(to, from - by);

export class Practice extends Ride {
  /** How the board is tipped: 1 full toe edge, -1 full heel edge */
  set = 0;
  /** The board lies across the hill and slips, instead of turning */
  across = true;
  private flat = 0;
  /** A sheet of ice across the ground: metres down it, from where to where */
  sheet: { from: number; to: number } | null = null;

  constructor(mountain: Mountain, options: RideOptions = {}) {
    super(mountain, { ...options, turns: true });
  }

  /** Stands across the hill on the toe or the heel edge */
  stand(x: number, z: number, edge: "toe" | "heel", set = HOLDS): void {
    this.put(x, z, 0);
    this.set = edge === "toe" ? set : -set;
    this.side = this.sideOf(this.set);
    this.edge = this.side * Math.abs(this.set);
    this.yaw = this.downhill + this.side * 90 * DEG;
    this.across = true;
    this.leafing = true;
    this.flat = 0;
    this.vx = 0;
    this.vz = 0;
    this.drift = 0;
    this.keepsFlow();
  }

  /** The nose points down the hill, the base is flat: now the other edge */
  get ripeFine(): boolean {
    return !this.across && Math.abs(this.heading) < 20 * DEG && Math.abs(this.set) < 0.3;
  }

  /** How quickly the nose falls into the fall line by itself, 1 as on the piste */
  lazy = 1;

  /** Standing on that sheet */
  get iced(): boolean {
    const { sheet } = this;
    if (!sheet) return false;
    const { run } = this.mountain.piste(this.x, this.z);
    return run > sheet.from && run < sheet.to;
  }

  private keepsFlow(): void {
    this.events.length = 0;
    this.shake = 0;
    this.safe = 0;
  }

  /** The side an edge turns to: the toe edge is on the right with the left foot in front */
  private sideOf(set: number): Side {
    const right = this.goofy ? set < 0 : set > 0;
    return right ? 1 : -1;
  }

  fine(hands: FineHands): void {
    const dt = STEP;
    this.time += dt;
    this.t += dt;
    this.safe = Math.max(0, this.safe - dt);
    this.shake = Math.max(0, this.shake - dt * 1.7);
    this.count(dt);
    this.crouch = toward(this.crouch, Math.max(0, -hands.high), dt * 5);
    this.tall = toward(this.tall, Math.max(0, hands.high), dt * 5);
    const [bx, bz] = [this.vx, this.vz];
    this.feel();
    if (this.mode === "fall") this.lie(dt);
    else if (this.mode === "rise") this.getUp(dt);
    else {
      this.set = clamp(this.set + (hands.toe * dt) / TIP, -1, 1);
      this.leafing = this.across;
      if (this.across) this.slip(clamp(hands.look, -1, 1), dt);
      else this.turnFine(dt);
    }
    const lying = this.mode === "fall" || this.mode === "rise";
    if (lying) {
      this.across = true;
      const heel = this.tumble === "back";
      this.set = heel ? -HOLDS : HOLDS;
    }
    this.move(dt);
    const k = 1 - Math.exp(-dt / 0.09);
    this.pushX += ((this.vx - bx) / dt - this.pushX) * k;
    this.pushZ += ((this.vz - bz) / dt - this.pushZ) * k;
  }

  private slip(look: number, dt: number): void {
    const bite = Math.min(1, Math.abs(this.set) + 0.12 * this.crouch) * (this.iced ? ICY : 1);
    this.side = this.sideOf(this.set || (this.side === this.heel ? -1 : 1));
    this.drift += (look - this.drift) * (1 - Math.exp(-dt / 0.2));
    const down = SLIP * Math.max(0, 1 - bite / HOLDS);
    const aside = DRIFT * this.drift * Math.max(0, 1 - bite / 0.85);
    const [dx, dz] = [Math.sin(this.downhill), -Math.cos(this.downhill)];
    let fore = this.vx * dx + this.vz * dz;
    let over = this.vx * -dz + this.vz * dx;
    fore = toward(fore, down, (down < fore ? 6.5 : 3) * dt);
    over = toward(over, aside, 5 * dt);
    this.vx = dx * fore - dz * over;
    this.vz = dz * fore + dx * over;
    this.edge = toward(this.edge, this.side * Math.min(1, Math.abs(this.set)), dt * 4);
    const want = this.downhill + this.side * 90 * DEG - this.drift * 17 * DEG;
    const off = Math.atan2(Math.sin(want - this.yaw), Math.cos(want - this.yaw));
    this.yawRate = clamp(off * 6, -3, 3);
    this.yaw += this.yawRate * dt;
    // With no edge left the board does not stay across: the nose begins to fall
    this.flat = Math.abs(this.set) < FLAT ? this.flat + dt : 0;
    if (this.flat > 0.14) {
      this.across = false;
      this.round = 90;
      this.settled = 0;
    }
  }

  private turnFine(dt: number): void {
    const wants = Math.abs(this.set) < FLAT ? 0 : this.sideOf(this.set);
    const edge = wants * Math.abs(this.set);
    this.settled = Math.abs(this.heading) < 10 * DEG ? this.settled + dt : 0;
    if (wants !== 0 && wants !== this.side) {
      const early = this.left(wants);
      if (early > EARLY && this.speed > WALK) {
        this.catchEdge(wants);
        return;
      }
      this.side = wants;
      const verdict = early < 16 && this.settled < 0.7 ? "perfect" : "clean";
      this.flow += 1;
      this.events.push({ kind: "change", verdict, side: wants, flow: this.flow, round: 0 });
    }
    this.edge = toward(this.edge, edge, dt * 5);
    const before = this.yaw;
    this.swingNose(0, dt);
    if (this.lazy < 1 && Math.abs(this.edge) < 0.2) this.yaw = before + (this.yaw - before) * this.lazy;
    this.slide(dt, Math.abs(this.edge));
    const round = (this.side * this.heading) / DEG;
    if (round > 70 && Math.abs(this.edge) > 0.2 && this.speed < 5.5) this.across = true;
  }
}

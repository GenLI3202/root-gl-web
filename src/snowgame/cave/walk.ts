/**
 * Without the board: it flies off, turns over and over, and stands in the snow like a post. One
 * walks to it in heavy boots and pulls it out.
 */
import type { Mountain } from "../sim/mountain";

/** Metres: how far down the hill the board lands, how high it goes; seconds it flies */
export const THROW = { far: 7.5, high: 4.2, seconds: 1.15, turns: 3 } as const;
/** Seconds of the rider's own flight, of sitting there, of getting up */
export const PLOP = { flies: 0.8, high: 1.5, back: 1.4, sits: 1.05, up: 0.7 } as const;
const PACE = 2.7;
/** How far to a side the keys lead away from the straight way, radians */
const ASIDE = 0.6;
const REACHED = 0.85;
/** Seconds the board takes to come out of the snow */
export const PULL = 0.95;

export interface Stuck {
  x: number;
  y: number;
  z: number;
  /** The way it leans */
  yaw: number;
}

/** Where the board comes down: down the hill, and on the piste */
export function landing(mountain: Mountain, x: number, z: number, way: number): Stuck {
  for (const turn of [0.28, -0.28, 0.6, -0.6, 0]) {
    const at = {
      x: x + Math.sin(way + turn) * THROW.far,
      z: z - Math.cos(way + turn) * THROW.far,
    };
    if (mountain.past(at.x, at.z) < -1.5 || turn === 0) {
      return { ...at, y: mountain.height(at.x, at.z), yaw: way + turn };
    }
  }
  return { x, z, y: mountain.height(x, z), yaw: way };
}

export class Walk {
  /** Steps, in turns of both legs, and how quickly one goes now */
  stride = 0;
  pace = 0;
  yaw: number;
  /** Seconds the hands have been on the board */
  pulling = 0;

  constructor(
    private readonly mountain: Mountain,
    public x: number,
    public z: number,
    readonly board: Stuck,
  ) {
    this.yaw = Math.atan2(board.x - x, -(board.z - z));
  }

  get y(): number {
    return this.mountain.height(this.x, this.z);
  }

  get left(): number {
    return Math.hypot(this.board.x - this.x, this.board.z - this.z);
  }

  get done(): boolean {
    return this.pulling >= PULL;
  }

  /**
   * One step of time. `go`: any key or thumb is down; `steer` leads the way to a side. Every way
   * comes nearer to the board, so nobody can get lost
   */
  step(dt: number, go: boolean, steer: number): void {
    const { board } = this;
    if (this.left < REACHED || this.pulling > 0) {
      this.pace = 0;
      this.pulling += dt;
      return;
    }
    const straight = Math.atan2(board.x - this.x, -(board.z - this.z));
    const want = straight + Math.max(-1, Math.min(1, steer)) * ASIDE * Math.min(1, this.left / 4);
    const turn = Math.atan2(Math.sin(want - this.yaw), Math.cos(want - this.yaw));
    this.yaw += turn * (1 - Math.exp(-dt * 9));
    this.pace += ((go ? PACE : 0) - this.pace) * (1 - Math.exp(-dt * 8));
    // Heavy boots: every step stops a little
    const heave = 0.72 + 0.28 * Math.abs(Math.sin(this.stride * Math.PI * 2));
    const by = Math.min(this.pace * heave * dt, Math.max(0, this.left - REACHED * 0.9));
    this.x += Math.sin(this.yaw) * by;
    this.z -= Math.cos(this.yaw) * by;
    this.stride += (this.pace * dt) / 1.25;
  }
}

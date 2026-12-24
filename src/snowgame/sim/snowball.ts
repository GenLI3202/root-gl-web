/**
 * A snowball lies beside the piste at noon. Touched, it sets off and rolls down before the rider,
 * larger with every metre, until it is as tall as a door and bursts: full of coins, the more the
 * larger it was. Ridden into, it bursts at once.
 */
import type { Mountain } from "./mountain";
import { random } from "./noise";
import type { Ride, Tree } from "./ride";
import { away } from "./solids";

export const BALL = {
  /** The run it lies on, where, and how large it is there and at most, metres */
  run: 1,
  piste: "top",
  s: 33,
  d: 6,
  small: 0.34,
  large: 1.65,
  /** Metres it grows per metre rolled */
  grows: 0.0044,
  /** How far ahead of the rider it likes to roll, metres, and how fast it may, m/s */
  ahead: 13,
  slow: 5,
  fast: 20,
  /** Further off than this nobody sees it any more */
  lost: 75,
  /** Coins in the smallest and for every metre of its size */
  coins: [3, 8],
} as const;

export type BallPart = "waits" | "rolls" | "burst";

export class Snowball {
  part: BallPart = "waits";
  x: number;
  y = 0;
  z: number;
  size: number = BALL.small;
  /** Which way it rolls, and radians it has turned */
  yaw = 0;
  turned = 0;
  speed = 0;

  constructor(private readonly mountain: Mountain) {
    const p = mountain.place(BALL.piste, BALL.s, BALL.d);
    this.x = p.x;
    this.z = p.z;
    this.yaw = p.yaw;
    this.settle();
  }

  private settle(): void {
    this.y = this.mountain.height(this.x, this.z) + this.size * 0.92;
  }

  /** Lets it roll; says when it sets off and when it bursts, and whether somebody rode into it */
  step(dt: number, ride: Ride, trees: (x: number, z: number) => readonly Tree[]): "off" | "burst" | null {
    if (this.part === "burst") return null;
    const [dx, dz] = [ride.x - this.x, ride.z - this.z];
    const far = Math.hypot(dx, dz);
    if (this.part === "waits") {
      if (far > this.size + 1.3 || ride.mode === "fall") return null;
      this.part = "rolls";
      this.speed = Math.max(BALL.slow, ride.speed + 3);
      return "off";
    }
    // It keeps to the middle of the piste and before the rider
    const on = this.mountain.piste(this.x, this.z);
    const home = -Math.max(-1, Math.min(1, (on.d - 0.25 * on.half * Math.sin(on.run * 0.045)) / on.half));
    this.yaw += (on.yaw + home * 0.55 - this.yaw) * (1 - Math.exp(-dt * 2.2));
    const lead = dx * -Math.sin(on.yaw) + dz * Math.cos(on.yaw);
    const want = Math.max(BALL.slow, Math.min(BALL.fast, ride.speed + (BALL.ahead - lead) * 0.7));
    this.speed += (want - this.speed) * (1 - Math.exp(-dt * 1.8));
    const by = this.speed * dt;
    this.x += Math.sin(this.yaw) * by;
    this.z -= Math.cos(this.yaw) * by;
    this.turned += by / this.size;
    this.size = Math.min(BALL.large, this.size + by * BALL.grows);
    this.settle();
    const hit = trees(this.x, this.z).some((t) => away(t, this.x, this.z) < this.size * 0.7);
    const met = far < this.size + 0.35 && ride.mode === "ride";
    if (met || hit || this.size >= BALL.large || far > BALL.lost) {
      this.part = "burst";
      return "burst";
    }
    return null;
  }

  /** Where its coins come to lie: fanned out down the hill before whoever rides after it */
  coins(): { x: number; z: number }[] {
    const [least, each] = BALL.coins;
    const next = random(Math.round(this.size * 1000));
    return Array.from({ length: Math.round(least + (this.size - BALL.small) * each) }, (_, i) => {
      const away = 5 + i * 1.5;
      const aside = (next() - 0.5) * Math.min(7, 2 + i * 0.8);
      return {
        x: this.x + Math.sin(this.yaw) * away + Math.cos(this.yaw) * aside,
        z: this.z - Math.cos(this.yaw) * away + Math.sin(this.yaw) * aside,
      };
    });
  }
}

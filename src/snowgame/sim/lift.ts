/** The chairlift's rope: where a grip hangs at any share of the way, and where its towers stand. */
import { LIFT } from "./map";
import type { Mountain } from "./mountain";

export interface Grip {
  x: number;
  y: number;
  z: number;
}

interface Hold {
  /** Share of the way from the lodge, and the height of the rope there */
  u: number;
  y: number;
}

export class Rope {
  readonly length: number;
  readonly towers: { x: number; y: number; z: number }[] = [];
  private readonly holds: Hold[] = [];

  constructor(private readonly mountain: Mountain) {
    const [ax, az] = LIFT.bottom;
    const [bx, bz] = LIFT.top;
    this.length = Math.hypot(bx - ax, bz - az);
    this.holds.push({ u: 0, y: this.low(0) });
    for (const z of LIFT.towers) {
      const u = (z - az) / (bz - az);
      const x = ax + (bx - ax) * u;
      const y = mountain.height(x, z);
      this.towers.push({ x, y, z });
      this.holds.push({ u, y: y + LIFT.high });
    }
    this.holds.push({ u: 1, y: this.low(1) });
  }

  /** At both stations the rope comes down to where one can sit down */
  private low(u: number): number {
    const [ax, az] = LIFT.bottom;
    const [bx, bz] = LIFT.top;
    return this.mountain.height(ax + (bx - ax) * u + LIFT.wide, az + (bz - az) * u) + LIFT.low;
  }

  /** `u` from the lodge (0) to the summit (1); `side` 1 is the way up, -1 the way down */
  at(u: number, side: 1 | -1): Grip {
    const [ax, az] = LIFT.bottom;
    const [bx, bz] = LIFT.top;
    const f = Math.min(1, Math.max(0, u));
    let i = 0;
    while (i < this.holds.length - 2 && f > this.holds[i + 1].u) i++;
    const [a, b] = [this.holds[i], this.holds[i + 1]];
    const v = (f - a.u) / (b.u - a.u);
    // It hangs through between two towers, more in a long span
    const span = (b.u - a.u) * this.length;
    const sag = LIFT.sag * (span / 58) ** 2 * 4 * v * (1 - v);
    const x = ax + (bx - ax) * u + side * LIFT.wide;
    const z = az + (bz - az) * u;
    // Near a station the snow may bulge up under the seats: the rope passes over it
    const end = Math.min(f, 1 - f) * this.length;
    const least = this.mountain.height(x, z) + LIFT.low + Math.min(LIFT.clear, end * 0.05);
    return { x, y: Math.max(a.y + (b.y - a.y) * v - sag, least), z };
  }
}

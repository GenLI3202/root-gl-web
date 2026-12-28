/**
 * The flags along the edges of the pistes. Whoever meets one is not stopped: the pole tips over
 * with the board, whips back once the board is past it, and stands still again within a second.
 * Only poles at the rider's side are looked at, and nothing is kept of those that stand upright.
 */
import { PISTES } from "./map";
import type { Mountain } from "./mountain";
import type { Ride } from "./ride";
import { STEP } from "./tuning";

export interface Pole {
  x: number;
  y: number;
  z: number;
  /** Which way the cloth points */
  yaw: number;
  /** Every other flag is of the second colour */
  other: boolean;
}

/** How far a pole leans, and which way: along x and z, radians */
export interface Bend {
  x: number;
  z: number;
  /** 1 … 0: it is looked at, although it stands between the eye and the rider */
  seen: number;
}

/** Metres between two flags on one side of a piste, and beyond its edge; the most there can be */
const FLAGS = { every: 26, aside: 0.6, most: 190 } as const;
/** Half a board, and how far beside its middle line a pole is met */
const BOARD = { half: 0.75, wide: 0.4 } as const;
/** How high above the snow one flies over the top of it, metres */
const TOP = 1.5;
/** How far it leans at most, and how quickly it goes down, radians and a second */
const LEAN = { most: 1.25, quick: 17 } as const;
/** From so far before the middle of the body to so far behind it the pole goes down, metres; it
 *  comes free where its tip slips out from under the board */
const UNDER = { from: -0.8, to: 0.35, free: 1.45 } as const;
/** Seconds of one swing to and fro, how soon it dies away, and when it stands still again */
const SWING = { to: 0.62, dies: 0.22, fades: 0.55, still: 0.9 } as const;
/** Without swinging, only back */
const BACK = 0.6;
/** Seconds after which one that stands again makes way for the eye like all the others */
const FADES = 0.6;
const ROW = 8;

const smooth = (lo: number, hi: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - lo) / (hi - lo)));
  return t * t * (3 - 2 * t);
};

/** Where they stand: on both sides of every groomed piste */
export function polesOf(mountain: Mountain): Pole[] {
  const all: Pole[] = [];
  for (const spec of PISTES) {
    const line = mountain.lines.find((l) => l.spec === spec);
    if (!line || spec.snow === "fresh") continue;
    for (let s = FLAGS.every / 2; s < line.length; s += FLAGS.every) {
      for (const side of [-1, 1]) {
        const half = line.half[Math.round((s / line.length) * (line.n - 1))];
        const { x, z, yaw } = mountain.place(spec.id, s, side * (half + FLAGS.aside));
        // None in the middle of the snow where two pistes part or meet
        if (mountain.past(x, z) < 0.1) continue;
        const turn = side > 0 ? -yaw : Math.PI - yaw;
        all.push({ x, y: mountain.height(x, z) - 0.1, z, yaw: turn, other: all.length % 2 === 1 });
      }
    }
  }
  return all.slice(0, FLAGS.most);
}

/** What is left of the lean so many seconds after the pole came free, 1 … 0 */
export function swing(t: number, calm: boolean): number {
  if (calm) return 1 - smooth(0, BACK, t);
  if (t >= SWING.still) return 0;
  const fades = 1 - smooth(SWING.fades, SWING.still, t);
  return Math.cos((2 * Math.PI * t) / SWING.to) * Math.exp(-t / SWING.dies) * fades;
}

interface Tipped extends Bend {
  /** The lean it came free with, and the seconds since then; null: still under the board */
  free: { x: number; z: number; t: number } | null;
  /** Which way it is pushed */
  way: { x: number; z: number };
}

export class Poles {
  /** The poles that do not stand upright, by their place in `all` */
  readonly bent = new Map<number, Tipped>();
  private readonly rows = new Map<number, number[]>();

  constructor(
    readonly all: readonly Pole[],
    /** Less motion: a pole dips and comes back, without swinging */
    private readonly calm: boolean,
  ) {
    all.forEach(({ z }, i) => {
      const row = Math.floor(z / ROW);
      this.rows.set(row, [...(this.rows.get(row) ?? []), i]);
    });
  }

  /** All upright again, at once: the picture jumps to another place */
  rest(): void {
    this.bent.clear();
  }

  /** After every step of the ride, or without anybody on the snow; says how many have just been met */
  step(ride: Ride | null): number {
    let met = 0;
    const row = ride && Math.floor(ride.z / ROW);
    for (const near of row === null ? [] : [row - 1, row, row + 1]) {
      for (const i of this.rows.get(near) ?? []) {
        if (!ride || this.bent.has(i) || !this.meets(ride, this.all[i])) continue;
        this.bent.set(i, { x: 0, z: 0, seen: 1, free: null, way: { x: 0, z: 0 } });
        met += 1;
      }
    }
    for (const [i, tipped] of this.bent) if (this.move(ride, this.all[i], tipped)) this.bent.delete(i);
    return met;
  }

  /** The board or whoever stands on it touches a pole */
  private meets(ride: Ride, pole: Pole): boolean {
    const [dx, dz] = [pole.x - ride.x, pole.z - ride.z];
    if (Math.abs(dx) > 1.3 || Math.abs(dz) > 1.3 || ride.y - pole.y > TOP) return false;
    const [nx, nz] = [Math.sin(ride.yaw), -Math.cos(ride.yaw)];
    const along = Math.min(BOARD.half, Math.max(-BOARD.half, dx * nx + dz * nz));
    return Math.hypot(dx - nx * along, dz - nz * along) < BOARD.wide;
  }

  /** One step of a pole that is on its way down or back; true once nothing more happens to it */
  private move(ride: Ride | null, pole: Pole, tipped: Tipped): boolean {
    // On its way back it can be met once more
    if (ride && tipped.free && this.meets(ride, pole)) [tipped.free, tipped.seen] = [null, 1];
    if (ride && !tipped.free) {
      const [rx, rz] = [ride.x - pole.x, ride.z - pole.z];
      const { speed } = ride;
      const { way } = tipped;
      if (speed > 0.3 || (way.x === 0 && way.z === 0)) {
        // The way one rides, and out to the side of somebody who only brushes past
        const [vx, vz] = speed > 0.3 ? [ride.vx / speed, ride.vz / speed] : [Math.sin(ride.yaw), -Math.cos(ride.yaw)];
        const aside = rx * -vz + rz * vx;
        const [x, z] = [vx + vz * aside, vz - vx * aside];
        const long = Math.hypot(x, z);
        [way.x, way.z] = [x / long, z / long];
      }
      const past = rx * way.x + rz * way.z;
      const aside = Math.abs(rx * -way.z + rz * way.x);
      const held = past > -BOARD.half - BOARD.wide - 0.1 && past < UNDER.free && aside < BOARD.half + BOARD.wide;
      if (held && ride.y - pole.y <= TOP) {
        const lean = LEAN.most * smooth(UNDER.from, UNDER.to, past);
        const [dx, dz] = [way.x * lean - tipped.x, way.z * lean - tipped.z];
        const far = Math.hypot(dx, dz);
        const share = far > LEAN.quick * STEP ? (LEAN.quick * STEP) / far : 1;
        tipped.x += dx * share;
        tipped.z += dz * share;
        return false;
      }
    }
    tipped.free ??= { x: tipped.x, z: tipped.z, t: 0 };
    const { free } = tipped;
    free.t += STEP;
    const left = swing(free.t, this.calm);
    [tipped.x, tipped.z] = [free.x * left, free.z * left];
    const still = this.calm ? BACK : SWING.still;
    tipped.seen = 1 - smooth(still, still + FADES, free.t);
    return free.t >= still + FADES;
  }
}

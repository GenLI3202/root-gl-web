/**
 * One's own last day, kept in this browser: ten places a second for every run, small enough to
 * store, exact enough to ride against. Counts and rules only, no picture.
 */
import type { Mountain } from "./mountain";
import { RUNS } from "./prints";
import { wrap } from "./ride";
import type { Mode, Ride, Tumble } from "./ride";
import type { Stance } from "./riding";

/** Places kept in a second */
export const RATE = 10;
/** Whole numbers for one place: x, z, height over the snow, yaw, edge, how one stands, drift, the rest */
const WIDTH = 8;
/** Seconds of one run at most */
const LONGEST = 200;
/** Between two places further apart than this, metres, somebody was carried off, not riding */
const TORN = 5;
const MODES: readonly Mode[] = ["ride", "air", "fall", "rise"];
/** What a whole number of each kind is worth: 2 cm, 1 cm, … */
const UNIT = { x: 0.02, lift: 0.01, yaw: 0.0002, edge: 0.001, drift: 0.001, t: 0.02 } as const;

export interface Moment {
  x: number;
  z: number;
  lift: number;
  yaw: number;
  edge: number;
  /** How deep the edge cuts, how far the board is across, how low one is */
  stands: readonly [cut: number, across: number, low: number];
  drift: number;
  mode: Mode;
  /** Seconds in this mode */
  t: number;
  /** Which way one fell */
  tumble: Tumble;
  /** With the right foot in front */
  goofy: boolean;
}

const whole = (x: number): number => Math.max(-32767, Math.min(32767, Math.round(x)));

/** Three shares in one number, each in twentieths */
const PARTS = 21;
const packed = (stance: Stance | null): number =>
  stance ? [stance.cut, stance.across, stance.low].reduce((sum, u, i) => sum + Math.round(u * (PARTS - 1)) * PARTS ** i, 0) : 0;
const unpacked = (sum: number): [number, number, number] => {
  const part = (i: number): number => (Math.floor(sum / PARTS ** i) % PARTS) / (PARTS - 1);
  return [part(0), part(1), part(2)];
};

/** One run */
export class Track {
  /** Seconds from the start to the lodge; null if one never got there */
  seconds: number | null = null;

  constructor(readonly data: number[] = []) {}

  get count(): number {
    return this.data.length / WIDTH;
  }

  add(ride: Ride, mountain: Mountain): void {
    if (this.count > LONGEST * RATE) return;
    const flags =
      MODES.indexOf(ride.mode) +
      (ride.goofy ? 8 : 0) +
      (ride.tumble === "front" ? 16 : 0);
    const t = Math.min(100, whole(ride.t / UNIT.t));
    this.data.push(
      whole(ride.x / UNIT.x),
      whole(ride.z / UNIT.x),
      whole((ride.y - mountain.height(ride.x, ride.z)) / UNIT.lift),
      whole(wrap(ride.yaw) / UNIT.yaw),
      whole(ride.edge / UNIT.edge),
      packed(ride.stance),
      whole(ride.drift / UNIT.drift),
      flags + t * 32,
    );
  }

  /** Forgets everything after so many seconds */
  cut(seconds: number): void {
    this.data.length = Math.min(this.data.length, Math.ceil(seconds * RATE) * WIDTH);
  }

  private place(i: number): Moment {
    const at = Math.min(this.count - 1, Math.max(0, i)) * WIDTH;
    const [x, z, lift, yaw, edge, stands, drift, rest] = this.data.slice(at, at + WIDTH);
    return {
      x: x * UNIT.x,
      z: z * UNIT.x,
      lift: lift * UNIT.lift,
      yaw: yaw * UNIT.yaw,
      edge: edge * UNIT.edge,
      stands: unpacked(stands),
      drift: drift * UNIT.drift,
      mode: MODES[rest & 3],
      t: (rest >> 5) * UNIT.t,
      tumble: rest & 16 ? "front" : "back",
      goofy: (rest & 8) > 0,
    };
  }

  /** Where one was so many seconds after the start; null before it and after the end */
  at(seconds: number): Moment | null {
    const f = seconds * RATE;
    if (f < 0 || f > this.count - 1) return null;
    const i = Math.floor(f);
    const u = f - i;
    const [a, b] = [this.place(i), this.place(i + 1)];
    if (Math.hypot(b.x - a.x, b.z - a.z) > TORN) return u < 0.5 ? a : b;
    const mix = (p: number, q: number): number => p + (q - p) * u;
    return {
      ...a,
      x: mix(a.x, b.x),
      z: mix(a.z, b.z),
      lift: mix(a.lift, b.lift),
      yaw: a.yaw + wrap(b.yaw - a.yaw) * u,
      edge: mix(a.edge, b.edge),
      stands: [mix(a.stands[0], b.stands[0]), mix(a.stands[1], b.stands[1]), mix(a.stands[2], b.stands[2])],
      drift: mix(a.drift, b.drift),
      t: a.t + u / RATE,
    };
  }

  /** How fast one was, and how the snow pushed: metres per second along x and z, and its change */
  motion(seconds: number): { vx: number; vz: number; ax: number; az: number } {
    const step = 1 / RATE;
    const [a, b, c] = [-step, 0, step].map((d) => this.at(seconds + d));
    const speed = (p: Moment | null, q: Moment | null): [number, number] => {
      if (!p || !q || Math.hypot(q.x - p.x, q.z - p.z) > TORN) return [0, 0];
      return [(q.x - p.x) / step, (q.z - p.z) / step];
    };
    const [before, after] = [speed(a, b), speed(b, c)];
    const [vx, vz] = [(before[0] + after[0]) / 2, (before[1] + after[1]) / 2];
    return { vx, vz, ax: (after[0] - before[0]) / step, az: (after[1] - before[1]) / step };
  }
}

export const GHOST_KEY = "snow-ghost";

/** The last day as it is stored */
export interface GhostBook {
  on: boolean;
  runs: (Track | null)[];
}

export const emptyGhost = (): GhostBook => ({ on: true, runs: Array.from({ length: RUNS }, () => null) });

export function writeGhost({ on, runs }: GhostBook): string {
  const text = (data: readonly number[]): string => {
    const bytes = new Uint8Array(Int16Array.from(data).buffer);
    let raw = "";
    for (const byte of bytes) raw += String.fromCharCode(byte);
    return btoa(raw);
  };
  return JSON.stringify({ v: 2, on, runs: runs.map((r) => r && { s: r.seconds, d: text(r.data) }) });
}

/** Reads what was stored; anything that is not a day counts as none, and so does a day ridden with the
 *  keys there were before: that is another game to ride against */
export function readGhost(raw: string | null): GhostBook {
  const book = emptyGhost();
  if (!raw) return book;
  try {
    const value = JSON.parse(raw) as { v?: unknown; on?: unknown; runs?: unknown } | null;
    if (value) book.on = value.on !== false;
    if (value?.v !== 2 || !Array.isArray(value.runs)) return book;
    value.runs.slice(0, RUNS).forEach((run: { s?: unknown; d?: unknown } | null, i) => {
      if (typeof run?.d !== "string") return;
      const bytes = Uint8Array.from(atob(run.d), (c) => c.charCodeAt(0));
      if (bytes.length < 2 * WIDTH || bytes.length % (2 * WIDTH)) return;
      const track = new Track([...new Int16Array(bytes.buffer)]);
      track.seconds = typeof run.s === "number" && run.s > 0 ? run.s : null;
      book.runs[i] = track;
    });
    return book;
  } catch {
    return emptyGhost();
  }
}

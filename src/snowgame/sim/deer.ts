/**
 * The white stag. On some evenings it stands before the dark wood below the summit, looks at the
 * rider, and crosses the piste right in front of them in one leap. Whoever rides after it finds
 * the way that no sign shows, and at the end of it the stag, looking back. Nobody can reach it, or
 * harm it.
 */
import { GAIT, LEG_ORDER, STAG, hoof } from "../body/stag";
import { GAPS } from "./map";
import type { Mountain } from "./mountain";
import { wrap } from "./ride";

export const DEER = {
  /** The run it may come on: dusk */
  run: 2,
  /** Somebody who has never seen it meets it on their first evening, later one evening in three */
  again: 1 / 3,
  /** It lifts its head when the rider is this near, metres, and looks for so many seconds */
  shy: 31,
  sees: 1,
  /** The leap: metres before the rider, metres long and high, seconds of the ride it takes, and how
   *  slowly time goes meanwhile */
  before: 8,
  long: 11.5,
  high: 1.5,
  leaps: 0.6,
  /** How far its legs fly apart in it: as in a stride so many metres long */
  stretched: 9.5,
  slow: 0.5,
  /** And how slowly while one rides past it on the lookout */
  lingers: 0.65,
  /** Then it keeps so far ahead of the rider, metres; at the end so many seconds, to be there first */
  ahead: 11.5,
  /** On an upright screen everything looks smaller, there it keeps nearer */
  upright: 9.5,
  first: 2.1,
  fast: 25,
  /** Nobody comes after it: how fast it goes, and how far behind means nobody */
  alone: 13,
  lost: 62,
  /** One stride: metres at rest and per m/s */
  bound: [3.4, 0.27],
  /** Over the bank between the wide piste and the wood */
  bank: 1.3,
  /** The rider has found its way when they are this far down it, metres */
  found: 26,
  /** On the lookout it stays this long at least, seconds, then goes into the wood */
  stays: 2.2,
  leaves: 1.1,
} as const;

/** Where it is first seen, before the first trees on the left */
const MEETING = { x: -15.2, z: -31, yaw: 1.2 } as const;
/** Down along the right edge of the wide piste, where the wood throws its shade: x, z */
const SHADE: readonly (readonly [number, number])[] = [
  [12.5, -47],
  [21, -64],
  [31, -84],
  [39, -103],
  [46.5, -119],
  [54.5, -134],
  [66, -147],
];
/** Where it stands in the end and looks back: beside the hidden way, high over the mid station */
const [LOOK_S, LOOK_D] = GAPS.lookout;
/** Metres beside the rider's line, and beside its own way at most */
const SIDE = { off: 4.4, most: 3.4 } as const;
/** With less motion: how near one may come before it fades, and seconds that takes */
const STILL = { near: 24, fades: 1.6, appears: 45 } as const;

export type DeerPart = "stands" | "sees" | "off" | "leaps" | "runs" | "looks" | "leaves" | "gone";

/** Whoever is out on the snow with it */
export interface Rider {
  x: number;
  z: number;
  vx?: number;
  vz?: number;
}

/** Where a hoof came down: `beat` for the first of a pair, which is the one that is heard */
export interface Landing {
  x: number;
  z: number;
  yaw: number;
  beat: boolean;
  hidden: boolean;
}

const near = (from: number, to: number, share: number): number => from + (to - from) * share;

export class Deer {
  part: DeerPart = "stands";
  x: number = MEETING.x;
  y = 0;
  z: number = MEETING.z;
  yaw: number = MEETING.yaw;
  speed = 0;
  /** Metres run on its way, strides made, metres in one of them */
  metres = 0;
  stride = 0;
  bound: number = DEER.bound[0];
  /** How much of a gallop there is in its legs, 0 standing … 1 */
  gallop = 0;
  /** Metres over the snow, and how far its nose points up besides, radians */
  lift = 0;
  pitch = 0;
  /** Which way it looks, against its own body: positive to the right */
  gaze = -0.5;
  /** How far it has faded, 0 … 1 */
  gone = 0;
  /** How fast time goes while it is seen: 1, less in the leap */
  pace = 1;
  /** Seconds in this part */
  t = 0;
  /** Metres it keeps ahead */
  ahead: number = DEER.ahead;
  /** Somebody has come after it onto the hidden way */
  followed = false;
  /** Where its feet came down since the last step */
  readonly landed: Landing[] = [];
  private way: { x: number; z: number; s: number }[] = [];
  private length = 0;
  /** Metres of the way before the hidden part, and where the leap over the piste begins and ends */
  hidden = 0;
  private jump = { from: 0, to: 0, stride: 0 };
  private aside = 0;
  /** Which way the track goes here: its body turns that way, but not at once */
  private heading: number = MEETING.yaw;
  private readonly lie = { y: 0, gx: 0, gz: 0 };
  private side = 1;
  /** The places it stands at when nothing may move: the wood, the bank, the lookout */
  private spot = 0;

  constructor(
    private readonly mountain: Mountain,
    /** Less motion: it only ever stands, and fades */
    private readonly calm = false,
  ) {
    this.plan([MEETING.x, MEETING.z], [-3, -29], [8.5, -32]);
    this.y = mountain.height(this.x, this.z);
    this.yaw = this.level(MEETING.yaw);
  }

  /** The way from where it stands: over the piste between two places, through the shade, the wood */
  private plan(from: readonly [number, number], a: readonly [number, number], b: readonly [number, number]): void {
    const { mountain } = this;
    const points: [number, number][] = [[...from], [...a], [...b], ...SHADE.map(([x, z]): [number, number] => [x, z])];
    for (let s = 12; s <= LOOK_S - 14; s += 12) {
      const p = mountain.place("glade", s, 1.9 + 0.9 * Math.sin(s * 0.05));
      points.push([p.x, p.z]);
    }
    const end = mountain.place("glade", LOOK_S, LOOK_D);
    points.push([end.x, end.z]);
    this.way = [];
    this.lay(points);
    this.length = this.way[this.way.length - 1].s;
    this.hidden = this.nearest(66, -147).s;
    this.jump = { ...this.jump, from: this.nearest(...a).s, to: this.nearest(...b).s };
  }

  /** A smooth way through the points, a cut every half metre or so */
  private lay(points: readonly (readonly [number, number])[]): void {
    let s = 0;
    for (let i = 0; i + 1 < points.length; i++) {
      const at = (k: number): readonly [number, number] => points[Math.min(points.length - 1, Math.max(0, k))];
      const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      const cuts = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 0.5);
      for (let k = i ? 1 : 0; k <= cuts; k++) {
        const u = k / cuts;
        const [x, z] = [0, 1].map(
          (n) =>
            0.5 *
            (2 * b[n] +
              (c[n] - a[n]) * u +
              (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * u * u +
              (3 * b[n] - a[n] - 3 * c[n] + d[n]) * u ** 3),
        );
        const last = this.way[this.way.length - 1];
        if (last) s += Math.hypot(x - last.x, z - last.z);
        this.way.push({ x, z, s });
      }
    }
  }

  /** The metre of its way nearest to a place, and how far off that is */
  private nearest(x: number, z: number): { s: number; far: number } {
    let best = { s: 0, far: Infinity };
    for (const p of this.way) {
      const far = Math.hypot(p.x - x, p.z - z);
      if (far < best.far) best = { s: p.s, far };
    }
    return best;
  }

  private set(metres: number): void {
    const { way } = this;
    let i = 0;
    while (i < way.length - 2 && way[i + 1].s < metres) i++;
    const [a, b] = [way[i], way[i + 1]];
    const u = Math.min(1, Math.max(0, (metres - a.s) / (b.s - a.s || 1)));
    const long = Math.hypot(b.x - a.x, b.z - a.z) || 1;
    this.x = near(a.x, b.x, u) - ((b.z - a.z) / long) * this.aside;
    this.z = near(a.z, b.z, u) + ((b.x - a.x) / long) * this.aside;
    this.y = this.mountain.height(this.x, this.z);
    this.heading = Math.atan2(b.x - a.x, -(b.z - a.z));
  }

  /** Standing it turns so far that it does not look up or down the slope */
  private level(yaw: number): number {
    const { gx, gz } = this.mountain.ground(this.x, this.z, this.lie);
    const along = Math.atan2(gz, gx);
    const off = [along, along + Math.PI].map((a) => wrap(a - yaw));
    const least = Math.abs(off[0]) < Math.abs(off[1]) ? off[0] : off[1];
    return yaw + Math.max(-0.8, Math.min(0.8, least));
  }

  private turnTo(part: DeerPart): void {
    this.part = part;
    this.t = 0;
  }

  private look(want: number, dt: number, rate = 4): void {
    const most = Math.max(-1.75, Math.min(1.75, want));
    this.gaze += (most - this.gaze) * (1 - Math.exp(-dt * rate));
  }

  step(dt: number, rider: Rider): void {
    this.landed.length = 0;
    this.t += dt;
    if (["off", "leaps", "runs"].includes(this.part)) {
      this.yaw += wrap(this.heading - this.yaw) * (1 - Math.exp(-dt * 14));
    }
    const far = Math.hypot(rider.x - this.x, rider.z - this.z);
    const toRider = wrap(Math.atan2(rider.x - this.x, -(rider.z - this.z)) - this.yaw);
    if (this.calm) {
      this.still(dt, rider, far, toRider);
      return;
    }
    const slow = this.part === "leaps" ? DEER.slow : this.part === "looks" && far < 24 && rider.z > this.z ? DEER.lingers : 1;
    this.pace += (slow - this.pace) * (1 - Math.exp(-dt * 22));
    switch (this.part) {
      case "stands":
        if (far < DEER.shy || rider.z < this.z + 14) this.turnTo("sees");
        return;
      case "sees":
        this.look(toRider, dt, 7);
        if (this.t > DEER.sees) this.setOff(rider);
        return;
      case "off":
        this.runUp(dt);
        return;
      case "leaps":
        this.leap(dt);
        return;
      case "runs":
        this.run(dt, rider);
        return;
      case "looks":
        this.rest(dt, toRider);
        if (this.t > DEER.stays && (rider.z < this.z - 12 || this.t > 9)) this.turnTo("leaves");
        return;
      case "leaves":
        this.leave(dt);
    }
  }

  // ── the first sight of it ──

  /** So that the middle of the leap lies right before the rider, wherever they have got to */
  private setOff({ x, z, vx = 0, vz = 0 }: Rider): void {
    const run = Math.max(5, Math.hypot(x - DEER.long / 2 - this.x, 2));
    const until = run / 13 + 0.12 + DEER.leaps / 2;
    const [cx, cz] = [x + vx * until, z + vz * until * 1.08 - DEER.before];
    const half = DEER.long / 2;
    const a: [number, number] = [Math.max(this.x + 5, cx - half), cz + 0.9];
    this.plan([this.x, this.z], a, [a[0] + DEER.long, cz - 1.5]);
    // The last hind feet of the run-up come down where the leap begins
    const strides = Math.max(1, Math.round(this.jump.from / 6.5)) + 0.16;
    this.jump.stride = strides;
    this.bound = this.jump.from / strides;
    this.stride = 0;
    this.turnTo("off");
  }

  private runUp(dt: number): void {
    this.speed = Math.min(15, this.speed + 46 * dt);
    this.gallop = Math.min(1, this.gallop + dt * 6);
    this.look(0, dt, 9);
    this.advance(this.speed * dt);
    if (this.metres >= this.jump.from) this.turnTo("leaps");
  }

  /** One long flight, stretched out over the whole piste */
  private leap(dt: number): void {
    const { from, to, stride } = this.jump;
    this.bound += (DEER.stretched - this.bound) * (1 - Math.exp(-dt * 20));
    this.speed = (to - from) / DEER.leaps;
    this.metres = Math.min(to, this.metres + this.speed * dt);
    this.set(this.metres);
    const u = (this.metres - from) / (to - from);
    const before = this.stride;
    // From the push of the hind legs to the landing of the first forefoot
    this.stride = stride + (1 + GAIT.lands[1] - 0.16 - 1) * u;
    this.lift = DEER.high * 4 * u * (1 - u);
    this.pitch = 0.24 * Math.cos(Math.PI * u) * Math.min(1, 6 * u, 6 * (1 - u));
    this.tread(before);
    if (this.metres < to) return;
    this.speed = 14;
    this.bound = DEER.bound[0] + DEER.bound[1] * this.speed;
    [this.lift, this.pitch] = [0, 0];
    this.turnTo("runs");
  }

  // ── on its way ──

  /** So many metres on, and the legs with them */
  private advance(metres: number): void {
    this.metres = Math.min(this.length, this.metres + metres);
    this.set(this.metres);
    const before = this.stride;
    this.stride += metres / this.bound;
    this.tread(before);
  }

  /** Every hoof that has come down since then leaves its print */
  private tread(before: number): void {
    if (this.gallop < 0.4) return;
    const [sin, cos] = [Math.sin(this.yaw), -Math.cos(this.yaw)];
    LEG_ORDER.forEach(({ side }, leg) => {
      const lands = GAIT.lands[leg];
      if (Math.floor(this.stride - lands) === Math.floor(before - lands)) return;
      const ahead = hoof(leg, lands, this.bound / STAG).x * STAG;
      const right = side * 0.1 * STAG;
      this.landed.push({
        x: this.x + sin * ahead - cos * right,
        z: this.z + cos * ahead + sin * right,
        yaw: this.yaw,
        beat: leg === 1 || leg === 2,
        hidden: this.metres > this.hidden + 6 && this.metres < this.length - 16,
      });
    });
  }

  /** Keeps to one side of the rider's own line, but through the gap in the trees it goes straight */
  private dodge(dt: number, rider: Rider, behind: number | null): void {
    let want = 0;
    if (behind !== null) {
      const i = Math.min(this.way.length - 2, this.way.findIndex((p) => p.s >= behind));
      const [a, b] = [this.way[Math.max(0, i)], this.way[Math.max(0, i) + 1]];
      const long = Math.hypot(b.x - a.x, b.z - a.z) || 1;
      const off = ((rider.z - a.z) * (b.x - a.x) - (rider.x - a.x) * (b.z - a.z)) / long;
      if (Math.abs(off + this.side * SIDE.off) > SIDE.most + 1) this.side = -Math.sign(off) || 1;
      want = Math.max(-SIDE.most, Math.min(SIDE.most, off + this.side * SIDE.off));
    }
    const gap = Math.min(1, Math.abs(this.metres - this.hidden + 4) / 16);
    const end = Math.min(1, (this.length - this.metres) / 14);
    this.aside += (want * gap * end - this.aside) * (1 - Math.exp(-dt * 1.6));
  }

  private run(dt: number, rider: Rider): void {
    const { s: behind, far } = this.nearest(rider.x, rider.z);
    const gap = this.metres - behind;
    const after = far < 26 && gap < DEER.lost;
    if (after && far < 8 && behind > this.hidden + DEER.found) this.followed = true;
    // Whoever falls is waited for: it goes as they go, a little quicker where they come near
    const pace = Math.hypot(rider.vx ?? 8, rider.vz ?? 8);
    const last = Math.min(1, Math.max(0, (this.metres - this.length + 80) / 30));
    const early = Math.min(34, Math.max(20, 5 + DEER.first * pace));
    const ahead = near(this.ahead, early, last * last * (3 - 2 * last));
    const want = after ? Math.min(DEER.fast, Math.max(0, pace + (ahead - gap) * 1.1)) : DEER.alone;
    this.speed += (want - this.speed) * (1 - Math.exp(-dt * 4));
    const legs = Math.min(1, Math.max(0, (this.speed - 1) / 4));
    this.gallop += Math.max(-dt * 2.6, Math.min(dt * 3, legs - this.gallop));
    const back = wrap(Math.atan2(rider.x - this.x, -(rider.z - this.z)) - this.yaw);
    this.look(this.speed < 3 ? back : 0, dt);
    this.dodge(dt, rider, after ? behind : null);
    const bound = DEER.bound[0] + DEER.bound[1] * this.speed;
    this.bound += (bound - this.bound) * (1 - Math.exp(-dt * 3));
    this.advance(this.speed * dt);
    const bank = Math.exp(-(((this.metres - this.hidden + 8) / 4.5) ** 2));
    this.lift = this.gallop * DEER.bank * bank;
    if (this.metres >= this.length - 0.01) this.turnTo(after ? "looks" : "gone");
    else if (!after && this.metres > this.hidden + 40) this.turnTo("gone");
  }

  /** On the lookout: broadside to whoever comes, the head turned back to them */
  private rest(dt: number, toRider: number): void {
    this.speed = 0;
    this.gallop = Math.max(0, this.gallop - dt * 3.4);
    this.lift *= Math.exp(-dt * 8);
    this.yaw += wrap(this.level(-2.05) - this.yaw) * (1 - Math.exp(-dt * 3));
    this.look(toRider, dt, 5);
  }

  /** Away from the way, up into the wood, and there the snow and the stag are one */
  private leave(dt: number): void {
    this.look(0, dt, 6);
    this.yaw += wrap(1.9 - this.yaw) * (1 - Math.exp(-dt * 5));
    this.speed = Math.min(8, this.speed + 12 * dt);
    this.gallop = Math.min(1, this.gallop + dt * 3);
    this.x += Math.sin(this.yaw) * this.speed * dt;
    this.z -= Math.cos(this.yaw) * this.speed * dt;
    this.y = this.mountain.height(this.x, this.z);
    this.bound = DEER.bound[0] + DEER.bound[1] * this.speed;
    this.stride += (this.speed * dt) / this.bound;
    this.gone = Math.min(1, Math.max(0, this.t / DEER.leaves - 0.25) / 0.75);
    if (this.gone >= 1) this.turnTo("gone");
  }

  // ── with less motion ──

  /** It stands, looks, and fades as one comes near; then it stands where the way goes on */
  private still(dt: number, rider: Rider, far: number, toRider: number): void {
    if (this.part === "gone") return;
    this.look(toRider, dt, 2.5);
    if (this.part !== "leaves") {
      this.gone = Math.max(0, this.gone - dt / STILL.fades);
      const { s, far: beside } = this.nearest(rider.x, rider.z);
      if (this.spot === 2 && beside < 9 && s > this.hidden + DEER.found) this.followed = true;
      if (far < STILL.near || rider.z < this.z - 2) this.turnTo("leaves");
      return;
    }
    this.gone = Math.min(1, this.gone + dt / STILL.fades);
    if (this.gone < 1) return;
    const at = [this.hidden - 9, this.length][this.spot];
    if (at === undefined || rider.z < -345) {
      this.turnTo("gone");
      return;
    }
    if (Math.hypot(rider.x - this.x, rider.z - this.z) > STILL.appears * 3) return;
    this.spot += 1;
    this.aside = 0;
    this.set(at);
    this.yaw = this.level(this.spot === 1 ? 0.9 : -2.05);
    this.turnTo("stands");
  }
}

/** Whether it comes this evening: `met` counts the evenings one has seen it, `roll` is 0 … 1 */
export const comes = (run: number, met: number, roll: number): boolean =>
  run === DEER.run && (met === 0 || roll < DEER.again);

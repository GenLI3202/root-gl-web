/**
 * From the ride to the body: the numbers the snow school's rider is worked out from, taken from
 * the board's heading, its edge and the push of the snow. Falls and getting up run through the
 * school's own poses, squeezed into the time the game gives them.
 */
import { wander } from "../sim/noise";
import { wrap } from "../sim/ride";
import type { Ride } from "../sim/ride";
import type { Stance } from "../sim/riding";
import { FALL } from "../sim/tuning";
import { boardAt, slope } from "./board";
import type { Board, BoardInput, Slope } from "./board";
import { FALLS, PADDED, RISE } from "./falls";
import type { FallName } from "./falls";
import { keyOf, poseKeys, posed } from "./poses";
import type { PoseKey, TimedKey } from "./poses";
import { ride as riding } from "./rider";
import { roomy } from "./room";
import type { Pose, Riding } from "./rider";
import { DEG, V, along, clamp, clamp01, dot, lerp } from "./vec";
import type { V3 } from "./vec";

/** What the body leans against: the game's snow pulls harder than the earth, so more than 9.81 */
const HOLD = 1270;
const MOST = 1150;
/** As far toward nose or tail as the hips can go over two feet, as a share of the hold */
const OVER_FOOT = 0.24;

/** A body moved by the keys directly stands three ways that nobody mixes up: tall over a board that slides
 *  out behind; low and far over on a cut edge, a hand by the snow; braced against a board across the way.
 *  Degrees the board is tipped at least, by speed and at most, the bend of the knees, what the body may
 *  lean against, how far the trunk bends over the toes, and where the hands are from the shoulders */
const WAYS = {
  plain: { tip: [10, 0.7, 19], knee: 28, most: 380, trunk: 6, arms: { out: 25, fwd: 17, down: 25 } },
  cut: { tip: [32, 2, 58], knee: 108, most: 1750, trunk: 17, arms: { out: 27, fwd: 16, down: 34 } },
  across: { tip: [22, 0.4, 28], knee: 70, most: 1500, trunk: 12, arms: { out: 36, fwd: 14, down: 6 } },
} as const;

/** What is between those three just now */
function between(stance: Stance, speed: number): { tip: number; knee: number; most: number; trunk: number; over: number; arms: { out: number; fwd: number; down: number } } {
  const { across, low, rise } = stance;
  const cut = stance.cut * (1 - across);
  const mixed = (get: (way: (typeof WAYS)["plain"] | (typeof WAYS)["cut"] | (typeof WAYS)["across"]) => number): number =>
    lerp(lerp(get(WAYS.plain), get(WAYS.cut), cut), get(WAYS.across), across);
  return {
    tip: mixed(({ tip }) => Math.min(tip[2], tip[0] + tip[1] * speed)),
    // Down at once, before the edge has begun to bite, and tall again between two turns
    knee: lerp(mixed((w) => w.knee), WAYS.cut.knee, low * (1 - across)) - 24 * rise * (1 - low),
    most: mixed((w) => w.most),
    // Scraping to a walk pushes one along the board: whoever stands tall gives way to that hardly at all
    over: lerp(0.05, OVER_FOOT, Math.max(cut, across, low)),
    trunk: mixed((w) => w.trunk) + 9 * low * (1 - cut),
    arms: { out: mixed((w) => w.arms.out), fwd: mixed((w) => w.arms.fwd), down: mixed((w) => w.arms.down) },
  };
}

/** The lean kept over the board: hips that go past a foot would put the knee into the snow */
function balanced(lean: V3, b: Board, share = OVER_FOOT): V3 {
  const past = dot(lean, b.f0);
  return along(lean, b.f0, clamp(past, -HOLD * share, HOLD * share) - past);
}

/** A moment of the rider: the figure in the slope's own axes and where those lie in the world */
export interface Figure {
  P: Pose;
  b: Board;
  sl: Slope;
  /** Down the fall line (level) and, for a left foot in front, to the right of it */
  downX: number;
  downZ: number;
  mirror: 1 | -1;
}

/** The keys of a fall and of getting up again, in the seconds the game has for them */
function tumble(name: FallName, up: readonly TimedKey[], from: PoseKey, to: PoseKey): TimedKey[] {
  const quick = 0.8;
  const padded = (keys: readonly TimedKey[], own: Partial<Record<number, Partial<TimedKey>>>): TimedKey[] =>
    keys.map((k) => ({ ...k, ...own[k.t] }));
  // The first of it comes no sooner than an arm can get there
  const lying = padded(FALLS[name].filter((k) => k.t <= 1.45), PADDED[name]).map((k, i) => ({
    ...k,
    t: Math.max(i === 0 ? 0.16 : 0, k.t * quick),
  }));
  const rising = padded(up.filter((k) => k.t >= 2), up === RISE.heel ? PADDED.heel : PADDED.toe);
  const first = rising[0].t;
  const last = rising[rising.length - 1].t;
  const begin = FALL.down + 0.18;
  const end = FALL.down + FALL.rise - 0.3;
  const share = (t: number): number => begin + ((t - first) / (last - first)) * (end - begin);
  return [
    { ...from, t: 0 },
    ...lying,
    ...rising.map((k) => ({ ...k, t: share(k.t) })),
    { ...to, t: FALL.down + FALL.rise },
  ];
}

/** How the body goes with a jump of its own: how far the nose is up, in degrees, how much of the
 *  weight has gone back to the tail, how far the knees are drawn up; each 0 … 1 but the first */
interface Springs {
  nose: number;
  back: number;
  drawn: number;
}
/** Degrees the nose is up as the tail lets go */
const NOSE = 21;
const CALM: Springs = { nose: 0, back: 0, drawn: 0 };

/** Up off the tail: the front knee leads, the back foot follows, and the board is level at the top */
function springs(ride: Ride): Springs {
  if (ride.mode !== "air" || !ride.jumped) return CALM;
  const up = clamp01(1 - ride.t / 0.4);
  const tuck = clamp01(ride.t / 0.16) * clamp01(1.5 - ride.t / 0.55);
  return { nose: NOSE * up ** 1.5, back: up * up, drawn: tuck };
}

/** The hands of somebody whose body is moved directly: in a cut turn the inner ones go down to the snow */
function reaching(arms: { out: number; fwd: number; down: number }, cut: number, edge: number, wave: number, swing: number, spring: Springs): Riding["arms"] {
  const { out, fwd, down } = arms;
  const [toes, heels] = [cut * clamp01(edge), cut * clamp01(-edge)];
  return {
    out: out + 9 * wave + 7 * Math.max(spring.back, spring.drawn),
    fwd: fwd + 18 * toes - 34 * heels,
    down: lerp(down, 6, 0.7 * wave) + 14 * toes + 12 * heels,
    front: { out: out + 4 * wave - 6 * toes, fwd: fwd + 24 * toes + 8 * heels, down: lerp(down, -14 + 20 * swing, wave) + 8 * toes - 24 * heels },
  };
}

export class Body {
  private fall: ((t: number) => PoseKey) | null = null;
  private last: Figure | null = null;
  /** Values that follow the ride with a little delay, as muscles do */
  private knee = 58;
  private look = 0;
  private turn = 18;
  private sink = 0;
  private readonly spring = { ...CALM };
  private readonly force = { x: 0, z: 0 };
  /** The stance as far as the body has come into it */
  private readonly stood: Stance = { cut: 0, across: 0, low: 0, rise: 0 };

  reset(): void {
    this.fall = null;
    Object.assign(this.stood, { cut: 0, across: 0, low: 0, rise: 0 });
    this.last = null;
    this.sink = 0;
    Object.assign(this.spring, CALM);
  }

  /** The knees take a landing */
  land(hard: number): void {
    this.sink = Math.min(46, hard * 13);
  }

  figure(ride: Ride, steer: number, dt: number): Figure {
    const lie = ride.mountain.ground(ride.x, ride.z, { y: 0, gx: 0, gz: 0 });
    const steep = Math.hypot(lie.gx, lie.gz);
    const down = steep > 0.015 ? Math.atan2(-lie.gx, lie.gz) : ride.downhill;
    const mirror = ride.goofy ? -1 : 1;
    const sl = slope(Math.atan(steep) / DEG);
    const psi = (mirror * wrap(ride.yaw - down)) / DEG;
    const downX = Math.sin(down);
    const downZ = -Math.cos(down);
    const frame = { sl, downX, downZ, mirror } as const;

    if (ride.mode === "fall" || ride.mode === "rise") {
      const o: BoardInput = { a: 0, c: 0, psi, phi: 0 };
      this.fall ??= this.fallen(ride, sl, psi);
      const t = ride.mode === "fall" ? Math.min(ride.t, FALL.down) : FALL.down + ride.t;
      const { P, b } = posed(sl, o, this.fall(t));
      return { P: roomy(P, { sl, board: b }), b, ...frame };
    }
    this.fall = null;

    const ease = (rate: number): number => 1 - Math.exp(-dt * rate);
    const edge = mirror * ride.edge;
    const speed = ride.speed;
    const { stood } = this;
    if (ride.stance) {
      for (const way of ["cut", "across", "low", "rise"] as const) stood[way] += (ride.stance[way] - stood[way]) * ease(14);
    }
    const own = ride.stance && between(stood, speed);
    const tip = own ? own.tip : Math.min(40, 9 + 1.7 * speed + 7 * ride.crouch);
    const phi = ride.mode === "air" ? edge * 8 : edge * tip;
    const air = ride.mode === "air" ? 1 : 0;
    this.sink += (0 - this.sink) * ease(7);
    const { spring } = this;
    const goal = springs(ride);
    for (const part of ["nose", "back", "drawn"] as const) spring[part] += (goal[part] - spring[part]) * ease(55);
    const bent = own
      ? own.knee
      : 62 +
        9 * clamp01((speed - 6) / 9) +
        14 * Math.abs(edge) +
        24 * ride.crouch -
        12 * ride.tall -
        10 * ride.idle;
    const knee =
      bent +
      22 * air +
      46 * spring.drawn +
      5 * Math.min(1, speed / 9) * wander(ride.x * 0.35, ride.z * 0.35) +
      this.sink;
    this.knee += (clamp(knee, 14, 108) - this.knee) * ease(13);

    const course = (mirror * wrap(ride.course - down)) / DEG;
    // With the board across one looks where one is drifting to
    const across = ride.stance?.across ?? 0;
    const wanted = lerp(course * 0.6 + mirror * steer * 48, mirror * ride.drift * 66, across);
    // The eyes go where the ride goes, as far as the neck allows
    this.look += clamp(wrap((wanted - this.look) * DEG) / DEG, -80, 80) * ease(7);
    this.turn += (lerp(17 + 9 * edge, 14 * -edge, across) - this.turn) * ease(6);

    const push = clamp01(1 - air) * 100;
    const most = own?.most ?? MOST;
    const fx = clamp(ride.pushX * push, -most, most);
    const fz = clamp(ride.pushZ * push, -most, most);
    this.force.x += (fx - this.force.x) * ease(11);
    this.force.z += (fz - this.force.z) * ease(11);
    const along = this.force.x * downX + this.force.z * downZ;
    const aside = mirror * (this.force.x * -downZ + this.force.z * downX);
    const lean: V3 = V(along * sl.A.x, HOLD + along * sl.A.y, aside);

    const wave = ride.shake * ride.shake;
    const swing = Math.sin(ride.time * 17);
    const sail = ride.idle;
    const p: Partial<Riding> = {
      w: lerp(0.53 - 0.36 * spring.back, 0.5 + mirror * ride.drift * 0.14 * Math.sign(psi || -1), across),
      knee: this.knee,
      lean: (own?.trunk ?? 15) - 7 * clamp(phi / 12, -1, 1) - 6 * sail + (ride.stance ? (edge > 0 ? 5 : 24) * stood.cut * edge : 0),
      side: 7 * wave * swing,
      hips: this.turn * 0.5,
      sh: this.turn + 26 * wave * Math.sin(ride.time * 11),
      look: this.look,
      down: 5,
      off: [6 * wave * swing, 0],
      arms: own ? reaching(own.arms, stood.cut, edge, wave, swing, spring) : {
        out: 25 + 9 * wave + 11 * sail + 6 * air + 7 * Math.max(spring.back, spring.drawn),
        fwd: lerp(19, 6, sail),
        down: lerp(23 - 6 * Math.abs(edge), 6, Math.max(sail, 0.7 * wave)),
        front: { out: 22, down: lerp(20, -14 + 20 * swing, wave) },
      },
    };
    const o: BoardInput = { a: 0, c: 0, psi, phi, th: ride.jumped ? spring.nose : air * 3 + spring.nose };
    const b = boardAt(sl, o);
    const P = roomy(riding(sl, b, balanced(lean, b, own?.over), p), { sl: air ? null : sl, board: b });
    this.last = { P, b, ...frame };
    return this.last;
  }

  private fallen(ride: Ride, sl: Slope, psi: number): (t: number) => PoseKey {
    const back = ride.tumble === "back";
    const o: BoardInput = { a: 0, c: 0, psi, phi: back ? -10 : 10 };
    const b0 = boardAt(sl, o);
    const from = this.last
      ? keyOf(this.last.sl, { ...o, psi: this.last.b.psi }, this.last.P, this.last.b)
      : keyOf(sl, o, riding(sl, b0, V(0, 1, 0), {}), b0);
    // Standing again: on the edge the rider got up on, across the hill
    const stand: BoardInput = { a: 0, c: 0, psi: back ? -90 : 90, phi: back ? -20 : 20 };
    const b1 = boardAt(sl, stand);
    const up = riding(sl, b1, V(0, 1, 0), { knee: 60, lean: back ? 17 : 4, look: back ? 0 : 120 });
    const name: FallName = back ? "slam" : "front";
    const keys = tumble(name, back ? RISE.heel : RISE.toe, from, keyOf(sl, stand, up, b1));
    return poseKeys(keys);
  }
}

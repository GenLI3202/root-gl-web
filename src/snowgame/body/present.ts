/**
 * From the ride to the body: the numbers the snow school's rider is worked out from, taken from
 * the board's heading, its edge and the push of the snow. Falls and getting up run through the
 * school's own poses, squeezed into the time the game gives them.
 */
import { wander } from "../sim/noise";
import { wrap } from "../sim/ride";
import type { Ride } from "../sim/ride";
import { TRICK } from "../sim/tricks";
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

/** The lean kept over the board: hips that go past a foot would put the knee into the snow */
function balanced(lean: V3, b: Board): V3 {
  const past = dot(lean, b.f0);
  return along(lean, b.f0, clamp(past, -HOLD * OVER_FOOT, HOLD * OVER_FOOT) - past);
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
  const lying = padded(FALLS[name].filter((k) => k.t <= 1.45), PADDED[name]).map((k) => ({ ...k, t: k.t * quick }));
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

/** How the body goes with a jump of its own, or with a turn over the tail: how far the nose is up, in
 *  degrees, how much of the weight has gone back to the tail, how low one is, how far the knees are
 *  drawn up; each 0 … 1 but the first */
interface Springs {
  nose: number;
  back: number;
  low: number;
  drawn: number;
}
/** Degrees the nose is up as the tail lets go */
const NOSE = 21;
const CALM: Springs = { nose: 0, back: 0, low: 0, drawn: 0 };

function springs(ride: Ride): Springs {
  // Down first, the hips over the back foot, so that the nose comes up and the tail bends
  if (ride.load > 0) {
    const u = 1 - ride.load / TRICK.ollie.load;
    return { nose: NOSE * u * u, back: u, low: Math.sin(Math.min(1, u * 1.4) * Math.PI * 0.5) * (1 - 0.35 * u), drawn: 0 };
  }
  // Up off the tail: the front knee leads, the back foot follows, and the board is level at the top
  if (ride.mode === "air" && ride.jumped) {
    const up = clamp01(1 - ride.t / 0.4);
    const tuck = clamp01(ride.t / 0.16) * clamp01(1.5 - ride.t / 0.55);
    return { nose: NOSE * up ** 1.5, back: up * up, low: 0, drawn: tuck };
  }
  // Round over the tail: the back knee bends, the front leg grows long
  if (ride.spin > 0 && ride.twirl === "butter") {
    const u = Math.sin(Math.PI * ride.spin) ** 0.6;
    return { nose: 14 * u, back: 0.85 * u, low: 0.35 * u, drawn: 0 };
  }
  if (ride.spin > 0 && ride.twirl === "slide") return { ...CALM, low: 0.4 * Math.sin(Math.PI * ride.spin) };
  return CALM;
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

  reset(): void {
    this.fall = null;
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
    const tip = ride.turning ? Math.min(40, 9 + 1.7 * speed + 7 * ride.crouch) : 34;
    const phi = ride.mode === "air" ? edge * 8 : edge * tip;
    const air = ride.mode === "air" ? 1 : 0;
    this.sink += (0 - this.sink) * ease(7);
    const { spring } = this;
    const goal = springs(ride);
    for (const part of ["nose", "back", "low", "drawn"] as const) spring[part] += (goal[part] - spring[part]) * ease(55);
    const knee =
      62 +
      9 * clamp01((speed - 6) / 9) * (ride.turning ? 1 : 0) +
      14 * Math.abs(edge) +
      24 * ride.crouch -
      12 * ride.tall -
      10 * ride.idle +
      22 * air +
      30 * spring.low +
      24 * spring.drawn +
      5 * Math.min(1, speed / 9) * wander(ride.x * 0.35, ride.z * 0.35) +
      this.sink;
    this.knee += (clamp(knee, 14, 108) - this.knee) * ease(13);

    const course = (mirror * wrap(ride.course - down)) / DEG;
    const wanted = ride.turning ? course * 0.6 + mirror * steer * 48 : mirror * ride.drift * 66;
    // The eyes go where the ride goes, as far as the neck allows
    this.look += clamp(wrap((wanted - this.look) * DEG) / DEG, -80, 80) * ease(7);
    this.turn += ((ride.turning ? 17 + 9 * edge : 14 * -edge) - this.turn) * ease(6);

    const push = clamp01(1 - air) * 100;
    const fx = clamp(ride.pushX * push, -MOST, MOST);
    const fz = clamp(ride.pushZ * push, -MOST, MOST);
    this.force.x += (fx - this.force.x) * ease(11);
    this.force.z += (fz - this.force.z) * ease(11);
    const along = this.force.x * downX + this.force.z * downZ;
    const aside = mirror * (this.force.x * -downZ + this.force.z * downX);
    const lean: V3 = V(along * sl.A.x, HOLD + along * sl.A.y, aside);

    const wave = ride.shake * ride.shake;
    const swing = Math.sin(ride.time * 17);
    const sail = ride.idle;
    const p: Partial<Riding> = {
      w: ride.turning ? 0.53 - 0.36 * spring.back : 0.5 + mirror * ride.drift * 0.14 * Math.sign(psi || -1),
      knee: this.knee,
      lean: 15 - 7 * clamp(phi / 12, -1, 1) - 6 * sail,
      side: 7 * wave * swing,
      hips: this.turn * 0.5,
      sh: this.turn + 26 * wave * Math.sin(ride.time * 11),
      look: this.look,
      down: 5,
      off: [6 * wave * swing, 0],
      arms: {
        out: 25 + 9 * wave + 11 * sail + 6 * air + 7 * Math.max(spring.back, spring.drawn),
        fwd: lerp(19, 6, sail),
        down: lerp(23 - 6 * Math.abs(edge), 6, Math.max(sail, 0.7 * wave)),
        front: { out: 22, down: lerp(20, -14 + 20 * swing, wave) },
      },
    };
    const o: BoardInput = { a: 0, c: 0, psi, phi, th: ride.jumped ? spring.nose : air * 3 + spring.nose };
    const b = boardAt(sl, o);
    const P = roomy(riding(sl, b, balanced(lean, b), p), { sl: air ? null : sl, board: b });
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

/**
 * What happens in a cave. One falls through the ice into a whirl; there, half in a spacesuit
 * already, one is asked. Yes: down among the stars, and later up again and out of the snow. No:
 * the last seconds run backwards, the rubber band snaps, the board flies off, and one has to
 * walk and get it.
 */
import { Quaternion, Vector3 } from "three";
import { GRIP, HEAVE, SIT, STAND, afoot, between, floating, walking } from "../body/afoot";
import type { Figure } from "../body/present";
import { V } from "../body/vec";
import type { V3 } from "../body/vec";
import type { Afloat, Mountainside } from "../play/scene";
import type { Item } from "../sim/course";
import type { Day } from "../sim/day";
import type { Mountain } from "../sim/mountain";
import type { Prints } from "../sim/prints";
import type { Ride } from "../sim/ride";
import { MOUTH, inCave, outOf } from "./caves";
import type { Cave } from "./caves";
import { REWIND, Tape, rubber } from "./tape";
import type { Stamped } from "./tape";
import { aim, clamp01, ease, mix, raised, spun, tumble } from "./turns";
import type { Vortex } from "./vortex";
import { HOP, LEANS, MIDDLE, PLOP, PULL, REACHED, THROW, Walk, held, landing } from "./walk";
import type { Stuck } from "./walk";

/** Seconds of each part */
const TIMES = {
  /** Into the mouth, and falling until the question comes */
  in: 0.75,
  fall: 1.9,
  /** On down to the stars; up again from there */
  dive: 1.7,
  rise: 1.9,
  /** Out of the whirl, backwards, to where the tape ends */
  spat: 1.1,
  open: 0.8,
  fling: Math.max(THROW.seconds, PLOP.flies + PLOP.sits + PLOP.up) + 0.1,
  hop: 0.35,
} as const;
/** From this share on of being spat out one sees the mountain again */
const SPIT = 0.5;
/** For whoever wants less motion: the picture only fades */
const CALM = { in: 0.5, dive: 0.5, rise: 0.5, back: 0.5 } as const;
/** Metres before the mouth that have to be free for the board to land on */
const CLEAR = 13;
/** Seconds of the ride that can run back */
export const KEPT = 6;
/** Where the body falls while there is no mountain: far from everything that throws a shadow */
const NOWHERE = new Vector3(0, 900, 2000);

export interface Moment extends Stamped {
  figure: Figure;
  x: number;
  y: number;
  z: number;
  way: number;
  eye: Vector3;
  turn: Quaternion;
  lens: number;
  coins: number;
  clock: number;
  marks: number;
  /** What had been picked up by then, as how many of the list */
  picked: number;
  flakes: Float32Array;
}

export interface TripHost {
  readonly view: Mountainside;
  readonly vortex: Vortex;
  readonly mountain: Mountain;
  readonly prints: Prints;
  readonly day: Day;
  readonly ride: Ride;
  readonly calm: boolean;
  readonly tape: Tape<Moment>;
  /** Everything picked up on this run, in order */
  readonly picked: readonly Item[];
  /** Coins as they lie now, with some on their way through the air */
  lay(flying: readonly Item[]): void;
}

export type Part = "fall" | "ask" | "dive" | "away" | "rise" | "spat" | "rewind" | "fling" | "walk" | "hop" | "back" | "out";

interface Flight {
  item: Item;
  t: number;
}

export class Trip {
  part: Part = "fall";
  /** Seconds in this part */
  t = 0;
  /** Baskets made among the stars; null when the other side never opened */
  made: number | null = 0;
  walk: Walk | null = null;
  private whirl = 0;
  private tumbled = 0;
  private suit = 0;
  private readonly from = { eye: new Vector3(), turn: new Quaternion(), lens: 60, x: 0, y: 0, z: 0 };
  private readonly flying: Flight[] = [];
  private returned = 0;
  private stuck: Stuck | null = null;
  private start = { x: 0, z: 0, way: 0 };
  /** The same place, but far enough from the ice */
  private clear = { x: 0, z: 0 };
  /** Where the eye behind the one on foot looks, and whether it has got there */
  private eyeWay: number | null = null;
  private eased = false;
  private sat = false;
  private landed = false;

  constructor(
    private readonly host: TripHost,
    readonly cave: Cave,
    private figure: Figure,
  ) {
    const { camera } = host.view;
    this.from.eye.copy(camera.position);
    this.from.turn.copy(camera.quaternion);
    this.from.lens = camera.fov;
    Object.assign(this.from, { x: host.ride.x, y: host.ride.y, z: host.ride.z });
    this.returned = host.picked.length;
  }

  private enter(part: Part): void {
    this.part = part;
    this.t = 0;
  }

  /** The answer to the question */
  choose(go: boolean): void {
    if (this.part !== "ask") return;
    if (go) this.enter("dive");
    else if (this.host.calm || this.host.tape.long < 1) this.enter("back");
    else this.enter("spat");
  }

  /** Back from the stars */
  home(made: number | null): void {
    if (this.part !== "away" && this.part !== "dive") return;
    this.made = made;
    this.enter("rise");
  }

  /** Time passes. `go`: a key or a thumb is down; true once one is on the board again */
  step(dt: number, go: boolean, steer: number): boolean {
    const { calm } = this.host;
    this.t += dt;
    const back = this.part === "rise" || this.part === "spat";
    if (!calm) {
      this.whirl += dt * (back ? -3.2 : this.part === "dive" ? 2.6 : 1);
      this.tumbled += dt * (back ? -2.4 : this.part === "ask" ? 0.38 : 1);
    }
    switch (this.part) {
      case "fall":
        this.suit = Math.min(0.45, this.suit + dt * 0.26);
        if (this.t >= (calm ? CALM.in : TIMES.fall)) this.enter("ask");
        break;
      case "ask":
        this.suit = Math.min(0.45, this.suit + dt * 0.26);
        break;
      case "dive":
        this.suit = Math.min(1, this.suit + dt * 1.15);
        if (this.t >= (calm ? CALM.dive : TIMES.dive)) this.enter("away");
        break;
      case "rise":
        this.suit = clamp01(1.1 - this.t / TIMES.rise);
        if (this.t >= (calm ? CALM.rise : TIMES.rise)) this.enter("out");
        break;
      case "out":
        return true;
      case "spat":
        this.suit = Math.max(0, this.suit - dt * 1.2);
        if (this.t >= TIMES.spat) this.enter("rewind");
        break;
      case "rewind":
        this.unpick(dt);
        if (this.t >= REWIND) this.fling();
        break;
      case "back":
        if (this.t >= CALM.back) this.dropped();
        break;
      case "fling":
        this.plop();
        if (this.t >= TIMES.fling) this.enter("walk");
        break;
      case "walk":
        this.walk?.step(dt, go, steer);
        if (this.walk?.done) this.enter("hop");
        break;
      case "hop":
        return this.t >= TIMES.hop;
      default:
        break;
    }
    return false;
  }

  /** Where the ride goes on, and how fast */
  get onward(): { x: number; z: number; speed: number; up: number } {
    if (this.walk) return { x: this.walk.x, z: this.walk.z, speed: 2.4, up: 0 };
    const { mountain } = this.host;
    const inside = -Math.sign(mountain.piste(this.cave.x, this.cave.z).d || 1);
    // Out of the snow behind the cave, on the side where the piste is
    const at = outOf(this.cave, inside * (MOUTH.half + 2.6), MOUTH.deep * 0.75);
    return { ...at, speed: 8.5, up: 3.4 };
  }

  // ── the way back ──

  /** The coins jump out of the pocket, each when its moment comes by */
  private unpick(dt: number): void {
    const { host } = this;
    const now = this.moment();
    if (!now) return;
    while (this.returned > now.picked) {
      this.returned -= 1;
      const item = laid(host.picked[this.returned]);
      if (item.kind !== "strip") this.flying.push({ item, t: 0 });
    }
    host.day.coins = now.coins;
    host.day.clock = now.clock;
    host.prints.cut(now.marks);
    for (const f of this.flying) f.t += dt / 0.42;
    for (let i = this.flying.length - 1; i >= 0; i--) {
      if (this.flying[i].t < 1) continue;
      this.flying[i].item.taken = false;
      this.flying.splice(i, 1);
    }
    host.lay(
      this.flying.map(({ item, t }) => ({
        ...item,
        taken: false,
        x: mix(now.x, item.x, ease(t)),
        y: mix(now.y + 0.9, item.y, t) + 2.4 * Math.sin(Math.PI * t),
        z: mix(now.z, item.z, ease(t)),
      })),
    );
  }

  private moment(): Moment | null {
    const { tape } = this.host;
    return tape.back(tape.long * (this.part === "rewind" ? rubber(this.t / REWIND) : this.part === "spat" ? 0 : 1));
  }

  /** Whatever is still in the air lies on the snow again; the start of the way on foot */
  private settle(): Moment | null {
    const { host } = this;
    const first = host.tape.frames[0] ?? null;
    if (first) {
      while (this.returned > first.picked) laid(host.picked[--this.returned]).taken = false;
      host.day.coins = first.coins;
      host.day.clock = first.clock;
      host.prints.cut(first.marks);
    }
    for (const { item } of this.flying) item.taken = false;
    this.flying.length = 0;
    host.lay([]);
    const { ride } = host;
    const at = first ?? { x: ride.x, z: ride.z, way: ride.course };
    this.start = { x: at.x, z: at.z, way: host.mountain.piste(at.x, at.z).yaw };
    // Not into the ice: whoever stood right before the mouth is thrown back a little further
    const { aside, into } = inCave(this.cave, at.x, at.z);
    const close = into > -CLEAR && Math.abs(aside) < CLEAR;
    this.clear = close ? outOf(this.cave, aside, -CLEAR) : { x: at.x, z: at.z };
    this.stuck = landing(host.mountain, this.clear.x, this.clear.z, this.start.way);
    return first;
  }

  private fling(): void {
    this.settle();
    this.enter("fling");
    this.sat = false;
    this.landed = false;
    this.afoot();
  }

  /** Without the throw: the board stands there already */
  private dropped(): void {
    this.settle();
    this.landed = true;
    this.afoot();
    this.enter("walk");
  }

  private afoot(): void {
    const { stuck, start } = this;
    const [sin, cos] = [Math.sin(start.way), -Math.cos(start.way)];
    const x = this.clear.x - sin * PLOP.back;
    const z = this.clear.z - cos * PLOP.back;
    if (stuck) this.walk = new Walk(this.host.mountain, x, z, stuck);
  }

  private plop(): void {
    const { view, mountain } = this.host;
    const { walk, stuck } = this;
    if (!this.sat && walk && this.t >= PLOP.flies) {
      this.sat = true;
      view.spray.puff(walk.x, mountain.height(walk.x, walk.z), walk.z, 34);
    }
    if (!this.landed && stuck && this.t >= THROW.seconds) {
      this.landed = true;
      view.spray.puff(stuck.x, stuck.y, stuck.z, 16);
    }
  }

  // ── the pictures ──

  show(dt: number, time: number): void {
    const { part } = this;
    const { view, calm } = this.host;
    const { look } = this.host.vortex;
    look.time.value = this.whirl;
    if (calm && ["fall", "back"].includes(part) && this.t < 0.5) {
      // The mountain is still there; the night comes over it, or goes
      look.iris.value = 9;
      look.veil.value = part === "fall" ? ease(this.t / CALM.in) : 1 - ease(this.t / CALM.back);
      look.deep.value = 0.6;
      look.dark.value = 0;
      if (part === "back") this.look({ eye: this.from.eye, turn: this.from.turn, lens: this.from.lens }, 0);
      view.over(part === "fall" ? this.figure : null, this.from, time);
      return;
    }
    look.veil.value = 1;
    if (part === "fall" && this.t < TIMES.in) this.intoMouth(time);
    else if (["fall", "ask", "dive", "away", "rise", "out"].includes(part)) this.falling();
    else if (part === "spat") this.spat(time);
    else if (part === "rewind") this.rewinding(time);
    else this.onFoot(dt, time);
  }

  /** The eye goes after the rider into the ice, and the whirl opens out of the mouth */
  private intoMouth(time: number): void {
    const { view, mountain } = this.host;
    const { camera } = view;
    const u = this.t / TIMES.in;
    const deep = outOf(this.cave, 0, 1.6);
    const eye = outOf(this.cave, 0, -2.4);
    const e = ease(u);
    camera.position.lerpVectors(this.from.eye, at.set(eye.x, this.cave.y + 1.9, eye.z), e * 0.92);
    aim(goal, camera.position, deep.x, this.cave.y + 1.8, deep.z);
    camera.quaternion.slerpQuaternions(this.from.turn, goal, ease(u * 1.6));
    camera.fov = this.from.lens + 14 * u;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    at.set(deep.x, this.cave.y + 1.8, deep.z).project(camera);
    const { look } = this.host.vortex;
    look.hole.value.set(at.x, at.y);
    look.middle.value.set(at.x * (1 - e), at.y * (1 - e));
    look.iris.value = 2.9 * clamp01((u - 0.3) / 0.7) ** 1.7;
    look.deep.value = 0;
    look.dark.value = 0;
    const x = mix(this.from.x, deep.x, ease(u * 1.5));
    const z = mix(this.from.z, deep.z, ease(u * 1.5));
    const y = mix(this.from.y, mountain.height(deep.x, deep.z) - 1.2 * u * u, u);
    view.over(this.figure, { x, y, z }, time);
  }

  /** Before the whirl, with no ground under one */
  private falling(): void {
    const { view, calm } = this.host;
    const { camera } = view;
    const { look } = this.host.vortex;
    const { part, t } = this;
    const dive = part === "dive" ? ease(t / TIMES.dive) : part === "away" ? 1 : 0;
    const rise = part === "rise" ? 1 - ease(t / TIMES.rise) : 0;
    const down = Math.max(dive, rise);
    look.iris.value = 9;
    look.hole.value.set(0, 0);
    const settled = {
      fall: ease((t - TIMES.in) / 1),
      rise,
      out: 0,
      // Pale as ice again before the mouth comes into sight
      spat: 1 - ease(t / (TIMES.spat * SPIT)),
    }[part as string] ?? 1;
    look.deep.value = Math.max(0.5 * settled, down);
    look.dark.value = ease((down - 0.55) / 0.45);
    const tall = camera.aspect < 0.9;
    look.middle.value.set(tall ? 0 : 0.42 * settled * (1 - down), tall ? 0.42 * settled * (1 - down) : 0.12 * settled * (1 - down));
    // The eye stands still and looks at the body from the front
    camera.position.set(NOWHERE.x, NOWHERE.y, NOWHERE.z - 3.5 - 27 * down ** 1.6);
    camera.quaternion.set(0, 0, 0, 1);
    camera.up.set(0, 1, 0);
    camera.lookAt(NOWHERE);
    camera.fov = 52;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const side = tall ? 0 : 0.86 * (1 - down);
    const lift = tall ? 0.5 * (1 - down) : 0.1;
    const spin = calm ? 0.35 : this.tumbled;
    const turn = tumble(0.55 * Math.sin(spin * 0.9) + 0.2, spin * 0.8 - 0.5, 0.35 * Math.sin(spin * 0.7));
    const figure = afoot(floating(calm ? 0 : this.tumbled * 1.6, calm ? 0.4 : 1), 0);
    // Nothing comes nearer than the far end of the way down
    const bodies = down < 0.985;
    view.space(
      bodies ? { figure, turn, suit: this.suit, x: NOWHERE.x + side, y: NOWHERE.y + lift + 0.12, z: NOWHERE.z } : null,
      bodies
        ? {
            at: V(
              NOWHERE.x - side * 0.55 - 0.5 - 0.25 * Math.sin(spin * 0.6),
              NOWHERE.y - 0.25 + 0.16 * Math.sin(spin * 0.8) + (tall ? 0.25 : 0),
              NOWHERE.z + 1.2,
            ),
            turn: tumble(-1.15 + 0.45 * Math.sin(spin * 0.45), 0.5 * Math.sin(spin * 0.5), spin * 0.6 + 0.6),
          }
        : null,
      bodies && this.suit < 0.7 && this.suit > 0.05 ? this.gear(side, lift, spin) : null,
    );
  }

  /** The rest of the suit is on its way: the pack behind one shoulder, the bubble over the head */
  private gear(side: number, lift: number, spin: number): { pack: Afloat; bubble: Afloat } {
    // As it is put on, both come close
    const far = 1 - ease((this.suit - 0.45) / 0.25);
    const at = (x: number, y: number, z: number): V3 =>
      V(NOWHERE.x + side + x * far, NOWHERE.y + lift + y, NOWHERE.z + z);
    return {
      pack: {
        at: at(0.95 + 0.08 * Math.sin(spin * 1.1), 0.15 + 0.1 * Math.sin(spin * 0.9), 0.35),
        turn: tumble(0.3 * Math.sin(spin * 0.7), 2.5 + 0.4 * Math.sin(spin * 0.4), 0.35 + 0.2 * Math.sin(spin)),
      },
      bubble: {
        at: at(0.2 + 0.05 * Math.sin(spin * 0.8), 1.02 + 0.07 * Math.sin(spin * 1.2), 0),
        turn: tumble(0.2, 0.3 * spin, 0.25),
      },
    };
  }

  /** Out of the mouth again, the wrong way round */
  private spat(time: number): void {
    const { view } = this.host;
    const now = this.moment();
    const u = this.t / TIMES.spat;
    if (!now || u < SPIT) {
      this.falling();
      return;
    }
    this.look(now, 0);
    const { look } = this.host.vortex;
    look.hole.value.set(0, 0);
    look.middle.value.set(0, 0);
    look.deep.value = 0;
    look.dark.value = 0;
    look.iris.value = 2.6 * (1 - ease((u - SPIT) / (1 - SPIT)));
    view.over(now.figure, now, time, { flakes: now.flakes });
  }

  private look(now: Pick<Moment, "eye" | "turn" | "lens">, wild: number): void {
    const { camera } = this.host.view;
    camera.position.copy(now.eye);
    camera.quaternion.copy(now.turn);
    camera.fov = now.lens * (1 + 0.12 * wild);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }

  /** Everything the wrong way round, and a good deal too much of it */
  private rewinding(time: number): void {
    const { view } = this.host;
    const now = this.moment();
    if (!now) return;
    const u = this.t / REWIND;
    const wild = Math.sin(Math.PI * clamp01(u)) ** 0.6;
    this.look(now, wild);
    this.host.vortex.look.iris.value = 0;
    const beat = this.t * 9.5;
    const hop = Math.abs(Math.sin(beat)) * 0.75 * wild;
    const tall = 1 + 0.24 * Math.sin(beat * 2 + 0.6) * wild;
    const roll = 0.55 * Math.sin(beat) * wild;
    const eye = view.camera.getWorldDirection(at).clone();
    const turn = (v: V3): V3 => {
      const s = spun(v, eye, roll);
      return V(s.x / Math.sqrt(tall), s.y * tall, s.z / Math.sqrt(tall));
    };
    view.over(now.figure, { x: now.x, y: now.y + hop, z: now.z }, time, { flakes: now.flakes, turn });
  }

  /** Thrown off, sitting in the snow, walking, pulling */
  private onFoot(dt: number, time: number): void {
    const { host, walk, stuck, part, t, start } = this;
    const { view, mountain } = host;
    if (!walk || !stuck) return;
    this.host.vortex.look.iris.value = 0;
    let figure: Figure;
    let [x, y, z] = [walk.x, walk.y, walk.z];
    let turn: ((v: V3) => V3) | undefined;
    if (part === "fling") {
      const u = clamp01(t / PLOP.flies);
      x = mix(start.x, walk.x, u);
      z = mix(start.z, walk.z, u);
      y = mountain.height(x, z) + 4 * PLOP.high * u * (1 - u);
      const sits = ease((t - PLOP.flies - PLOP.sits) / PLOP.up);
      if (u < 1) {
        const lean = ease(u * 1.5);
        figure = afoot(raised(between(floating(t * 6, 1), SIT, (u - 0.6) / 0.4), 90 * (1 - ease((u - 0.6) / 0.4))), walk.yaw);
        const over = -Math.PI * 2 * u;
        const right = V(-Math.cos(walk.yaw), 0, -Math.sin(walk.yaw));
        turn = lean < 1 || u < 0.98 ? (v): V3 => spun(v, right, over) : undefined;
      } else {
        // A heavy landing: down into the snow and up again
        const squash = 1 - 0.3 * Math.exp(-(t - PLOP.flies) * 9) * Math.cos((t - PLOP.flies) * 26);
        figure = afoot(between(SIT, STAND, sits), walk.yaw);
        turn = squash < 0.995 && !sits ? (v): V3 => V(v.x, v.y * squash, v.z) : undefined;
      }
    } else if (walk.pulling > 0 || part === "hop") {
      const u = walk.pulling / PULL;
      const tug = 0.12 * Math.sin(walk.pulling * 26) * (1 - u);
      const pose = u < 0.62 ? between(STAND, GRIP, u / 0.3 + tug) : between(GRIP, HEAVE, (u - 0.62) / 0.25);
      const h = part === "hop" ? clamp01(t / TIMES.hop) : 0;
      figure = afoot(between(pose, STAND, h * 1.6), walk.yaw);
      // Up, and the board is thrown under one's feet
      y += HOP * Math.sin(Math.PI * h);
    } else {
      figure = afoot(walking(walk.stride, clamp01(walk.pace / 1.6)), walk.yaw);
    }
    this.behind(dt, x, z, stuck);
    view.over(figure, { x, y, z }, time, { turn, bare: true, board: this.board(stuck, walk) }, dt);
  }

  /** The board: turning over in the air, standing in the snow, coming out of it */
  private board(stuck: Stuck, walk: Walk): { at: V3; nose: V3; toes: V3; deck: V3 } {
    const { start, part, t } = this;
    const { mountain } = this.host;
    const u = this.part === "fling" ? clamp01(t / THROW.seconds) : 1;
    let x = mix(start.x, stuck.x, u);
    let z = mix(start.z, stuck.z, u);
    const y0 = mountain.height(start.x, start.z);
    const [sin, cos] = [Math.sin(stuck.yaw), -Math.cos(stuck.yaw)];
    const ahead = V(sin, 0, cos);
    const right = V(-cos, 0, sin);
    // Upright with its tail in the snow and its deck to the one who has to fetch it; it hums as it stops
    const hum = this.landed ? 0.34 * Math.exp(-(t - THROW.seconds) * 4.2) * Math.cos((t - THROW.seconds) * 30) : 0;
    let angle = LEANS + (part === "fling" ? hum : 0);
    let y = stuck.y + MIDDLE;
    if (u < 1) {
      angle += (1 - u) * THROW.turns * Math.PI * 2;
      y = mix(y0 + 0.2, stuck.y + MIDDLE, u) + 4 * THROW.high * u * (1 - u);
    }
    if (walk.pulling > 0) {
      const p = walk.pulling / PULL;
      const by = held(p, part === "hop" ? clamp01(t / TIMES.hop) : 0);
      angle = by.angle + 0.1 * Math.sin(walk.pulling * 40) * (p < 0.62 ? p / 0.62 : 0);
      const near = 1 - by.on / REACHED;
      x = mix(stuck.x, walk.x, near);
      z = mix(stuck.z, walk.z, near);
      y = mix(stuck.y, walk.y, clamp01(near)) + by.up;
    }
    const nose = V(ahead.x * Math.cos(angle), Math.sin(angle), ahead.z * Math.cos(angle));
    const deck = V(-ahead.x * Math.sin(angle), Math.cos(angle), -ahead.z * Math.sin(angle));
    return { at: V(x, y, z), nose, toes: right, deck };
  }

  /** The eye behind the one who walks, with the board in the picture */
  private behind(dt: number, x: number, z: number, stuck: Stuck): void {
    const { view, mountain } = this.host;
    const { camera } = view;
    // Down the hill to the board, as one saw it first: whoever walks a curve does not turn the world
    this.eyeWay ??= Math.atan2(stuck.x - x, -(stuck.z - z));
    const [sin, cos] = [Math.sin(this.eyeWay), -Math.cos(this.eyeWay)];
    const back = camera.aspect < 0.9 ? 5.2 : 5.6;
    const beside = camera.aspect < 0.9 ? 1 : 1.9;
    at.set(x - sin * back - cos * beside, 0, z - cos * back + sin * beside);
    at.y = Math.max(mountain.height(x, z) + 2.35, mountain.height(at.x, at.z) + 1.4);
    const soft = this.eased ? 1 - Math.exp(-dt * 4.5) : this.host.calm ? 1 : 0.02;
    camera.position.lerp(at, soft);
    aim(goal, camera.position, x + sin * 4.5, mountain.height(x, z) + 0.75, z + cos * 4.5);
    camera.quaternion.slerp(goal, soft);
    camera.fov += ((camera.aspect < 0.9 ? 70 : 56) - camera.fov) * soft;
    this.eased = true;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }

}

/** Back where it was laid, wherever it had been called to, and worth picking up again */
function laid(item: Item): Item {
  if (item.home) Object.assign(item, item.home);
  item.twice = true;
  return item;
}

const at = new Vector3();
const goal = new Quaternion();

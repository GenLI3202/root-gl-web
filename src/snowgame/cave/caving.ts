/**
 * Everything about the caves that the day on the mountain has to know: where the cave of this run
 * stands, what was kept of the last seconds, the trip while one is on it, and what one has brought
 * back. Loaded only when there are caves.
 */
import { Quaternion, Vector3 } from "three";
import type { PerspectiveCamera } from "three";
import type { Figure } from "../body/present";
import type { Mountainside } from "../play/scene";
import type { Item } from "../sim/course";
import type { Day } from "../sim/day";
import type { Mountain } from "../sim/mountain";
import type { People } from "../sim/people";
import type { Prints } from "../sim/prints";
import type { Ride, Tree } from "../sim/ride";
import { away } from "../sim/solids";
import { CaveMesh } from "../render/cave";
import { caveOf, draw, enters, trail, walls } from "./caves";
import type { Cave } from "./caves";
import { Gate } from "./gate";
import { Gifts, LENS, METEOR, MOON } from "./gifts";
import type { Gift } from "./gifts";
import { skyCoins } from "./sky";
import { Tape } from "./tape";
import { KEPT, Trip } from "./trip";
import type { Moment, Part } from "./trip";
import { clamp01, ease } from "./turns";
import { Vortex } from "./vortex";

/** Moments kept in a second, and seconds the mountain takes to come back into the picture */
const RATE = 30;
const WAKES = 0.9;

/** What the page has to know: which part of the trip it is */
export type CavePhase = "cave" | "ask" | "star" | "rewind" | "walk";
const PHASE: Record<Part, CavePhase> = {
  fall: "cave",
  ask: "ask",
  dive: "cave",
  away: "star",
  rise: "cave",
  out: "cave",
  spat: "cave",
  rewind: "rewind",
  fling: "walk",
  back: "walk",
  walk: "walk",
  hop: "walk",
};

export class Caving {
  cave: Cave | null = null;
  trip: Trip | null = null;
  readonly gifts = new Gifts();
  private readonly tape = new Tape<Moment>(KEPT);
  private readonly picked: Item[] = [];
  private readonly vortex: Vortex;
  private readonly mesh: CaveMesh;
  private readonly gate: Gate;
  private blocks: Tree[] = [];
  private kept = 0;
  private clock = 0;
  private waking = 0;
  /** The coins in the air hang there already */
  private rows = false;
  /** Seconds of the ride that ran back on the last trip */
  wound = 0;
  private slow = 1;
  /** Where the eye was when the trip ended on foot: from there it goes back behind the board */
  private readonly eye = { at: new Vector3(), turn: new Quaternion(), left: 0 };

  constructor(
    private readonly view: Mountainside,
    private readonly mountain: Mountain,
    place: HTMLElement,
    private readonly calm: boolean,
  ) {
    this.vortex = new Vortex(view.shared);
    this.mesh = new CaveMesh(view.shared, mountain, this.vortex.look.time);
    this.gate = new Gate(place);
    view.open(this.mesh, this.vortex);
  }

  // ── a run ──

  /** The cave of this run and the coins that lead into it */
  begin(run: number): Item[] {
    this.cave = caveOf(this.mountain, run);
    this.stand();
    this.tape.clear();
    this.picked.length = 0;
    this.rows = false;
    return [...(this.cave ? trail(this.cave, this.mountain) : []), ...this.above(Infinity)];
  }

  /** Something to hop for, once on a run, from a place on */
  above(z: number): Item[] {
    if (this.rows || !this.gifts.own("moon")) return [];
    this.rows = true;
    return skyCoins(this.mountain, z);
  }

  /** Where the others have to pass it */
  get beside(): { run: number; side: number } | null {
    if (!this.cave) return null;
    const { run, d } = this.mountain.piste(this.cave.x, this.cave.z);
    return { run, side: d };
  }

  /** Not on this mountain now: on a training ground, or in the last picture */
  rest(): void {
    this.cave = null;
    this.stand();
  }

  /** Back on this mountain, with the cave where it was */
  wake(cave: Cave | null): void {
    this.cave = cave;
    this.stand();
  }

  private stand(): void {
    this.blocks = this.cave ? walls(this.cave) : [];
    this.mesh.stand(this.cave);
  }

  reset(): void {
    this.gate.close();
    this.trip = null;
    this.gifts.clear();
    this.waking = 0;
    this.eye.left = 0;
    this.vortex.look.iris.value = 0;
  }

  /** The trees near a place, and the walls of the cave */
  near(trees: (x: number, z: number) => readonly Tree[]): (x: number, z: number) => readonly Tree[] {
    return (x, z) => {
      const { cave, blocks } = this;
      const found = trees(x, z);
      return cave && Math.hypot(x - cave.x, z - cave.z) < 16 ? [...found, ...blocks] : found;
    };
  }

  /** Gives a ride what has been brought back */
  equip(ride: Ride, prints: Prints): void {
    ride.moon = this.gifts.own("moon") ? MOON : null;
    prints.stars = this.gifts.own("meteor");
  }

  /** One step of the ride: near the mouth it draws one in */
  pull(ride: Ride): void {
    draw(this.cave, ride);
  }

  took(item: Item): void {
    this.picked.push(item);
  }

  /** Keeps this moment, in case time has to run back */
  keep(dt: number, figure: Figure, ride: Ride, at: readonly number[], day: Day, prints: Prints): void {
    this.clock += dt;
    if (!this.cave || this.clock - this.kept < 1 / RATE) return;
    this.kept = this.clock;
    const { camera, spray } = this.view;
    this.tape.keep({
      at: this.clock,
      figure,
      x: at[0],
      y: at[1],
      z: at[2],
      way: ride.course,
      eye: camera.position.clone(),
      turn: camera.quaternion.clone(),
      lens: camera.fov,
      coins: day.coins,
      clock: day.clock,
      marks: prints.count,
      picked: this.picked.length,
      flakes: spray.copy(),
    });
  }

  // ── what one has brought back ──

  /** How slowly time goes: with the lens, slower where it is narrow */
  pace(ride: Ride, people: People, dt: number, trees: (x: number, z: number) => readonly Tree[]): number {
    const want = this.gifts.own("lens") && this.tight(ride, people, trees) ? LENS.slow : 1;
    this.slow += (want - this.slow) * (1 - Math.exp(-dt * LENS.eases));
    if (this.slow > 0.995) this.slow = 1;
    return this.slow;
  }

  /** 0 … 1: how much of the lens the page shows */
  get lens(): number {
    return clamp01((1 - this.slow) / (1 - LENS.slow));
  }

  private tight(ride: Ride, people: People, trees: (x: number, z: number) => readonly Tree[]): boolean {
    if (ride.speed < LENS.speed || ride.mode === "fall" || ride.mode === "rise") return false;
    if (this.mountain.piste(ride.x, ride.z).half < LENS.narrow) return true;
    const [dx, dz] = [Math.sin(ride.course), -Math.cos(ride.course)];
    for (const far of [3, 6, 9]) {
      const [x, z] = [ride.x + dx * far, ride.z + dz * far];
      if (trees(x, z).some((t) => away(t, x, z) < LENS.trees * 0.7)) return true;
    }
    return people.all.some((p) => {
      const [ox, oz] = [p.ride.x - ride.x, p.ride.z - ride.z];
      const ahead = ox * dx + oz * dz;
      return p.awake && ahead > -1 && ahead < LENS.people && Math.abs(ox * -dz + oz * dx) < 3.5;
    });
  }

  /** From how many metres coins come to the board */
  get reach(): number {
    return this.gifts.own("meteor") ? METEOR.reach : 0;
  }

  // ── the trip ──

  get inside(): boolean {
    return this.trip !== null;
  }

  get phase(): CavePhase | null {
    return this.trip ? PHASE[this.trip.part] : null;
  }

  enters(ride: Ride): boolean {
    return enters(this.cave, ride);
  }

  fallIn(ride: Ride, figure: Figure, day: Day, prints: Prints, course: readonly Item[]): void {
    if (!this.cave) return;
    const { view, mountain, tape, picked, calm, vortex } = this;
    const lay = (flying: readonly Item[]): void => view.lay([...course, ...flying]);
    const host = { view, vortex, mountain, prints, day, ride, calm, tape, picked, lay };
    this.trip = new Trip(host, this.cave, figure);
    this.waking = 0;
  }

  /** Yes: the other side is fetched while one still falls */
  choose(go: boolean): void {
    const { trip } = this;
    if (trip?.part !== "ask") return;
    trip.choose(go);
    if (!go) return;
    this.gate.open({
      ready: () => undefined,
      home: (made) => {
        this.gate.close();
        window.focus();
        trip.home(made);
      },
    });
  }

  /** Nobody has to wait for a door that does not open */
  giveUp(): void {
    if (this.phase !== "star") return;
    this.gate.close();
    this.trip?.home(null);
  }

  /** Time passes on the trip; `true` once the ride goes on, which is then set where it goes on */
  step(dt: number, go: boolean, steer: number): boolean {
    this.clock += dt;
    return this.trip?.step(dt, go, steer) ?? false;
  }

  show(dt: number, time: number): void {
    // While the other side is up nothing here has to be drawn
    if (this.trip?.part === "away" && this.trip.t > 0.4) return;
    this.trip?.show(dt, time);
  }

  /** Back on the board. Returns what was brought along: nothing after a no, or from a door that stayed shut */
  goOn(ride: Ride, run: number, prints: Prints): readonly Gift[] {
    const { trip } = this;
    if (!trip) return [];
    const { x, z, speed, up } = trip.onward;
    const walked = trip.walk !== null;
    this.trip = null;
    if (this.cave) this.cave.calls = false;
    this.wound = walked ? this.tape.long : 0;
    this.tape.clear();
    this.picked.length = 0;
    this.view.spray.still();
    ride.put(x, z, speed);
    prints.lift();
    const { camera } = this.view;
    this.eye.left = 0;
    if (walked) {
      this.eye.at.copy(camera.position);
      this.eye.turn.copy(camera.quaternion);
      this.eye.left = 1;
      this.vortex.look.iris.value = 0;
      return [];
    }
    ride.y += 1.1;
    ride.vy = up;
    ride.mode = "air";
    ride.t = 0;
    ride.safe = 2.5;
    this.waking = 1;
    const got = trip.made === null ? [] : this.gifts.bring(trip.made, run);
    this.equip(ride, prints);
    this.view.spray.puff(ride.x, ride.y - 1, ride.z, 40);
    return got;
  }

  /** After the trip: the whirl closes, or the eye goes back to its place behind the board */
  after(dt: number, camera: PerspectiveCamera): void {
    const { look, mesh } = this.vortex;
    if (this.waking > 0) {
      this.waking = Math.max(0, this.waking - dt / WAKES);
      const left = ease(this.waking);
      look.hole.value.set(0, 0);
      look.middle.value.set(0, 0);
      look.deep.value = 0;
      look.dark.value = 0;
      look.time.value -= dt * 2.4;
      // Out through the hole: the mountain opens in the middle and grows
      look.out.value = this.calm ? 0 : 1;
      look.iris.value = this.calm ? 9 : 0.02 + 2.7 * (1 - left) ** 1.5;
      look.veil.value = this.calm ? left : 1;
    } else if (!this.trip) {
      look.out.value = 0;
      look.iris.value = 0;
      mesh.visible = false;
      // The whirl in the mouth goes round on its own
      if (!this.calm) look.time.value += dt;
    }
    if (this.eye.left <= 0) return;
    this.eye.left = Math.max(0, this.eye.left - dt / 0.8);
    const u = ease(this.eye.left);
    camera.position.lerp(this.eye.at, u);
    camera.quaternion.slerp(this.eye.turn, u);
    camera.updateMatrixWorld();
  }
}

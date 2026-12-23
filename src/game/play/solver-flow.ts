/**
 * The solver in play. While the ball is held it keeps the throw from here at hand: that is where
 * the ring on screen sits and where the yellow stretch of the wind-up lies. Asked to throw, it
 * shows its work first, the flights it tried and how far each missed, while time stands still;
 * then the throw is made. The hoop thrown at is the one the player looks at: the sun's, the ink
 * pool's door, the Dipper, the three suns, from inside the tunnel the hoops in its walls, and
 * near Saturn the gate on its rings.
 */
import { type PerspectiveCamera, Vector3 } from "three";
import { RING_GATE, ringHoopAt } from "../sim/ringcourt";
import { type SolverOptions, solveShot } from "../sim/solver";
import type { CourtDef, SolverResult, SolverTrial, Vec3 } from "../sim/types";
import { World } from "../sim/world";
import { ASSIST_ANGLE, ASSIST_ZONE, chargeOf } from "./aim";
import { DANCE_HOOP } from "./dance-map";
import { DIPPER_HOOP } from "./dipper-map";
import { judgeThrow } from "./judge";
import { INK_HOOP } from "./portal-map";
import type { SolverShow } from "./solver-show";
import { solverStory } from "./solver-story";
import { insideTunnel, WALL_HOOPS, WALL_UNIVERSES } from "./tunnel-map";
import type { Universe } from "./universes";

/** How often the solver is asked for the throw from here while the ball is held, in seconds. */
const ASSIST_EVERY = 0.35;
/** Flights the solver may try each time; a spot with no throw must not stall the picture. */
const ASSIST_BUDGET: SolverOptions = { maxEvaluations: 90 };
/**
 * Speeds asked for one after another when the first throw found is barred by something the solver
 * does not know of: a faster or a slower ball gets there at another moment, or by another way.
 */
const OTHER_SPEEDS: readonly (readonly [number, number])[] = [[18, 26], [26, 36], [36, 60], [12, 18], [6, 12]];
/** Flights each of those searches may try, in play and when the solver is asked outright. */
const OTHER_BUDGET = 60;
/** How near the gate on Saturn's rings the player must be for the solver to throw at it. */
const GATE_REACH = 40;

/** Where the hoops the solver can throw at are. */
export interface SolverHoops {
  sun: Vector3;
  ink: Vector3;
  dipper: Vector3;
  dance: Vector3;
}

/** What the game lets the solver see and do. */
export interface SolverHost {
  readonly world: World;
  readonly camera: PerspectiveCamera;
  /** True when nothing is to be drawn step by step: reduced motion, or less flashing asked for. */
  readonly reduced: boolean;
  hoops(): SolverHoops;
  universe(): Universe;
  /** No throw from here: the game says so on screen. */
  noShot(): void;
  /** Turns the aim along `direction`, a unit vector, for the next step. */
  aimAlong(direction: Vec3): void;
  /** Stops a wind-up and queues a throw along `aim` at `speed` for the next step. */
  queueThrow(speed: number, aim: Vec3): void;
  /** Stops a wind-up without a throw. */
  stopWindup(): void;
}

export class SolverFlow {
  /** The solver found a throw from here, along `aim` at `speed`. */
  found = false;
  readonly aim = new Vector3();
  speed = 0;
  /** True while the crosshair sits in the ring round the solver's aim. */
  inRing = false;
  /** The first throws are forgiven the length of their wind-up: in the circle they go in. */
  forgiving = false;
  /** The throw the solver is showing its work for; time stands still meanwhile. */
  solving: SolverResult | null = null;
  /** The misses the solver showed for the throw about to be made; null for a throw by hand. */
  misses: number[] | null = null;
  /** Seconds until the solver is asked again. */
  private clock = 0;
  private seen = false;
  /** Copies of the world whose hoop is another one: the ink pool's door, the Dipper, the suns. */
  private readonly inkWorld = new World(undefined, INK_HOOP);
  private readonly dipperWorld = new World(undefined, DIPPER_HOOP);
  private readonly danceWorld = new World(undefined, DANCE_HOOP);
  /** A copy for the hoops in the tunnel's walls and the gate on Saturn's rings, whichever is asked. */
  private readonly asideWorld = new World(undefined, RING_GATE);
  private readonly gate: Vec3 = { x: 0, y: 0, z: 0 };
  private readonly forward = new Vector3();
  private readonly toward = new Vector3();

  constructor(
    private readonly host: SolverHost,
    private readonly show: SolverShow,
  ) {}

  /**
   * Asks the solver for a throw from here at whichever hoop the player is looking at. The throw
   * it gives goes in: one that would burn in the three suns or be barred some other way is not
   * passed on.
   */
  fromHere(options?: SolverOptions): SolverResult {
    return this.sure(this.worldHere(), options);
  }

  /** True when the ball in hand thrown along `aim` at `speed` goes into some hoop. */
  goesIn(aim: Vec3, speed: number): boolean {
    return judgeThrow(this.host.world, aim, speed, this.host.universe() === "home").scored;
  }

  /** The solver's throw in `world` if it goes in, else another that does, else none. */
  private sure(world: World, options?: SolverOptions): SolverResult {
    const first = solveShot(world, options);
    if (!first.converged || this.goesIn(first.aim, first.speed)) return first;
    const scored = (t: SolverTrial): boolean => t.prediction.cross?.scored === true;
    const other = first.trials.find((t) => scored(t) && this.goesIn(t.aim, t.speed));
    if (other) return { ...first, aim: other.aim, speed: other.speed };
    for (const [minSpeed, maxSpeed] of OTHER_SPEEDS) {
      const next = solveShot(world, { ...options, minSpeed, maxSpeed, maxEvaluations: OTHER_BUDGET });
      if (next.converged && this.goesIn(next.aim, next.speed)) return next;
    }
    return { ...first, converged: false };
  }

  /** The world to solve in: this one, or a copy of it whose hoop is the one the player faces. */
  private worldHere(): World {
    const host = this.host;
    const now = host.world;
    const forward = host.camera.getWorldDirection(this.forward);
    const eye = host.camera.position;
    const hoops = host.hoops();
    const facing = (at: Vec3): number => this.toward.set(at.x, at.y, at.z).sub(eye).normalize().dot(forward);
    // The world's own hoop, unless another is more nearly ahead
    let best = facing(hoops.sun);
    let world = now;
    const consider = (at: Vec3, other: World, court: CourtDef = other.hoop): void => {
      const toward = facing(at);
      if (toward <= best) return;
      best = toward;
      world = other;
      other.hoop = court;
    };
    if (host.universe() === "home") {
      consider(hoops.ink, this.inkWorld);
      consider(hoops.dipper, this.dipperWorld);
      consider(hoops.dance, this.danceWorld);
      if (insideTunnel(now.state.player.p)) {
        for (const universe of WALL_UNIVERSES) consider(WALL_HOOPS[universe].center, this.asideWorld, WALL_HOOPS[universe]);
      }
    }
    // The gate counts in every universe, under its gravity
    const gate = ringHoopAt(now.time, this.gate);
    const p = now.state.player.p;
    if (Math.hypot(gate.x - p.x, gate.y - p.y, gate.z - p.z) < GATE_REACH) {
      consider(gate, this.asideWorld, { ...RING_GATE, flipSteps: now.hoop.flipSteps });
    }
    if (world !== now) world.restore(now.snapshot());
    return world;
  }

  /** What was worked out no longer holds: the court changed. */
  forget(): void {
    this.found = false;
    this.clock = 0;
  }

  /** Keeps the throw from here fresh while the ball is held, and whether the crosshair is in its ring. */
  refresh(dt: number, held: boolean, rewinding: boolean, charging: boolean, leaning: boolean): void {
    if (!held || rewinding) {
      this.found = false;
      this.clock = 0;
      this.inRing = false;
      return;
    }
    this.clock -= dt;
    if (this.clock <= 0) {
      this.clock = ASSIST_EVERY;
      const result = this.fromHere(ASSIST_BUDGET);
      this.found = result.converged;
      if (result.converged) {
        this.aim.set(result.aim.x, result.aim.y, result.aim.z);
        this.speed = result.speed;
      }
    }
    // Measured where the crosshair is: along the camera, which the aim steers. The wind-up moves
    // the camera to the shoulder, so a ring that was entered holds until the ball is let go
    if (charging && this.inRing) return;
    if (leaning) {
      // Turned to a dribble, the middle of the screen is not where the throw would go
      this.inRing = false;
      return;
    }
    const forward = this.host.camera.getWorldDirection(this.forward);
    this.inRing = this.found && forward.dot(this.aim) > Math.cos(ASSIST_ANGLE);
  }

  /** Where on the wind-up the solver's speed lies, 0..1. */
  sweet(): number {
    return chargeOf(this.speed);
  }

  /** Half the width of the yellow stretch round the solver's speed, as a share of the bar. */
  get zone(): number {
    return this.forgiving ? 1 : ASSIST_ZONE;
  }

  /** True when letting go at `charge` now would be made the solver's throw. */
  inZone(charge: number): boolean {
    return this.inRing && Math.abs(charge - this.sweet()) <= this.zone;
  }

  /** Lets the solver find a throw from here and makes it. */
  solve(): boolean {
    const result = this.fromHere();
    if (!result.converged) {
      this.host.noShot();
      return false;
    }
    this.throw(result, null);
    return true;
  }

  /**
   * The solver is asked to throw: it shows its work first while time stands still; then the
   * throw is made. With reduced motion the throw is made at once and the panel alone stands
   * beside it. True when the show began.
   */
  ask(): boolean {
    const world = this.worldHere();
    const result = this.sure(world);
    const story = solverStory(world, result);
    if (story === null) {
      this.host.noShot();
      return false;
    }
    this.host.stopWindup();
    if (this.host.reduced) {
      this.show.present(story);
      this.throw(result, story.trials.map((s) => s.miss));
      return false;
    }
    // The view turns to the throw, so the lines are drawn where the player is looking
    this.host.aimAlong(result.aim);
    this.solving = result;
    this.show.begin(story, this.seen);
    this.seen = true;
    return true;
  }

  /**
   * One frame of the solver showing its work: nothing moves but its lines. True when the show
   * is over and its throw was queued, with the ball still in hand.
   */
  frame(dt: number, skip: boolean, held: boolean): boolean {
    const result = this.solving;
    if (result === null) return false;
    if (!this.show.update(dt, this.host.camera.position, skip)) return false;
    this.solving = null;
    if (!held) return false;
    this.throw(result, this.show.misses);
    return true;
  }

  /** Call every frame: takes the panel of the solver away a moment after its throw. */
  tick(dt: number): void {
    this.show.tick(dt);
  }

  /** Turns to the throw the solver found and queues it for the next step. */
  private throw(result: SolverResult, misses: number[] | null): void {
    this.host.aimAlong(result.aim);
    this.host.queueThrow(result.speed, result.aim);
    this.misses = misses;
  }
}

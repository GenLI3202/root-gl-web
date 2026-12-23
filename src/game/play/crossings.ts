/**
 * Ways between universes and where their hoops stand: flying through the torn-paper door or a
 * wall of the tunnel changes universe, time run back through such a pass undoes it, and each
 * hoop is put where its court has it.
 */
import { Vector3 } from "three";
import { gravitySign, hoopCenterAt } from "../sim/flight";
import { DT } from "../sim/system";
import type { Vec3 } from "../sim/types";
import type { GameParts, Moment } from "./context";
import { INK_HOOP } from "./portal-map";
import type { Shot } from "./shot";
import { insideTunnel } from "./tunnel-map";
import type { HoopPlacement } from "./show-setup";
import { courtOf, cruiseLookOf, type Universe } from "./universes";

/** Time in the ink pool slows inside HOLE_FAR units of the hole, down to HOLE_SLOWEST at HOLE_NEAR. */
const HOLE_FAR = 60;
const HOLE_NEAR = 10;
const HOLE_SLOWEST = 0.35;
/** Passes through the tunnel's walls remembered for a rewind. */
const TRAIL_LENGTH = 16;

/** How fast time runs `distance` units from the black hole of the ink pool: 1 far out. */
export function holeTimeAt(distance: number): number {
  const far = Math.min(1, Math.max(0, (distance - HOLE_NEAR) / (HOLE_FAR - HOLE_NEAR)));
  return HOLE_SLOWEST + (1 - HOLE_SLOWEST) * far * far * (3 - 2 * far);
}

export class Crossings {
  private readonly before = new Vector3();
  private readonly here = new Vector3();
  private readonly point: Vec3 = { x: 0, y: 0, z: 0 };
  /** False until a place is known to pass from: a jump is not a flight through the door. */
  private seen = false;
  /** The way being flown through while a universe is entered. */
  private through: "door" | "wall" | null = null;
  /** Every pass through a wall of the tunnel still in reach of a rewind: when, and from where. */
  private readonly trail: { step: number; from: Universe }[] = [];

  constructor(
    private readonly p: GameParts,
    private readonly now: Moment,
  ) {}

  /** Flying through the torn-paper door, either way and also in rewound time, changes universe. */
  pass(): void {
    const at = this.p.world.state.player.p;
    const here = this.here.set(at.x, at.y, at.z);
    if (this.seen) {
      const universe = this.now.universe;
      const atDoor = universe === "home" || universe === "ink";
      if (atDoor && this.p.portal.crossed(this.before, here)) {
        this.go(universe === "home" ? "ink" : "home", "door");
      } else {
        this.passTunnel(here);
      }
    }
    this.before.set(at.x, at.y, at.z);
    this.seen = true;
  }

  /** Enters `to` by flying through a way into it. */
  private go(to: Universe, way: "door" | "wall"): void {
    this.through = way;
    this.enter(to);
    this.through = null;
  }

  /** The player was put somewhere by hand: the move is not a pass through anything. */
  jumped(): void {
    this.seen = false;
  }

  /** Changes universe: its court for the kernel, its paint for the sun and hoop, its look. */
  enter(next: Universe): void {
    const { world, stage } = this.p;
    const now = this.now;
    if (next === now.universe) return;
    const from = now.universe;
    const between = from !== "home" && next !== "home";
    now.universe = next;
    world.hoop = courtOf(next);
    // A way still held back from the last pass is there again before it is asked who shows
    this.p.passage.end();
    this.p.portal.setSide(next);
    this.p.tunnel.setFrom(next);
    this.p.dipper.group.visible = next === "home";
    this.p.dance.group.visible = next === "home";
    stage.setUniverse(next);
    if (this.through && this.calm) this.p.sky.sets.meet(next);
    this.p.sky.setUniverse(next);
    this.placeHoop(world.time);
    // What was worked out for the other court no longer holds
    this.p.solver.forget();
    const shot = now.shot;
    if (shot && !shot.shown && !shot.counted) shot.scored = false;
    now.gravity = gravitySign(world.hoop, world.state.step);
    // From one way of drawing straight to another: the new one is drawn in afresh. The limbs
    // already through were drawn the new way: the rest follows at once, or as a ramp for a
    // visitor who asked for less flashing
    // Through a way the new one was in the picture already: a ramp would only darken it again
    const cut = !this.p.settings.reduceFlashing || this.through !== null;
    this.p.looks.enter(cruiseLookOf(next), between, now.gravity < 0, cut);
    this.p.audio.swish();
    this.tear(from, next);
    const text = this.p.options.text;
    const name = { home: "", ink: text.ink, pixel: text.uniPixel, neon: text.uniNeon, scrap: text.uniScrap }[next];
    if (name && !now.rewinding) this.p.hud.popWord(name, this.p.screen.x * 0.5, this.p.screen.y * 0.3);
  }

  /**
   * The page that hung in the way is torn open. In time run back, and for a visitor who asked for
   * less motion or less flashing, the picture turns without it; a jump by hand passes no way.
   */
  private tear(from: Universe, to: Universe): void {
    const { passage, portal, tunnel } = this.p;
    if (!this.through) return;
    const { x, y, z } = this.p.world.state.player.p;
    const side = Math.sign(portal.sideOf(this.here.set(x, y, z)));
    const way =
      this.through === "door"
        ? { object: portal.group, through: (eye: Vector3) => portal.sideOf(eye) * side >= 0 }
        : { object: tunnel.group, through: (eye: Vector3) => !insideTunnel(eye) };
    passage.begin(from, to, way, this.calm);
  }

  /** The visitor asked for less motion or less flashing, or time runs back. */
  private get calm(): boolean {
    return this.now.rewinding || this.p.options.reduced || this.p.settings.reduceFlashing;
  }

  /** Puts the hoop where its court has it at simulation time `time`: in neon city it moves. */
  placeHoop(time: number): void {
    const at = hoopCenterAt(this.p.world.hoop, time, this.point);
    const placement = this.p.stage.hoopPlacement;
    placement.center.set(at.x, at.y, at.z);
    this.p.stage.hoop.place(placement.center, placement.normal);
  }

  /** Where the hoop a throw is for stands when the ball meets it. */
  hoopOf(shot: Shot): HoopPlacement {
    switch (shot.place?.id) {
      case "ink":
        return { center: this.p.portal.center, normal: this.p.portal.normal, radius: INK_HOOP.radius };
      case "dipper":
        return this.p.dipper.placement;
      case "ring":
        return this.p.ringCourt.placementAt(shot.crossStep * DT);
      case "dance":
        return this.p.dance.placement;
      case "pixel":
      case "neon":
      case "scrap":
        return this.p.tunnel.hoopOf(shot.place.id);
      default:
        return this.p.stage.hoopPlacement;
    }
  }

  /** How fast time runs where the player is in the ink pool: 1 far out, slowest at the hole. */
  holeTime(): number {
    return this.holeTimeFrom(this.p.world.state.player.p);
  }

  /** How fast time runs at `at` in the ink pool. */
  holeTimeFrom(at: Vec3): number {
    const hole = this.p.stage.hoopPlacement.center;
    return holeTimeAt(Math.hypot(at.x - hole.x, at.y - hole.y, at.z - hole.z));
  }

  /**
   * Leaving the tunnel through one of its walls goes to the universe drawn on it. Time run
   * backward through such a pass undoes it.
   */
  private passTunnel(here: Vector3): void {
    const step = this.p.world.state.step;
    const trail = this.trail;
    if (this.now.rewinding) {
      while (trail.length > 0 && step < trail[trail.length - 1].step) {
        this.enter(trail[trail.length - 1].from);
        trail.pop();
        this.now.wallPass = null;
      }
      return;
    }
    const to = this.p.tunnel.crossed(this.before, here);
    if (to === null) return;
    const pass = { step, from: this.now.universe };
    trail.push(pass);
    if (trail.length > TRAIL_LENGTH) trail.shift();
    this.now.wallPass = pass;
    this.go(to, "wall");
  }
}

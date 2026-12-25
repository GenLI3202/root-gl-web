/**
 * Someone about in the valley, and the camera that goes with them: takes what the visitor asks
 * for, moves the walker, the bike and the eye, dresses the models, and notices what the walker
 * has stopped in front of. The app owns the renderer and the frame loop.
 */
import { Matrix4, Vector3 } from "three";
import type { Pose, Vec3 } from "./camera";
import { LEAP_TIP, RING_BURN } from "./dive";
import type { DoorId } from "./door-names";
import { TOO_NEAR, betweenPoses, followFrom, followPose, reachFollow, sameFollow, samePose, stepFollow, turnFollow } from "./follow";
import type { Follow, Regard } from "./follow";
import { clamp, lerp, smoothstep } from "./noise";
import { FIT, STEER_AXIS, WHEELBASE } from "./props/ridden-bike";
import type { RiddenBike } from "./props/ridden-bike";
import type { Wanderer } from "./props/wanderer";
import {
  CLEARS,
  STANDING,
  ahead,
  atRest,
  besideBike,
  getOff,
  getOn,
  headingTo,
  leapUp,
  parkedBike,
  rideReading,
  roverAt,
  shiftRover,
  stepRover,
  turnBetween,
} from "./rover";
import type { RideReading, Rover, Steering } from "./rover";
import type { Climb, Setting } from "./step-up";
import { recover } from "./ride-power";
import type { Door, Handling, Nook, Shift, Stage } from "./stage";
import {
  BODY,
  OPEN,
  airborne,
  ankleOf,
  astride,
  blendStances,
  crouching,
  diving,
  treadsAt,
  withFeet,
  pairOf,
  reachingUp,
  riding,
  standing,
  striding,
} from "./stance";
import type { Footing, Room, Stance } from "./stance";
import type { StationId } from "./stations";
import { CLIFF } from "./terrain";
import { towardBike } from "./walk-ground";
import { ALSO_AT, STATION_VIEWS } from "./views";
import type { SecondPlace } from "./views";
import { roundsFor } from "./bystanders";
import { climbing, setOut } from "./step-up";
import { HIP, KNEE } from "./walk";
import type { Round, Step } from "./walk";

/**
 * Where one sets out when the camera is too far from the shore: above the jetty, looking up the
 * road, with the cliff to its right
 */
const LANDING: Step = { x: -16.4, z: -13.2 };
const LANDING_HEADING = 0.02;
/** How far from the camera's own ground a place to begin on is looked for, in metres */
const BEGIN_REACH = 9;

/** How near one stands to a thing to read its sheet, and how far off a click walks up to it */
interface Manners {
  within: number;
  stand: number;
  /** Not from nearer than this: the thing is over one's head there */
  beyond?: number;
}
const USUAL: Manners = { within: 4.2, stand: 2.2 };
const MANNERS: Partial<Record<StationId, Manners>> = {
  energy: { within: 14, stand: 10, beyond: 6.5 },
  // On the porch's boards, inside its posts
  reading: { within: 4.2, stand: 1.6 },
  ride: { within: 5, stand: 2 },
  train: { within: 8, stand: 5 },
  guitar: { within: 6, stand: 3.4 },
  lake: { within: 8, stand: 4 },
  longmen: { within: 26, stand: 16 },
};
/** A thing a stage has at a place of its own is read as that stage says */
const mannersOn = (id: StationId, { sights }: Stage): Manners => sights?.[id] ?? MANNERS[id] ?? USUAL;

/** Radians off the walker's nose within which a thing is looked at, and is left again */
const FACING = 0.5;
const TURNED_AWAY = 1;
/** Seconds of standing still before a sheet opens, and metres one may shift without closing it */
const PAUSE = 0.45;
const SHIFT = 1.3;
/**
 * Metres from the cliff within which its climbers are out and its carving is wanted; farther off,
 * with the bridge and the pavilion in the same picture, it would cost more than it shows
 */
export const BY_THE_CLIFF = 30;
/** How near the bike has to be to be offered, and to get on it without going to it first */
const BIKE_OFFERED = 4.5;
const BIKE_AT_HAND = 2.4;
/** From how far off somebody who has never ridden it is told that they may */
const BIKE_IN_SIGHT = 18;
/** How far beyond a fence's near side one may come down for it to be offered */
const FENCE_AT_HAND = 1.9;
/** Seconds of laying a hand on the rock and looking up it, before the door opens */
export const CLIMB_DOOR_SECONDS = 1.9;
/** Of walking through any other door, and how fast one goes on through it */
const ENTER_SECONDS = 1;
const ENTER_PACE = 1.8;
/** Slow enough, in metres a second, to put a foot down and get off */
const GETS_OFF = 1;
/**
 * Out of the saddle the bike is tipped so far to either side, in radians, away from the foot that
 * presses; most of all a little after that crank points ahead
 */
const ROCK = 0.17;
const ROCK_LATE = 0.6;
/** Seconds in which the picture goes up to a nook, or away from it, and one takes one's place there */
const CLOSES = 0.85;
const TAKES_PLACE = 0.35;
/** From the jetty's end to where one goes in, and how far to the side away from the boat */
const DIVE_FAR = 4.4;
const DIVE_ASIDE = 0.35;

/**
 * How far over and under the body's own ground a sole finds something to stand on; heel, ball and tip
 * from the ankle, and what is too steep, or bends too much between them, to be one slope; how far ahead it is looked for
 * room, and how near the toes, the heel and the ankle come to where there is none
 */
const SOLE = {
  up: 0.38, stands: 0.3, down: 0.45, heel: 0.06, ball: 0.11, tip: 0.16, steep: 1.4, edge: 0.6, flat: 0.06,
  stride: 0.75, toes: 0.18, over: 0.06,
} as const;
/** How the ground lies under both feet: over the body's own ground, and how it rises ahead */
interface Lie {
  high: Footing;
  tilt: Footing;
}
const EVEN: Lie = { high: [0, 0], tilt: [0, 0] };

/** Something that can be done here and now, with a key or a button */
export type Offer = "ride" | "leap" | DoorId;

export interface StrollEvents {
  /** Stopped before a station's thing, or gone on from it */
  onNear(id: StationId | null): void;
  /** Through a door that leads to another page */
  onDoor(door: DoorId): void;
  /** On another stage from now on */
  onStage(stage: Stage): void;
  /** Before something that is looked at from close by, or gone on from it */
  onNook?(id: string | null): void;
  /** Off the end of the jetty: the lake takes over, and moves the walker with `plunge` */
  onPlunge(splash: Vec3): void;
}

/** Someone on an errand: where to, and what to turn to there */
interface Errand {
  goal: Step;
  face: Vec3 | null;
  /** Get on the bike there */
  mount: boolean;
  /** Go through this door there */
  door?: Door;
  tries: number;
}

const FRAME = new Matrix4();
const BIKE = new Matrix4();
const TURN = new Matrix4();
const X = new Vector3();
const Y = new Vector3();
const Z = new Vector3();

export class Stroll {
  private rover: Rover;
  private follow: Follow;
  private steering: Steering = STANDING;
  private errand: Errand | null = null;
  /** Whether one has leapt over something on this walk */
  private leapt = false;
  /** The rider wants to get off, and brakes first */
  private stopping = false;
  /** The door that was chosen in the saddle, to be gone to as soon as one has got off */
  private bound: Door | null = null;
  private stillFor = 0;
  /** 0..1 how much of an airborne stance shows */
  private air = 0;
  /** The thing whose sheet is open, and where the walker stood when it opened */
  private before: { id: StationId; x: number; z: number } | null = null;
  /** A sheet closed by hand stays closed until the walker has gone on, and none opens in its stead */
  private shut: { id: StationId; x: number; z: number } | null = null;
  /** The door one is going through, and for how long already */
  private passing: { door: Door; t: number } | null = null;
  /** What is looked at from close by, how far the picture is there (0..1), and how far one has taken one's place */
  private nook: Nook | null = null;
  private left: Nook | null = null;
  private close = 0;
  private placed = 0;
  private looked: Pose | null = null;
  private handling: Handling | null = null;
  /** One was sent to something else: no nook that lies by it is gone up to until one goes on by oneself */
  private sent = false;
  private shutNook: { id: string; x: number; z: number } | null = null;
  private plunging: { from: Vec3; splash: Vec3; heading: number; t: number } | null = null;
  private fresh = true;
  /** How one was seen last on foot: from there a step up or down sets out */
  private seen: { stance: Stance; at: Step; y: number; heading: number } | null = null;
  /** The step one is on, by where it began, and how one stood there */
  private setting: { from: Step; own: Setting } | null = null;

  constructor(
    private stage: Stage,
    private readonly body: Wanderer,
    private readonly wheels: RiddenBike,
    private readonly events: StrollEvents,
    /** Doors that lead somewhere on this site */
    private readonly open: ReadonlySet<DoorId>,
    parked: { at: Step; heading: number },
    /** From where the camera is, from before a door, or (null) from beside the jetty */
    from: Pose | Door | null,
    private readonly narrow: () => boolean,
    /** Whether the visitor has ridden the bike before, and knows that one can */
    private ridden = false,
    /**
     * Whether the bike is rocked in a sprint and the eye turns with a step on to something; where
     * motion is to be reduced one only stands up, and only steps
     */
    private readonly rocks = true
  ) {
    const { grid } = stage;
    const bike = parkedBike(grid, parked.at, parked.heading, stage.heightOf(parked.at.x, parked.at.z));
    let at: Step | null;
    let heading = LANDING_HEADING;
    let view: number | undefined;
    if (from === null) {
      at = null;
    } else if ("back" in from) {
      at = grid.nearest(from.back[0], from.back[2], 4);
      ({ heading, view } = from);
    } else {
      const [x, , z] = from.position;
      const [tx, , tz] = from.target;
      const far = Math.hypot(tx - x, tz - z) || 1;
      at = grid.nearest(x + ((tx - x) / far) * 2.6, z + ((tz - z) / far) * 2.6, BEGIN_REACH);
      if (at) heading = headingTo({ x, z }, { x: tx, z: tz });
    }
    at ??= grid.nearest(LANDING.x, LANDING.z) ?? LANDING;
    this.rover = roverAt(grid, at, heading, bike);
    this.follow = followFrom(view ?? heading, [at.x, this.rover.y, at.z], stage.rest?.(at.x, at.z));
    // Let the camera find its room before it is first asked for
    for (let n = 0; n < 40; n += 1) this.moveCamera(0.1);
    // Back through a door: the sheet that lies by it does not open of itself
    if (from && "back" in from) {
      const by = stage.stations.find((id) => this.away(id) <= this.mannersAt(id).within);
      if (by) this.shut = { id: by, ...this.rover.at };
    }
    this.dress(0);
  }

  get position(): Step {
    return this.rover.at;
  }

  /** Height of the soles, or of the wheels */
  get height(): number {
    return this.rover.y;
  }

  get onBike(): boolean {
    return this.rover.riding;
  }

  /** What the board on the bars shows; null off the bike */
  reading(): RideReading | null {
    return this.rover.riding ? rideReading(this.stage, this.rover) : null;
  }

  pose(): Pose {
    const { at, y } = this.rover;
    const own = followPose(this.follow, [at.x, y, at.z]);
    const by = this.nook ?? this.left;
    return by && this.close > 0 ? betweenPoses(own, by.look(), smoothstep(0, 1, this.close)) : own;
  }

  /** What one looks at from close by, and how near the picture has come to it, 0..1 */
  get closeBy(): { nook: string | null; close: number } {
    return { nook: this.nook?.id ?? null, close: this.close };
  }

  /** What the hands are at there */
  handle(handling: Handling | null): void {
    if (handling === this.handling) return;
    this.handling = handling;
    this.fresh = true;
  }

  /** Go up to a nook of this stage and look at it from close by; false when there is none of that name */
  approach(id: string): boolean {
    const nook = this.stage.nooks?.find((one) => one.id === id);
    if (!nook || this.passing || this.plunging) return false;
    this.errand = null;
    if (this.nook === nook) return true;
    this.closeSheetFor(nook);
    const goal = this.stage.grid.nearest(nook.at[0], nook.at[2], 1.5);
    if (goal) this.send({ goal, face: nook.front, mount: false, tries: 0 });
    return true;
  }

  private closeSheetFor(nook: Nook): void {
    if (this.before) this.events.onNear(null);
    this.before = null;
    this.shutNook = null;
    this.left = null;
    this.nook = nook;
    this.events.onNook?.(nook.id);
  }

  /** Away from it again; it is not gone up to of itself until one has gone on a little */
  stepBack(): void {
    if (!this.nook) return;
    this.shutNook = { id: this.nook.id, ...this.rover.at };
    this.left = this.nook;
    this.nook = null;
    this.events.onNook?.(null);
  }

  get inValley(): boolean {
    return this.stage.name === "valley";
  }

  byTheCliff(): boolean {
    return this.inValley &&
      Math.hypot(this.rover.at.x - CLIFF.x, this.rover.at.z - CLIFF.z) < BY_THE_CLIFF;
  }

  steer(steering: Steering): void {
    this.steering = steering;
    if (steering.forward === 0 && steering.side === 0) return;
    this.sent = false;
    this.stepBack();
    this.errand = null;
    this.bound = null;
  }

  look(yaw: number, pitch: number): void {
    this.follow = turnFollow(this.follow, yaw, pitch);
    this.fresh = true;
  }

  /** Nearer to the walker or farther back */
  draw(more: number): void {
    this.follow = reachFollow(this.follow, more);
    this.fresh = true;
  }

  /** The doors about, in the order the stage has them: on foot or in the saddle, wherever one looks */
  doors(): readonly DoorId[] {
    if (this.passing || this.plunging || this.nook || this.bound || this.errand?.door) return [];
    return this.stage.doors.filter((door) => this.open.has(door.id) && this.off(door) < door.near).map(({ id }) => id);
  }

  /** What the one key does here, and where it is; `far` when one has to go there first */
  offer(): { what: Offer; at: Vec3; far?: boolean } | null {
    const { rover } = this;
    if (rover.seat > 0 || rover.riding || this.passing || this.plunging || this.nook || this.errand) return null;
    const about = this.stage.doors.filter((one) => this.open.has(one.id) && this.off(one) < one.near);
    const told = (door: Door): { what: Offer; at: Vec3 } => ({ what: door.id, at: [door.at[0], door.at[1] + 1.9, door.at[2]] });
    const before = about.find((one) => this.at(one));
    if (before) return told(before);
    const { bike } = rover;
    // Under a roof the bike that waits outside is none of one's business
    const kept = !this.stage.rideable(bike.at.x, bike.at.z);
    const away = kept ? Infinity : Math.hypot(bike.at.x - rover.at.x, bike.at.z - rover.at.z);
    const ride = { what: "ride", at: [bike.at.x, bike.y + 1.25, bike.at.z] as Vec3 } as const;
    if (away < BIKE_AT_HAND) return ride;
    const nearest = about.sort((a, b) => this.off(a) - this.off(b))[0];
    if (nearest) return told(nearest);
    if (away < BIKE_OFFERED) return ride;
    // The first fence one stands before: that it can be leapt over is told once
    if (rover.rising !== null || rover.leap) return null;
    const { x, z } = ahead(rover.heading);
    if (rover.climb) return null;
    const over = this.leapt ? null : this.stage.grid.beyond(rover.at, x, z, CLEARS, FENCE_AT_HAND, rover.y);
    // What one steps on to by going on needs no word
    if (over && !this.stage.grid.ledge(rover.at, rover.y, x, z, KNEE)) return { what: "leap", at: [(rover.at.x + over.x) / 2, rover.y + 1.5, (rover.at.z + over.z) / 2] };
    return !this.ridden && away < BIKE_IN_SIGHT ? { ...ride, far: true } : null;
  }

  /** Metres to where one stands before a door */
  private off(door: Door): number {
    return Math.hypot(door.at[0] - this.rover.at.x, door.at[2] - this.rover.at.z);
  }

  private at(door: Door): boolean {
    return this.off(door) < door.within && Math.abs(turnBetween(this.rover.heading, door.heading)) < door.facing;
  }

  /** Jump; at the end of the jetty that is into the lake */
  jump(): void {
    if (this.passing || this.plunging || this.nook) return;
    this.errand = null;
    const lake = this.doorOf("lake");
    if (lake && !this.rover.riding && this.at(lake)) {
      this.plunge(lake);
      return;
    }
    this.rover = leapUp(this.rover, this.stage.grid);
    this.leapt ||= this.rover.leap !== null;
  }

  private doorOf(id: DoorId): Door | undefined {
    return this.open.has(id) ? this.stage.doors.find((door) => door.id === id) : undefined;
  }

  private plunge(lake: Door): void {
    const { at, y } = this.rover;
    const heading = lake.heading + DIVE_ASIDE;
    const splash: Vec3 = [at.x + Math.sin(heading) * DIVE_FAR, 0, at.z - Math.cos(heading) * DIVE_FAR];
    this.plunging = { from: [at.x, y, at.z], splash, heading, t: 0 };
    this.leave();
    this.events.onPlunge(splash);
  }

  /** Get on the bike or off it; from farther away, go to it first */
  bike(): void {
    const { rover } = this;
    if (this.passing || this.plunging) return;
    if (rover.riding) {
      this.errand = null;
      this.stopping = true;
      return;
    }
    // Under a roof the bike that waits outside is not within reach, however near the wall it leans
    if (!this.stage.rideable(rover.bike.at.x, rover.bike.at.z)) return;
    const spot = besideBike(this.stage.grid, rover.bike);
    if (!spot) return;
    if (Math.hypot(rover.bike.at.x - rover.at.x, rover.bike.at.z - rover.at.z) < BIKE_AT_HAND) {
      this.mount();
      return;
    }
    this.send({ goal: spot.at, face: null, mount: true, tries: 0 });
  }

  private mount(): void {
    this.rover = getOn(this.rover);
    this.ridden ||= this.rover.riding;
  }

  /** Go through the door that is offered; false when there is none */
  use(): boolean {
    const offer = this.offer();
    return offer !== null && offer.what !== "ride" && offer.what !== "leap" && this.choose(offer.what);
  }

  /** Go through one of the doors about: off the bike first, and up to it from wherever one stands */
  choose(id: DoorId): boolean {
    const door = this.doorOf(id);
    if (!door || this.passing || this.plunging) return false;
    if (this.rover.riding || this.rover.seat > 0) {
      this.bound = door;
      this.stopping = this.rover.riding;
      return true;
    }
    if (this.at(door)) {
      this.begin(door);
      return true;
    }
    const goal = this.stage.grid.nearest(door.at[0], door.at[2], 1.5);
    const errand = goal && { goal, face: door.up ? this.beyond(door, 3) : null, mount: false, door, tries: 0 };
    // Where no way leads there on foot the page behind it is opened all the same
    if (!errand || !this.send(errand)) this.events.onDoor(id);
    else this.shut = null;
    return true;
  }

  /** A place so many metres on from where one stands before a door, the way one looks there */
  private beyond({ at: [x, , z], heading }: Door, far: number): Vec3 {
    return [x + Math.sin(heading) * far, 0, z - Math.cos(heading) * far];
  }

  private begin(door: Door): void {
    if (door.id === "lake") {
      this.plunge(door);
      return;
    }
    this.passing = { door, t: 0 };
    this.leave();
    const goal = this.stage.grid.nearest(door.at[0], door.at[2], 1.5);
    if (goal) this.rover = { ...this.rover, way: [goal], face: null };
  }

  private send(errand: Errand): boolean {
    const { rover } = this;
    const from = rover.riding ? rover.bike.at : rover.at;
    const way = this.stage.grid.path(from, errand.goal);
    if (!way) return false;
    this.errand = errand;
    this.rover = { ...rover, way, face: rover.riding ? null : errand.face };
    return true;
  }

  /** The people about on this stage: one goes round them, also on a way that was clear before */
  goRound(people: readonly Round[]): void {
    const { grid } = this.stage;
    const { rover, errand } = this;
    grid.occupy(roundsFor(people, rover.at));
    if (rover.riding || rover.way.length === 0 || grid.clearOfPeople(rover.at, rover.way[0])) return;
    if (!errand || !this.send(errand)) this.rover = { ...rover, way: [] };
  }

  /** Go where a look meets the ground; false when it meets none that can be reached */
  toward(origin: Vec3, direction: Vec3): boolean {
    this.stepBack();
    this.sent = false;
    const goal = this.stage.grid.lookedAt(origin, direction, this.stage.heightOf);
    return goal !== null && this.send({ goal, face: null, mount: false, tries: 0 });
  }

  /**
   * Go up to a station's thing and turn to it; false when there is no way there. `second` means
   * its second place in the valley, as a click on the gear in the store does
   */
  visit(id: StationId, second = false): boolean {
    const { grid } = this.stage;
    if (!this.meets(id)) return false;
    this.stepBack();
    const also = second && !this.stage.sights ? ALSO_AT[id] : undefined;
    // The bike's own view is over the water
    const { x, z } = towardBike(this.rover.bike, this.rover.at);
    const from = id === "ride" ? [x, 0, z] : this.stage.sights?.[id]?.from ?? also?.from ?? STATION_VIEWS[id].pose.position;
    const anchor = id === "ride" ? this.anchorOf(id) : this.stage.sights?.[id]?.at ?? also?.anchor ?? STATION_VIEWS[id].anchor;
    const [dx, dz] = [from[0] - anchor[0], from[2] - anchor[2]];
    const { stand, within } = also ?? mannersOn(id, this.stage);
    const off = stand / (Math.hypot(dx, dz) || 1);
    // Before the thing, as its own view sees it; over water or rock, from whichever side one can
    const before = grid.nearest(anchor[0] + dx * off, anchor[2] + dz * off, 8);
    const seen = before && Math.hypot(before.x - anchor[0], before.z - anchor[2]) < within;
    const goal = seen ? before : grid.nearest(anchor[0], anchor[2], within + 4);
    if (!goal || !this.send({ goal, face: anchor, mount: false, tries: 0 })) return false;
    this.sent = true;
    this.shut = null;
    return true;
  }

  /** The sheet was closed by hand */
  closeSheet(): void {
    this.shut = this.before && { id: this.before.id, ...this.rover.at };
    this.before = null;
  }

  private leave(): void {
    if (this.before) this.events.onNear(null);
    this.stepBack();
    this.before = null;
    this.errand = null;
  }

  /** `dt` seconds on; whether the picture has changed */
  step(dt: number): boolean {
    if (this.plunging) return true;
    const asked = this.steering.forward !== 0 || this.steering.side !== 0;
    const steering = this.passing ? STANDING : this.stopping ? { ...STANDING, forward: -1 } : this.steering;
    if (this.stopping && this.rover.bike.speed < GETS_OFF) {
      this.rover = getOff(this.rover, this.stage.grid);
      this.stopping = this.rover.riding && this.rover.seat < 1;
    }
    if (this.bound && !this.rover.riding && this.rover.seat === 0) {
      const { id } = this.bound;
      this.bound = null;
      this.choose(id);
    }
    let busy = (asked && !this.passing) || this.stopping || !atRest(this.rover) || this.passing !== null;
    if (busy) {
      const before = this.rover;
      this.rover = stepRover(this.stage, before, steering, this.follow.yaw, dt);
      this.passGates(before);
    }
    if (!busy || !this.rover.riding) this.rest(dt);
    if (this.steering.turn !== 0) {
      this.look(this.steering.turn * 1.9 * dt, 0);
      busy = true;
    }
    this.runErrand();
    if (this.passing) this.pass(this.passing, dt);
    const airborneNow = this.rover.rising !== null || this.rover.leap !== null ? 1 : 0;
    const air = lerp(this.air, airborneNow, Math.min(1, dt * (airborneNow ? 16 : 12)));
    if (Math.abs(air - this.air) > 1e-3) busy = true;
    this.air = Math.abs(air - airborneNow) < 0.01 ? airborneNow : air;
    this.stillFor = atRest(this.rover) && !asked ? this.stillFor + dt : 0;
    this.notice();
    const moved = this.nook || this.left ? this.closeIn(dt) : this.moveCamera(dt);
    if (busy || moved || this.fresh) this.dress(dt);
    const changed = busy || moved || this.fresh;
    this.fresh = false;
    return changed;
  }

  /** Up to what is looked at from close by, or away from it; whether the picture has changed by it */
  private closeIn(dt: number): boolean {
    const by = this.nook ?? this.left;
    if (!by) return false;
    const [close, placed] = [this.close, this.placed];
    const goes = (from: number, on: boolean, seconds: number): number =>
      clamp(from + (on ? dt : -dt) / (this.rocks ? seconds : 1e-3), 0, 1);
    this.close = goes(close, this.nook !== null, CLOSES);
    this.placed = goes(placed, this.nook !== null && !this.errand && atRest(this.rover), TAKES_PLACE);
    if (this.close === 0 && this.placed === 0) {
      this.left = null;
      this.looked = null;
      this.handling = null;
      return true;
    }
    const looks = by.look();
    const moved = close !== this.close || placed !== this.placed || !this.looked || !samePose(looks, this.looked);
    this.looked = looks;
    // Behind the picture one's own eye turns to the same thing, for the way back
    this.moveCamera(dt);
    return moved;
  }

  /** Standing still or on foot one gets one's breath back; nothing of the picture changes by it */
  private rest(dt: number): void {
    const { bike } = this.rover;
    const legs = recover(bike.legs, dt);
    if (legs !== bike.legs) this.rover = { ...this.rover, bike: { ...bike, legs } };
  }

  /**
   * On to another stage in full motion: place, heading, camera and bike are told as the new stage
   * tells them, and nothing else changes.
   */
  enterStage(stage: Stage, shift: Shift): void {
    this.leave();
    this.shut = null;
    this.stage = stage;
    this.shiftAll(shift);
    this.events.onStage(stage);
  }

  /** Walker, bike and camera told by a shift, all in the motion they are in */
  private shiftAll(shift: Shift): void {
    this.rover = shiftRover(this.rover, shift);
    const { yaw, seen, high } = this.follow;
    this.follow = {
      ...this.follow, yaw: yaw + shift.turn, seen: seen + shift.turn, high: high + shift.move[1],
    };
    this.fresh = true;
  }

  /**
   * Through a gate. While its stage is still on its way one goes over a stretch that looks the
   * same again, or, where there is none, is held before it
   */
  private passGates(before: Rover): void {
    const { rover } = this;
    const gate = this.stage.gates.find((one) => one.passed(before.at, rover.at));
    if (!gate) return;
    const next = gate.to();
    if (next) this.enterStage(next, gate.shift);
    else if (gate.again) this.shiftAll(gate.again);
    else this.rover = { ...before, speed: { x: 0, z: 0 }, bike: { ...before.bike, speed: 0 } };
  }

  /** The walker has come to rest, or was held up: is the errand done? */
  private runErrand(): void {
    const { errand, rover } = this;
    if (!errand || !atRest(rover)) return;
    const at = rover.riding ? rover.bike.at : rover.at;
    const left = Math.hypot(errand.goal.x - at.x, errand.goal.z - at.z);
    if (errand.mount && left < 1.2) {
      this.errand = null;
      this.mount();
      return;
    }
    if (errand.door && (left < 1.2 || errand.tries >= 3)) {
      this.errand = null;
      this.begin(errand.door);
      return;
    }
    if (left < 1.2 || errand.tries >= 3) {
      this.errand = null;
      if (errand.face && !rover.riding) this.rover = { ...rover, face: errand.face };
      return;
    }
    // Where the bike cannot go one goes on foot, but only to see something: a place on the ground
    // is no reason to be taken off the bike
    if (rover.riding && !errand.face) {
      this.errand = null;
      return;
    }
    if (rover.riding) this.rover = getOff(rover, this.stage.grid);
    const next = { ...errand, tries: errand.tries + 1 };
    this.errand = next;
    if (this.rover.seat === 0 && !this.send(next)) this.errand = null;
  }

  private pass(passing: { door: Door; t: number }, dt: number): void {
    const { rover } = this;
    if (rover.way.length > 0) return;
    const [x, , z] = passing.door.at;
    if (Math.abs(turnBetween(rover.heading, passing.door.heading)) > 0.12 && passing.t === 0) {
      const { heading } = passing.door;
      this.rover = { ...rover, face: [x + Math.sin(heading) * 3, 0, z - Math.cos(heading) * 3] };
      return;
    }
    const t = passing.t + dt;
    this.passing = { door: passing.door, t };
    if (!passing.door.up) {
      this.enter(passing.door, passing.t, t, dt);
      return;
    }
    // The look goes up the stone with the hand
    const up = smoothstep(0.35, CLIMB_DOOR_SECONDS, t);
    this.follow = {
      ...this.follow, since: 0,
      yaw: this.follow.yaw + turnBetween(this.follow.yaw, passing.door.heading) * Math.min(1, dt * 3),
      pitch: lerp(this.follow.pitch, 0.6, up * Math.min(1, dt * 4)),
      reach: lerp(this.follow.reach, 2.4, Math.min(1, dt * 1.6)),
    };
    if (passing.t < CLIMB_DOOR_SECONDS && t >= CLIMB_DOOR_SECONDS) this.events.onDoor(passing.door.id);
  }

  /** On through an open door, as far as there is floor, the camera close behind */
  private enter(door: Door, before: number, t: number, dt: number): void {
    // Kept in motion a moment longer than the page needs, so that nobody stops on the threshold
    if (t < ENTER_SECONDS + 0.4) {
      const { x, z } = ahead(door.heading);
      this.rover = { ...this.rover, speed: { x: x * ENTER_PACE, z: z * ENTER_PACE } };
    }
    this.follow = {
      ...this.follow, since: 0,
      yaw: this.follow.yaw + turnBetween(this.follow.yaw, door.heading) * Math.min(1, dt * 3),
      reach: lerp(this.follow.reach, 2.8, Math.min(1, dt * 1.6)),
    };
    if (before < ENTER_SECONDS && t >= ENTER_SECONDS) this.events.onDoor(door.id);
  }

  /** The page did not go anywhere after all: let the walker be */
  comeAway(): void {
    this.passing = null;
    this.plunging = null;
    this.fresh = true;
  }

  private moveCamera(dt: number): boolean {
    const { rover } = this;
    const { bike } = rover;
    const regard = this.nook ? { at: this.nook.beyond ?? this.nook.front, sheet: null } : this.before ? this.regardOf(this.before.id) : this.doorRegard();
    const next = stepFollow(this.follow, this.stage.grid, {
      at: [rover.at.x, rover.y, rover.at.z],
      // Where motion is to be reduced the eye does not turn with a step on to something
      heading: rover.climb && !this.rocks ? this.follow.yaw : rover.heading,
      pace: rover.riding ? Math.max(0, bike.speed) : rover.leap ? 3
        : rover.climb ? rover.climb.far / rover.climb.seconds : Math.hypot(rover.speed.x, rover.speed.z),
      riding: rover.riding,
      slope: rover.riding ? bike.slope : 0,
      glance: rover.riding ? this.stage.glance?.(rover.at.x, rover.at.z, rover.heading) : null,
      rest: this.stage.rest?.(rover.at.x, rover.at.z),
    }, regard, this.stage.heightOf, dt, this.narrow());
    const moved = !sameFollow(this.follow, next);
    this.follow = next;
    return moved;
  }

  /** Standing before a door the camera turns to what is behind it */
  private doorRegard(): Regard | null {
    if (this.stillFor < PAUSE || this.passing) return null;
    const door = this.stage.doors.find((one) => this.open.has(one.id) && this.at(one));
    if (!door || this.rover.riding) return null;
    const [x, y, z] = door.at;
    return { at: [x + Math.sin(door.heading) * 4, y + 1.6, z - Math.cos(door.heading) * 4], sheet: null };
  }

  /**
   * The second place of a station's thing in the valley, where it has one and that is the nearer
   * one for whoever walks here: the gear in the store beside the house, not the boulder at the cliff
   */
  private second(id: StationId): SecondPlace | null {
    const also = ALSO_AT[id];
    if (!also || this.stage.sights) return null;
    const { x, z } = this.rover.at;
    const [first, other] = [STATION_VIEWS[id].anchor, also.anchor];
    return Math.hypot(other[0] - x, other[2] - z) < Math.hypot(first[0] - x, first[2] - z) ? also : null;
  }

  /** How near one reads a thing's sheet and how far off one stands, at the place it is met at */
  private mannersAt(id: StationId): Manners {
    return this.second(id) ?? mannersOn(id, this.stage);
  }

  /** Where a station's thing is; the bike is wherever it was left, and a stage may have its own */
  anchorOf(id: StationId): Vec3 {
    const { bike } = this.rover;
    if (id === "ride") return [bike.at.x, bike.y + 0.7, bike.at.z];
    return this.stage.sights?.[id]?.at ?? this.second(id)?.anchor ?? STATION_VIEWS[id].anchor;
  }

  /** Whether a station's thing is met on the stage one is on */
  meets(id: StationId): boolean {
    return !this.stage.sights || id in this.stage.sights;
  }

  /** The name of the stage one is on */
  get on(): string {
    return this.stage.name;
  }

  private regardOf(id: StationId): Regard {
    return { at: this.anchorOf(id), sheet: STATION_VIEWS[id].paper };
  }

  /** How far a station's thing is off the walker's nose, in radians */
  private offNose(id: StationId): number {
    const { at, heading } = this.rover;
    const [x, , z] = this.anchorOf(id);
    return Math.abs(turnBetween(heading, headingTo(at, { x, z })));
  }

  private away(id: StationId): number {
    const [x, , z] = this.anchorOf(id);
    return Math.hypot(x - this.rover.at.x, z - this.rover.at.z);
  }

  /** Whoever has stopped before a nook, looking at it, is taken up to it */
  private noticeNook(): boolean {
    if (this.nook) return true;
    const { at, heading, riding: on, seat } = this.rover;
    if (this.shutNook && Math.hypot(at.x - this.shutNook.x, at.z - this.shutNook.z) > SHIFT * 0.6) this.shutNook = null;
    if (this.sent || on || seat > 0 || this.stillFor < PAUSE || this.passing || this.errand) return false;
    const off = ({ front: [x, , z] }: Nook): number => Math.abs(turnBetween(heading, headingTo(at, { x, z })));
    const near = (this.stage.nooks ?? []).filter((one) => {
      const away = Math.hypot(one.front[0] - at.x, one.front[2] - at.z);
      return one.id !== this.shutNook?.id && away < one.within && off(one) < (one.facing?.(away) ?? FACING);
    });
    const best = near.sort((a, b) => off(a) - off(b))[0];
    return best !== undefined && this.approach(best.id);
  }

  private notice(): void {
    if (this.noticeNook()) return;
    if (this.before) {
      const { id, x, z } = this.before;
      const shifted = Math.hypot(this.rover.at.x - x, this.rover.at.z - z);
      if (shifted < SHIFT && this.offNose(id) < TURNED_AWAY) return;
      this.before = null;
      this.events.onNear(null);
    }
    if (this.shut) {
      if (Math.hypot(this.rover.at.x - this.shut.x, this.rover.at.z - this.shut.z) < SHIFT) return;
      if (this.away(this.shut.id) > this.mannersAt(this.shut.id).within + 1) this.shut = null;
    }
    // Nobody reads in the saddle: whoever has just got on wants to be off
    if (this.rover.riding || this.rover.seat > 0) return;
    if (this.stillFor < PAUSE || this.passing || this.errand) return;
    // Right before a door nobody wants to read; a few steps from it a thing still has its sheet
    if (this.stage.doors.some((door) => this.open.has(door.id) && this.at(door))) return;
    let best: StationId | null = null;
    let bestScore = Infinity;
    for (const id of this.stage.stations) {
      const { within, beyond = 0 } = this.mannersAt(id);
      const away = this.away(id);
      const off = this.offNose(id);
      if (id === this.shut?.id || away > within || away < beyond || off > FACING) continue;
      // The Buddha is seen by whoever looks up at him
      if (id === "longmen" && this.follow.pitch < 0.1) continue;
      const score = off + away / within;
      if (score >= bestScore) continue;
      best = id;
      bestScore = score;
    }
    if (!best) return;
    this.before = { id: best, ...this.rover.at };
    this.events.onNear(best);
  }

  // ── What it looks like ──────────────────────────────────────────────────────────────

  /**
   * What lies under a sole that is `z` ahead of the body and `x` to its left: how far over it, and
   * how steeply it rises ahead, in radians
   */
  private under(x: number, z: number, up: number = SOLE.up): [high: number, tilt: number] {
    const { at, y, heading } = this.rover;
    const [s, c] = [Math.sin(heading), Math.cos(heading)];
    const look = (far: number): number =>
      this.stage.grid.soleAt(at.x + s * far - c * x, at.z - c * far - s * x, y, up, SOLE.down);
    const [heel, own, toes] = [look(z - SOLE.heel), look(z), look(z + SOLE.ball)];
    const [before, behind] = [(toes - own) / SOLE.ball, (own - heel) / SOLE.heel];
    if (Math.abs(before) < SOLE.steep && Math.abs(before - behind) < SOLE.edge) {
      return [own - y, Math.atan((toes - heel) / (SOLE.ball + SOLE.heel))];
    }
    // Half over the edge of a step the foot stands on that step, never in it
    const parts = [heel, own, toes, look(z + SOLE.tip)];
    // Under one part of it alone there is no step, but the rim of a board that stands upright
    const holds = parts.filter((there, n) =>
      parts.some((other, k) => k !== n && Math.abs(other - there) < SOLE.flat) || (n === 1 && !Number.isNaN(there)));
    return [holds.length === 0 ? 0 : Math.max(...holds) - y, 0];
  }

  /** The same for both feet of whoever stands */
  private stood(): Lie {
    const [a, b] = [this.under(0.1, 0.05, SOLE.stands), this.under(-0.1, -0.04, SOLE.stands)];
    return { high: [a[0], b[0]], tilt: [a[1], b[1]] };
  }

  /** How far an ankle can go before the toes meet something high, or there is nothing under the foot */
  private room(): Room {
    const { at, y, heading } = this.rover;
    const [s, c] = [Math.sin(heading), Math.cos(heading)];
    const reach = (way: number): number => {
      for (let far = 0.1; far < SOLE.stride; far += 0.03) {
        const there = this.stage.grid.soleAt(at.x + s * far * way, at.z - c * far * way, y, HIP, SOLE.down);
        if (there > y + SOLE.up) return Math.max(0, far - (way > 0 ? SOLE.toes : SOLE.heel * 2));
        if (Number.isNaN(there)) return Math.max(0, far - SOLE.over);
      }
      return Infinity;
    };
    return { ahead: reach(1), back: reach(-1) };
  }

  /** And in the cycle of steps: a foot in the air goes from what it left to what it comes down on */
  private treads(phase: number, run: number, room: Room): Lie {
    const own = (part: number, x: number): [number, number] => {
      const { from, to, now, way } = treadsAt(part, run);
      const look = (z: number): [number, number] => this.under(x, clamp(z, -room.back, room.ahead));
      const left = look(from);
      if (way === 0) return left;
      const comes = look(to);
      // Up at once and down at last, clear of the edge between
      const share = comes[0] > left[0] ? smoothstep(0, 0.5, way) : smoothstep(0.45, 1, way);
      const clear = Math.min(0.06, Math.abs(comes[0] - left[0]) * 0.4) * Math.sin(Math.PI * way);
      // And over whatever swells between the two
      return [Math.max(lerp(left[0], comes[0], share) + clear, look(now)[0]), lerp(left[1], comes[1], share)];
    };
    const wide = lerp(0.075, 0.05, run);
    const [a, b] = [own(phase, wide), own(phase + 0.5, -wide)];
    return { high: [a[0], b[0]], tilt: [a[1], b[1]] };
  }

  private onFoot(): Stance {
    const { rover } = this;
    if (rover.climb) return this.stepping(rover.climb);
    const pace = rover.leap ? 0 : Math.hypot(rover.speed.x, rover.speed.z);
    const go = smoothstep(0.12, 1, pace);
    const off = rover.leap !== null || rover.rising !== null;
    const stood = go < 1 && !off ? this.stood() : EVEN;
    const rest = standing(stood.high, stood.tilt);
    let stance = rest;
    if (go > 0) {
      const { phase, run } = rover;
      const room = off ? OPEN : this.room();
      const lie = off ? EVEN : this.treads(phase, run, room);
      const climb = off ? 0 : clamp(this.under(0, 0.6)[0], -0.28, 0.28) / 0.6;
      const goes = striding(phase, run, climb, lie.high, room, lie.tilt);
      stance = blendStances(rest, goes, go);
      // Half way between standing and going the feet stay on what they stand on
      if (!off && go < 1 && [...lie.high, ...stood.high].some((high) => Math.abs(high) > 0.01)) {
        stance = withFeet(stance, pairOf((k): Vec3 => {
          const [a, b] = [ankleOf(rest, k), ankleOf(goes, k)];
          return [lerp(a[0], b[0], go), lerp(a[1], b[1], go), lerp(a[2], b[2], go)];
        }));
      }
    }
    if (rover.give > 0.01) stance = blendStances(stance, crouching(rover.give), Math.min(1, rover.give * 1.3) * 0.85);
    if (this.air > 0) {
      const rise = rover.leap ? 1 - 2 * rover.leap.t : clamp((rover.rising ?? -2) / 4.5, -1, 1);
      stance = blendStances(stance, airborne(rise, rover.leap ? 0.9 : Math.max(rover.run, pace / 6)), this.air);
    }
    if (this.passing?.door.up) stance = blendStances(stance, reachingUp(1), smoothstep(0.05, 1.1, this.passing.t));
    return stance;
  }

  /** On a step up, down or over something: from how one was seen when it began */
  private stepping(climb: Climb): Stance {
    const { seen } = this;
    if (this.setting?.from !== climb.from) {
      const { stance, at, y, heading } = seen ?? { stance: standing(), at: climb.from, y: climb.y0, heading: this.rover.heading };
      this.setting = { from: climb.from, own: setOut(climb, stance, at, y, heading) };
    }
    return climbing(climb, this.setting.own, this.rover.heading);
  }

  private inSaddle(): Stance {
    const { bike } = this.rover;
    const steer = -Math.atan(WHEELBASE * bike.bend);
    const seated = riding(FIT, bike.crank, bike.stood, steer, STEER_AXIS, this.rock());
    const stop = 1 - smoothstep(0.15, 1.1, bike.speed);
    if (stop <= 0) return seated;
    return blendStances(seated, astride(FIT, bike.crank, steer, STEER_AXIS), stop);
  }

  /** How far the bike is tipped to its right by who stands on the pedals */
  private rock(): number {
    const { bike, seat } = this.rover;
    return this.rocks ? bike.stood * seat * ROCK * Math.cos(bike.crank - ROCK_LATE) : 0;
  }

  /** The bike's frame in the world: on its two wheels, leaned into the bend */
  private bikeFrame(lift: number): Matrix4 {
    const { bike, riding: on } = this.rover;
    const flat = 1 / Math.hypot(1, bike.slope);
    X.set(Math.sin(bike.heading) * flat, bike.slope * flat, -Math.cos(bike.heading) * flat);
    Z.set(Math.cos(bike.heading), 0, Math.sin(bike.heading));
    // Left standing it leans on its stand
    const waits = (1 - smoothstep(0.15, 1.1, bike.speed)) * (on ? 0.1 : 0.05);
    const lean = bike.lean + this.rock() - waits;
    Y.crossVectors(Z, X);
    BIKE.makeBasis(X, Y, Z);
    BIKE.multiply(TURN.makeRotationX(lean));
    return BIKE.setPosition(bike.at.x, bike.y + lift, bike.at.z);
  }

  /** Bring the models to where the walker and the bike are */
  private dress(_dt: number): void {
    const { rover } = this;
    const { bike } = rover;
    const lift = rover.riding ? Math.max(0, rover.y - bike.y) : 0;
    const frame = this.bikeFrame(rover.rising !== null ? lift : 0);
    this.wheels.pose(frame, bike.rolled, bike.crank, -Math.atan(WHEELBASE * bike.bend) + (rover.riding ? 0 : 0.18));

    const seat = smoothstep(0, 1, rover.seat);
    let stance: Stance;
    if (seat < 1) {
      this.standAt(rover);
      stance = this.onFoot();
      this.seen = { stance, at: rover.at, y: rover.y, heading: rover.heading };
    } else {
      stance = this.inSaddle();
    }
    if (seat > 0) {
      // The body's frame on the bike: its front ahead, its left where the bike's left is
      const inSaddle = TURN.makeBasis(X.set(0, 0, -1), Y.set(0, 1, 0), Z.set(1, 0, 0)).premultiply(frame);
      if (seat >= 1) FRAME.copy(inSaddle);
      else {
        blendFrames(FRAME, inSaddle, seat, 0.1 * Math.sin(Math.PI * seat));
        stance = blendStances(stance, legOver(this.inSaddle(), Math.sin(Math.PI * seat), rover.beside), seat);
      }
    }
    if (this.handling && this.placed > 0) {
      const { at, heading, stance: busy } = this.handling;
      const k = smoothstep(0, 1, this.placed);
      const own = rover.at;
      this.standAt({
        ...rover, speed: { x: 0, z: 0 }, heading: rover.heading + turnBetween(rover.heading, heading) * k,
        at: { x: lerp(own.x, at.x, k), z: lerp(own.z, at.z, k) },
      });
      stance = blendStances(stance, busy, k);
    }
    this.body.mesh.visible = this.follow.far > TOO_NEAR || this.close > 0.3;
    this.body.pose(stance, FRAME, rover.seat > 0.5);
  }

  private standAt({ at, y, heading, speed }: Rover): void {
    const pace = Math.hypot(speed.x, speed.z);
    const into = clamp(turnBetween(heading, Math.atan2(speed.x, -speed.z)), -0.6, 0.6);
    FRAME.makeBasis(
      X.set(-Math.cos(heading), 0, -Math.sin(heading)),
      Y.set(0, 1, 0),
      Z.set(Math.sin(heading), 0, -Math.cos(heading))
    );
    // Leaning into a turn at a run
    if (pace > 2.5) FRAME.multiply(TURN.makeRotationZ(into * 0.25));
    FRAME.setPosition(at.x, y, at.z);
  }

  /** `t` seconds after leaving the boards: the arc head first into the lake */
  playPlunge(t: number): void {
    const { plunging } = this;
    if (!plunging) return;
    const { from, splash, heading } = plunging;
    const u = clamp((t - RING_BURN) / LEAP_TIP, 0, 1);
    const gather = smoothstep(0, RING_BURN * 0.7, t) * (1 - smoothstep(RING_BURN * 0.8, RING_BURN + 0.08, t));
    const x = lerp(from[0], splash[0], Math.min(1, u * 1.35));
    const z = lerp(from[2], splash[2], Math.min(1, u * 1.35));
    const y = from[1] + 5.4 * u * (1 - u) - (from[1] + 3.6) * u * u;
    // Over from the first moment: seen from behind, a body that rises upright seems to float
    const over = Math.PI * 0.94 * smoothstep(0, 0.56, u);
    // It turns about the middle of the body, not about the soles
    FRAME.makeBasis(
      X.set(-Math.cos(heading), 0, -Math.sin(heading)),
      Y.set(0, 1, 0),
      Z.set(Math.sin(heading), 0, -Math.cos(heading))
    ).setPosition(x, y + BODY.standing, z);
    FRAME.multiply(TURN.makeRotationX(over)).multiply(TURN.makeTranslation(0, -BODY.standing, 0));
    const stance = blendStances(blendStances(standing(), crouching(0.7), gather), diving(), smoothstep(0, 0.3, u));
    this.body.mesh.visible = true;
    this.body.pose(stance, FRAME, false);
  }
}

/** The leg on the far side swung over the saddle, `high` 0..1 */
function legOver(s: Stance, high: number, beside: 1 | -1): Stance {
  const k = beside === 1 ? 1 : 0;
  const out = beside === 1 ? -1 : 1;
  const thigh = [...s.thigh] as [Vec3, Vec3];
  const shin = [...s.shin] as [Vec3, Vec3];
  const mix = (a: Vec3, b: Vec3): Vec3 => [lerp(a[0], b[0], high), lerp(a[1], b[1], high), lerp(a[2], b[2], high)];
  thigh[k] = mix(thigh[k], [out * 0.85, -0.15, -0.5]);
  shin[k] = mix(shin[k], [out * 0.6, -0.35, -0.72]);
  return { ...s, thigh, shin };
}

const FROM = { at: new Vector3(), x: new Vector3(), y: new Vector3(), z: new Vector3() };
const TO = { at: new Vector3(), x: new Vector3(), y: new Vector3(), z: new Vector3() };

/** Bring `frame` `t` of the way to `to`, `lift` metres higher on the way */
function blendFrames(frame: Matrix4, to: Matrix4, t: number, lift: number): void {
  frame.extractBasis(FROM.x, FROM.y, FROM.z);
  FROM.at.setFromMatrixPosition(frame);
  to.extractBasis(TO.x, TO.y, TO.z);
  TO.at.setFromMatrixPosition(to);
  FROM.y.lerp(TO.y, t).normalize();
  FROM.z.lerp(TO.z, t);
  FROM.z.addScaledVector(FROM.y, -FROM.z.dot(FROM.y)).normalize();
  FROM.x.crossVectors(FROM.y, FROM.z);
  FROM.at.lerp(TO.at, t);
  FROM.at.y += lift;
  frame.makeBasis(FROM.x, FROM.y, FROM.z).setPosition(FROM.at);
}

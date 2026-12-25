/**
 * A stage: one piece of the world somebody can be about in, with ground of its own, a road, doors
 * and the ways to other stages. The valley is the first. Whoever walks or rides knows nothing but
 * the stage they are on; `Stroll.enterStage` puts them on another one in full motion.
 *
 * Everything is in the stage's own coordinates: x east, y up, z south, metres. A heading is 0 to
 * the north (-z) and grows to the right.
 */
import type { Pose, Vec3 } from "./camera";
import type { DoorId } from "./door-names";
import type { Stance } from "./stance";
import type { StationId } from "./stations";
import type { Step, WalkGrid } from "./walk";

export interface RoadSpot extends Step {
  /** Which way the road runs here, as a unit vector over the ground */
  dirX: number;
  dirZ: number;
}

export interface Door {
  id: DoorId;
  /** Where one has to stand to be offered it, how near, and how far off its heading one may look */
  at: Vec3;
  within: number;
  facing: number;
  /** From how near one is told of it, whichever way one looks, on foot and in the saddle */
  near: number;
  /** Which way one looks when standing before it, and again on coming back */
  heading: number;
  back: Vec3;
  /** Which way the camera looks on coming back, where that is another one than the walker's */
  view?: number;
  /** A hand is laid on what stands there, and the look goes up it; other doors are walked through */
  up?: boolean;
}

/** Where somebody stands who comes back through a door, and where the bike waits for them */
export interface Landing {
  stage: Stage;
  door: Door;
  bike: { at: Step; heading: number };
}

/** How a place on one stage is told on the next: turned about the up axis first, then moved */
export interface Shift {
  /** Radians, to the right positive, as headings grow */
  turn: number;
  /** Added to a place after the turn */
  move: Vec3;
}

/** A way to another stage: the middle of a tunnel, say */
export interface Gate {
  /** Whether somebody who went from `from` to `to` has just passed it, the right way round */
  passed(from: Step, to: Step): boolean;
  /** The stage behind it; null while it is still on its way */
  to(): Stage | null;
  shift: Shift;
  /**
   * Where to go on meanwhile: a piece of the way back that looks just like here, one lamp of a
   * tunnel, say, so that nobody has to wait. Without it one is held before the gate
   */
  again?: Shift;
}

/** The road of a stage: its nearest point, how far off and how far along; a place on it; its length */
export interface Road {
  nearestRoad(x: number, z: number): { distance: number; s: number };
  roadAt(s: number): RoadSpot;
  roadLength(): number;
}

/** What lies beyond a stage: the gate that leads there, and the road as far as the gate */
export interface Beyond {
  gate: Gate;
  road: Road;
  /** Told the stage one sets out from once it stands, so that a gate can lead back to it */
  from?(stage: Stage): void;
  /** Where one comes back through a door that is not the valley's own; null when it knows none */
  arrive?(door: DoorId): Promise<Landing | null>;
}

/**
 * A station's thing as one stage has it, where that is another place than the valley's: where it
 * is, from which side it is looked at, how near one stands to read its sheet, and how far off a
 * click walks up to it
 */
export interface Sight {
  at: Vec3;
  from: Vec3;
  within: number;
  stand: number;
}

/**
 * Something on a stage that is looked at from close by, a case of books for one: whoever stops before
 * it is taken to their place at it, and the picture goes up to it until they go on
 */
export interface Nook {
  id: string;
  /** Where one stands at it, and the heading of whoever looks at it squarely */
  at: Vec3;
  heading: number;
  /** The middle of its front, and how near one has to have stopped before that */
  front: Vec3;
  within: number;
  /** How far off one's nose it may lie then, in radians, from so many metres; as with a station's thing when left out */
  facing?(away: number): number;
  /** What one's own camera turns to meanwhile, for the way back; its front when left out */
  beyond?: Vec3;
  /** How it is looked at now */
  look(): Pose;
}

/** Somebody busy with their hands at a nook: where they stand there, which way, and how */
export interface Handling {
  at: Step;
  heading: number;
  stance: Stance;
}

/** Something worth a look that lies aside of the way: how far to turn to it, and how much of that */
export interface Glance {
  /** Radians to the right of the way one rides */
  turn: number;
  /** 0..1: all of it on the stretches where it lies open before one */
  share: number;
}

/**
 * How the camera rests behind whoever goes about in a room: lower than outdoors, nearer and to their
 * right, so that they do not stand before what they walk towards
 */
export interface Rest {
  /** 0..1 how much of it holds here: none outdoors, all of it well inside */
  share: number;
  /** Height over the soles of the point it turns about, and how far it looks over the horizon */
  high: number;
  level: number;
  /** How far back it stands, as a part of what the visitor wants outdoors; the same on a tall screen; no nearer than `least` */
  near: number;
  nearNarrow: number;
  least: number;
  /** Metres to the walker's right, and the same on a tall screen */
  aside: number;
  asideNarrow: number;
  /** Where the camera may be at all, whatever stands open there; anywhere when left out */
  keeps?(x: number, z: number): boolean;
}

export interface Stage extends Road {
  name: string;
  /** The ground one can stand on, and what is in the camera's way */
  grid: WalkGrid;
  /** The bare ground everywhere, for the camera and for looking where a click meets it */
  heightOf(x: number, z: number): number;
  /** Whether bikes are let in at a place at all */
  rideable(x: number, z: number): boolean;
  /**
   * The way by which a bike that sets off here is brought on to the road, where somebody would else
   * have to find it first: beside the cabin. Null elsewhere, and where there is none; empty while
   * the ways there are still being looked for
   */
  wayToRoad?(at: Step): Step[] | null;
  /** How much of a slope the legs feel, up and down; all of it when left out */
  uphill?: number;
  /** Where the camera of whoever rides here looks aside, and stands higher to look over the wall */
  glance?(x: number, z: number, heading: number): Glance | null;
  /** How the camera of whoever is on foot rests here, where that is another way than outdoors */
  rest?(x: number, z: number): Rest | null;
  /** Doors to other pages, and the stations whose sheets open here */
  doors: readonly Door[];
  stations: readonly StationId[];
  /** Where this stage has those things itself: then no others are met here */
  sights?: Partial<Record<StationId, Sight>>;
  /** What is looked at from close by here */
  nooks?: readonly Nook[];
  gates: readonly Gate[];
}

const turned = (x: number, z: number, turn: number): Step => {
  const [s, c] = [Math.sin(turn), Math.cos(turn)];
  return { x: x * c - z * s, z: x * s + z * c };
};

/** A place, and a way over the ground, as the next stage tells them */
export function shiftPlace({ turn, move }: Shift, { x, z }: Step): Step {
  const at = turned(x, z, turn);
  return { x: at.x + move[0], z: at.z + move[2] };
}
export function shiftWay({ turn }: Shift, { x, z }: Step): Step {
  return turned(x, z, turn);
}
/** The way back through the same gate */
export function shiftBack({ turn, move }: Shift): Shift {
  const { x, z } = turned(-move[0], -move[2], -turn);
  return { turn: -turn, move: [x, -move[1], z] };
}

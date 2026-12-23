import { Quaternion, Vector3 } from "three";
import type { PassingState } from "../render/passer";
import type { PoseName } from "../render/poses";
import type { CameraRest } from "./camera";
import { blendLook, type Look, LOOKS, makeLook } from "../render/look";
import { INK, rgb } from "../render/palette";
import { standing } from "./actor";
import { LAKE } from "./sky";

/** Seconds the fall to the first playable moment takes, once it is under way. */
const FALL_SECONDS = 3.4;
/** Seconds before it, in from the lake, in which there is only the deep and the quiet of falling. */
export const QUIET_SECONDS = 0.5;
/** Seconds the whole way in from the lake takes. */
export const OPENING_SECONDS = QUIET_SECONDS + FALL_SECONDS;
/** Seconds the same way in takes for who asked for less motion: the picture only fades in. */
export const CALM_SECONDS = 1.1;

const smooth = (a: number, b: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * Under the surface of the lake. The valley's dive ends in the deep, dark indigo with a few lights
 * rising through it (`src/world/render/composite.ts`, the last 0.9 s of the leap), and the fall
 * starts on that very picture. The diver comes out of the dark first, and a moment later the water
 * of this look opens.
 */
function waterLook(colour: number): Look {
  return makeLook({
    lineWidth: 2,
    tint: rgb(0xd9fbff),
    shadow: rgb(0x0b6f8c),
    bgTop: rgb(colour),
    bgBottom: rgb(colour),
    bgDot: rgb(0xffffff),
    bgDotAmount: 0,
    stars: 0,
    lines: 0,
    streaks: 1,
    linesColor: rgb(INK.white),
    misreg: 0,
    sun: 0.4,
  });
}

/** Arriving from nowhere: bare paper that the night is printed onto. */
function paperLook(): Look {
  return makeLook({
    lineWidth: 2,
    shadow: rgb(INK.black),
    bgTop: rgb(INK.white),
    bgBottom: rgb(INK.paper),
    bgDot: rgb(0xe8d6b8),
    bgDotAmount: 0.3,
    stars: 0,
    lines: 0.55,
    linesColor: rgb(INK.black),
    misreg: 1.5,
    sun: 0.4,
  });
}

/** The night as it is first printed on the paper: bare, without gas or stars. */
function bareNight(): Look {
  const look = LOOKS.cruise();
  const night = rgb(INK.night);
  look.bgTop.copy(night);
  look.bgBottom.copy(night);
  look.nebula = 0;
  look.stars = 0;
  return look;
}

/** Shares of the fall at which the first dots of night are printed, and the sheet is full. */
const NIGHT_FROM = 0.03;
const NIGHT_FULL = 0.17;
/** Amount of dots at which they have run together all over the sheet. */
const DOTS_FULL = 9;

/**
 * One station of the camera. Places are told from the figure: `out` away from the middle of the
 * system, `up`, and `right` as seen when looking in; the figure stands `x` to the right and `y`
 * above the middle of the picture, in degrees.
 */
interface Station {
  /** Share of the fall that has passed. */
  at: number;
  out: number;
  up: number;
  right: number;
  x: number;
  y: number;
  fov: number;
}

/** Ahead of the dive looking back up, then level with the figure as the planet goes by. */
const STATIONS_WIDE: readonly Station[] = [
  { at: 0.17, out: 0.9, up: -2.7, right: -0.5, x: -4, y: -3, fov: 84 },
  { at: 0.35, out: 1.3, up: -2.5, right: 0.5, x: -10, y: -9, fov: 80 },
  { at: 0.6, out: 3.9, up: -0.6, right: 1.1, x: -17, y: 2, fov: 66 },
  { at: 0.79, out: 3.3, up: 1.2, right: 1.6, x: -13, y: 2, fov: 72 },
];
/** The same on an upright phone: more air above and below, less to the sides. */
const STATIONS_TALL: readonly Station[] = [
  { at: 0.17, out: 1.2, up: -3.5, right: -0.4, x: -3, y: -6, fov: 92 },
  { at: 0.35, out: 1.6, up: -3, right: 0.3, x: -2, y: -12, fov: 88 },
  { at: 0.6, out: 5.6, up: -0.4, right: 0.8, x: -5, y: -7, fov: 78 },
  { at: 0.79, out: 4.2, up: 1.6, right: 0.7, x: -4, y: -9, fov: 80 },
];
const UPRIGHT_BELOW = 0.8;
/** The lens at the start of the fall. */
const FALL_FOV = 72;

/** Share of the fall at which the planet is level with the figure. */
const PASS_AT = 0.6;
const PLANET_RADIUS = 16;
/** How far in from the figure's way the planet stands, and how far below that point. */
const PLANET_IN = 19;
const PLANET_LOW = 3;
/** How far it stands to the right, so its edge is in the picture on the left. */
const PLANET_ASIDE = 5;
/** How far it has risen out of the picture when the camera comes to rest. */
const PLANET_RISE = 46;
/** How much further in and down it is before it comes by, clear of the way of the fall. */
const PLANET_FROM = { inward: 9, down: 6 } as const;

const RAD = Math.PI / 180;
const KEYS = ["out", "up", "right", "x", "y", "fov"] as const;

/**
 * A smooth way through `stations` at time `at`, written to `out`: it passes every station, is
 * at rest at both ends and never stops between them.
 */
function between(stations: readonly Station[], at: number, out: Station): Station {
  let i = 0;
  while (i < stations.length - 2 && at > stations[i + 1].at) i++;
  const a = stations[i];
  const b = stations[i + 1];
  const span = b.at - a.at;
  const t = Math.min(1, Math.max(0, (at - a.at) / span));
  const before = stations[i - 1];
  const after = stations[i + 2];
  const t2 = t * t;
  const t3 = t2 * t;
  for (const key of KEYS) {
    const slopeA = before ? (b[key] - before[key]) / (b.at - before.at) : 0;
    const slopeB = after ? (after[key] - a[key]) / (after.at - a.at) : 0;
    out[key] =
      (2 * t3 - 3 * t2 + 1) * a[key] +
      (t3 - 2 * t2 + t) * span * slopeA +
      (3 * t2 - 2 * t3) * b[key] +
      (t3 - t2) * span * slopeB;
  }
  out.at = at;
  return out;
}

/** One moment of the fall. Vectors are owned by the opening and rewritten every call. */
export interface OpeningFrame {
  position: Vector3;
  orientation: Quaternion;
  cameraPosition: Vector3;
  cameraTarget: Vector3;
  fov: number;
  look: Look;
  /** World point the lines of speed run away from. */
  focus: Vector3;
  /** How much of the key light on the figure is set for the picture; the sun has it at the end. */
  keyShare: number;
  /** Jet strength of the figure. */
  thrust: number;
  pose: PoseName;
  /** The planet that goes by, and the bubbles that become stars. */
  passing: PassingState;
}

/**
 * The way into the game, one long take: the astronaut dives out of the lake that hangs over the
 * system, bubbles about them turn into stars, the lake shrinks to a disc, a great planet goes by,
 * and as the figure rights itself the camera tilts down over its shoulder to the sun and settles
 * where the game's own camera takes over.
 */
export class Opening {
  /** Direction of the fall. */
  readonly direction = new Vector3();
  /** Where the fall starts, just under the surface. */
  readonly from = new Vector3(LAKE.x, LAKE.y - 2, LAKE.z);
  readonly seconds: number;
  private readonly out = new Vector3();
  private readonly right = new Vector3();
  private readonly dive = new Quaternion();
  /** Angle the fall has to be pitched through, down past the feet, to face where the game does. */
  private readonly pitch: number;
  private readonly spare = new Quaternion();
  private readonly startLook: Look;
  /** 1 while the deep still hides the diver too, 0 once they have come out of it. */
  private hidden = 0;
  private readonly cruise = LOOKS.cruise();
  private readonly night = bareNight();
  private readonly stations: Station[];
  private readonly station: Station = { at: 0, out: 0, up: 0, right: 0, x: 0, y: 0, fov: 0 };
  private readonly planet = new Vector3();
  private readonly reach: number;
  private readonly scratch = new Vector3();
  private readonly frame: OpeningFrame = {
    position: new Vector3(),
    orientation: new Quaternion(),
    cameraPosition: new Vector3(),
    cameraTarget: new Vector3(),
    fov: FALL_FOV,
    look: LOOKS.cruise(),
    keyShare: 1,
    focus: new Vector3(LAKE.x, LAKE.y, LAKE.z),
    thrust: 0,
    pose: "dive",
    passing: {
      planetAt: new Vector3(),
      planetRadius: PLANET_RADIUS,
      planetDay: new Vector3(),
      planetShown: false,
      starred: 0,
      bubbles: 1,
    },
  };

  /**
   * `to` is where the fall ends; `stance` and `rest` are the figure's rotation and the game's
   * camera at that point, which the fall hands over to. `calm` leaves out the way there: the
   * picture fades in where it will be.
   */
  constructor(
    private readonly fromLake: boolean,
    private readonly to: Vector3,
    private readonly stance: Quaternion,
    private readonly rest: CameraRest,
    aspect: number,
    private readonly calm = false,
  ) {
    this.seconds = calm ? CALM_SECONDS : fromLake ? OPENING_SECONDS : FALL_SECONDS;
    this.direction.subVectors(to, this.from).normalize();
    this.out.set(this.direction.x, 0, this.direction.z).normalize();
    this.right.set(this.out.z, 0, -this.out.x);
    // Head first: the figure faces the way it falls
    const side = new Vector3().crossVectors(this.direction, new Vector3(0, 1, 0)).normalize();
    standing(new Vector3().crossVectors(side, this.direction), this.direction, this.dive);
    const facing = new Vector3(0, 0, 1).applyQuaternion(stance);
    const from = Math.atan2(this.direction.y, this.direction.dot(this.out));
    const turn = Math.atan2(facing.y, facing.dot(this.out)) - from;
    this.pitch = turn > 0 ? turn - Math.PI * 2 : turn;
    // A calm visitor sees no water open: they are faded in from the deep itself, without a flash
    this.startLook = fromLake ? waterLook(calm ? INK.fall : INK.lake) : paperLook();
    this.reach = rest.position.distanceTo(rest.target);
    // The valley leaves the diver seen from beside, level with the eye
    const first = { at: 0, out: 6.5, up: 0, right: -1.4, x: 0, y: 0, fov: FALL_FOV };
    const way = aspect < UPRIGHT_BELOW ? STATIONS_TALL : STATIONS_WIDE;
    this.stations = [first, ...way, this.last()];
    this.pathAt(PASS_AT, this.planet);
    this.planet.addScaledVector(this.out, -PLANET_IN);
    this.planet.addScaledVector(this.right, PLANET_ASIDE);
    this.planet.y -= PLANET_LOW;
    // Day comes from the right, from below and a little from the eye's side
    const day = this.frame.passing.planetDay.copy(this.right).multiplyScalar(0.62);
    day.addScaledVector(this.out, 0.42).y -= 0.55;
    day.normalize();
  }

  /** The picture `seconds` into the fall. */
  at(seconds: number): OpeningFrame {
    if (this.calm) return this.fadeIn(Math.min(1, Math.max(0, seconds / this.seconds)));
    // Diver and view fall side by side at first: nothing moves but the lights going by
    const quiet = this.seconds - FALL_SECONDS;
    const u = Math.min(1, Math.max(0, (seconds - quiet) / FALL_SECONDS));
    this.hidden = quiet > 0 ? 1 - smooth(0.05, quiet, seconds) : 0;
    const f = this.frame;
    this.pathAt(u, f.position);
    f.keyShare = this.calm ? 0 : 1 - smooth(0.7, 0.97, u);
    this.turnTo(u, f.orientation);
    f.pose = this.poseAt(u);
    // No jets under water or beside the planet: they fire as the figure rights itself
    f.thrust = 0.15 + 1.45 * smooth(0.6, 0.7, u) * (1 - smooth(0.84, 1, u));
    if (u < 0.55) f.thrust = 0;
    this.placeCamera(u);
    this.placePassing(u);
    this.ink(u);
    return f;
  }

  /** Where the figure is at share `u` of the fall: fast out of the water, braking at the end. */
  private pathAt(u: number, out: Vector3): Vector3 {
    return out.lerpVectors(this.from, this.to, 1 - Math.pow(1 - u, 2.2));
  }

  private poseAt(u: number): PoseName {
    if (this.fromLake && u < 0.08) return "dive";
    if (u < 0.61) return "plunge";
    return u > 0.9 ? "hover" : "soar";
  }

  /**
   * How the figure lies: head first at the start; half a roll as the planet goes by turns its
   * chest to the eye, and a pitch down past the feet of the system points it at the sun.
   */
  private turnTo(u: number, out: Quaternion): void {
    const roll = Math.PI * smooth(0.45, 0.64, u);
    const pitch = this.pitch * smooth(0.6, 0.84, u);
    // The axis the pitch is told about points the other way from the right hand
    out.setFromAxisAngle(this.right, -pitch);
    out.multiply(this.spare.setFromAxisAngle(this.direction, roll)).multiply(this.dive);
    out.slerp(this.stance, smooth(0.78, 0.96, u));
  }

  /** The station the game's camera rests in, told as the others are. */
  private last(): Station {
    const from = this.scratch.subVectors(this.rest.position, this.to);
    const out = from.dot(this.out);
    const right = from.dot(this.right);
    const seen = anglesOf(-out, -from.y, -right);
    const ahead = this.scratch.subVectors(this.rest.target, this.rest.position);
    const look = anglesOf(ahead.dot(this.out), ahead.y, ahead.dot(this.right));
    return {
      at: 1,
      out,
      up: this.rest.position.y - this.to.y,
      right,
      x: seen.yaw - look.yaw,
      y: seen.pitch - look.pitch,
      fov: this.rest.fov,
    };
  }

  private placeCamera(u: number): void {
    const f = this.frame;
    const s = between(this.stations, u, this.station);
    f.cameraPosition.copy(f.position).addScaledVector(this.out, s.out);
    f.cameraPosition.addScaledVector(this.right, s.right);
    f.cameraPosition.y += s.up;
    const seen = anglesOf(-s.out, -s.up, -s.right);
    const yaw = (seen.yaw - s.x) * RAD;
    const pitch = (seen.pitch - s.y) * RAD;
    f.cameraTarget.copy(f.cameraPosition);
    f.cameraTarget.addScaledVector(this.out, -Math.cos(yaw) * Math.cos(pitch) * this.reach);
    f.cameraTarget.addScaledVector(this.right, Math.sin(yaw) * Math.cos(pitch) * this.reach);
    f.cameraTarget.y += Math.sin(pitch) * this.reach;
    f.fov = s.fov;
  }

  private placePassing(u: number): void {
    const p = this.frame.passing;
    p.planetAt.copy(this.planet);
    const coming = 1 - smooth(0.3, PASS_AT, u);
    p.planetAt.addScaledVector(this.out, -PLANET_FROM.inward * coming);
    p.planetAt.y += PLANET_RISE * smooth(PASS_AT, 1, u) - PLANET_FROM.down * coming;
    p.planetShown = u > 0.3 && u < 1;
    p.starred = smooth(0.12, 0.5, u);
    p.bubbles = 1 - smooth(0.72, 0.95, u);
    // They belong to the water: in the deep there are none
    if (this.fromLake) p.bubbles *= smooth(0.02, 0.14, u);
  }

  /** How the moment is printed. */
  private ink(u: number): void {
    const { look } = this.frame;
    if (this.fromLake) blendLook(this.startLook, this.cruise, smooth(0.16, 0.42, u), look);
    else this.printNight(u, look);
    const running = smooth(0.12, 0.26, u) * (1 - smooth(0.34, 0.5, u));
    // The water opens in the deep from the middle, then lines of speed run toward the lake
    look.streaks = this.fromLake ? 1 - smooth(0, 0.24, u) + this.hidden : 0;
    look.lines = Math.max(this.fromLake ? 0 : look.lines, 0.5 * running);
    // Behind the planet no sun reaches the figure
    const shade = smooth(0.4, 0.5, u) * (1 - smooth(0.56, 0.68, u));
    look.tint.multiplyScalar(1 - 0.08 * shade);
  }

  /**
   * The night is printed onto the bare paper as a press does it: dots that grow until they run
   * together, never a mixture of the two. The gas and the stars come once the sheet is full.
   */
  private printNight(u: number, look: Look): void {
    if (u >= NIGHT_FULL) {
      blendLook(this.night, this.cruise, smooth(NIGHT_FULL, 0.36, u), look);
      return;
    }
    const share = (u - NIGHT_FROM) / (NIGHT_FULL - NIGHT_FROM);
    const printed = Math.min(1, Math.max(0, share));
    blendLook(this.startLook, this.night, printed, look);
    look.bgTop.copy(this.startLook.bgTop);
    look.bgBottom.copy(this.startLook.bgBottom);
    look.linesColor.copy(this.startLook.linesColor);
    look.lines = this.startLook.lines * (1 - printed);
    if (printed <= 0) return;
    look.bgDot.copy(this.night.bgTop);
    look.bgDotAmount = 0.3 + (DOTS_FULL - 0.3) * printed ** 2;
  }

  /** For who asked for less motion: everything in its place, and the night printed onto it. */
  private fadeIn(u: number): OpeningFrame {
    const f = this.frame;
    f.position.copy(this.to);
    f.orientation.copy(this.stance);
    f.cameraPosition.copy(this.rest.position);
    f.cameraTarget.copy(this.rest.target);
    f.fov = this.rest.fov;
    f.pose = "hover";
    f.thrust = 0;
    f.passing.planetShown = false;
    f.passing.bubbles = 0;
    blendLook(this.startLook, this.cruise, smooth(0.1, 1, u), f.look);
    f.look.streaks = 0;
    f.look.lines = 0;
    return f;
  }
}

/** Yaw and pitch, in degrees, of a way told by its parts out, up and right; in is straight on. */
function anglesOf(out: number, up: number, right: number): { yaw: number; pitch: number } {
  return {
    yaw: Math.atan2(right, -out) / RAD,
    pitch: Math.atan2(up, Math.hypot(out, right)) / RAD,
  };
}

/**
 * Entry point of the 3D valley: builds the scene, runs the frame loop, and hands back a small
 * handle to steer it (go to a place, change the style, play the entry or the dive). Loaded on
 * demand, so three.js stays out of the site's main bundle.
 */
import { PerspectiveCamera, Timer, Vector3 } from "three";
import type { CanvasTexture } from "three";
import { BOAT_ANCHORS, CABIN_ANCHORS } from "./anchors";
import {
  createRig,
  ease,
  flyTo,
  isFlying,
  leapPose,
  pushPose,
  lookOffset,
  rigPose,
  stepRig,
} from "./camera";
import type { Pose, Vec3 } from "./camera";
import {
  HOLD_SECONDS,
  HOLD_TAP,
  LEAP_SECONDS,
  LEAP_SPLASH_AT,
  RING_BURN,
  RING_RADIUS,
  RING_RETREAT,
  SURFACE_SECONDS,
  berthFor,
  glide,
  holdProgress,
  leapScene,
  restingScene,
  returnTarget,
  surfaceScene,
} from "./dive";
import type { Berth, LakeScene } from "./dive";
import type { DoorId } from "./door-names";
import { ownDoor } from "./doors";
import {
  LIGHTS,
  REST_HOUR,
  blendLights,
  clockHour,
  hourAt,
  isHour,
  lightAtHour,
  orbAt,
  risingLight,
  shiftAt,
  stoveLit,
} from "./daylight";
import type { Hour, Light } from "./daylight";
import { LAKE_MIDDLE, MOORING, PLACE, SHRINE, toWorld } from "./layout";
import { behindHouse } from "./behind-house";
import { edgeSpot } from "./markers";
import type { Box } from "./markers";
import { clamp, lerp, smoothstep } from "./noise";
import { PAPER } from "./palette";
import type { RGB } from "./palette";
import { createGovernor, governorStep } from "./quality";
import { Craquelure } from "./cracks";
import { gustAt } from "./drift";
import { OUTINGS, ROW_PACE, ROW_REST, ROW_STAY, residentsAt } from "./residents";
import { Inscription } from "./render/inscription";
import type { Verse } from "./render/inscription";
import { RING_SECONDS } from "./render/lake";
import { EASE_MOST, Pipeline } from "./render/pipeline";
import { drawSigns } from "./render/signboard";
import type { Signs } from "./render/signboard";
import { loadCards, loadCarving, loadSheets } from "./render/sheets";
import type { Carving } from "./render/sheets";
import { SLICE_MS, createPace, giveWay } from "./pace";
import { STAR_HOME, buildValley } from "./scene";
import type { LakeTouch, Valley } from "./scene";
import { FALLING_MAX, readLakeShots } from "./shots";
import type { LakeShots } from "./shots";
import { HUT_AFAR } from "./pass/afar";
import { STATION_IDS } from "./stations";
import type { Place, StationId } from "./stations";
import { BY_THE_CLIFF, Stroll } from "./stroll";
import type { Offer } from "./stroll";
import { roomFrame } from "./cabin/room";
import { ROOM } from "./cabin/plan";
import type { BooksOptions } from "./cabin/books";
import { pickSight } from "./cabin/stage";
import { blendStyles, styleWeights } from "./style";
import type { StyleId } from "./style";
import { bankOf, lakeSdf } from "./terrain";
import type { RideReading, Steering } from "./rover";
import type { WalkGrid } from "./walk";
import type { Landing, Stage } from "./stage";
import {
  BIKE_AT,
  BIKE_HEADING,
  findWaysMeanwhile,
  readGround,
  valleyStage,
} from "./walk-ground";
import { FAIR, blendLooks, weatherLook } from "./weather";
import type { Weather, WeatherLook } from "./weather";
import {
  CABIN_CORNERS,
  LOOKING_UP,
  OVERVIEW_SCROLL,
  STATION_VIEWS,
  SUMMIT_AFAR,
  foldAt,
  fovForAspect,
  pickPlace,
  poseFor,
} from "./views";

export { OVERVIEW } from "./views";
export type { Pose } from "./camera";

export interface MarkerState {
  id: StationId;
  /** Position on the canvas in CSS pixels */
  x: number;
  y: number;
  /** In the picture, or (seen from the whole valley only) pinned at its edge */
  visible: boolean;
  /**
   * Set when the thing itself is out of the picture and the number is pinned at the edge:
   * the way from the number to the thing on screen, in radians
   */
  toward?: number;
}

/** Where the hut on the far range is on the canvas, while the whole valley is looked at */
export interface SummitMark {
  x: number;
  y: number;
  visible: boolean;
}

export interface WorldOptions {
  canvas: HTMLCanvasElement;
  style?: StyleId;
  /** Where the camera starts */
  place?: Place;
  /** A fixed camera for the lab; overrides `place` */
  pose?: Pose;
  maxPixelRatio?: number;
  /** A small device: spend less on each picture where it does not show */
  lean?: boolean;
  /** Nobody has touched the picture yet: a phone's whole window sees the valley from the shore */
  ashore?: boolean;
  /** The live valley was asked for by name: it is shown however long a picture takes here */
  insist?: boolean;
  /** Gusts, falling leaves, whoever is out and about. Off for reduced motion. */
  motion?: boolean;
  /** Freeze time, for repeatable screenshots */
  still?: boolean;
  preserveDrawingBuffer?: boolean;
  /** Start as a still picture, waiting for `enter()` to come alive */
  entry?: "picture" | "none";
  /**
   * The page's background colour, so the sheet's edge melts into the page. On a dark page the
   * valley has its blue hour.
   */
  paper?: RGB;
  /** Keep the valley in this light, whatever the clock and the page say (the lab) */
  hour?: Hour;
  /** The moment the valley lives in; the real clock when left out */
  now?: () => Date;
  /** The weather to start in; fair when left out */
  weather?: Weather;
  /**
   * The visitor is coming back from the game: once the figure is back in the boat, the stars
   * plucked since the last look fall into the lake one by one
   */
  returning?: boolean;
  /** The words that come out of the rock beside the Buddha's face when the camera rests on it */
  verse?: Verse;
  /** The names on the signpost's blades, in the page's language */
  signs?: Signs;
  /** What is painted over the summit hut's door, and beside the boards on its wall */
  hut?: Signs;
  /** The page's part of the books in the cabin's room: without it they cannot be taken */
  books?: BooksOptions;
  /** Called when the camera has moved, with every station marker's place on the canvas */
  /**
   * Where the stations' numbers stand. `cabin` is the cabin's place on the picture, given
   * while the whole valley is looked at as an upright scroll, where the numbers leave the
   * cabin free.
   */
  onMarkers?: (markers: MarkerState[], cabin?: Box, summit?: SummitMark) => void;
  /** On a walk: the thing the visitor has stopped before, or null once they have gone on */
  onNear?: (id: StationId | null) => void;
  /**
   * On a walk: what can be done here (get on the bike, go through a door), and where on the
   * canvas it is; null when there is nothing
   */
  onOffer?: (offer: { what: Offer; x: number; y: number } | null) => void;
  /** On a walk or a ride: the doors about, each of which `choose` goes through from here */
  onDoors?: (doors: readonly DoorId[]) => void;
  /** On a walk: one has gone through a gate and is on another stage now */
  onStage?: (stage: Stage) => void;
  /** On a walk: on the bike now, or off it */
  onRiding?: (riding: boolean) => void;
  /** The visitor has ridden the bike before: it is offered at arm's length only */
  ridden?: boolean;
  /** On a walk: off the end of the jetty, on the way down into the lake */
  onPlunge?: () => void;
  /** On a walk: the walker has gone through a door to another page */
  onDoor?: (door: DoorId) => void;
  /** The doors of the valley behind which there is a page */
  doors?: readonly DoorId[];
  /** Called when the camera has settled at a place */
  onArrive?: (place: Place) => void;
  /**
   * Called when frames have stayed slow for a few seconds and the scene has made its picture
   * easier (`hopeless` false), and once when they stay so slow at its easiest that it cannot be
   * drawn here (`hopeless` true); never while somebody walks through it
   */
  onSlow?: (hopeless: boolean) => void;
  /** Called when a held press has run its course and the screen is all the deep of the fall */
  onDive?: (last: DiveEnd) => void;
  /**
   * The page's turn between two steps of the making; one turn when left out. The cover holds
   * it while it is out of sight or the page is being scrolled.
   */
  yieldToPage?: () => Promise<void>;
}

export interface World {
  setStyle(style: StyleId, instant?: boolean): void;
  goTo(place: Place, instant?: boolean): void;
  place(): Place;
  /**
   * Set out on foot from where the camera is, or from the jetty when that is no place to stand;
   * coming back through a door, from before it. Resolves once walker and ground are there and
   * the camera is on its way to them; `goTo` ends the walk. Rejects when the walker cannot come.
   * With `look` one goes up to the summit out of the wide view: the camera goes out to the hut on
   * the far range while the summit is made ready, and from hut to hut it is a cut.
   */
  walk(back?: DoorId, look?: boolean): Promise<void>;
  /** What the keys ask of the walker */
  steer(steering: Steering): void;
  /** On a walk: go to the ground under a point of the canvas; false when it cannot be reached */
  walkTo(clientX: number, clientY: number): boolean;
  /** Whether a point of the canvas shows the study's round window to whoever is in there: a press goes up to it */
  atWindow(clientX: number, clientY: number): boolean;
  /**
   * On a walk: go up to a station's thing and turn to it; false when there is no way. In the cabin's
   * room the books are in several cases: the one under a point of the canvas, or else the widest
   */
  visit(id: StationId, clientX?: number, clientY?: number): boolean;
  /** On a walk: a leap; at the end of the jetty, into the lake */
  jump(): void;
  /** On a walk: on the bike or off it, going to it first when it is farther away */
  ride(): void;
  /** On a walk: do what is offered here; false when nothing is */
  use(): boolean;
  /** On a walk or a ride: go to one of the doors about and through it; false when it is not there */
  choose(door: DoorId): boolean;
  /** On a walk: whether one is on the bike */
  riding(): boolean;
  /** What the board on the bars shows now; null off the bike */
  reading(): RideReading | null;
  /** The page behind a door did not take the visitor, or they are back by the browser's button */
  comeAway(): void;
  /** On a walk: the camera nearer (negative) or farther back */
  draw(more: number): void;
  /** On a walk: the sheet was closed by hand, and stays closed until the visitor goes on */
  closeSheet(): void;
  /** From the shore, where a phone's picture begins, up to where the whole valley lies below */
  rise(): void;
  /** Put the camera at a pose outside the station list (the lab) */
  setPose(pose: Pose): void;
  /**
   * Somebody has gone into the valley: a small device now fetches its buildings as they are looked
   * at from near. Whoever goes up to a place or sets out on foot gets them without this
   */
  comeNear(): Promise<void>;
  /** Lay out the far banks without anybody setting out (the lab) */
  layOut(): Promise<void>;
  /** Play the entry: the picture comes alive; `instant` skips it. Resolves when done. */
  enter(instant?: boolean): Promise<void>;
  /**
   * Play the whole way in without a pointer, as if the middle of the lake were held for
   * the full five seconds. Resolves when the screen is all the deep of the fall.
   */
  dive(): Promise<void>;
  /**
   * Start in the deep of the fall and come back up into the boat; `atRest` leaves out the way
   * up, as does reduced motion: the figure sits in the boat already
   */
  surface(atRest?: boolean): Promise<void>;
  /**
   * The page is shown again as the fall left it (the browser's back button from the game):
   * reads the stars of the game just played, then brings the figure back up into the boat
   */
  comeBack(): Promise<void>;
  /** Resolves once the stars brought back from the game have all come down into the lake */
  starsDown(): Promise<void>;
  /** The pointer is over this point of the canvas: on the lake it stirs the water */
  hover(clientX: number, clientY: number): void;
  hoverEnd(): void;
  /**
   * A press begins. On the lake (or with no point given: at its middle) it starts drawing
   * the circle and returns true; anywhere else it does nothing and returns false.
   */
  holdStart(clientX?: number, clientY?: number): boolean;
  /** The press ends: before the circle has closed, everything goes back */
  holdEnd(): void;
  /** Pick the star over the pavilion: it falls into the lake */
  pickStar(): void;
  /** The station under a point of the canvas (client coordinates), if any */
  pick(clientX: number, clientY: number): StationId | null;
  /** Whether a point of the canvas lies on the lake */
  onLake(clientX: number, clientY: number): boolean;
  /**
   * Take hold of the sun or the moon, if a point of the canvas is on it. While it is held,
   * `dragOrb` moves it and the day goes with it; let go, the day finds its way back to now.
   */
  grabOrb(clientX: number, clientY: number): boolean;
  dragOrb(clientX: number, clientY: number): void;
  releaseOrb(): void;
  /** Whether a point of the canvas is on the sun or the moon */
  onOrb(clientX: number, clientY: number): boolean;
  /** Turn the day to an hour of the dial, 0..24, or back to now with `null` */
  turnTo(hour: number | null): void;
  /** The hour of the dial the light shows */
  dial(): number;
  /** Turn the view by a drag, in radians */
  look(yaw: number, pitch: number): void;
  /** Which bank the view is on: 0 the west, 1 the east */
  bank(): number;
  /** Lean the view a little with the pointer, -1..1 across the canvas */
  setParallax(x: number, y: number): void;
  setPaper(color: RGB): void;
  setPaused(paused: boolean): void;
  /**
   * Move the whole picture up by this share of the canvas height (down when negative),
   * so its middle sits clear of something laid over the lower part of the canvas.
   */
  setLift(share: number): void;
  /** Draw calls and triangles of the last picture, over all of its passes */
  cost(): { calls: number; triangles: number };
  /** The light the valley is in now, or is turning to */
  hour(): Hour;
  /** Change the weather; the picture turns to it over a few seconds */
  setWeather(weather: Weather): void;
  weather(): Weather;
  resize(): void;
  /** Milliseconds between frames, smoothed */
  frameMs(): number;
  dispose(): void;
}

const STYLE_SECONDS = 0.9;
/** Seconds for day to turn to night when the page's theme changes */
const LIGHT_SECONDS = 1.2;
/**
 * A picture that takes this long means the valley cannot be shown live here at all; the quickest of
 * so many counts, as a machine may be busy with something else just then. One that takes several
 * times as long is drawn in software: nobody is kept waiting for a second
 */
const TOO_SLOW_MS = 420;
const SLOW_TRIES = 3;
const HOPELESS_MS = TOO_SLOW_MS * 3;
/** A card that needs no longer for a picture keeps up: when pictures come late, it is not for its sake */
const EASY_MS = 28;
/** One that needs no longer than this can still show the valley, made as easy as it gets */
const BEARABLE_MS = 80;
/** How near a pointer must come to the sun to take hold of it, in CSS pixels */
const ORB_REACH = 34;
/** Seconds in which the day comes most of the way back to now */
const DAY_BACK = 1.5;
/** A page whose colour is darker than this is a dark one */
const DARK_PAGE = 0.4;
/** The entry: the picture goes quiet, the light sweeps over it, the camera comes to rest */
const ENTRY_HUSH = 0.7;
const ENTRY_SWEEP = 2.5;
const ENTRY_SECONDS = 4.4;
const LOOK_LIMIT_YAW = 0.9;
const LOOK_LIMIT_PITCH = 0.35;
/** The nearest thing the camera shows: on foot one stands close to walls and railings */
const NEAR = 1;
const NEAR_ON_FOOT = 0.2;
/** Milliseconds of rest on a walk before the picture is drawn with all its pixels again */
const SETTLED_MS = 220;
/** Seconds one picture may bring a walker on: on a slow machine they keep their pace, not the world */
const SLOWEST_STEP = 0.3;
/** On a walk only the numbers of things this near are shown, in metres */
const NUMBERS_WITHIN = 24;
const STAR_SECONDS = 1.7;
const CHIMNEY_TOP = toWorld(PLACE.cabin, CABIN_ANCHORS.chimneyTop);
/** Where a picked star lands */
const STAR_LANDING: Vec3 = [-4, 0, 6];

/** Seconds for the picture to turn from one weather to the next */
const WEATHER_SECONDS = 2.5;
/**
 * A new star falls from this high, starting this far beyond where it lands as the eye sees
 * it, and this many seconds after the one before
 */
const NEW_STAR_HEIGHT = 22;
const NEW_STAR_BACK = 10;
/** How far off the moored boat's bow it lands, in metres */
const NEW_STAR_AHEAD = 6;
const NEW_STAR_GAP = 0.5;
/** How long after the figure is back in the boat the first of them comes, in seconds */
const NEW_STAR_WAIT = 0.6;

/**
 * The last frame of the leap, for the page that takes over: the whole picture is the one deep
 * colour, `DIVE_DEEP`, spread from the place of the press.
 */
export interface DiveEnd {
  /** The game's simulation time the lake was showing, in seconds */
  t: number;
  /** Centre of the circle on the picture, as fractions of its width and height from the top left */
  x: number;
  y: number;
  /** The circle's radius across the picture, as a fraction of its height */
  radius: number;
}

const isDark = ([r, g, b]: RGB): boolean => r * 0.299 + g * 0.587 + b * 0.114 < DARK_PAGE;

/** How often the light is read off the clock again, in ms */
const DAYLIGHT_EVERY_MS = 30_000;
/**
 * How often the water's breath, the smoke and the clouds are drawn anew while nothing else in
 * the valley moves, in ms: they go so slowly that no step is seen
 */
const CALM_MS = 84;
/** The same while only something small moves: a walker, a petal, the grass in a gust */
const STIR_MS = 30;
/** How far a ring runs out on the water, in CSS pixels, as it is seen from where the eye is */
const RING_PIXELS = 28;
/** The flash of all the cracks: how long it swells, and how fast it dies, in seconds */
const FLASH_UP = 0.09;
const FLASH_DOWN = 0.2;
/** Nobody is about, and so nobody before a case of books */
const NOWHERE = { nook: null, close: 0 } as const;
/** Seconds between two rings about the boat while it is rowed */
const WAKE_EVERY = 2.6;

type Play =
  | { kind: "none" }
  | { kind: "picture" }
  | { kind: "entry"; t: number; done: () => void }
  | {
      kind: "dive";
      t: number;
      berth: Berth;
      target: Vec3;
      from: Pose;
      splashed: boolean;
      /** The walker goes in, at `target`, and not the one from the boat */
      own?: boolean;
    }
  | { kind: "surface"; t: number; done: () => void; splashed: boolean };

/** A press on the lake: the circle being drawn around `target`, or withdrawing */
interface Hold {
  target: Vec3;
  /** Where the boat was when the press began, and where it is headed */
  from: Berth;
  berth: Berth;
  /** Seconds of press the circle shows now */
  held: number;
  down: boolean;
  /**
   * The clock time (ms) at which the press, or its letting go, began, and what `held` was
   * then: the circle is read off the clock, so it keeps time however slowly frames come
   */
  since: number;
  base: number;
}

/** The boat on its way back to the jetty after a press was let go */
interface Homing {
  from: Berth;
  t: number;
  seconds: number;
}

/**
 * Build the valley and start drawing it. The building is paced and the programs compile
 * ahead of the first picture, so that the page stays responsive while this runs.
 */
export async function createWorld(options: WorldOptions): Promise<World> {
  const { canvas } = options;
  const motion = options.motion ?? true;
  const pipeline = new Pipeline({
    canvas,
    maxPixelRatio: options.maxPixelRatio ?? 2,
    preserveDrawingBuffer: options.preserveDrawingBuffer,
    lean: (options.lean ?? false) && motion && !options.still,
    small: options.lean,
  });
  pipeline.setSway(motion);
  let page: RGB = options.paper ?? PAPER;
  pipeline.setPage(page);
  let valley: Valley;
  /** Something has changed: the next frame is drawn even when nothing moves */
  let dirty = true;
  const rest = options.yieldToPage ?? giveWay;
  const pace = createPace(SLICE_MS, () => performance.now(), rest);
  /** The Buddha's two pictures, asked for once; without them it keeps its plainer surface */
  let carving: Promise<Carving | null> | null = null;
  const bringCarving = async (): Promise<boolean> => {
    if (carving) return false;
    carving = loadCarving(options.lean ?? false).catch(() => null);
    const pictures = await carving;
    if (!pictures) {
      carving = null;
      return false;
    }
    pipeline.setCarving(pictures);
    return true;
  };
  try {
    // The renderer has just been made: let the page have a turn before the making goes on
    await rest();
    await pipeline.prepare(pace);
    // The boughs' cut-outs come with the valley; the strokes on its surfaces may follow it
    const cards = loadCards(options.lean ?? false);
    cards.catch(() => undefined);
    const sheets = loadSheets(options.lean ?? false, pace);
    valley = await buildValley(pipeline.materials, { lean: options.lean, pace, hut: options.hut, books: options.books, motion });
    pipeline.setCards(await cards.catch(() => null));
    if (options.place === "train" || options.place === "longmen") {
      await Promise.all([valley.bringLongmen(), bringCarving()]);
    }
    const covered = sheets.then(
      ({ layers, sizes }) => {
        pipeline.setSheets(layers, sizes);
        dirty = true;
      },
      (error: unknown) => {
        if (import.meta.env.DEV) console.warn("The valley's sheets did not load", error);
      }
    );
    if (options.still) await covered;
    // The canvas is given its size next
    await pipeline.caughtUp();
  } catch (error: unknown) {
    pipeline.dispose();
    throw error;
  }
  let weather: Weather = options.weather ?? FAIR;
  let lookFrom: WeatherLook = weatherLook(weather);
  let lookTo: WeatherLook = lookFrom;
  let lookT = 1;
  pipeline.setWeather(lookTo);
  valley.setWind(weather.wind * 0.35);
  const clock = options.now ?? ((): Date => new Date());
  let current: Place = options.place ?? "overview";
  let rowing = false;
  /** The walk the visitor is on, and the ground for it, read the first time it is needed */
  let stroll: Stroll | null = null;
  /** The station whose thing the pointer last met at its second place in the valley, if it did */
  let pickedSecond: StationId | null = null;
  let ground: Promise<WalkGrid> | null = null;
  /** Stops the looking for the ways beside the cabin, once it has begun */
  let stopWays: (() => void) | null = null;
  /** Counts what the visitor asked for: a place picked while the ground is read wins */
  let asked = 0;
  let byCliff = false;
  /** When the view last moved under the walker's feet or by their hand, in ms */
  let strolledAt = -Infinity;
  /** Who is out, by the cabin's clock; at the bike's own station the bike stays on its wall */
  const syncResidents = (): void => {
    const residents = residentsAt(clockHour(clock()), weather.sky);
    rowing = residents.rowing;
    const out = residents.neighbour;
    // Nor is it gone from there while someone walks about who may stop before it
    const bikeHome = current === "ride" || stroll !== null;
    valley.setNeighbour(out === "ride" && bikeHome ? "walk" : out);
    valley.setAtCliff(current === "train" || current === "longmen" || byCliff);
  };
  /** A still picture is the cover's: by day always the same afternoon */
  const hourNow = (): Hour => {
    if (options.hour && isHour(options.hour)) return options.hour;
    if (options.still) return isDark(page) ? "night" : "afternoon";
    return hourAt(clock(), isDark(page));
  };
  let hour = hourNow();
  let light: Light = LIGHTS[hour];
  let lightFrom: Light = light;
  let lightT = 1;
  let clockRead = performance.now();
  /** Hours the day has been turned on from where it rests, and where it is being turned to */
  let shift = 0;
  let shiftTo: number | null = null;
  /** The light as it is shown: the hour's own, or the one the day has been turned to */
  const shown = (): Light =>
    shift === 0 ? light : lightAtHour(hour, REST_HOUR[hour] + shift);
  /** Look at the clock and the page again: the light turns, and the residents go their ways */
  const readClock = (instant = false): void => {
    clockRead = performance.now();
    const next = hourNow();
    if (next !== hour) {
      // A day turned by hand goes on from where the hand left it, and not from another hour's rest
      if (shift !== 0) shift = ((REST_HOUR[hour] + shift - REST_HOUR[next] + 36) % 24) - 12;
      hour = next;
      lightFrom = light;
      lightT = 0;
    }
    if (instant || !motion) lightT = 1;
    if (lightT === 1) {
      light = LIGHTS[hour];
      pipeline.setLight(light);
    }
    if (options.still) return;
    pipeline.setSmoke(CHIMNEY_TOP, stoveLit(clockHour(clock()), weather.celsius));
    syncResidents();
  };
  pipeline.setLamps(valley.lamps);
  pipeline.setRoom(roomFrame().invert(), ROOM.halfX, ROOM.halfZ, ROOM.ridge, ROOM.pitch, ROOM.sag);
  pipeline.setGlows(valley.glows);
  pipeline.setShrine(SHRINE);
  readClock(true);

  const { boat, rower, diver, star } = valley.actors;
  const camera = new PerspectiveCamera(33, 16 / 9, NEAR, 900);
  const scratch = new Vector3();

  const home: Berth = { at: toWorld(PLACE.jetty, MOORING), yaw: PLACE.jetty.yaw };
  let berth: Berth = home;
  let hold: Hold | null = null;
  let homing: Homing | null = null;
  let trip: { t: number; out: Berth; seconds: number } | null = null;
  let tripWait = ROW_REST / 2;
  let outings = 0;
  let lastTarget: Vec3 = LAKE_MIDDLE;
  /** Whether this page has seen a dive: the way back then comes up where it went in */
  let dived = false;
  let diveDone: (() => void)[] = [];

  const aspectNow = (): number => (canvas.clientWidth || 16) / (canvas.clientHeight || 9);
  let ashore = options.ashore ?? false;
  const overview = (): Pose => poseFor("overview", aspectNow(), ashore);
  let rig = createRig(options.pose ?? (current === "overview" ? overview() : poseFor(current, aspectNow())));
  /** How far the picture is lifted, as a share of the canvas height, and where it is headed */
  let lift = 0;
  let liftTarget = 0;
  let lookYaw = 0;
  let lookPitch = 0;
  let parallaxX = 0;
  let parallaxY = 0;
  let leanX = 0;
  let leanY = 0;
  let arrived = true;
  let paused = false;
  let disposed = false;
  let play: Play = options.entry === "picture" ? { kind: "picture" } : { kind: "none" };
  let starT = -1;
  let starFrom: Vec3 = STAR_HOME;
  /**
   * What only the night shows: the fireflies, and the star over the pavilion, which by day is
   * seen only as it falls
   */
  const showNight = (): void => {
    const { night } = shown();
    valley.setNight(night);
    star.visible = night > 0.5 || starT >= 0;
  };
  let starTo: Vec3 = STAR_LANDING;
  let starArc = 5;
  // The stars plucked in the game; coming back from it, the new ones wait to fall in
  let lakeShots: LakeShots = { stars: [], fresh: 0 };
  let newStars = 0;
  let newStarWait = NEW_STAR_WAIT;
  const readStars = (returning: boolean): void => {
    lakeShots = options.still ? { stars: [], fresh: 0 } : readLakeShots();
    newStars = returning && motion ? Math.min(lakeShots.fresh, FALLING_MAX) : 0;
    newStarWait = NEW_STAR_WAIT;
    valley.setLakeStars(lakeShots.stars, newStars);
    pipeline.setSunk(lakeShots.stars.length > 0);
    canvas.dataset.stars = String(lakeShots.stars.length - newStars);
  };
  readStars(options.returning === true);
  let nextWake = 0;

  let styleFrom: StyleId = options.style ?? "shanye";
  let styleTo: StyleId = styleFrom;
  let styleT = 1;
  pipeline.setStyle(styleWeights(styleTo));

  const applyPose = (pose: Pose): void => {
    const target = lookOffset(pose, lookYaw + leanX * 0.05, lookPitch + leanY * 0.025);
    camera.position.set(...pose.position);
    camera.near = stroll ? NEAR_ON_FOOT : NEAR;
    camera.fov = fovForAspect(pose.fov, camera.aspect, pose.widest);
    // A lifted picture is the same view through a window slid down over it
    if (Math.abs(lift) > 0.001) {
      const width = canvas.clientWidth || 1;
      const height = canvas.clientHeight || 1;
      camera.setViewOffset(width, height, 0, lift * height, width, height);
    } else if (camera.view) {
      camera.clearViewOffset();
    } else {
      camera.updateProjectionMatrix();
    }
    camera.lookAt(scratch.set(...target));
    camera.updateMatrixWorld();
    pipeline.setFold(foldAt(pose.position), pose.position[1]);
    valley.lookFrom(pose.position, stroll ? BY_THE_CLIFF : undefined);
  };

  const applyLake = (scene: LakeScene): void => {
    boat.position.set(...scene.boat);
    boat.rotation.y = scene.boatYaw;
    boat.updateMatrix();
    boat.updateMatrixWorld();
    const cos = Math.cos(scene.boatYaw);
    const sin = Math.sin(scene.boatYaw);
    rower.visible = scene.rowing;
    rower.position.set(
      scene.boat[0] + BOAT_ANCHORS.seat[0] * cos + BOAT_ANCHORS.seat[2] * sin,
      scene.boat[1] + BOAT_ANCHORS.seat[1],
      scene.boat[2] - BOAT_ANCHORS.seat[0] * sin + BOAT_ANCHORS.seat[2] * cos
    );
    rower.rotation.y = scene.boatYaw;
    rower.updateMatrix();
    rower.updateMatrixWorld();
    diver.visible = scene.swimmer !== null;
    if (scene.swimmer) {
      diver.position.set(...scene.swimmer.at);
      diver.rotation.set(0, scene.boatYaw, scene.swimmer.tilt);
      diver.updateMatrix();
      diver.updateMatrixWorld();
    }
  };

  /** The carved cliff is worth its weight only to those who go there */
  const bringLongmen = (): void => {
    void inscription?.prepare().then(() => (dirty = true));
    void Promise.all([valley.bringLongmen(), bringCarving()]).then((came) => {
      if (!came.some(Boolean)) return;
      pipeline.stillChanged();
      dirty = true;
    });
  };

  /** What is seen from near, for a small device; when it does not come its stand-ins do */
  const bringNear = async (): Promise<void> => {
    const came = await valley.bringNear().catch((error: unknown) => {
      if (import.meta.env.DEV) console.warn("The near models did not load", error);
      return false;
    });
    if (came) dirty = true;
  };

  /** A world point on the canvas, 0..1 from the lower left */
  const onScreen = (point: Vec3): [number, number] => {
    scratch.set(...point).project(camera);
    return [scratch.x * 0.5 + 0.5, scratch.y * 0.5 + 0.5];
  };

  /**
   * The entry, `t` seconds in. The picture goes quiet; then the light rises from the left and
   * sweeps over it, the shadows shorten, and the camera leans in and back out again: only now
   * do the near things slide past the far ones, and the flat picture turns out to be a place.
   */
  const applyEntry = (t: number): void => {
    const hush = smoothstep(0, ENTRY_HUSH, t);
    const swept = clamp((t - ENTRY_HUSH * 0.8) / ENTRY_SWEEP, 0, 1);
    pipeline.setEntry({ hush, reveal: swept });
    if (!options.lean) pipeline.setLight(risingLight(light, Math.max(1 - hush, ease(swept))));
    const through = clamp((t - ENTRY_HUSH * 0.6) / (ENTRY_SECONDS - ENTRY_HUSH * 0.6), 0, 1);
    applyPose(pushPose(overview(), Math.sin(Math.PI * ease(through)) ** 1.4));
  };

  const inscription = options.verse
    ? new Inscription(pipeline, options.verse, SHRINE.face, motion && !options.still)
    : null;

  let signs: CanvasTexture | null = null;
  if (options.signs) {
    void drawSigns(options.signs).then((picture) => {
      if (!picture) return;
      if (disposed) return picture.dispose();
      signs = picture;
      pipeline.setSigns(picture);
      dirty = true;
    });
  }

  const settle = (): void => {
    pipeline.setEntry({ hush: 0, reveal: 1 });
    pipeline.setLight(light);
  };

  showNight();
  settle();
  applyLake(restingScene(home));

  const resize = (): void => {
    const width = canvas.clientWidth || 1;
    const height = canvas.clientHeight || 1;
    pipeline.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    dirty = true;
    if (current === "longmen") inscription?.reshape(poseFor("longmen", aspectNow()), aspectNow());
    // The whole valley is framed for the picture's shape: a new shape, a new frame
    if (current === "overview" && play.kind === "none" && !options.pose && !stroll) {
      const framed = overview();
      if (rig.to !== framed) rig = flyTo(rig, framed, !motion);
    }
    // A new size wipes the canvas: a scene that stands still draws its picture once more
    if (paused) {
      pipeline.render(valley.scene, camera, valleyTime);
      reportMarkers();
    }
  };
  resize();
  if (current !== "overview") void bringNear();
  if (current === "longmen") {
    void inscription?.prepare().then(() => (dirty = true));
    inscription?.begin(rigPose(rig), aspectNow());
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);

  const reportMarkers = (): void => {
    if (!options.onMarkers) return;
    const width = canvas.clientWidth || 1;
    const height = canvas.clientHeight || 1;
    // On the way up to the scroll nothing is marked yet: its names are set out once it is reached
    const rising = !stroll && current === "overview" && rig.to === OVERVIEW_SCROLL && isFlying(rig);
    const hidden = play.kind !== "none" || rising;
    const at = (x: number, y: number): { x: number; y: number } => ({
      x: (x * 0.5 + 0.5) * width,
      y: (1 - (y * 0.5 + 0.5)) * height,
    });
    let cabin: Box | undefined;
    // Only once the camera has landed: from a camera still on its way the cabin's box is
    // anywhere (even behind it), and the column would swing with it. The landing frame
    // reports the markers again.
    if (!stroll && current === "overview" && rig.to === OVERVIEW_SCROLL && !hidden && !isFlying(rig)) {
      cabin = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity };
      for (const corner of CABIN_CORNERS) {
        scratch.set(...corner).project(camera);
        const spot = at(scratch.x, scratch.y);
        cabin.left = Math.min(cabin.left, spot.x);
        cabin.right = Math.max(cabin.right, spot.x);
        cabin.top = Math.min(cabin.top, spot.y);
        cabin.bottom = Math.max(cabin.bottom, spot.y);
      }
    }
    let summit: SummitMark | undefined;
    if (!stroll && current === "overview" && !isFlying(rig)) {
      scratch.set(...HUT_AFAR).project(camera);
      // An upright phone's picture ends below the top: the mark then waits at the edge above it
      const [x, y] = [clamp(scratch.x, -0.86, 0.86), Math.min(scratch.y, 0.74)];
      summit = { ...at(x, y), visible: scratch.z < 1 && !hidden };
    }
    options.onMarkers(
      STATION_IDS.map((id): MarkerState => {
        // The Buddha is come to by looking up, and carries no number
        if (STATION_VIEWS[id].reach === 0) return { id, x: 0, y: 0, visible: false };
        scratch.set(...STATION_VIEWS[id].anchor).project(camera);
        const inside = scratch.z < 1 && Math.abs(scratch.x) < 0.96 && Math.abs(scratch.y) < 0.94;
        if (stroll) {
          const [x, y, z] = stroll.anchorOf(id);
          scratch.set(x, y, z).project(camera);
          const { x: ex, y: ey, z: ez } = camera.position;
          const seen = scratch.z < 1 && Math.abs(scratch.x) < 0.96 && Math.abs(scratch.y) < 0.94 &&
            !(stroll.inValley && behindHouse([ex, ey, ez], [x, y, z]));
          const near = Math.hypot(x - camera.position.x, z - camera.position.z) < NUMBERS_WITHIN;
          const under = id === "ride" && stroll.onBike;
          const met = stroll.meets(id);
          return { id, ...at(scratch.x, scratch.y), visible: seen && near && !hidden && !under && met };
        }
        if (inside || hidden || current !== "overview") {
          // The whole valley's numbers lead everywhere; at a place only what is seen from there has one
          const { x, y, z } = camera.position;
          const seen = inside && !hidden && (current === "overview" || !behindHouse([x, y, z], STATION_VIEWS[id].anchor));
          return { id, ...at(scratch.x, scratch.y), visible: seen };
        }
        // From the whole valley every station can be reached: one out of the picture keeps
        // its number at the edge, on the side it lies
        scratch.set(...STATION_VIEWS[id].anchor).applyMatrix4(camera.matrixWorldInverse);
        const edge = edgeSpot(scratch.x, scratch.y);
        if (!edge) return { id, x: 0, y: 0, visible: false };
        return { id, ...at(edge.x, edge.y), visible: true, toward: edge.toward };
      }),
      cabin,
      summit
    );
  };

  const rayFrom = (clientX: number, clientY: number): { origin: Vec3; direction: Vec3 } => {
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 2 - 1;
    const y = -(((clientY - rect.top) / rect.height) * 2 - 1);
    scratch.set(x, y, 0.5).unproject(camera).sub(camera.position).normalize();
    return {
      origin: [camera.position.x, camera.position.y, camera.position.z],
      direction: [scratch.x, scratch.y, scratch.z],
    };
  };

  /** Whether a point of the canvas is on the drawn sun or moon */
  const overOrb = (clientX: number, clientY: number): boolean => {
    const [x, y, z] = orbAt(shift);
    scratch.set(x, y, z).multiplyScalar(900).add(camera.position).project(camera);
    if (scratch.z > 1) return false;
    const rect = canvas.getBoundingClientRect();
    const left = rect.left + (scratch.x * 0.5 + 0.5) * rect.width;
    const top = rect.top + (0.5 - scratch.y * 0.5) * rect.height;
    return Math.hypot(clientX - left, clientY - top) < ORB_REACH;
  };

  const crackEpoch = performance.now();
  const timer = new Timer();
  timer.connect(document);
  let raf = 0;
  let governor = createGovernor();
  /** How far the picture has been made easier for this machine */
  let spared = 0;
  let givenUp = false;
  /** Whether it is being found out why pictures come slowly, and the scene's time in the last one */
  let weighing = false;
  let shownAt = 0;
  /**
   * Pictures come slowly. That is the card's doing only if it takes long for one: a browser also holds
   * them back in a window that is covered, and any machine is busy now and then. The scene spares
   * itself first. Only when nothing is left to spare, and nobody is about in it, is it given up:
   * whoever walks is never put out
   */
  const weigh = async (hopeless: boolean): Promise<void> => {
    weighing = true;
    const limit = hopeless ? BEARABLE_MS : EASY_MS;
    let quickest = Infinity;
    for (let tries = 0; tries < SLOW_TRIES && quickest >= limit && !disposed; tries += 1) {
      quickest = Math.min(quickest, await pipeline.timePicture(valley.scene, camera, limit, shownAt));
    }
    weighing = false;
    governor = createGovernor();
    if (disposed || quickest < limit) return;
    if (spared < EASE_MOST) {
      spared = hopeless ? EASE_MOST : spared + 1;
      pipeline.setEase(spared);
      canvas.dataset.spared = String(spared);
      dirty = true;
      options.onSlow?.(false);
    } else if (hopeless && !stroll) {
      givenUp = true;
      options.onSlow?.(true);
    }
  };
  let lastNow = 0;
  let warm = 6;
  let began = 0;
  /** Whether the last frame drew a picture, and when the last picture was drawn */
  let drew = false;
  let drawnAt = 0;
  let gusty = false;
  /** Something in the valley has moved since the last picture */
  let stirred = false;

  /** Until when a ring is running out on the water, in the valley's own time */
  let ringsUntil = -1;
  let valleyTime = 0;
  /** A hairline ring on the water, `share` of the size a petal makes */
  const ring = (x: number, z: number, share = 1): void => {
    const far = Math.hypot(camera.position.x - x, camera.position.y, camera.position.z - z);
    const metres = (2 * far * Math.tan((camera.fov * Math.PI) / 360)) / (canvas.clientHeight || 1);
    pipeline.ring(x, z, RING_PIXELS * share * metres);
    ringsUntil = valleyTime + RING_SECONDS;
  };
  const touch: LakeTouch = (x, z) => ring(x, z);

  /** The cracks keep a clock of their own: they open on a still picture too */
  const cracks = new Craquelure();
  const crackClock = (): number => (performance.now() - crackEpoch) / 1000;
  let cracked = false;
  /** Put the cracks as they are now before the pipeline; returns whether there is something new to see */
  const showCracks = (): boolean => {
    const now = crackClock();
    const pieces = cracks.at(now);
    const any = pieces.length > 0;
    if (any || cracked) pipeline.setCracks(pieces, cracks.version, now);
    const seen = any || cracked;
    cracked = any;
    return seen;
  };

  /** Advance whatever is playing; returns whether the picture changed */
  const stepPlay = (delta: number): boolean => {
    switch (play.kind) {
      case "none":
        return false;
      case "picture":
        return false;
      case "entry": {
        play.t += delta;
        applyEntry(play.t);
        if (play.t >= ENTRY_SECONDS) {
          const { done } = play;
          play = { kind: "none" };
          settle();
          rig = createRig(overview());
          current = "overview";
          done();
        }
        return true;
      }
      case "dive": {
        play.t += delta;
        const { target, from } = play;
        const leap = leapScene(play.t, play.berth, target);
        const scene = play.own ? { ...leap, splash: target } : leap;
        if (play.own) stroll?.playPlunge(play.t);
        else applyLake(scene);
        // All the cracks light up at once, for the blink of an eye; then the water gives way
        const flash = play.t < FLASH_UP ? play.t / FLASH_UP : Math.exp((FLASH_UP - play.t) / FLASH_DOWN);
        const place = { x: target[0], z: target[2], radius: RING_RADIUS };
        pipeline.setGather({ ...place, amount: 1 }, flash);
        pipeline.setOpening(smoothstep(FLASH_UP, RING_BURN + 0.3, play.t));
        if (!play.splashed && play.t >= LEAP_SPLASH_AT) {
          play.splashed = true;
          ring(scene.splash[0], scene.splash[2], 2.4);
        }
        // The camera pushes in from where it stood, toward the place the figure goes in
        applyPose(leapPose(from, scene.splash, ease(play.t / LEAP_SECONDS), play.own ? 0.1 : undefined));
        pipeline.setDive(scene.tear, onScreen(scene.splash));
        if (play.t >= LEAP_SECONDS) {
          play = { kind: "none" };
          finishDive();
        }
        return true;
      }
      case "surface": {
        play.t += delta;
        const scene = surfaceScene(play.t, home, lastTarget);
        applyLake(scene);
        if (!play.splashed && play.t >= 0.4) {
          play.splashed = true;
          ring(scene.splash[0], scene.splash[2], 2);
        }
        applyPose(poseFor("lake", aspectNow()));
        pipeline.setDive(scene.tear, onScreen(scene.splash));
        if (play.t >= SURFACE_SECONDS) {
          const { done } = play;
          play = { kind: "none" };
          berth = home;
          applyLake(restingScene(home));
          pipeline.setDive(0);
          done();
        }
        return true;
      }
    }
  };

  /** The screen is all the deep of the fall: tell whoever asked, and tidy the lake */
  const finishDive = (): void => {
    pipeline.setOpening(0);
    pipeline.setGather(null);
    cracks.clear();
    canvas.dataset.hold = "1";
    const waiting = diveDone;
    diveDone = [];
    for (const done of waiting) done();
    const [sx, sy] = onScreen(lastTarget);
    const [ex] = onScreen([lastTarget[0] + RING_RADIUS, lastTarget[1], lastTarget[2]]);
    options.onDive?.({
      t: timer.getElapsed(),
      x: sx,
      y: 1 - sy,
      radius: Math.abs(ex - sx) * camera.aspect,
    });
  };

  /** A press on the lake and what follows from it; returns whether the picture changed */
  const stepHold = (delta: number, time: number): boolean => {
    let changed = false;
    if (hold) {
      changed = true;
      const { target } = hold;
      const elapsed = (performance.now() - hold.since) / 1000;
      hold.held = hold.down
        ? hold.base + elapsed
        : hold.base - (elapsed * HOLD_SECONDS) / RING_RETREAT;
      const progress = holdProgress(hold.held);
      canvas.dataset.hold = progress.toFixed(2);
      if (hold.down) {
        berth = glide(hold.from, hold.berth, progress);
        applyLake(restingScene(berth));
      }
      if (!hold.down && hold.held <= 0) {
        hold = null;
        pipeline.setGather(null);
      } else if (progress >= 1 && hold.down) {
        lastTarget = target;
        dived = true;
        const from = rigPose(rig);
        const arrived = hold.berth;
        hold = null;
        berth = arrived;
        if (motion) play = { kind: "dive", t: 0, berth: arrived, target, from, splashed: false };
        else finishDive();
      } else {
        pipeline.setGather({
          x: target[0],
          z: target[2],
          radius: RING_RADIUS,
          amount: progress,
        });
      }
    }
    if (homing) {
      changed = true;
      homing.t += delta;
      berth = glide(homing.from, home, homing.t / homing.seconds);
      if (homing.t >= homing.seconds) {
        homing = null;
        berth = home;
      }
      applyLake(restingScene(berth));
    }
    // The rower's own outings, while nobody presses on the water
    if (hold || homing || play.kind !== "none") {
      trip = null;
      tripWait = ROW_REST;
    } else if (trip) {
      stirred = true;
      trip.t += delta;
      const back = trip.t - trip.seconds - ROW_STAY;
      if (back >= trip.seconds) {
        trip = null;
        tripWait = ROW_REST;
        berth = home;
      } else if (back > 0) {
        berth = glide(trip.out, home, back / trip.seconds);
      } else {
        berth = glide(home, trip.out, trip.t / trip.seconds);
      }
      applyLake(restingScene(berth));
    } else if (rowing && motion && !options.still) {
      tripWait -= delta;
      if (tripWait <= 0) {
        const out = berthFor(home.at, OUTINGS[outings % OUTINGS.length]);
        outings += 1;
        const far = Math.hypot(out.at[0] - home.at[0], out.at[2] - home.at[2]);
        trip = { t: 0, out, seconds: far / ROW_PACE };
      }
    }
    return changed;
  };

  /** The point of the lake under a point of the canvas, if there is one */
  const lakePoint = (clientX: number, clientY: number): Vec3 | null => {
    const { origin, direction } = rayFrom(clientX, clientY);
    if (direction[1] >= -0.01) return null;
    const along = origin[1] / -direction[1];
    const x = origin[0] + direction[0] * along;
    const z = origin[2] + direction[2] * along;
    return lakeSdf(x, z) < -1 ? [x, 0, z] : null;
  };

  let starsWaited: (() => void)[] = [];
  const settleStars = (): void => {
    if (newStars > 0 || starT >= 0) return;
    for (const done of starsWaited) done();
    starsWaited = [];
  };

  const stepStar = (delta: number): boolean => {
    if (starT < 0) {
      // Stars plucked in the game come down one after another
      if (newStars <= 0 || play.kind !== "none") return false;
      newStarWait -= delta;
      if (newStarWait > 0) return true;
      const to = valley.showLakeStar();
      newStars = to ? newStars - 1 : 0;
      canvas.dataset.stars = String(lakeShots.stars.length - newStars);
      newStarWait = NEW_STAR_GAP;
      if (!to) {
        settleStars();
        return false;
      }
      // It comes down off the boat's bow, in plain sight of whoever has just climbed back
      // in; under the water it hangs at its own place
      const turn = newStars * 2.4;
      starTo = [
        home.at[0] + Math.sin(home.yaw) * NEW_STAR_AHEAD + Math.cos(turn) * 1.6,
        0,
        home.at[2] + Math.cos(home.yaw) * NEW_STAR_AHEAD + Math.sin(turn) * 1.6,
      ];
      const awayX = starTo[0] - camera.position.x;
      const awayZ = starTo[2] - camera.position.z;
      const away = Math.hypot(awayX, awayZ) || 1;
      starFrom = [
        starTo[0] + (awayX / away) * NEW_STAR_BACK,
        NEW_STAR_HEIGHT,
        starTo[2] + (awayZ / away) * NEW_STAR_BACK,
      ];
      starArc = 0;
      starT = 0;
    }
    starT += delta;
    const u = clamp(starT / STAR_SECONDS, 0, 1);
    if (u >= 1) {
      ring(starTo[0], starTo[2], 1.6);
      starT = -1;
      star.position.set(...STAR_HOME);
      settleStars();
    } else {
      // A thrown arc down into the lake
      star.position.set(
        lerp(starFrom[0], starTo[0], u),
        lerp(starFrom[1], starTo[1], u) + starArc * Math.sin(Math.PI * u) * (1 - u),
        lerp(starFrom[2], starTo[2], u)
      );
    }
    star.updateMatrix();
    star.updateMatrixWorld();
    showNight();
    return true;
  };

  /** The doors the page has been told of */
  let about = "";
  const showDoors = (): void => {
    const doors = play.kind === "none" ? stroll?.doors() ?? [] : [];
    if (doors.join() === about) return;
    about = doors.join();
    options.onDoors?.(doors);
  };

  /** Tell the page what can be done here, and where on the canvas that is */
  let offered = false;
  let ridden = options.ridden ?? false;
  const showOffer = (): void => {
    showDoors();
    const offer = play.kind === "none" ? stroll?.offer() : null;
    if (offer) scratch.set(...offer.at).project(camera);
    const outside = scratch.z > 1 || Math.abs(scratch.x) > 0.96 || Math.abs(scratch.y) > 0.96;
    if (!offer || (offer.far && outside)) {
      if (offered) options.onOffer?.(null);
      offered = false;
      return;
    }
    offered = true;
    const behind = scratch.z > 1;
    options.onOffer?.({
      what: offer.what,
      x: (behind ? 0.5 : clamp(scratch.x * 0.5 + 0.5, 0.12, 0.88)) * (canvas.clientWidth || 1),
      y: (behind ? 0.3 : clamp(0.5 - scratch.y * 0.5, 0.1, 0.72)) * (canvas.clientHeight || 1),
    });
  };

  /** The walk goes on; returns whether the view has changed */
  const stepStroll = (delta: number): boolean => {
    if (!stroll) return false;
    const now = performance.now();
    valley.meet(stroll.position);
    stroll.goRound(stroll.inValley || stroll.on === "cabin" ? valley.bystanders() : []);
    const moved = stroll.step(delta);
    // Before a case of books the picture rests whatever the hands do: it keeps all its pixels, as
    // to change them holds everything up for a quarter of a second
    if (moved && stroll.closeBy.close < 1) strolledAt = now;
    const swift = now - strolledAt < SETTLED_MS;
    // Standing again: one more picture, as fine as it gets. A canvas that changes its size is
    // empty until it is drawn on, so this frame has to draw
    const settled = !swift && strolledAt > 0;
    if (settled) strolledAt = -Infinity;
    pipeline.setSwift(swift);
    if (!moved) return settled;
    const { x, z } = stroll.position;
    rig = createRig(stroll.pose());
    pipeline.goWith([x, rig.to.target[1], z]);
    canvas.dataset.walker = [x, z, stroll.height].map((v) => v.toFixed(2)).join();
    if (canvas.dataset.riding !== String(stroll.onBike)) {
      canvas.dataset.riding = String(stroll.onBike);
      ridden ||= stroll.onBike;
      options.onRiding?.(stroll.onBike);
    }
    if (stroll.byTheCliff() !== byCliff) {
      byCliff = !byCliff;
      if (byCliff) bringLongmen();
      syncResidents();
    }
    return true;
  };

  const endStroll = (): void => {
    asked += 1;
    if (!stroll) return;
    stroll = null;
    byCliff = false;
    pipeline.setSwift(false);
    pipeline.goWith(null);
    valley.setOut(false);
    valley.meet(null);
    showOffer();
    delete canvas.dataset.walker;
    delete canvas.dataset.riding;
  };

  /** Off the end of the jetty: from here on it is the same way down as from the boat */
  const plunge = (splash: Vec3): void => {
    if (play.kind !== "none") return;
    hold = null;
    lastTarget = splash;
    dived = true;
    showOffer();
    options.onPlunge?.();
    if (!motion) {
      finishDive();
      return;
    }
    cracks.gather([splash[0], splash[2]], RING_RADIUS, RING_BURN, crackClock());
    play = { kind: "dive", t: 0, berth, target: splash, from: rigPose(rig), splashed: false, own: true };
  };

  const stepBack = (): void => stroll?.stepBack();
  /** The nook of the study's round window, when somebody in there looks at that */
  const windowAt = (origin: Vec3, direction: Vec3): string | null =>
    stroll?.on === "cabin" ? valley.cabin.books()?.pickWindow(origin, direction) ?? null : null;

  /** Whether nothing that is watched needs the processor: no first pictures, no flight */
  const calm = (): boolean =>
    !paused && !weighing && warm === 0 && play.kind === "none" && !isFlying(rig);

  const frame = (now: number): void => {
    if (disposed) return;
    raf = requestAnimationFrame(frame);
    timer.update(now);
    const passed = timer.getDelta();
    const delta = Math.min(passed, 0.1);
    const sinceLast = lastNow ? now - lastNow : 16;
    lastNow = paused ? 0 : now;
    if (paused) return;
    const live = motion && !options.still && play.kind !== "picture";
    // The valley's own time begins when the picture comes alive
    if (!live) began = timer.getElapsed();
    const time = live ? timer.getElapsed() - began : 0;

    // The first few frames are always drawn, so textures and sizes have settled
    let changed = dirty || warm > 0;
    valleyTime = time;
    if (warm > 0) warm -= 1;
    dirty = false;
    if (styleT < 1) {
      styleT = Math.min(1, styleT + delta / STYLE_SECONDS);
      pipeline.setStyle(blendStyles(styleFrom, styleTo, styleT));
      changed = true;
    }
    // The light changes slowly: look at the clock again every half minute
    if (!options.still && now - clockRead > DAYLIGHT_EVERY_MS) {
      readClock();
      changed = true;
    }
    // The day follows the hand that turns it, and drifts back to now when it is let go
    if (shiftTo !== null || shift !== 0) {
      const goal = shiftTo ?? 0;
      const pace = shiftTo === null ? 1 / DAY_BACK : 12;
      shift += (goal - shift) * (1 - Math.exp(-delta * pace));
      if (Math.abs(goal - shift) < 0.02) shift = goal;
      pipeline.setLight(shown());
      pipeline.setOrb(orbAt(shift));
      showNight();
      canvas.dataset.dial = world.dial().toFixed(1);
      changed = true;
    }
    if (lightT < 1) {
      lightT = Math.min(1, lightT + delta / LIGHT_SECONDS);
      light = lightT === 1 ? LIGHTS[hour] : blendLights(lightFrom, LIGHTS[hour], ease(lightT));
      pipeline.setLight(light);
      showNight();
      changed = true;
    }
    if (lookT < 1) {
      lookT = Math.min(1, lookT + delta / WEATHER_SECONDS);
      pipeline.setWeather(blendLooks(lookFrom, lookTo, lookT));
      changed = true;
    }
    const playing = stepPlay(delta);
    changed = stepStar(delta) || playing || changed;
    // Drawn over a valley that need not have changed: the words, falling rain and snow, rings
    const weathering = live && (lookTo.rain > 0 || lookTo.snow > 0);
    const over =
      (inscription?.step(delta) ?? false) || weathering || showCracks() || time < ringsUntil;
    // A gust comes over; what the air carries and whoever is out go their ways. They are small or
    // slow: half the pictures show them just as well
    const gust = live ? gustAt(time) : -1;
    pipeline.setGust(gust);
    if (live) stirred = valley.update(time, touch) || gust >= 0 || gusty || stirred;
    gusty = gust >= 0;
    if (stirred && now - drawnAt >= STIR_MS) changed = true;

    let moved = playing;
    if (play.kind === "none" || play.kind === "dive") {
      changed = stepHold(delta, time) || changed;
    }
    if (play.kind === "none") {
      const flying = isFlying(rig);
      if (flying) rig = stepRig(rig, delta);
      const walking = !flying && stepStroll(Math.min(passed, SLOWEST_STEP));
      const settleX = parallaxX - leanX;
      const settleY = parallaxY - leanY;
      const leaning = Math.abs(settleX) + Math.abs(settleY) > 0.002;
      if (leaning) {
        leanX += settleX * Math.min(1, delta * 4);
        leanY += settleY * Math.min(1, delta * 4);
      }
      const lifting = Math.abs(liftTarget - lift) > 0.001;
      if (lifting) lift = motion ? lift + (liftTarget - lift) * Math.min(1, delta * 5) : liftTarget;
      if (flying || walking || leaning || lifting || changed) {
        applyPose(rigPose(rig));
        moved = true;
      }
      if (flying || walking || leaning || lifting) changed = true;
      if (!isFlying(rig) && !arrived) {
        arrived = true;
        canvas.dataset.place = current;
        if (current === "longmen") inscription?.begin(rigPose(rig), aspectNow());
        options.onArrive?.(current);
      }
      // Under oars the boat leaves a ring now and then; moored it lies as still as the water
      if (live && trip && time >= nextWake) {
        nextWake = time + WAKE_EVERY;
        ring(boat.position.x, boat.position.z, 1.2);
      }
    }
    // The cabin's door opens before whoever comes up to it, and its room is lit for who is in it
    const { x: eyeX, y: eyeY, z: eyeZ } = camera.position;
    const visitor = stroll && play.kind === "none" ? { at: stroll.position, stage: stroll.on } : null;
    if (valley.cabin.step(visitor, [eyeX, eyeY, eyeZ], time, delta)) changed = true;
    if ((canvas.dataset.room !== undefined) !== valley.cabin.drawn()) {
      if (valley.cabin.drawn()) canvas.dataset.room = "";
      else delete canvas.dataset.room;
    }
    const books = valley.cabin.books();
    if (books) {
      books.onBack(stepBack);
      if (books.step({ camera, ...(stroll?.closeBy ?? NOWHERE) }, Math.min(passed, SLOWEST_STEP))) changed = true;
      stroll?.handle(books.handling());
    }
    pipeline.setIndoors(valley.cabin.indoors());
    // By day and in clear weather sunlight lies in the room
    const fair = lookTo.rain === 0 && lookTo.snow === 0 && lookTo.fog < 0.2;
    if (valley.cabin.daylight(shown(), fair)) changed = true;
    const burning = valley.cabin.lamps(valley.lamps);
    if (burning) pipeline.setLamps(burning);
    if (changed) stirred = false;
    const measured = drew;
    drew = changed || over || (live && now - drawnAt >= CALM_MS);
    if (!drew) return;

    drawnAt = now;
    if (!live) valley.update(time, touch);
    pipeline.render(valley.scene, camera, time, !changed);
    shownAt = time;
    if (moved) reportMarkers();
    if (stroll && moved) showOffer();
    canvas.dataset.frames = String(Number(canvas.dataset.frames ?? 0) + 1);

    // The first frames, drawn while textures settle, say nothing yet of how fast this machine is
    if (live && measured && !givenUp && !weighing && warm === 0) {
      const result = governorStep(governor, sinceLast);
      governor = result.next;
      if (result.hopeless || (result.drop && spared < EASE_MOST)) void weigh(result.hopeless);
    }
  };
  applyPose(rigPose(rig));
  canvas.dataset.place = current;
  /** Gives back everything the scene holds: its watchers, its geometry, the renderer */
  const release = (): void => {
    observer.disconnect();
    timer.dispose();
    valley.dispose();
    inscription?.dispose();
    signs?.dispose();
    pipeline.dispose();
  };
  try {
    await pipeline.compile(valley.scene, camera);
    await pipeline.warm(valley.scene, camera, pace);
    // Drawn in software, or on a card far too weak: better the still picture than a page that
    // stalls. The frames are watched later on too, for a machine that slows down
    let quickest = options.still || options.insist ? 0 : Infinity;
    for (let tries = 0; tries < SLOW_TRIES && quickest >= TOO_SLOW_MS; tries += 1) {
      const took = await pipeline.timePicture(valley.scene, camera, TOO_SLOW_MS);
      quickest = Math.min(quickest, took);
      if (took >= HOPELESS_MS) break;
      await rest();
    }
    if (quickest >= TOO_SLOW_MS) {
      throw new Error(`One picture of the valley takes longer than ${TOO_SLOW_MS} ms here`);
    }
  } catch (error: unknown) {
    // A lost context or a shader that will not build: nothing of the scene stays behind
    disposed = true;
    release();
    throw error;
  }
  raf = requestAnimationFrame(frame);

  const world: World = {
    setStyle(style: StyleId, instant = false): void {
      if (style === styleTo) return;
      styleFrom = styleTo;
      styleTo = style;
      styleT = instant || !motion ? 1 : 0;
      if (styleT === 1) pipeline.setStyle(styleWeights(style));
      dirty = true;
    },
    goTo(place: Place, instant = false): void {
      if (play.kind !== "none") return;
      ashore = false;
      lookYaw = 0;
      lookPitch = 0;
      endStroll();
      if (place === "train" || place === "longmen") bringLongmen();
      if (place !== "overview") void bringNear();
      if (place !== "longmen") inscription?.end();
      // From the boulder to the Buddha by way of the bench, following the fold of the robe
      const look = current === "train" && place === "longmen" ? LOOKING_UP : undefined;
      current = place;
      syncResidents();
      rig = flyTo(rig, poseFor(place, aspectNow()), instant || !motion, look);
      arrived = false;
      dirty = true;
    },
    place: () => current,
    async walk(back?: DoorId, look = false): Promise<void> {
      asked += 1;
      const mine = asked;
      if (look && motion) rig = flyTo(rig, SUMMIT_AFAR);
      const there = new Promise<void>((done) => window.setTimeout(done, look && motion ? rig.duration * 1000 : 0));
      ground ??= valley
        .bringNear()
        .then((came) => {
          if (came) dirty = true;
        })
        .then(() =>
          valley
            .bringShores()
            // Without them the valley is as large as it was
            .catch((error: unknown) => console.warn("The far banks did not come.", error))
        )
        .then(() => readGround(valley.solids, pace))
        .catch((error: unknown) => {
          // One walks on the things themselves and not on their stand-ins: the next one tries again
          ground = null;
          throw error;
        });
      const [read, { body, wheels }] = await Promise.all([ground, valley.bringWanderer()]);
      const stage = valleyStage(read, valley.beyond, valley.cabin);
      // Back through a door that stands on another stage: the picture waits as it is until that
      // stage is there. If it does not come one sets out in the valley
      const own = back && ownDoor(back);
      const arrive = async (door: DoorId): Promise<Landing | null> =>
        (await valley.cabin.arrive(door)) ?? (await valley.beyond?.arrive?.(door)) ?? null;
      const landing = back && !own ? await arrive(back).catch(() => null) : null;
      const door = own ?? landing?.door;
      // To the books one goes into their room or not at all: elsewhere their sheet serves
      if (back === "cabin" && !landing) throw new Error("The cabin's room did not come");
      await there;
      if (disposed || mine !== asked || play.kind !== "none" || stroll) return;
      inscription?.end();
      // Out of the wide view one comes down by the jetty, and not where its eye is, over the lake
      const from = current === "overview" ? null : rigPose(rig);
      lookYaw = 0;
      lookPitch = 0;
      parallaxX = 0;
      parallaxY = 0;
      current = "overview";
      arrived = true;
      valley.setOut(true);
      read.occupy(valley.bystanders());
      stroll = new Stroll(
        landing?.stage ?? stage,
        body,
        wheels,
        {
          onNear: (id) => options.onNear?.(id),
          onDoor: (door) => options.onDoor?.(door),
          onPlunge: plunge,
          onStage: (stage) => options.onStage?.(stage),
        },
        new Set(options.doors ?? []),
        landing?.bike ?? { at: { x: BIKE_AT[0], z: BIKE_AT[2] }, heading: BIKE_HEADING },
        door ?? from,
        () => camera.aspect < 1,
        ridden,
        motion
      );
      options.onStage?.(landing?.stage ?? stage);
      syncResidents();
      pipeline.goWith([stroll.position.x, stroll.pose().target[1], stroll.position.z]);
      rig = flyTo(rig, stroll.pose(), !motion || door !== undefined);
      dirty = true;
      // One walks already; what only the bike beside the cabin needs is found meanwhile
      stopWays ??= findWaysMeanwhile(read, calm);
    },
    jump(): void {
      if (play.kind === "none") stroll?.jump();
    },
    ride(): void {
      if (play.kind === "none") stroll?.bike();
    },
    use: () => (play.kind === "none" ? stroll?.use() ?? false : false),
    choose: (door: DoorId) => (play.kind === "none" ? stroll?.choose(door) ?? false : false),
    riding: () => stroll?.onBike ?? false,
    reading: () => stroll?.reading() ?? null,
    draw(more: number): void {
      stroll?.draw(more);
    },
    comeAway(): void {
      stroll?.comeAway();
      dirty = true;
    },
    steer(steering: Steering): void {
      stroll?.steer(steering);
    },
    walkTo(clientX: number, clientY: number): boolean {
      if (!stroll || play.kind !== "none") return false;
      const { origin, direction } = rayFrom(clientX, clientY);
      const window = windowAt(origin, direction);
      return window ? stroll.approach(window) : stroll.toward(origin, direction);
    },
    atWindow(clientX: number, clientY: number): boolean {
      const { origin, direction } = rayFrom(clientX, clientY);
      return play.kind === "none" && windowAt(origin, direction) !== null;
    },
    // In the study a click on the books means the case under it; in the valley one on the gear in the
    // store means the store, not the boulder the station's number hangs on
    visit(id: StationId, clientX?: number, clientY?: number): boolean {
      const books = stroll?.on === "cabin" && id === "reading" ? valley.cabin.books() : null;
      if (!stroll || !books) return stroll?.visit(id, pickedSecond === id) ?? false;
      const ray = clientX === undefined || clientY === undefined ? null : rayFrom(clientX, clientY);
      return stroll.approach((ray && books.pick(ray.origin, ray.direction)) ?? "literature");
    },
    closeSheet(): void {
      stroll?.closeSheet();
    },
    rise(): void {
      if (ashore && current === "overview" && !stroll) world.goTo("overview");
      ashore = false;
    },
    setPose(pose: Pose): void {
      rig = createRig(pose);
      dirty = true;
    },
    comeNear: bringNear,
    async layOut(): Promise<void> {
      await valley.bringShores();
      dirty = true;
    },
    enter(instant = false): Promise<void> {
      if (play.kind !== "picture" && play.kind !== "entry") return Promise.resolve();
      if (instant || !motion) {
        // Also the way to skip an entry that is already playing
        const done = play.kind === "entry" ? play.done : null;
        play = { kind: "none" };
        settle();
        rig = createRig(overview());
        current = "overview";
        dirty = true;
        done?.();
        return Promise.resolve();
      }
      if (play.kind === "entry") return Promise.resolve();
      return new Promise((resolve) => {
        play = { kind: "entry", t: 0, done: resolve };
      });
    },
    dive(): Promise<void> {
      if (play.kind !== "none" || hold) return Promise.resolve();
      return new Promise((resolve) => {
        diveDone.push(resolve);
        homing = null;
        cracks.gather([LAKE_MIDDLE[0], LAKE_MIDDLE[2]], RING_RADIUS, HOLD_SECONDS, crackClock());
        hold = {
          target: LAKE_MIDDLE,
          from: berth,
          berth: berthFor(home.at, LAKE_MIDDLE),
          held: 0,
          down: true,
          since: performance.now(),
          base: 0,
        };
        dirty = true;
      });
    },
    surface(atRest = false): Promise<void> {
      if (play.kind !== "none") return Promise.resolve();
      hold = null;
      homing = null;
      pipeline.setOpening(0);
      pipeline.setGather(null);
      cracks.clear();
      endStroll();
      current = "lake";
      rig = createRig(poseFor("lake", aspectNow()));
      if (!dived) lastTarget = returnTarget(home.at, LAKE_MIDDLE);
      if (atRest || !motion) {
        berth = home;
        applyLake(restingScene(home));
        applyPose(poseFor("lake", aspectNow()));
        pipeline.setDive(0);
        dirty = true;
        return Promise.resolve();
      }
      return new Promise((resolve) => {
        play = { kind: "surface", t: 0, done: resolve, splashed: false };
      });
    },
    comeBack(): Promise<void> {
      if (starT < 0) readStars(true);
      return world.surface();
    },
    starsDown(): Promise<void> {
      return new Promise((resolve) => {
        starsWaited.push(resolve);
        settleStars();
      });
    },
    pickStar(): void {
      if (starT >= 0) return;
      starFrom = STAR_HOME;
      starTo = STAR_LANDING;
      starArc = 5;
      starT = 0;
    },
    pick(clientX: number, clientY: number): StationId | null {
      if (play.kind !== "none") return null;
      const { origin, direction } = rayFrom(clientX, clientY);
      // In the cabin's room its own things answer, and nothing of the valley's through a wall
      if (stroll?.on === "cabin") {
        return valley.cabin.books()?.pick(origin, direction) ? "reading" : pickSight(origin, direction);
      }
      const found = pickPlace(origin, direction);
      pickedSecond = found?.second ? found.id : null;
      return found?.id ?? null;
    },
    onLake(clientX: number, clientY: number): boolean {
      return lakePoint(clientX, clientY) !== null;
    },
    hover(clientX: number, clientY: number): void {
      if (play.kind !== "none" || hold) return;
      const at = lakePoint(clientX, clientY);
      if (!at) return cracks.lift();
      const { x, y, z } = camera.position;
      const [dx, dz] = [at[0] - x, at[2] - z];
      const flat = Math.hypot(dx, dz) || 1;
      const far = Math.hypot(flat, y);
      const metres = (2 * far * Math.tan((camera.fov * Math.PI) / 360)) / (canvas.clientHeight || 1);
      cracks.touch(
        [clientX, clientY],
        [at[0], at[2]],
        { metres, away: [dx / flat, dz / flat], slant: y / far },
        crackClock()
      );
    },
    hoverEnd(): void {
      cracks.lift();
    },
    holdStart(clientX?: number, clientY?: number): boolean {
      if (play.kind !== "none") return false;
      const target =
        clientX === undefined || clientY === undefined ? LAKE_MIDDLE : lakePoint(clientX, clientY);
      if (!target) return false;
      homing = null;
      cracks.gather([target[0], target[2]], RING_RADIUS, HOLD_SECONDS, crackClock());
      hold = {
        target,
        from: berth,
        berth: berthFor(home.at, target),
        held: 0,
        down: true,
        since: performance.now(),
        base: 0,
      };
      dirty = true;
      return true;
    },
    holdEnd(): void {
      if (!hold?.down) return;
      const now = performance.now();
      hold.held = hold.base + (now - hold.since) / 1000;
      hold.base = hold.held;
      hold.since = now;
      const progress = holdProgress(hold.held);
      // A tap leaves one ring, nothing else
      if (hold.held < HOLD_TAP) ring(hold.target[0], hold.target[2], 1.4);
      hold.down = false;
      cracks.release(crackClock(), RING_RETREAT);
      homing = { from: berth, t: 0, seconds: 0.8 + 2.4 * progress };
      dirty = true;
    },
    bank(): number {
      const pose = rigPose(rig);
      return bankOf(pose.target);
    },
    onOrb(clientX: number, clientY: number): boolean {
      return play.kind === "none" && overOrb(clientX, clientY);
    },
    grabOrb(clientX: number, clientY: number): boolean {
      if (play.kind !== "none" || !overOrb(clientX, clientY)) return false;
      shiftTo = shift;
      return true;
    },
    dragOrb(clientX: number, clientY: number): void {
      if (shiftTo === null) return;
      const { direction } = rayFrom(clientX, clientY);
      shiftTo = shiftAt(Math.atan2(direction[0], -direction[2]));
    },
    releaseOrb(): void {
      shiftTo = null;
    },
    turnTo(to: number | null): void {
      // The short way round the clock
      shiftTo = to === null ? null : ((((to - REST_HOUR[hour]) % 24) + 36) % 24) - 12;
      if (!motion) {
        shift = shiftTo ?? 0;
        pipeline.setLight(shown());
        pipeline.setOrb(orbAt(shift));
        showNight();
      }
      dirty = true;
    },
    dial(): number {
      return (REST_HOUR[hour] + shift + 24) % 24;
    },
    look(yaw: number, pitch: number): void {
      if (stroll) {
        if (!isFlying(rig)) stroll.look(yaw, pitch);
        return;
      }
      lookYaw = clamp(lookYaw + yaw, -LOOK_LIMIT_YAW, LOOK_LIMIT_YAW);
      lookPitch = clamp(lookPitch + pitch, -LOOK_LIMIT_PITCH, LOOK_LIMIT_PITCH);
      dirty = true;
    },
    setLift(share: number): void {
      liftTarget = clamp(share, -0.45, 0.45);
      dirty = true;
    },
    setParallax(x: number, y: number): void {
      parallaxX = motion && !stroll ? clamp(x, -1, 1) : 0;
      parallaxY = motion && !stroll ? clamp(y, -1, 1) : 0;
    },
    hour(): Hour {
      return hour;
    },
    setWeather(next: Weather): void {
      lookFrom = blendLooks(lookFrom, lookTo, lookT);
      weather = next;
      lookTo = weatherLook(next);
      lookT = 0;
      valley.setWind(next.wind * 0.35);
      pipeline.setSmoke(CHIMNEY_TOP, stoveLit(clockHour(clock()), next.celsius));
      syncResidents();
      dirty = true;
    },
    weather(): Weather {
      return weather;
    },
    setPaper(color: RGB): void {
      page = color;
      pipeline.setPage(color);
      readClock();
      dirty = true;
    },
    cost(): { calls: number; triangles: number } {
      return pipeline.cost;
    },
    setPaused(next: boolean): void {
      paused = next;
      // The time spent paused is not a frame: the governor starts from the next one
      lastNow = 0;
      if (!next) dirty = true;
    },
    resize,
    frameMs: () => governor.average,
    dispose(): void {
      disposed = true;
      cancelAnimationFrame(raf);
      stopWays?.();
      release();
    },
  };
  return world;
}

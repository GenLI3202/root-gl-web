/**
 * The page side of the valley: reads the cover's markup, keeps the address bar, the keyboard,
 * the numbered markers and the sheets of paper in step with the scene, and loads the scene
 * itself only on devices that can run it. No three.js in here: this file is in the page's
 * own script, the scene arrives as a separate chunk.
 */
import { fetchAhead, wideFiles } from "./ahead";
import type { BooksOptions } from "./cabin/books";
import type { DiveEnd, MarkerState, SummitMark, World } from "./app";
import { clockFromAddress } from "./daylight";
import { fetchWeather, weatherFromAddress } from "./weather";
import { DOOR_IDS, DOOR_NAMES, doorFrom } from "./door-names";
import type { DoorId } from "./door-names";
import { C, DIVE_DEEP, cssRgb, rgb } from "./palette";
import type { Soundscape } from "./sound";
import type { RGB } from "./palette";
import type { Verse } from "./render/inscription";
import type { Signs } from "./render/signboard";
import { HOUSE, MARKER_MARGIN, labelSide, scrollMarkers, spreadMarkers } from "./markers";
import type { Box } from "./markers";
import { giveWay } from "./pace";
import { probeGraphics } from "./probe";
// Carried along in this file: as one of its own it would hold everything up for a round trip
import ProbeWorker from "./probe.worker?worker&inline";
import { decideTier, isSlowConnection, isSoftwareRenderer, lowerTier, tierSettings } from "./quality";
import type { Tier } from "./quality";
import {
  CABIN_STATIONS,
  hashForPlace,
  isStationId,
  placeForKey,
  placeFromHash,
} from "./stations";
import type { Place, StationId } from "./stations";
import { isStyleId } from "./style";
import type { StyleId } from "./style";
import { mountStroll } from "./ui-stroll";

/** What is in and on the cabin; the bike before it is a door of its own */
const IN_CABIN: readonly string[] = CABIN_STATIONS.filter((id) => id !== "ride");

const STYLE_KEY = "world-style";
/** Which face of the home page was chosen (`HomeViewChoice.astro`) */
const HOME_VIEW_KEY = "home-view";
const ENTERED_KEY = "world-entered";
/** One went into the lake off the jetty, on foot: out of the game one comes back to its boards */
/** How long a page in sight waits for a graphics card that was taken away */
const CARD_WAIT_MS = 5000;
const JUMPED_KEY = "world-jumped";
/** A press that moves less than this many pixels is a click, not a drag */
const CLICK_SLOP = 6;
const LOOK_SPEED = 0.0032;
/**
 * Longest the lake's sheet waits for the last game's stars to come down, in a narrow window:
 * three stars take seven seconds at full speed, and a slow phone draws them more slowly
 */
const STARS_WAIT_MS = 15_000;
/** The page counts as being scrolled until this long after its last scroll */
const SCROLL_REST_MS = 250;
/** How often a held making looks again whether it may go on */
const HOLD_LOOK_MS = 120;
/** A marker pushed further than this from its thing is tied back to it by a line */
const MARKER_TIE = 15;
/** Length of the line by which a number pinned at the edge points to its thing */
const MARKER_POINT = 24;
/** Hours of the dial from which and until which it is night, for whoever turns the day by hand */
const NIGHT_FROM = 19.5;
const NIGHT_TO = 6;
/**
 * If the camera has not reported its arrival by then, the sheet opens anyway: unless pictures still
 * come, and the camera is only slow. The rounds are as many as it is waited for at most
 */
const ARRIVE_TIMEOUT_MS = 2600;
const ARRIVE_ROUNDS = 6;

interface NavigatorHints {
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
}

function readStore(store: "local" | "session", key: string): string | null {
  try {
    return (store === "local" ? localStorage : sessionStorage).getItem(key);
  } catch {
    // Storage is blocked (private mode, embedded page): behave as a first visit
    return null;
  }
}

function writeStore(store: "local" | "session", key: string, value: string): void {
  try {
    (store === "local" ? localStorage : sessionStorage).setItem(key, value);
  } catch {
    // Nothing to remember it in; the choice then lasts for this page only
  }
}

/** The page's paper colour, so the drawing's edge melts into the page in either theme */
function pagePaper(root: HTMLElement): RGB | undefined {
  const value = getComputedStyle(root).getPropertyValue("--bg").trim();
  return /^#[0-9a-f]{6}$/i.test(value) ? rgb(value) : undefined;
}

/** The words for the rock beside the Buddha, and the hand they are written in */
function verseOf(canvas: HTMLCanvasElement): Verse | undefined {
  const lines = canvas.dataset.verse?.split(" ");
  const family = getComputedStyle(canvas).getPropertyValue("--font-cjk-heading").trim();
  return lines && family ? { lines, family } : undefined;
}

/** The addresses behind the valley's doors; a door without a page is left out by the cover */
function doorsOf(root: HTMLElement): Partial<Record<DoorId, string>> {
  return Object.fromEntries(
    (root.dataset.doors ?? "").split(" ").filter(Boolean).map((pair) => {
      const at = pair.indexOf("=");
      return [pair.slice(0, at), pair.slice(at + 1)];
    })
  );
}

/** Where the page's part of the study's books goes, and their file in the page's language */
function booksOf(root: HTMLElement, sound: BooksOptions["sound"]): BooksOptions | undefined {
  const host = root.querySelector<HTMLElement>("[data-world-books]");
  const url = host?.dataset.worldBooks;
  return host && url ? { host, url, sound } : undefined;
}

/** The names for the signpost, and the hand they are painted in */
function signsOf(canvas: HTMLCanvasElement): Signs | undefined {
  const words = canvas.dataset.signs?.split("|");
  const family = getComputedStyle(canvas).getPropertyValue("--font-hand").trim();
  return words && family ? { words, family } : undefined;
}

/** What is painted on the summit hut, and the hand it is painted in */
function hutOf(canvas: HTMLCanvasElement): Signs | undefined {
  const words = canvas.dataset.hut?.split("|");
  const family = getComputedStyle(canvas).getPropertyValue("--font-hand").trim();
  return words && family ? { words, family } : undefined;
}

/** Milliseconds for the deep of the fall to cover the page before it leaves for the game */
const VEIL_MS = 160;
/** The same for a door into another page: the colour of its threshold */
const DOOR_MS = 320;
/** The picture comes out of the paper again after a cut */
const CUT_MS = 450;
/** How long the live picture takes to lie whole over whatever the stage showed before */
const TAKEN_OVER_MS = 900;

/**
 * What the game is told about the last frame of the leap, added to its address: `t`, the
 * simulation time the lake was showing, and `ring`, the circle's centre and radius as
 * fractions of the window (x and y from the top left, the radius against the height).
 */
function playQuery(canvas: HTMLCanvasElement, last: DiveEnd): string {
  const box = canvas.getBoundingClientRect();
  const x = (box.left + last.x * box.width) / window.innerWidth;
  const y = (box.top + last.y * box.height) / window.innerHeight;
  const radius = (last.radius * box.height) / window.innerHeight;
  const ring = [x, y, radius].map((part) => part.toFixed(3)).join(",");
  return `&t=${last.t.toFixed(2)}&ring=${ring}`;
}

function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.closest("input, textarea, select, [contenteditable]") !== null;
}

export interface CoverHooks {
  /** In the whole window there is no live valley after all: the page goes on without it */
  onNone?: () => void;
}

/** Brings the cover to life. The way out leaves it as it was before the valley moved in */
export function showWorld(root: HTMLElement, hooks?: CoverHooks): () => void {
  const blank = root.cloneNode(true) as HTMLElement;
  const unmount = mountWorld(root, hooks);
  return () => {
    unmount();
    if (root.isConnected) root.replaceWith(blank);
  };
}

/**
 * Bring the cover to life. Returns a function that takes everything down again, for when the
 * visitor leaves the page.
 */
function mountWorld(root: HTMLElement, { onNone }: CoverHooks = {}): () => void {
  const stage = root.querySelector<HTMLElement>("[data-world-stage]");
  const canvas = root.querySelector<HTMLCanvasElement>("[data-world-canvas]");
  if (!stage || !canvas) return () => undefined;

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarse = matchMedia("(pointer: coarse)").matches;
  const hints = navigator as Navigator & NavigatorHints;
  const forced = new URLSearchParams(location.search).get("tier");
  const asked =
    forced === "still" || forced === "light" || forced === "full" ? forced : null;
  const device = {
    reducedMotion,
    // Whoever has asked for the valley by its button has said that it may be fetched
    saveData: hints.connection?.saveData === true && readStore("local", HOME_VIEW_KEY) !== "valley",
    width: window.innerWidth,
    memory: hints.deviceMemory,
    cores: navigator.hardwareConcurrency,
    coarsePointer: coarse,
  };
  // What draws WebGL is asked off this thread; until it answers the device is taken at its word
  let tier: Tier = asked ?? decideTier({ ...device, webgl2: true });
  /**
   * Whether the valley can be drawn here, or null when no answer came. Until it is known nothing of
   * the scene is fetched
   */
  const able: Promise<boolean | null> =
    asked || tier === "still"
      ? Promise.resolve(tier !== "still")
      : probeGraphics(() => new ProbeWorker()).then((found) => {
          if (!found) return null;
          const { webgl2, renderer } = found;
          const softwareRenderer = isSoftwareRenderer(renderer);
          return decideTier({ ...device, webgl2, softwareRenderer }) !== "still";
        });
  const settings = tierSettings(tier, reducedMotion);

  let fromPlay = new URLSearchParams(location.search).get("from") === "play";
  /** The door the visitor has just come back through: they stand before it again */
  const jumped = fromPlay && readStore("session", JUMPED_KEY) === "1";
  writeStore("session", JUMPED_KEY, "");
  // The books are looked at in their room: whoever is sent to them sets out there
  let backDoor: DoorId | null = jumped ? "lake"
    : doorFrom(location.search) ?? (placeFromHash(location.hash) === "reading" ? "cabin" : null);
  const stored = readStore("local", STYLE_KEY);
  let style: StyleId = isStyleId(stored) ? stored : "shanye";
  let place: Place = placeFromHash(location.hash) ?? (fromPlay ? "lake" : (backDoor ? DOOR_NAMES[backDoor].place : "overview"));
  /** The valley is the page: it has the whole window from the first paint, and nothing to go back to */
  const whole = root.dataset.whole !== undefined;
  /** Nobody has asked for anything yet: there is the valley, and one word of invitation */
  let quiet = whole && place === "overview" && backDoor === null;
  /** Somebody has tapped, gone to a place or walked about by keyboard */
  let begun = false;
  let entered =
    whole ||
    readStore("session", ENTERED_KEY) === "1" ||
    place !== "overview" ||
    backDoor !== null ||
    reducedMotion ||
    !settings.live;
  let immersive = whole;
  let world: World | null = null;
  let disposed = false;
  let arriveTimer = 0;
  let byKeyboard = false;

  const cleanups: (() => void)[] = [];
  const listen = (
    target: EventTarget,
    type: string,
    handler: (event: never) => void,
    options?: AddEventListenerOptions
  ): void => {
    target.addEventListener(type, handler as EventListener, options);
    cleanups.push(() => target.removeEventListener(type, handler as EventListener, options));
  };

  const markers = new Map<StationId, HTMLElement>();
  root.querySelectorAll<HTMLElement>("[data-station]").forEach((element) => {
    const id = element.dataset.station;
    if (isStationId(id)) markers.set(id, element);
  });
  const papers = new Map<StationId, HTMLElement>();
  root.querySelectorAll<HTMLElement>("[data-paper]").forEach((element) => {
    const id = element.dataset.paper;
    if (isStationId(id)) papers.set(id, element);
  });
  const styleButtons = root.querySelectorAll<HTMLButtonElement>("[data-world-style]");

  const flag = (name: string, on: boolean): void => {
    if (on) root.setAttribute(name, "");
    else root.removeAttribute(name);
  };

  const showPoster = (): void => {
    // Back through a door the stage has a still of its own until one stands there
    if (root.dataset.arriving !== undefined) return;
    const narrow = root.querySelector<HTMLSourceElement>("[data-world-poster-narrow]");
    const dark = document.documentElement.classList.contains("theme-dark");
    const square = dark ? narrow?.dataset.night : narrow?.dataset.day;
    if (narrow && square && narrow.getAttribute("srcset") !== square) narrow.srcset = square;
    const poster = root.querySelector<HTMLImageElement>("[data-world-poster]");
    const src = dark ? poster?.dataset.night : poster?.dataset.day;
    if (poster && src && poster.getAttribute("src") !== src) poster.src = src;
  };

  /** The still of the way back through a door has served, or there is nothing to follow it */
  const endArrival = (): void => {
    if (root.dataset.arriving === undefined) return;
    delete root.dataset.arriving;
    if (!immersive) {
      flag("data-immersive", false);
      document.documentElement.classList.remove("world-immersive");
    }
    showPoster();
  };

  const markEntered = (): void => {
    entered = true;
    writeStore("session", ENTERED_KEY, "1");
    flag("data-entered", true);
  };

  /**
   * On a narrow screen an open sheet lies over the lower part of the picture: lift the
   * picture so that its middle sits in the part still showing.
   */
  const sheetBelow = window.matchMedia("(max-width: 640px)");
  let reading: StationId | null = null;
  /** How many times a place has been asked for: tells whether the visitor moved meanwhile */
  let moves = 0;
  const liftPicture = (id: StationId | null): void => {
    const paper = id ? papers.get(id) : undefined;
    if (!paper || !sheetBelow.matches) {
      world?.setLift(0);
      return;
    }
    const covered = paper.getBoundingClientRect().height / (canvas.clientHeight || 1);
    world?.setLift(Math.min(covered, 0.8) / 2);
  };

  /** The plain page is due, the scene being hopeless here, and waits until nothing is read */
  let owed = false;
  /** A sheet or the list of all places is open, or the camera is on its way to a sheet */
  const isReading = (): boolean =>
    place !== "overview" || reading !== null || list?.hidden === false;
  /** The sheet or the list has been closed: now the page that waited may come */
  const settleUp = (): void => {
    if (!owed || disposed) return;
    // Whoever has set out on foot meanwhile stays, and the scene draws again
    if (stroll.walking()) {
      owed = false;
      pause();
    } else if (!isReading()) onNone?.();
  };
  /** Something is asked of the picture that stands still: it moves again */
  const drawAgain = (): void => {
    if (owed) world?.setPaused(false);
  };

  const openPaper = (id: StationId | null): void => {
    for (const [key, paper] of papers) paper.classList.toggle("is-open", key === id);
    for (const [key, marker] of markers) {
      if (key === id) marker.setAttribute("aria-current", "true");
      else marker.removeAttribute("aria-current");
    }
    flag("data-reading", id !== null);
    if (id && byKeyboard) papers.get(id)?.focus({ preventScroll: true });
    reading = id;
    liftPicture(id);
    // Looked at again once the click or key that closed it has been dealt with in full
    if (id === null && owed) queueMicrotask(settleUp);
  };

  /**
   * Back from the game the lake's sheet waits until the figure sits in the boat again: open,
   * it lies over the water where that happens (on a phone, over all of it).
   */
  let paperHeld = fromPlay && !jumped && place === "lake" && settings.live && settings.motion;
  /**
   * The figure is coming up out of the lake and the scene takes no orders: a place picked
   * meanwhile opens its sheet only once the camera has gone there
   */
  let surfacing = false;
  const releasePaper = (): void => {
    if (!paperHeld) return;
    paperHeld = false;
    if (!disposed && place === "lake" && reading !== "lake") openPaper("lake");
  };

  const writeAddress = (): void => {
    const url = new URL(location.href);
    url.hash = hashForPlace(place);
    url.searchParams.delete("from");
    history.replaceState(history.state, "", url);
  };

  /**
   * In the cabin's room the address says so, as it does on the way back through a door: whoever
   * leaves from there for one of the site's pages and comes back stands in the room again
   */
  const nameStage = (name: string): void => {
    const was = root.dataset.stage;
    root.dataset.stage = name;
    // Out of the wide view into the room it is a cut: the paper shows for a moment, not a leap
    if (name === "cabin" && bound === "reading") {
      flag("data-cut", true);
      window.setTimeout(() => flag("data-cut", false), CUT_MS);
    }
    if (name !== "cabin") {
      if (was === "cabin") writeAddress();
      return;
    }
    const url = new URL(location.href);
    url.hash = hashForPlace(DOOR_NAMES.cabin.place);
    url.searchParams.set("from", DOOR_NAMES.cabin.from);
    history.replaceState(history.state, "", url);
  };

  /** The first thing somebody does: numbers, pens and what else helps to get about come out */
  const wake = (): void => {
    begun = true;
    if (whole) comeNear();
    if (!quiet) return;
    quiet = false;
    flag("data-quiet", false);
    markers.forEach((one) => one.removeAttribute("data-hovered"));
  };

  /** Somebody would like to see what there is: a phone's eye leaves the shore for that */
  const lookAbout = (): void => {
    wake();
    world?.rise();
  };

  /** Whoever walks through the valley has a page of their own to steer them */
  const stroll = mountStroll({
    root,
    canvas,
    stage,
    world: () => world,
    listen,
    flag,
    read: (key) => readStore("local", key),
    write: (key, value) => writeStore("local", key, value),
    onBegin: () => {
      setImmersive(true);
      wake();
      window.clearTimeout(arriveTimer);
      moves += 1;
      byKeyboard = false;
      place = "overview";
      root.dataset.place = place;
      writeAddress();
      openPaper(null);
    },
    onFail: () => {
      const wanted = bound === "reading" || backDoor === "cabin";
      bound = null;
      backDoor = null;
      // The room did not come: the books have their sheet, as on a still picture
      if (wanted) go("reading", false, false);
      else go("overview");
    },
  });

  /**
   * The sheet opens when the camera has arrived (`onArrive`). A camera that is under way on a slow
   * machine is waited for, or its sheet would lie over the place it has not left yet; one that has
   * stopped, or does not go there at all, is not
   */
  const awaitArrival = (next: StationId, rounds = ARRIVE_ROUNDS): void => {
    const drawn = canvas.dataset.frames;
    arriveTimer = window.setTimeout(() => {
      const underWay = world?.place() === next && canvas.dataset.frames !== drawn;
      if (underWay && rounds > 1) awaitArrival(next, rounds - 1);
      else openPaper(next);
    }, ARRIVE_TIMEOUT_MS);
  };

  /** The place one is on the way to on foot: into the room where the books stand */
  let bound: Place | null = null;
  const toBooks = (): void => {
    bound = "reading";
    void stroll.begin("cabin").then(() => {
      bound = null;
    });
  };

  /** Go to a place: move the camera, then open that place's sheet; to the books one goes `inside` */
  const go = (next: Place, instant = false, inside = true): void => {
    if (next === "reading" && inside && world && !owed && !surfacing && settings.live) {
      stroll.end();
      if (!entered) {
        markEntered();
        void world.enter(true);
      }
      toBooks();
      return;
    }
    stroll.end();
    moves += 1;
    wake();
    if (!entered) {
      markEntered();
      void world?.enter(true);
    }
    const before = place;
    place = next;
    root.dataset.place = next;
    writeAddress();
    window.clearTimeout(arriveTimer);
    if (next === "overview") {
      openPaper(null);
      if (byKeyboard && before !== "overview") markers.get(before)?.focus({ preventScroll: true });
    }
    // No camera to wait for: there is no scene, or it stands still behind what is read
    if (!world || owed) {
      if (next !== "overview") openPaper(next);
      return;
    }
    world.goTo(next, instant);
    if (next !== "overview") {
      openPaper(null);
      if (surfacing) return;
      if (instant) arriveTimer = window.setTimeout(() => openPaper(next), 0);
      else awaitArrival(next);
    }
  };

  const setStyle = (next: StyleId, instant = false): void => {
    style = next;
    writeStore("local", STYLE_KEY, next);
    styleButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.worldStyle === next));
    });
    world?.setStyle(next, instant);
  };

  /** Somebody is inside: what they may walk up to is fetched ahead, unless that takes long here */
  const comeNear = (): void => {
    if (!isSlowConnection(hints.connection)) void world?.comeNear();
  };

  const setImmersive = (on: boolean): void => {
    if (immersive === on) return;
    // On the page nobody walks: the stick goes, and a finger on the picture scrolls again
    if (!on && stroll.walking()) go("overview");
    immersive = on;
    flag("data-immersive", on);
    document.documentElement.classList.toggle("world-immersive", on);
    world?.resize();
    if (on) comeNear();
    if (on) {
      root.querySelector<HTMLElement>("[data-world-exit]")?.focus({ preventScroll: true });
    } else {
      root.querySelector<HTMLElement>("[data-world-enter]")?.focus({ preventScroll: true });
      root.scrollIntoView({ block: "start" });
    }
  };

  const enter = async (): Promise<void> => {
    // There is nothing left to come into: the invitation leads down into the valley
    if (whole) return stroll.begin();
    if (!world) {
      // Only the still picture is there: nothing to come alive
      markEntered();
      return;
    }
    setImmersive(true);
    if (!entered) {
      flag("data-entering", true);
      await world.enter();
      flag("data-entering", false);
      markEntered();
    }
  };

  const houseMark = root.querySelector<HTMLElement>("[data-world-house]");
  const list = root.querySelector<HTMLElement>("[data-world-list]");
  /** The list of all places, for a narrow picture that names only the doors */
  const showList = (on: boolean): void => {
    if (!list || list.hidden === !on) return;
    list.hidden = !on;
    flag("data-listing", on);
    if (on) list.querySelector<HTMLElement>("a, button")?.focus({ preventScroll: true });
    else if (owed) queueMicrotask(settleUp);
  };
  const summitMark = root.querySelector<HTMLElement>("[data-world-summit]");
  const placeSummit = (at?: SummitMark): void => {
    if (!summitMark) return;
    summitMark.toggleAttribute("data-off", !at?.visible);
    if (!at) return;
    summitMark.style.setProperty("--x", `${at.x.toFixed(1)}px`);
    summitMark.style.setProperty("--y", `${at.y.toFixed(1)}px`);
    summitMark.toggleAttribute("data-flip", labelSide(at.x, canvas.clientWidth) === "left");
  };

  const placeMarkers = (states: MarkerState[], cabin?: Box, summit?: SummitMark): void => {
    placeSummit(summit);
    const frame = { width: canvas.clientWidth, height: canvas.clientHeight };
    // On the upright scroll the numbers stand clear of the cabin; elsewhere on their things
    const spots = cabin
      ? scrollMarkers(states, frame, cabin, IN_CABIN).map((spot) => ({ ...spot, tieX: spot.x, tieY: spot.y }))
      : spreadMarkers(states, frame).map((spot) => {
          const own = states.find((state) => state.id === spot.id) ?? spot;
          return { ...spot, tieX: own.x, tieY: own.y };
        });
    flag("data-scroll", Boolean(cabin));
    const house = spots.find(({ id }) => id === HOUSE);
    houseMark?.toggleAttribute("data-off", !house);
    if (house) {
      houseMark?.style.setProperty("--x", `${house.x.toFixed(1)}px`);
      houseMark?.style.setProperty("--y", `${house.y.toFixed(1)}px`);
    }
    if (cabin) {
      const { left, top, right, bottom } = cabin;
      canvas.dataset.cabin = [left, top, right, bottom].map(Math.round).join(",");
    } else {
      delete canvas.dataset.cabin;
    }
    // A number for a thing out of the picture waits inside it, without a line, so Tab shows it
    // where it can be seen
    const inside = (value: number, size: number): number =>
      Math.min(Math.max(value, MARKER_MARGIN), size - MARKER_MARGIN);
    for (const state of states) {
      const marker = markers.get(state.id);
      if (!marker) continue;
      const x = inside(state.x, frame.width);
      const y = inside(state.y, frame.height);
      const spot = spots.find((entry) => entry.id === state.id) ?? {
        ...state,
        x,
        y,
        tieX: x,
        tieY: y,
      };
      marker.style.setProperty("--x", `${spot.x.toFixed(1)}px`);
      marker.style.setProperty("--y", `${spot.y.toFixed(1)}px`);
      // The slip beside the bike's number lies by the bike, wherever its number had to go
      marker.style.setProperty("--thing-x", `${(x - spot.x).toFixed(1)}px`);
      marker.style.setProperty("--thing-y", `${(y - spot.y).toFixed(1)}px`);
      // The line back to the thing itself, when the number had to step aside; a number
      // pinned at the edge for a thing out of the picture points a short way toward it
      const backX = spot.tieX - spot.x;
      const backY = spot.tieY - spot.y;
      const pinned = state.toward !== undefined;
      const away = pinned ? MARKER_POINT : Math.hypot(backX, backY);
      const turn = state.toward ?? Math.atan2(backY, backX);
      marker.toggleAttribute("data-tied", away > MARKER_TIE);
      marker.style.setProperty("--tie", `${away.toFixed(1)}px`);
      marker.style.setProperty("--turn", `${turn.toFixed(3)}rad`);
      const housed = cabin !== undefined && IN_CABIN.includes(state.id);
      marker.toggleAttribute("data-off", !state.visible || state.id === place || housed);
      marker.toggleAttribute("data-flip", labelSide(spot.x, frame.width) === "left");
    }
  };

  /** The scene goes, and the still picture is back in its place */
  const takeDown = (): void => {
    world?.dispose();
    world = null;
    stroll.end();
    flag("data-live", false);
    leaveDeep();
    // The sound's switch goes with the scene, so the sound must not outlive it
    setSound(false);
    offer("scene", false);
    paperHeld = false;
  };

  /**
   * Frames stay slow. The scene makes its own picture easier, and that is all that happens to
   * somebody who walks through it; only when it cannot be drawn here at all (`hopeless`) and
   * nobody is about, the still picture or the plain page takes its place. Whoever is reading
   * reads on first. The style is never changed
   */
  const slowDown = (hopeless = false): void => {
    // A tier asked for in the address (tests, comparisons) stays as asked
    if (forced || stroll.walking()) return;
    const lower = hopeless ? "still" : lowerTier(tier);
    // The scene has already made its picture easier: slow is no reason to take it away
    if (!lower || (lower === "still" && !hopeless)) return;
    if (lower === "still" && whole && onNone && isReading()) {
      owed = true;
      window.clearTimeout(arriveTimer);
      paperHeld = false;
      // The picture stands from now on: a sheet the camera was still on its way to opens at once
      if (place !== "overview" && reading !== place) openPaper(place);
      pause();
      return;
    }
    tier = lower;
    root.dataset.tier = tier;
    if (lower === "still" && whole && onNone) {
      onNone();
      return;
    }
    if (lower === "still") {
      takeDown();
      if (immersive) setImmersive(false);
      showPoster();
      if (place !== "overview") openPaper(place);
      return;
    }
  };

  /**
   * The held press has run its course and the screen is the deep of the fall: go to the
   * game. While the game is not on the site, the figure simply comes back up.
   */
  const drawVeil = (colour: string, ms: number): void => {
    veil = document.createElement("div");
    veil.setAttribute("aria-hidden", "true");
    veil.style.cssText =
      `position:fixed;inset:0;z-index:2147483000;background:${colour};` +
      `opacity:0;transition:opacity ${ms}ms linear;pointer-events:none`;
    document.body.append(veil);
    void veil.offsetWidth;
    veil.style.opacity = "1";
  };

  const leave = (last?: DiveEnd): void => {
    const href = root.dataset.play;
    if (href) {
      away = true;
      const to = last ? `${href}${playQuery(canvas, last)}` : href;
      if (!settings.motion) {
        location.assign(to);
        return;
      }
      // The deep of the fall spreads over the whole page, so the next page opens out of it
      drawVeil(cssRgb(DIVE_DEEP), VEIL_MS);
      leaveTimer = window.setTimeout(() => location.assign(to), VEIL_MS + 20);
      return;
    }
    if (world) backToLake(world.surface());
  };

  /**
   * Parts of a sheet that only do something with the scene, or with its sound, are offered
   * once that is there: on the still picture they would be buttons that do nothing
   */
  const offer = (need: "scene" | "sound", on: boolean): void => {
    root.querySelectorAll<HTMLElement>(`[data-world-needs="${need}"]`).forEach((part) => {
      // Focus on a button that is taken away stays on its sheet
      if (!on && part.contains(document.activeElement)) {
        part.closest<HTMLElement>("[data-paper]")?.focus({ preventScroll: true });
      }
      part.hidden = !on;
    });
  };

  // ── Sound: off until the visitor asks for it ──────────────────────────────────────
  const soundButton = root.querySelector<HTMLButtonElement>("[data-world-sound]");
  let soundKit: typeof import("./sound") | null = null;
  let sounds: Soundscape | null = null;
  /** What the visitor asked for; what is heard also needs the scene, running and in view */
  let soundOn = false;
  let soundTimer = 0;
  let inView = true;
  let lastScroll = -Infinity;
  listen(window, "scroll", () => (lastScroll = performance.now()), { passive: true });
  /** The valley is made only while the cover is in sight and the page is not being scrolled */
  const mayMake = (): boolean =>
    inView && !document.hidden && performance.now() - lastScroll >= SCROLL_REST_MS;
  const untilMayMake = async (): Promise<void> => {
    while (!disposed && !mayMake()) {
      await new Promise((done) => window.setTimeout(done, HOLD_LOOK_MS));
    }
  };
  /** The page's turn between two steps of the making, held while it may not go on */
  const yieldToPage = async (): Promise<void> => {
    await giveWay();
    await untilMayMake();
  };
  /** The soundscape, made on first use; only ever called from a click or a key press */
  const soundscape = (): Soundscape | null => {
    if (!sounds && soundKit) sounds = soundKit.createSoundscape();
    return sounds;
  };
  const tuneSound = (): void => {
    if (!sounds || !world) return;
    sounds.setBank(world.bank());
    const weather = world.weather();
    sounds.setWeather({
      rain: weather.sky === "rain" ? 1 : 0,
      wind: Math.min(1, Math.abs(weather.wind) / 6),
    });
  };
  /**
   * The valley is heard only while its switch is on and the scene runs where the visitor
   * can see it: scrolled out of view, or stepped down to the still picture, it falls silent
   */
  const applySound = (): void => {
    const sounding = soundOn && inView && world !== null;
    sounds?.setAmbient(sounding);
    flag("data-sounding", sounding);
    window.clearInterval(soundTimer);
    soundTimer = 0;
    if (sounding) {
      tuneSound();
      soundTimer = window.setInterval(tuneSound, 400);
    }
  };
  const setSound = (on: boolean): void => {
    if (on && !soundscape()) return;
    soundOn = on;
    soundButton?.setAttribute("aria-pressed", String(on));
    applySound();
  };

  let veil: HTMLElement | null = null;
  let leaveTimer = 0;
  /** The page has left for the game at the end of a fall */
  let away = false;
  /** The pages behind the valley's doors, as far as the site has them */
  const doors = doorsOf(root);
  /** The door the visitor went through, for coming back by the browser's own button */
  let through: DoorId | null = null;
  const goThrough = (door: DoorId): void => {
    // Behind the map on the cabin's wall there is no page: the whole valley, from above
    if (door === "map") {
      go("overview");
      return;
    }
    const href = doors[door];
    if (!href) {
      world?.comeAway();
      return;
    }
    through = door;
    if (!settings.motion) {
      location.assign(href);
      return;
    }
    // The colour of the threshold: the boulder's stone, or the wood of a hut's door
    drawVeil(cssRgb(door === "climb" ? C.honeyDeep : C.woodDark), DOOR_MS);
    leaveTimer = window.setTimeout(() => location.assign(href), DOOR_MS + 20);
  };

  const liftVeil = (): void => {
    flag("data-plunging", false);
    window.clearTimeout(leaveTimer);
    veil?.remove();
    veil = null;
  };

  /**
   * Back from the game by the browser's back button, the page is shown as it was left:
   * under the veil, the picture all the blue of the fall. The figure comes back up into
   * the boat, as on the game's own way back, and the game's stars come down after it.
   */
  const shownAgain = (event: PageTransitionEvent): void => {
    liftVeil();
    if (event.persisted && through) {
      through = null;
      world?.comeAway();
      return;
    }
    if (!event.persisted || !away) return;
    away = false;
    if (!world) return;
    if (reading) openPaper(null);
    backToLake(world.comeBack());
  };

  /**
   * The figure is coming back up into the boat, and after it the lake's sheet opens. The
   * scene takes no orders while it comes up: a place the visitor picks meanwhile is gone
   * to afterwards, and nothing then pulls them back to the lake.
   */
  /**
   * The figure is up, and the visitor picked a place while it came: go there now. The lake
   * itself waits, where its sheet covers the water, for the game's stars to come down.
   */
  const goPicked = (): void => {
    paperHeld = false;
    if (place !== "lake") {
      go(place);
      return;
    }
    const asked = moves;
    afterSurfacing(() => {
      if (!disposed && moves === asked) go("lake", true);
    });
  };

  /** Wait for the figure to come up, taking no place's sheet out before it has */
  const whileSurfacing = (surfaced: Promise<void>): Promise<void> => {
    surfacing = true;
    return surfaced.then(
      () => {
        surfacing = false;
      },
      (error: unknown) => {
        surfacing = false;
        throw error;
      }
    );
  };

  const backToLake = (surfaced: Promise<void>): void => {
    const asked = moves;
    void whileSurfacing(surfaced).then(() => {
      if (disposed) return;
      if (moves !== asked) {
        goPicked();
        return;
      }
      afterSurfacing(() => {
        if (!disposed && moves === asked) go("lake", true);
      });
    });
  };

  /**
   * The valley takes a while to make, and longer while the visitor scrolls: whatever they
   * did meanwhile (entered, went to a place, turned the style dial, switched the page's
   * theme) was done to the page alone. Bring the new scene up to it.
   */
  const catchUp = (made: World, madeStill: boolean): void => {
    // Out of the still picture first: until then the camera goes nowhere
    if (madeStill && entered) void made.enter(true);
    // Back from the game, the lake waits for the figure to surface; that has its own path
    const surfacingHere = fromPlay && !jumped && place === "lake";
    if (place !== made.place() && !surfacingHere) {
      made.goTo(place, true);
      if (place !== "overview" && reading !== place) openPaper(place);
    }
    made.setStyle(style, true);
    const paper = pagePaper(root);
    if (paper) made.setPaper(paper);
  };

  const askedWeather = weatherFromAddress(location.search);
  /**
   * Back in the boat. Where the sheet lies over the lower half of the picture (narrow
   * windows) it waits a little longer, until the stars of that game have come down: they
   * land off the boat's bow, which the sheet would cover.
   */
  const afterSurfacing = (then: () => void = releasePaper): void => {
    if (!sheetBelow.matches || !world) {
      then();
      return;
    }
    let waiting = true;
    const settle = (): void => {
      if (!waiting) return;
      waiting = false;
      window.clearTimeout(limit);
      then();
    };
    const limit = window.setTimeout(settle, STARS_WAIT_MS);
    void world.starsDown().then(settle);
  };

  /** The stage is no longer the deep one came back through: the still cover may be seen */
  const leaveDeep = (): void => {
    delete root.dataset.returning;
  };

  /**
   * No scene after all: the still picture stays, with every place still in reach. Where the valley
   * is the page, the plain page takes over, unless that would change it under somebody who has
   * begun to look about or read, or it is not `sure` that there can be no scene
   */
  const stayStill = (sure = true): void => {
    if (whole && onNone && sure && !begun && !reading) {
      onNone();
      return;
    }
    wake();
    leaveDeep();
    endArrival();
    tier = "still";
    root.dataset.tier = tier;
    markEntered();
    releasePaper();
    if (backDoor && place !== "overview" && !reading) openPaper(place);
  };

  let code: Promise<typeof import("./app")> | null = null;
  /** The scene's code, asked for once */
  const sceneCode = (): Promise<typeof import("./app")> => {
    code ??= import("./app");
    return code;
  };
  /**
   * Where the valley is the page it is wanted at once: as soon as it is known that it can be drawn
   * here, its code and its models come side by side, and neither waits for the other
   */
  const askAhead = async (): Promise<void> => {
    if (!(await able) || disposed) return;
    // Should it fail, `startScene` finds out and says so
    sceneCode().catch(() => undefined);
    fetchAhead(wideFiles(tier !== "full"));
  };

  const startScene = async (): Promise<void> => {
    const bears = await able;
    if (disposed) return;
    if (!bears) {
      stayStill(bears !== null);
      return;
    }
    try {
      await untilMayMake();
      if (disposed) return;
      const { createWorld } = await sceneCode();
      // The scene's code has just been run for the first time: the page gets a turn first
      await yieldToPage();
      if (disposed) return;
      const madeStill = !entered;
      const made = await createWorld({
        canvas,
        style,
        place,
        maxPixelRatio: settings.maxPixelRatio,
        lean: tier !== "full",
        ashore: quiet,
        // As in `slowDown`: a tier in the address stays as asked
        insist: asked !== null,
        motion: settings.motion,
        entry: entered ? "none" : "picture",
        paper: pagePaper(root),
        verse: verseOf(canvas),
        signs: signsOf(canvas),
        hut: hutOf(canvas),
        books: booksOf(root, (what) => {
          if (soundOn) sounds?.rustle(what);
        }),
        now: clockFromAddress(location.search),
        weather: askedWeather,
        returning: fromPlay && !jumped,
        onMarkers: placeMarkers,
        onNear: (id) => {
          if (stroll.walking()) openPaper(id);
        },
        onOffer: stroll.offer,
        onDoors: stroll.doors,
        onRiding: stroll.riding,
        onStage: ({ name }) => nameStage(name),
        ridden: stroll.ridden(),
        onDoor: goThrough,
        onPlunge: () => {
          flag("data-plunging", true);
          writeStore("session", JUMPED_KEY, "1");
        },
        doors: DOOR_IDS.filter((id) =>
          id === "lake" ? Boolean(root.dataset.play) : id === "map" || Boolean(doors[id])),
        onArrive: (arrivedAt) => {
          if (arrivedAt !== place) return;
          window.clearTimeout(arriveTimer);
          openPaper(arrivedAt === "overview" ? null : arrivedAt);
        },
        onSlow: slowDown,
        onDive: leave,
        yieldToPage,
      });
      // The page may have been left while the valley was being built
      if (disposed) {
        made.dispose();
        return;
      }
      world = made;
      catchUp(made, madeStill);
      if (immersive && !quiet) comeNear();
      // The cover may have been scrolled away, or the tab hidden, while the valley was built
      pause();
      offer("scene", true);
      liftPicture(reading);
      // The sound's code is fetched now, so that a later click can start it at once
      void import("./sound")
        .then((kit) => {
          if (disposed) return;
          soundKit = kit;
          const able = kit.canSound();
          if (soundButton) soundButton.hidden = !able;
          offer("sound", able);
        })
        .catch(() => {
          // Without its code the valley stays silent, so its switch goes too
          if (soundButton) soundButton.hidden = true;
        });
      // Munich's weather, unless the address asks for one or the visitor is saving data
      if (!askedWeather && tier !== "still") {
        void fetchWeather().then((weather) => {
          if (!disposed) world?.setWeather(weather);
        });
      }
    } catch (error: unknown) {
      // No scene after all (a lost context, a failed download): the still picture stays
      console.warn("The valley could not start; staying on the still picture.", error);
      stayStill();
      return;
    }
    const framesDrawn = (): number => Number(canvas.dataset.frames ?? 0);
    // Let a couple of frames land before the canvas takes over from the still picture
    const reveal = (): void => {
      if (disposed) return;
      if (framesDrawn() < 3) {
        requestAnimationFrame(reveal);
        return;
      }
      // Back from the game the stage is the deep. Once the still cover has begun to show
      // instead, because the valley took its time, nothing turns dark again
      const poster = root.querySelector<HTMLImageElement>("[data-world-poster]");
      const inDeep =
        root.dataset.returning !== undefined &&
        (!poster || Number(getComputedStyle(poster).opacity) === 0);
      if (root.dataset.returning !== undefined && !inDeep) root.dataset.returning = "late";
      const takeOver = (): void => {
        if (disposed) return;
        flag("data-live", true);
        window.setTimeout(leaveDeep, TAKEN_OVER_MS);
      };
      if (fromPlay && !jumped && place === "lake" && world) {
        // The scene takes no orders while the figure comes up: a place picked meanwhile
        // is gone to afterwards, so the camera and the open sheet agree
        const asked = moves;
        const surfaced = whileSurfacing(world.surface(!inDeep));
        // The canvas is shown from its first picture of the lake as it now lies, not before
        const drawn = framesDrawn();
        const show = (): void => {
          if (disposed || framesDrawn() > drawn) takeOver();
          else requestAnimationFrame(show);
        };
        requestAnimationFrame(show);
        void surfaced.then(() => {
          if (disposed) return;
          if (moves !== asked) goPicked();
          else afterSurfacing();
        });
        return;
      }
      if (backDoor && place === DOOR_NAMES[backDoor].place) {
        // From the still of the door to the door itself: the wide view is never seen in between
        void stroll.begin(backDoor).then(() => {
          const drawn = framesDrawn();
          const show = (): void => {
            if (disposed) return;
            if (framesDrawn() < drawn + 2) {
              requestAnimationFrame(show);
              return;
            }
            takeOver();
            window.setTimeout(endArrival, TAKEN_OVER_MS);
          };
          show();
        });
        return;
      }
      takeOver();
      endArrival();
    };
    requestAnimationFrame(reveal);
  };

  // ── Wiring ────────────────────────────────────────────────────────────────────────
  root.dataset.js = "";
  root.dataset.tier = tier;
  root.dataset.place = place;
  flag("data-entered", entered);
  flag("data-quiet", quiet);
  if (!settings.live) {
    leaveDeep();
    endArrival();
  }
  showPoster();
  setStyle(style, true);
  if (place !== "overview" && !paperHeld && !(backDoor && settings.live)) openPaper(place);
  // The cover's title and its way in stay away while the sheet waits, as under an open sheet
  if (paperHeld) flag("data-reading", true);

  listen(root, "pointerdown", () => {
    begun = true;
  });
  listen(root, "click", (event: MouseEvent) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    byKeyboard = event.detail === 0;
    const marker = target.closest<HTMLElement>("[data-station]");
    if (marker && isStationId(marker.dataset.station)) {
      event.preventDefault();
      // A dot on the upright scroll says its name first, and is gone to by the second tap
      if (root.dataset.scroll !== undefined && marker.dataset.door === undefined && marker.dataset.named === undefined) {
        markers.forEach((one) => one.toggleAttribute("data-named", one === marker));
        return;
      }
      markers.forEach((one) => one.removeAttribute("data-named"));
      // On foot one walks up to the thing, if there is a way
      if (stroll.walking() && world?.visit(marker.dataset.station)) {
        stroll.underWay();
        return;
      }
      go(marker.dataset.station);
      return;
    }
    if (target.closest("[data-world-walk]")) {
      if (entered) void stroll.begin();
      return;
    }
    if (target.closest("[data-world-all], [data-world-house]")) {
      event.preventDefault();
      showList(list?.hidden ?? false);
      return;
    }
    const listed = target.closest<HTMLElement>("[data-to]")?.dataset.to;
    showList(false);
    if (listed !== undefined && isStationId(listed)) {
      event.preventDefault();
      go(listed);
      return;
    }
    // To the hut on the summit; without the live valley the link leads to the page behind its door
    if (target.closest("[data-world-summit]") && world && entered) {
      event.preventDefault();
      void stroll.toSummit();
      return;
    }
    if (target.closest("[data-world-ride]")) {
      if (!entered) return;
      if (stroll.walking()) world?.ride();
      else void stroll.begin(undefined, true);
      return;
    }
    if (stroll.walking() && target.closest("[data-world-close]")) {
      event.preventDefault();
      world?.closeSheet();
      openPaper(null);
      return;
    }
    if (target.closest("[data-world-close], [data-world-overview]")) {
      event.preventDefault();
      go("overview");
      return;
    }
    // A link on a paper to another place moves the camera there, before the page router takes it
    // for a jump on the page and writes the address without telling
    const link = target.closest<HTMLAnchorElement>("[data-paper] a[href^='#']");
    const linked = link ? placeFromHash(link.hash) : null;
    if (linked !== null) {
      event.preventDefault();
      go(linked);
      return;
    }
    if (target.closest("[data-world-enter]")) {
      void enter();
      return;
    }
    if (target.closest("[data-world-skip]")) {
      void world?.enter(true);
      return;
    }
    if (target.closest("[data-world-exit]")) {
      if (!whole) setImmersive(false);
      return;
    }
    if (target.closest("[data-world-star]")) {
      drawAgain();
      world?.pickStar();
      return;
    }
    if (target.closest("[data-world-sound]")) {
      setSound(!soundOn);
      return;
    }
    const string = target.closest<HTMLElement>("[data-world-string]");
    if (string) {
      soundscape()?.pluckString(Number(string.dataset.worldString));
      return;
    }
    const styleButton = target.closest<HTMLElement>("[data-world-style]");
    if (styleButton && isStyleId(styleButton.dataset.worldStyle)) {
      setStyle(styleButton.dataset.worldStyle);
    }
  });

  listen(document, "keydown", (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    // Whoever goes about by keyboard needs the numbers and the dials there to go to
    if (event.key === "Tab") lookAbout();
    if (isTyping(event.target)) return;
    if (event.key === "Escape" && list && !list.hidden) {
      event.preventDefault();
      showList(false);
      root.querySelector<HTMLElement>("[data-world-all]")?.focus({ preventScroll: true });
      return;
    }
    if (stroll.walking()) {
      if (stroll.key(event)) return;
      if (event.key === "Escape") {
        event.preventDefault();
        if (reading) {
          world?.closeSheet();
          openPaper(null);
        } else go("overview");
        return;
      }
    }
    const inside = immersive || root.contains(document.activeElement);
    if (!inside) return;
    if (event.key === "Escape" && place === "overview") {
      if (immersive && !whole) setImmersive(false);
      return;
    }
    // Arrow keys keep their usual job on the style buttons, and Up and Down inside a
    // sheet (scrolling); Left and Right still walk from one sheet to the next
    const within = (selector: string): boolean =>
      event.target instanceof Element && event.target.closest(selector) !== null;
    if (within("[data-world-dial]") && event.key.startsWith("Arrow")) return;
    if (within("[data-world-hour]") && event.key !== "Escape") return;
    if (within("[data-paper]") && (event.key === "ArrowUp" || event.key === "ArrowDown")) return;
    if (!entered && event.key !== "Escape") return;
    const next = placeForKey(event.key, place);
    if (next === null || next === place) return;
    event.preventDefault();
    byKeyboard = true;
    go(next);
  });

  // With the focus on the lake (its number, or its sheet), holding Space or Enter charges
  // the dive just as a held press on the water does
  const onLakeFocus = (target: EventTarget | null): boolean => {
    if (!(target instanceof HTMLElement) || !entered) return false;
    return target === papers.get("lake") || target === markers.get("lake");
  };
  let keyHeld = false;
  listen(root, "keydown", (event: KeyboardEvent) => {
    const charge = event.key === " " || (event.key === "Enter" && place === "lake");
    if (!charge || !onLakeFocus(event.target)) return;
    event.preventDefault();
    if (event.repeat || keyHeld) return;
    keyHeld = world?.holdStart() ?? false;
    if (keyHeld) drawAgain();
  });
  const keyRelease = (): void => {
    if (!keyHeld) return;
    keyHeld = false;
    world?.holdEnd();
  };
  listen(root, "keyup", keyRelease);
  listen(root, "focusout", keyRelease);

  // The address names the place. A typed address fires "hashchange"; the page router writes it
  // without that event and only going back or forward is heard, as "popstate".
  const followAddress = (): void => {
    const next = placeFromHash(location.hash);
    if (next !== null && next !== place) go(next);
  };
  listen(window, "hashchange", followAddress);
  listen(window, "popstate", followAddress);

  // The canvas: a click picks the thing under it, a drag (inside the valley) turns the head
  // On the lake a pointer stirs the water, and a held press charges the dive.
  interface Press {
    x: number;
    y: number;
    id: number;
    dragged: boolean;
    /** The press began on the lake and is drawing the circle */
    lake: boolean;
    /** Where the pointer was last seen */
    lastX: number;
    lastY: number;
    /** The press has hold of the sun or the moon */
    orb: boolean;
    /** A finger's first touch of the quiet valley: it brings the names out, and goes nowhere yet */
    first: boolean;
  }
  let press: Press | null = null;
  let hoverFrame = 0;
  /**
   * Whoever leaves the sun under the horizon wants the night, and whoever brings it up the day: in
   * the whole window, where no other switch is, the page's theme goes with it
   */
  const keepHour = (): void => {
    if (!whole || !world) return;
    const hour = world.dial();
    const night = hour >= NIGHT_FROM || hour < NIGHT_TO;
    const page = document.documentElement;
    if (night === page.classList.contains("theme-dark")) return;
    page.classList.toggle("theme-dark", night);
    writeStore("local", "theme", night ? "dark" : "light");
  };
  const endPress = (): void => {
    if (press?.lake) world?.holdEnd();
    if (press?.orb) world?.releaseOrb();
    press = null;
  };
  listen(canvas, "pointerdown", (event: PointerEvent) => {
    if (event.button !== 0) return;
    if (press) {
      // A second finger: this is a pinch or a scroll, not a press on the water
      endPress();
      return;
    }
    const orb = world?.grabOrb(event.clientX, event.clientY) ?? false;
    // On foot the water is only pressed from the jetty, where its sheet says so
    const water = entered && (!stroll.walking() || reading === "lake");
    const lake = (!orb && water && world?.holdStart(event.clientX, event.clientY)) || false;
    if (lake) drawAgain();
    const [x, y] = [event.clientX, event.clientY];
    press = { x, y, lastX: x, lastY: y, id: event.pointerId, dragged: false, lake, orb, first: quiet && event.pointerType !== "mouse" };
    if (stroll.walking() && !orb && !lake) stroll.press(event);
    if (orb) canvas.style.cursor = "grabbing";
    if (immersive || orb) canvas.setPointerCapture(event.pointerId);
  });
  listen(canvas, "contextmenu", (event: MouseEvent) => {
    if (press?.lake) event.preventDefault();
  });
  listen(canvas, "pointermove", (event: PointerEvent) => {
    if (!world) return;
    if (entered) world.hover(event.clientX, event.clientY);
    if (press && press.id === event.pointerId) {
      const dx = event.clientX - press.x;
      const dy = event.clientY - press.y;
      if (!press.dragged && Math.hypot(dx, dy) > CLICK_SLOP) {
        press.dragged = true;
        // On the cover a moving finger scrolls the page: the charge is off
        // On foot a drag looks around wherever it began
        if (press.lake && (stroll.walking() || (!immersive && event.pointerType !== "mouse"))) {
          world.holdEnd();
          press.lake = false;
        }
      }
      if (press.orb) {
        world.dragOrb(event.clientX, event.clientY);
        return;
      }
      const [alongX, alongY] = [event.clientX - press.lastX, event.clientY - press.lastY];
      press.lastX = event.clientX;
      press.lastY = event.clientY;
      if (press.dragged && stroll.walking() && !press.lake) {
        stroll.drag(alongX, alongY);
        return;
      }
      if (press.dragged && immersive && !press.lake) {
        world.look(-event.movementX * LOOK_SPEED, event.movementY * LOOK_SPEED);
      }
      return;
    }
    if (event.pointerType !== "mouse") return;
    // Over the water nothing moves but the cracks: the view leans with the pointer elsewhere
    if (!world.onLake(event.clientX, event.clientY)) {
      const rect = canvas.getBoundingClientRect();
      world.setParallax(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        ((event.clientY - rect.top) / rect.height) * 2 - 1
      );
    }
    if (hoverFrame) return;
    const { clientX, clientY } = event;
    hoverFrame = requestAnimationFrame(() => {
      hoverFrame = 0;
      const over = entered ? world?.pick(clientX, clientY) : null;
      const leads = Boolean(over) || (entered && world?.atWindow(clientX, clientY));
      canvas.style.cursor = world?.onOrb(clientX, clientY) ? "grab" : leads ? "pointer" : "";
      // While the valley is quiet a thing says its name only to whoever points at it
      if (quiet) markers.forEach((one, id) => one.toggleAttribute("data-hovered", id === over));
    });
  });
  const release = (event: PointerEvent): void => {
    if (!press || press.id !== event.pointerId) return;
    const wasClick = !press.dragged && !press.orb && event.type === "pointerup";
    const { lake: onLake, first, orb } = press;
    canvas.style.cursor = "";
    if (orb) keepHour();
    endPress();
    if (first && wasClick) {
      lookAbout();
      return;
    }
    if (stroll.lift() || !wasClick || !world || !entered) return;
    const hit = world.pick(event.clientX, event.clientY);
    byKeyboard = false;
    if (stroll.walking()) {
      if (hit ? world.visit(hit, event.clientX, event.clientY) : !onLake && world.walkTo(event.clientX, event.clientY)) stroll.underWay();
      return;
    }
    // The pavilion's guitar answers a click: always from its own station, and from anywhere
    // once the sound is on
    if (hit === "guitar" && (soundOn || place === "guitar")) soundscape()?.strum();
    if (hit) go(hit);
    else if (place !== "overview" && !onLake) go("overview");
    else if (!onLake) wake();
  };
  listen(canvas, "pointerup", release);
  listen(canvas, "pointercancel", release);
  listen(canvas, "pointerleave", () => {
    world?.setParallax(0, 0);
    world?.hoverEnd();
    if (!immersive) endPress();
  });

  // The day's dial: what dragging the sun does, for the keyboard and for screen readers. The
  // day stays where it is put until the dial is left
  const dial = root.querySelector<HTMLInputElement>("[data-world-hour]");
  if (dial) {
    const say = (hour: number): void => {
      const whole = Math.floor(hour) % 24;
      const minutes = Math.round((hour % 1) * 60) % 60;
      dial.setAttribute(
        "aria-valuetext",
        `${String(whole).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`
      );
    };
    listen(dial, "focus", () => {
      const now = Math.round((world?.dial() ?? 16) * 2) / 2;
      dial.value = String(now % 24);
      say(now);
    });
    listen(dial, "input", () => {
      say(Number(dial.value));
      world?.turnTo(Number(dial.value));
    });
    listen(dial, "blur", () => world?.turnTo(null));
  }

  // Follow the page's theme, and stop drawing while the cover is out of sight
  const themeWatch = new MutationObserver(() => {
    const paper = pagePaper(root);
    if (paper) world?.setPaper(paper);
    showPoster();
  });
  themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  cleanups.push(() => themeWatch.disconnect());

  const pause = (): void => {
    world?.setPaused(owed || !inView || document.hidden);
    applySound();
  };
  const viewWatch = new IntersectionObserver((entries) => {
    inView = entries[entries.length - 1].isIntersecting;
    pause();
  });
  viewWatch.observe(stage);
  cleanups.push(() => viewWatch.disconnect());
  listen(document, "visibilitychange", pause);

  listen(window, "pageshow", shownAgain);

  // A phone short of memory takes the graphics card away from a page left in the background, and
  // with it all that was drawn. The still picture stands in until the card is back and the valley
  // made anew; without it for long, the still picture is what stays
  let cardTimer = 0;
  listen(canvas, "webglcontextlost", (event: Event) => {
    if (!world) return;
    // Only then does the browser give it back
    event.preventDefault();
    takeDown();
    // The new one draws its own first pictures, and nobody comes through a door again
    delete canvas.dataset.frames;
    delete canvas.dataset.walker;
    fromPlay = false;
    backDoor = null;
    endArrival();
    showPoster();
    const giveUp = (): void => {
      // Behind another page nothing is given back yet
      if (document.hidden) cardTimer = window.setTimeout(giveUp, CARD_WAIT_MS);
      else {
        cardTimer = 0;
        stayStill();
      }
    };
    cardTimer = window.setTimeout(giveUp, CARD_WAIT_MS);
  });
  listen(canvas, "webglcontextrestored", () => {
    if (!cardTimer) return;
    window.clearTimeout(cardTimer);
    cardTimer = 0;
    void startScene();
  });
  cleanups.push(() => window.clearTimeout(cardTimer));

  if (settings.live) {
    if (whole && !document.hidden) void askAhead();
    const idle = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run, 200));
    idle(() => void startScene());
  }

  return () => {
    disposed = true;
    liftVeil();
    window.clearInterval(soundTimer);
    sounds?.dispose();
    sounds = null;
    window.clearTimeout(arriveTimer);
    cancelAnimationFrame(hoverFrame);
    for (const cleanup of cleanups) cleanup();
    document.documentElement.classList.remove("world-immersive");
    world?.dispose();
    world = null;
  };
}

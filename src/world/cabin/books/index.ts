/**
 * The books of the study: stands them on their shelves, brings the picture and the page's list to a
 * case, and lets one take a book from it, read it and put it back. Fetched with the room and not
 * before; the room makes one of these, the app moves it on before every picture.
 */
import { Quaternion, Vector3 } from "three";
import type { Object3D, PerspectiveCamera } from "three";
import type { Vec3 } from "../../camera";
import { clamp, lerp } from "../../noise";
import type { Handling, Nook } from "../../stage";
import { MOON_WINDOW, MoonPage, meetsMoon, moonNook } from "../moon-window";
import { Body, placeAt } from "./body";
import css from "./books.css?inline";
import { Card, RIM } from "./card";
import type { Spread } from "./card";
import { CaseList } from "./case-list";
import type { Spot } from "./case-list";
import { CASE_IDS } from "./library";
import type { CaseId, StudyLibrary } from "./library";
import { CASES, DEEP, caseInValley, headingTo, pickCase } from "./plan";
import { CLOTHS, beside, fillUp, overOrUnder, shelve } from "./shelve";
import type { Nameless, Volume } from "./shelve";
import { drawSpines } from "./spines";
import { EMPTY, gapAt, goOn, leans, momentAt, onTheWay, press, putBack, take, wayOf } from "./take";
import type { Hand } from "./take";
import { SPINES, firstPan, framing, panTo, rowsOf } from "./view";
import type { Pan, Rows } from "./view";
import { Volumes } from "./volumes";
import type { Placed } from "./volumes";

/** What the books make themselves heard by: along the board, open, a leaf, back on the board */
export type Rustle = "slide" | "open" | "leaf" | "back";

export interface BooksOptions {
  /** Where the page's part of it goes, over the whole stage */
  host: HTMLElement;
  /** Address of the books in the page's language */
  url: string;
  sound?(what: Rustle): void;
}

export interface BooksSetting {
  small: boolean;
  motion: boolean;
}

/** What the app tells before each picture */
export interface BooksView {
  camera: PerspectiveCamera;
  /** The case one is at, and how near the picture has come to it */
  nook: string | null;
  close: number;
}

export interface Books {
  object: Object3D;
  nooks: readonly Nook[];
  /** The case a look into the room meets */
  pick(origin: Vec3, direction: Vec3): CaseId | null;
  /** The nook of the round window between the cases, when a look into the room meets that */
  pickWindow(origin: Vec3, direction: Vec3): string | null;
  /** `dt` seconds on; true when the picture has changed by it */
  step(view: BooksView, dt: number): boolean;
  /** What the hands of whoever stands at a case are at */
  handling(): Handling | null;
  /** Who is asked to step back from the case */
  onBack(leave: () => void): void;
  dispose(): void;
}

/** Metres a book under the pointer comes forward, one is drawn out, and seconds of either */
const COMES = 0.026;
const DRAWN_OUT = 0.21;
const COMES_IN = 0.045;
/** The way from which on the page's card lies over the drawn one */
const READABLE = 0.93;
/** Milliseconds for which the first card is laid out unseen */
const WARM_MS = 500;
/** Milliseconds of the fade that stands for a flight */
const FADE_MS = 160;
/** A drawn book is no nearer to the eye than this, in metres */
const NEAREST = 0.31;
/** Metres before a case within which whoever stops is taken up to it */
const STOPPED_BEFORE = 1.75;

const UP = new Vector3(0, 1, 0);
const AHEAD = new Vector3(0, 0, 1);
const SIDEWAYS = new Vector3(1, 0, 0);

interface Shelf {
  id: CaseId;
  volumes: readonly Volume[];
  rows: Rows;
  /** Its volumes' places in the drawn lot */
  first: number;
  turn: Quaternion;
}

export async function createBooks(options: BooksOptions, { small, motion }: BooksSetting): Promise<Books> {
  const answer = await fetch(options.url);
  if (!answer.ok) throw new Error(`The study's books did not come: ${answer.status}`);
  const library = (await answer.json()) as StudyLibrary;

  const shelves: Shelf[] = [];
  const all: Volume[] = [];
  const others: { turn: Quaternion; id: CaseId; volume: Nameless }[] = [];
  for (const id of CASE_IDS) {
    const own = library.books.map((book, index) => ({ index, book })).filter(({ book }) => book.case === id);
    const { volumes } = shelve(CASES[id], own);
    const turn = new Quaternion().setFromAxisAngle(UP, -headingTo(CASES[id]));
    shelves.push({ id, volumes, rows: rowsOf(volumes), first: all.length, turn });
    all.push(...volumes);
    others.push(...fillUp(CASES[id], volumes).map((volume) => ({ turn, id, volume })));
  }
  const styles = getComputedStyle(options.host);
  const spines = await drawSpines(all, library.books, {
    cjk: styles.getPropertyValue("--closeup-spine-font").trim() || "serif",
    latin: styles.getPropertyValue("--font-heading").trim() || "serif",
  }, small);
  if (!spines) throw new Error("The spines could not be drawn");
  const drawn = new Volumes([...all, ...others.map(({ volume }) => volume)], all.length, spines);

  const { host } = options;
  const world = host.closest<HTMLElement>("[data-world]");
  const style = document.createElement("style");
  style.textContent = css;
  document.head.append(style);
  const say = (what: Rustle): void => options.sound?.(what);

  /** The case one is at, and the one the picture is still going away from */
  let shelf: Shelf | null = null;
  let left: Shelf | null = null;
  let list: CaseList | null = null;
  let body: Body | null = null;
  let hand: Hand = EMPTY;
  let pan: Pan = { u: 0, y: 0 };
  let panGoal: Pan = pan;
  /** How far each book has come forward for the pointer, by its place in the library */
  const come = new Map<number, number>();
  let chosen: number | null = null;
  let leave: () => void = () => undefined;
  let spread: Spread = { left: 0, top: 0, page: 1, high: 1, two: true };
  let held: Handling | null = null;
  /** Something was asked for that the picture does not show yet */
  let due = true;
  let eye = "";

  const screen = (): { wide: number; high: number } => ({ wide: host.clientWidth || innerWidth, high: host.clientHeight || innerHeight });
  /** From where to where along a case the picture shows it, with room for a book at either side */
  const seenAlong = (one: Shelf): [number, number] => {
    const { wide } = screen();
    const half = Math.max(0, wide / framing(CASES[one.id], one.rows, screen(), pan).scale / 2 - 0.3);
    return [pan.u - half, pan.u + half];
  };
  const volumeOf = (index: number): Volume | undefined => shelf?.volumes.find((volume) => volume.index === index);

  const card = new Card(library.words, {
    onPutBack: () => giveBack(),
    onBeside: (step) => goBeside(step),
    onLeaf: () => say("leaf"),
  }, motion);

  /** Lay the card of the book that is wanted out, while the book itself is on its way */
  const prepare = (index: number): void => {
    if (!shelf) return;
    // A book was quicker than the warming up: its own card must not be laid out over
    coolDown();
    warming = "done";
    card.show(false);
    const cloth = CLOTHS[volumeOf(index)?.cloth ?? 0];
    card.fill(library.books[index], `rgb(${cloth.join(" ")})`, {
      before: beside(shelf.volumes, index, -1) !== null,
      after: beside(shelf.volumes, index, 1) !== null,
    });
    bringIntoView(index);
  };
  /** While the picture rests before the first case: see `Card.warm` */
  let warming: "due" | "now" | "done" = "due";
  const warmUp = (): void => {
    const [first] = shelf?.volumes ?? [];
    if (!first) return;
    warming = "now";
    card.fill(library.books[first.index], "transparent", { before: false, after: false });
    card.warm(true);
    window.setTimeout(coolDown, WARM_MS);
  };
  const coolDown = (): void => {
    if (warming !== "now") return;
    warming = "done";
    card.warm(false);
    if (hand.open === null) card.clear();
  };
  const bringIntoView = (index: number): void => {
    const volume = volumeOf(index);
    if (shelf && volume) panGoal = panTo(CASES[shelf.id], shelf.rows, screen(), panGoal, volume);
    due = true;
  };
  const ask = (next: Hand): void => {
    const before = hand.open;
    hand = next;
    due = true;
    if (hand.open !== null && hand.open !== before) {
      prepare(hand.open);
      list?.quiet(true);
      say("slide");
    } else if (hand.open === null && before !== null) {
      card.show(false);
      list?.focus(before);
      say("back");
    }
  };
  const giveBack = (): void => ask(putBack(hand));
  const goBeside = (step: 1 | -1): void => {
    const next = shelf && hand.open !== null ? beside(shelf.volumes, hand.open, step) : null;
    if (next !== null) ask(take(hand, next));
  };

  /** Where nothing flies the picture is another at once, and comes up softly */
  const fade = (): void => {
    if (!motion) world?.querySelector("[data-world-canvas]")?.animate([{ opacity: 0 }, { opacity: 1 }], FADE_MS);
  };

  const enter = (id: string | null): void => {
    if (id === (shelf?.id ?? null)) return;
    fade();
    if (shelf) {
      hand = putBack(hand);
      card.show(false);
      list?.root.remove();
      list = null;
      chosen = null;
      host.hidden = true;
      world?.removeAttribute("data-shelf");
    }
    const next = shelves.find((one) => one.id === id) ?? null;
    if (!next) {
      // The body stays with the case it was at until the picture has gone from there
      left = shelf;
      shelf = null;
      return;
    }
    // Whatever was still on its way in another case is back where it belongs
    if (left !== next) hand = EMPTY;
    left = null;
    shelf = next;
    pan = panGoal = firstPan(CASES[next.id], next.rows, screen());
    body = new Body(next.id, next.volumes);
    list = new CaseList(library, next.id, next.volumes, {
      onPress: (index) => ask(press(hand, index)),
      onChoose: (index) => {
        chosen = index;
        due = true;
        if (index !== null && list?.focusedBook === index) bringIntoView(index);
      },
      onDrag: (dx, dy) => {
        if (!shelf) return;
        const { scale, most } = framing(CASES[shelf.id], shelf.rows, screen(), pan);
        pan = panGoal = {
          u: clamp(pan.u - dx / scale, -most.u, most.u),
          y: clamp(pan.y + dy / scale, -most.y, most.y),
        };
        due = true;
      },
      onBack: () => leave(),
    });
    host.replaceChildren(list.root, card.root);
    host.hidden = false;
    world?.setAttribute("data-shelf", next.id);
    if (next.volumes[0]) list.focus(next.volumes[0].index);
    due = true;
  };

  /** The keys of whoever stands at a case: before the walker hears them */
  const keys = (event: KeyboardEvent): void => {
    if (!shelf || !list || event.altKey || event.ctrlKey || event.metaKey) return;
    const { key } = event;
    const done = (): void => {
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    if (hand.open !== null) {
      const onButton = event.target instanceof Element && event.target.closest("button, a") !== null;
      if (key === "Escape") giveBack();
      else if (key === "ArrowLeft") goBeside(-1);
      else if (key === "ArrowRight") goBeside(1);
      else if (key === "PageDown" || key === "ArrowDown" || (key === " " && !onButton)) card.turnLeaf(1);
      else if (key === "PageUp" || key === "ArrowUp") card.turnLeaf(-1);
      else if (key === "Tab") {
        // While it is still on its way there is nothing in it to go to
        if (card.shown && !goRound(event.shiftKey)) return;
      } else if (key === "Enter" && !card.shown) {
        if (!event.repeat) giveBack();
      } else {
        // Nobody walks off with a book before their eyes
        if (/^Key[WASDFQE]$|^Shift/.test(event.code)) event.stopImmediatePropagation();
        return;
      }
      done();
      return;
    }
    const from = list.focusedBook ?? shelf.volumes[0]?.index;
    if (from === undefined) return;
    if (key === "Escape") {
      done();
      leave();
      return;
    }
    const to = key === "ArrowLeft" ? beside(shelf.volumes, from, -1)
      : key === "ArrowRight" ? beside(shelf.volumes, from, 1)
      : key === "ArrowUp" ? overOrUnder(shelf.volumes, from, "up")
      : key === "ArrowDown" ? overOrUnder(shelf.volumes, from, "down")
      : key === "Home" ? shelf.volumes[0].index
      : key === "End" ? shelf.volumes[shelf.volumes.length - 1].index
      : undefined;
    if (to === undefined) {
      if (key !== "Enter" || !(event.target instanceof Element) || event.target.closest("button, a")) return;
      done();
      if (!event.repeat) ask(press(hand, from));
      return;
    }
    done();
    list.focus(to ?? from);
  };
  /** The focus stays within the open book */
  const goRound = (back: boolean): boolean => {
    const stops = [...card.root.querySelectorAll<HTMLElement>("a[href], button:not(:disabled)")].filter((one) => one.offsetParent !== null);
    const at = stops.indexOf(document.activeElement as HTMLElement);
    const [first, last] = [stops[0], stops[stops.length - 1]];
    if (back ? at > 0 : at >= 0 && at < stops.length - 1) return false;
    if (!back && at < 0) {
      first?.focus({ preventScroll: true });
      return true;
    }
    (back ? last : first)?.focus({ preventScroll: true });
    return true;
  };
  window.addEventListener("keydown", keys, true);
  const moon = new MoonPage(host, world, library.words.stepBack, () => leave());

  const nooks = shelves.filter(({ volumes }) => volumes.length > 0).map(({ id, rows, volumes }): Nook => {
    const one = CASES[id];
    return {
      id,
      at: placeAt(one, volumes),
      heading: headingTo(one),
      front: caseInValley(one, 0, 1.4, DEEP),
      within: STOPPED_BEFORE,
      look: () => framing(one, rows, screen(), shelf?.id === id || left?.id === id ? pan : { u: 0, y: 0 }).pose,
    };
  });

  // ── What is drawn ─────────────────────────────────────────────────────────────────────
  const scratch = new Vector3();
  const [eyeTurn, about, tip] = [new Quaternion(), new Quaternion(), new Quaternion()];
  const [right, up, ahead] = [new Vector3(), new Vector3(), new Vector3()];

  /** A book in its row, forward for the pointer or leaning into a gap beside it */
  const inRow = (one: Pick<Shelf, "id" | "turn">, volume: Volume | Nameless, forward: number, lean: number): Placed => {
    // It leans over the foot on the side of the gap
    const foot = (Math.sign(lean) * volume.thick) / 2;
    const [c, s] = [Math.cos(lean), Math.sin(lean)];
    const u = volume.u + foot - foot * c;
    const y = volume.y + foot * s;
    return {
      at: caseInValley(CASES[one.id], u, y, SPINES + forward),
      turn: one.turn.clone().multiply(about.setFromAxisAngle(AHEAD, -lean)),
      open: 0,
    };
  };

  // What has no name stands where it stands
  others.forEach(({ volume, ...one }, n) => {
    drawn.put(all.length + n, volume.lies
      ? {
          at: caseInValley(CASES[one.id], volume.u, volume.y + volume.thick / 2, SPINES),
          turn: one.turn.clone().multiply(about.setFromAxisAngle(AHEAD, -Math.PI / 2)),
          open: 0,
        }
      : inRow(one, volume, -0.004 * (n % 3), volume.lean));
  });

  /** A book on its way from the row through the hands to before the eye, or back */
  const onWay = (one: Shelf, volume: Volume, way: number, camera: PerspectiveCamera): Placed => {
    const { pull, carry, turn, near, open } = momentAt(way);
    const plan = CASES[one.id];
    const out = SPINES + DRAWN_OUT * pull;
    const holds = body?.holds ?? { u: volume.u, y: 1.2, d: 0.7 };
    const own: Vec3 = caseInValley(
      plan,
      lerp(volume.u, holds.u, carry),
      lerp(volume.y, holds.y - volume.high / 2, carry) + 0.012 * Math.sin(Math.PI * pull),
      lerp(out, holds.d, carry)
    );
    // Before the eye: just as large as the page's own card, and in its place
    camera.matrixWorld.extractBasis(right, up, ahead);
    const { wide, high } = screen();
    const tan = Math.tan((camera.fov * Math.PI) / 360);
    const far = Math.max(NEAREST, (volume.high * high) / (2 * tan * spread.high));
    const metre = high / (2 * tan * far);
    const gutter = spread.left + (spread.two ? spread.page : 0);
    scratch.copy(camera.position)
      .addScaledVector(ahead, -far)
      .addScaledVector(right, (gutter - wide / 2) / metre)
      .addScaledVector(up, (high / 2 - spread.top - spread.high - RIM) / metre);
    eyeTurn.setFromRotationMatrix(camera.matrixWorld);
    const quaternion = one.turn.clone().slerp(eyeTurn, near);
    // Its head comes first, as a finger on it draws it out
    quaternion.multiply(tip.setFromAxisAngle(SIDEWAYS, 0.13 * Math.sin(Math.PI * clamp(way / 0.42, 0, 1))));
    quaternion.multiply(about.setFromAxisAngle(UP, -Math.PI * turn));
    return {
      at: [lerp(own[0], scratch.x, near), lerp(own[1], scratch.y, near), lerp(own[2], scratch.z, near)],
      turn: quaternion,
      open,
      // The boards go about the leaves, as they do on the page's own
      size: [volume.thick, lerp(volume.high, (spread.high + 2 * RIM) / metre, near), lerp(volume.deep, (spread.page + 2 * RIM) / metre, near)],
    };
  };

  const draw = (camera: PerspectiveCamera): void => {
    for (const one of shelves) {
      const busy = one === (shelf ?? left);
      const leaning = busy ? leans(one.volumes, (index) => gapAt(wayOf(hand, index))) : null;
      one.volumes.forEach((volume, n) => {
        const way = busy ? wayOf(hand, volume.index) : 0;
        drawn.put(one.first + n, way > 0
          ? onWay(one, volume, way, camera)
          : inRow(one, volume, COMES * (come.get(volume.index) ?? 0), leaning?.get(volume.index) ?? 0));
      });
    }
    drawn.settle();
  };

  /** Lay the page's buttons over the spines, a finger's breadth over and under them as well */
  const lay = (camera: PerspectiveCamera): void => {
    if (!shelf || !list) return;
    const plan = CASES[shelf.id];
    const { wide, high } = screen();
    const at = (u: number, y: number): [number, number] => {
      scratch.set(...caseInValley(plan, u, y, SPINES)).project(camera);
      return [(scratch.x * 0.5 + 0.5) * wide, (0.5 - scratch.y * 0.5) * high];
    };
    const spots = new Map<number, Spot>();
    shelf.volumes.forEach((volume, n) => {
      const alone = (step: 1 | -1): number => (shelf?.volumes[n + step]?.row === volume.row ? 0.0006 : 0.012);
      const [x0, y1] = at(volume.u - volume.thick / 2 - alone(-1), volume.y - 0.015);
      const [x1, y0] = at(volume.u + volume.thick / 2 + alone(1), volume.y + volume.high + 0.02);
      spots.set(volume.index, { left: x0, top: y0, wide: x1 - x0, high: y1 - y0 });
    });
    const { most } = framing(plan, shelf.rows, { wide, high }, pan);
    list.place(spots, most.u + most.y > 0.01);
  };

  const watch = new ResizeObserver(() => {
    spread = card.resize(screen().wide, screen().high);
    due = true;
  });
  watch.observe(host.parentElement ?? host);
  spread = card.resize(screen().wide, screen().high);

  return {
    object: drawn.mesh,
    nooks: [...nooks, moonNook(screen)],
    pick: pickCase,
    pickWindow: (origin, direction) => (meetsMoon(origin, direction) ? MOON_WINDOW : null),
    onBack(next): void {
      leave = next;
    },
    handling: () => held,
    step({ camera, nook, close }, dt): boolean {
      const atWindow = nook === MOON_WINDOW;
      if (!atWindow && moon.show(false)) fade();
      enter(atWindow ? null : nook);
      if (atWindow && moon.show(true)) fade();
      const at = shelf ?? left;
      if (!at) {
        if (!due) return false;
        due = false;
        draw(camera);
        return true;
      }
      let changed = due;
      due = false;
      // The case moves along after the finger, or after the keyboard's choice
      if (pan.u !== panGoal.u || pan.y !== panGoal.y) {
        const k = motion ? 1 - Math.exp(-dt / 0.09) : 1;
        const next = { u: lerp(pan.u, panGoal.u, k), y: lerp(pan.y, panGoal.y, k) };
        pan = Math.hypot(next.u - panGoal.u, next.y - panGoal.y) < 5e-4 ? panGoal : next;
        changed = true;
      }
      for (const { index } of at.volumes) {
        const goal = index === chosen && hand.open === null ? 1 : 0;
        const now = come.get(index) ?? 0;
        if (now === goal) continue;
        const next = motion ? lerp(now, goal, 1 - Math.exp(-dt / COMES_IN)) : goal;
        come.set(index, Math.abs(next - goal) < 0.01 ? goal : next);
        changed = true;
      }
      if (onTheWay(hand) || hand.flights.some(({ way, goal }) => way === 0 && goal === 0)) {
        const before = hand.open === null ? 1 : wayOf(hand, hand.open);
        hand = goOn(hand, Math.min(dt, 0.05), motion);
        changed = true;
        const now = hand.open === null ? 0 : wayOf(hand, hand.open);
        if (before < 0.6 && now >= 0.6) say("open");
      }
      if (hand.open !== null && wayOf(hand, hand.open) >= READABLE) card.show(true);
      if (warming === "due" && close === 1) warmUp();
      if (warming !== "now" && hand.flights.length === 0 && !card.root.hidden) {
        card.clear();
        list?.quiet(false);
      }
      if (body) {
        const wanted = hand.open ?? hand.flights[hand.flights.length - 1]?.index;
        const volume = wanted === undefined ? undefined : at.volumes.find(({ index }) => index === wanted);
        const way = volume ? wayOf(hand, volume.index) : 0;
        const { pull, carry } = momentAt(way);
        const moved = body.step({
          to: volume && way > 0
            ? {
                // The hand stays on it while it comes
                u: lerp(volume.u, body.holds.u, carry),
                y: lerp(volume.y + volume.high * 0.62, body.holds.y, carry),
                d: lerp(SPINES + DRAWN_OUT * pull, body.holds.d, carry) + 0.03,
              }
            : null,
          held: volume ? carry : 0,
          grips: pull > 0.02,
          seen: seenAlong(at),
        }, dt, motion);
        if (moved || !held) {
          held = body.handling();
          changed = true;
        }
      }
      const from = [camera.matrixWorld.elements, camera.projectionMatrix.elements].flat().map((v) => v.toFixed(5)).join();
      const sees = from !== eye;
      eye = from;
      if (changed || sees) draw(camera);
      if (sees || changed) lay(camera);
      if (!shelf && close === 0) {
        left = null;
        body = null;
        held = null;
        hand = EMPTY;
        card.clear();
        due = true;
      }
      return changed;
    },
    dispose(): void {
      window.removeEventListener("keydown", keys, true);
      moon.dispose();
      watch.disconnect();
      host.replaceChildren();
      host.hidden = true;
      world?.removeAttribute("data-shelf");
      style.remove();
      drawn.dispose();
    },
  };
}

import type { GameStrings } from "../i18n";
import { Arrows } from "./arrows";
import type { Input } from "./input";
import type { ShotKind } from "./records";
import type { SolverPanel } from "./solver-story";
import { StickerLine } from "./sticker-line";
import type { TimedResult } from "./timed";

export interface Settings {
  sound: boolean;
  reduceFlashing: boolean;
  autoBrake: boolean;
}

/** Things worth finding from far away. */
/** The beacons of play put away together; the walls of the tunnel go by their own rule. */
const PLAY_BEACONS = ["hoop", "lake", "ink", "home", "tunnel", "dipper", "court", "dance"] as const;

export type BeaconName =
  | "hoop"
  | "lake"
  | "ink"
  | "home"
  | "tunnel"
  | "wallPixel"
  | "wallNeon"
  | "wallScrap"
  | "dipper"
  | "court"
  | "dance";

export type HintKey =
  | "hintFly"
  | "hintPluck"
  | "hintPluckAway"
  | "hintAim"
  | "hintDunk"
  | "hintRing"
  | "hintFree"
  | "hintNear"
  | "hintNoInk"
  | "hintNoBall"
  | "hintShoot"
  | "hintEcho"
  | "hintCourt"
  | "hintDribble"
  | "hintString"
  | "hintRewind"
  | "hintSolver"
  | "hintSolving"
  | "hintReturn"
  | "hintLake"
  | "skip";

/** Hints that read differently when the game is played with fingers. */
export const TOUCH_HINTS: Partial<Record<HintKey, keyof GameStrings>> = {
  hintFly: "hintFlyTouch",
  hintPluck: "hintPluckTouch",
  hintPluckAway: "hintPluckAwayTouch",
  hintAim: "hintAimTouch",
  hintRing: "hintRingTouch",
  hintNear: "hintNearTouch",
  hintSolver: "hintAimTouch",
  hintSolving: "hintSolvingTouch",
  hintRewind: "hintRewindTouch",
  hintDribble: "hintDribbleTouch",
  hintCourt: "hintCourtTouch",
  skip: "skipTouch",
};

const SVG_NS = "http://www.w3.org/2000/svg";

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  parent: HTMLElement,
  text = "",
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = className;
  if (text) node.textContent = text;
  parent.appendChild(node);
  return node;
}

/**
 * The interface drawn over the canvas, all of it DOM: score, hints, crosshair, the mark on the
 * planet in reach, the wind-up bar, settings and the touch controls.
 */
/** How long a card's sticker stays up. */
const CARD_SECONDS = 3.6;

export class Hud {
  readonly root: HTMLElement;
  /** What points at things off screen. */
  readonly arrows: Arrows;
  private readonly score: HTMLElement;
  private readonly hint: HTMLElement;
  private readonly mark: HTMLElement;
  private readonly markName: HTMLElement;
  private readonly charge: HTMLElement;
  private readonly chargeFill: HTMLElement;
  private readonly chargeZone: HTMLElement;
  private readonly aimRing: HTMLElement;
  private readonly ballRing: HTMLElement;
  private readonly ink: HTMLElement;
  private readonly pots: HTMLElement[] = [];
  private readonly string: HTMLElement;
  private readonly stringCount: HTMLElement;
  private readonly pageButton: HTMLButtonElement;
  private readonly solveButton: HTMLButtonElement;
  private readonly solver: HTMLElement;
  private readonly solverRows: HTMLElement;
  private readonly solverCurve: SVGPolylineElement;
  private readonly solverDots: SVGGElement;
  private readonly solverSay: HTMLElement;
  private readonly bounceButton: HTMLButtonElement;
  private readonly slowButton: HTMLButtonElement;
  private lastSkills = "";
  private readonly pageCount: HTMLElement;
  /** Called when the visitor asks for the page of the round. */
  onPage: (() => void) | null = null;
  onTimed: (() => void) | null = null;
  private readonly timed: HTMLButtonElement;
  private readonly results: HTMLElement;
  private readonly resultsMade: HTMLElement;
  private readonly resultsKinds: HTMLElement;
  private readonly resultsBest: HTMLElement;
  private readonly resultsRecord: HTMLElement;
  private readonly resultsAgain: HTMLButtonElement;
  /** The page at the end of a timed game asks for another game, the way home, or to be closed. */
  onResults: ((choice: "again" | "home" | "close") => void) | null = null;
  private readonly timedLabel: HTMLElement;
  private lastInk = "";
  private lastCombo = -1;
  private readonly word: HTMLElement;
  private readonly beacons: Record<BeaconName, HTMLElement>;
  /** The names of the stars of the Dipper, shown beside each star once it is lit. */
  private readonly starNames: HTMLElement[];
  private readonly beat: HTMLElement;
  private readonly pause: HTMLElement;
  private readonly carryOn: HTMLElement;
  private readonly keys: HTMLElement;
  private readonly stick: HTMLElement;
  private readonly knob: HTMLElement;
  private readonly actionButton: HTMLButtonElement;
  private readonly toggles: Partial<Record<keyof Settings, HTMLButtonElement>> = {};
  private lastHint = "";
  /** A touch screen: its pad shows before the first touch, and its hints read for fingers. */
  private readonly coarse =
    typeof window.matchMedia === "function" ? window.matchMedia("(pointer: coarse)") : null;
  private wordTimer = 0;
  /** A show has the screen: no word is called out over it. */
  private hushed = false;
  private readonly card: HTMLElement;
  /** One card's sticker at a time; cards made meanwhile wait their turn: seal, label, name. */
  private readonly cards = new StickerLine<[string, string, string]>(
    (card) => this.putCard(card),
    () => {
      this.card.hidden = true;
    },
    CARD_SECONDS,
  );

  constructor(
    host: HTMLElement,
    private readonly text: GameStrings,
    settings: Settings,
    onSetting: (key: keyof Settings, value: boolean) => void,
    private readonly input: Input,
  ) {
    this.root = el("div", "zx-hud", host);
    this.score = el("div", "zx-score", this.root, "0");
    this.score.setAttribute("aria-live", "polite");
    this.hint = el("p", "zx-hint", this.root);
    el("div", "zx-cross", this.root);
    this.mark = el("div", "zx-mark", this.root);
    this.markName = el("span", "zx-mark-name", this.mark);
    this.beacons = {
      hoop: el("div", "zx-beacon zx-beacon-hoop", this.root),
      lake: el("div", "zx-beacon zx-beacon-lake", this.root),
      ink: el("div", "zx-beacon zx-beacon-ink", this.root),
      home: el("div", "zx-beacon zx-beacon-ink", this.root),
      tunnel: el("div", "zx-beacon zx-beacon-ink", this.root),
      wallPixel: el("div", "zx-beacon zx-beacon-ink", this.root),
      wallNeon: el("div", "zx-beacon zx-beacon-ink", this.root),
      wallScrap: el("div", "zx-beacon zx-beacon-ink", this.root),
      dipper: el("div", "zx-beacon zx-beacon-ink", this.root),
      court: el("div", "zx-beacon zx-beacon-ink", this.root),
      dance: el("div", "zx-beacon zx-beacon-ink", this.root),
    };
    el("span", "zx-beacon-name", this.beacons.ink, text.ink);
    el("span", "zx-beacon-name", this.beacons.home, text.homeSky);
    el("span", "zx-beacon-name", this.beacons.tunnel, text.tunnel);
    el("span", "zx-beacon-name", this.beacons.wallPixel, text.wallPixel);
    el("span", "zx-beacon-name", this.beacons.wallNeon, text.wallNeon);
    el("span", "zx-beacon-name", this.beacons.wallScrap, text.wallScrap);
    el("span", "zx-beacon-name", this.beacons.dipper, text.dipper);
    el("span", "zx-beacon-name", this.beacons.court, text.court);
    el("span", "zx-beacon-name", this.beacons.dance, text.dance);
    this.starNames = text.dipperStars.map((name) => {
      const mark = el("div", "zx-beacon zx-beacon-star", this.root);
      el("span", "zx-beacon-name", mark, name);
      mark.hidden = true;
      return mark;
    });
    this.beat = el("div", "zx-beat", this.root);
    this.beat.hidden = true;
    el("span", "zx-beacon-name", this.beacons.hoop, text.hoop);
    el("span", "zx-beacon-name", this.beacons.lake, text.lake);
    this.charge = el("div", "zx-charge", this.root);
    this.chargeZone = el("div", "zx-charge-zone", this.charge);
    this.chargeFill = el("div", "zx-charge-fill", this.charge);
    this.aimRing = el("div", "zx-aim", this.root);
    this.aimRing.hidden = true;
    this.arrows = new Arrows(this.root);
    this.ballRing = el("div", "zx-ball-ring", this.root);
    this.ballRing.hidden = true;
    this.string = el("div", "zx-string", this.root);
    el("kbd", "zx-key", this.string, "B");
    this.stringCount = el("span", "zx-string-count", this.string);
    this.string.hidden = true;
    // The four pots of ink, in the order of the plates, and the key that spends them
    this.ink = el("div", "zx-ink", this.root);
    this.ink.setAttribute("role", "img");
    for (const name of ["c", "m", "y", "k"]) {
      const pot = el("span", `zx-pot zx-pot-${name}`, this.ink);
      this.pots.push(el("i", "", pot));
    }
    el("kbd", "zx-key zx-ink-key", this.ink, "V");
    el("span", "zx-ink-label", this.ink, text.slowTime);
    // The solver's panel: the flights it tried and the quantities of its throw, the curve of the
    // flights' convergence, and a sentence on what is being told
    this.solver = el("div", "zx-solver", this.root);
    this.solver.setAttribute("aria-hidden", "true");
    this.solver.hidden = true;
    el("strong", "zx-solver-title", this.solver, text.solverTitle);
    this.solverRows = el("ol", "zx-solver-rows", this.solver);
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 120 44");
    svg.setAttribute("class", "zx-solver-curve");
    this.solverCurve = document.createElementNS(SVG_NS, "polyline");
    this.solverDots = document.createElementNS(SVG_NS, "g");
    svg.append(this.solverCurve, this.solverDots);
    this.solver.append(svg);
    this.solverSay = el("p", "zx-solver-say", this.solver);
    this.word = el("div", "zx-word", this.root);
    // A card just made: its seal and its name, for a few seconds under the score
    this.card = el("div", "zx-card", this.root);
    this.card.setAttribute("role", "status");
    this.card.hidden = true;
    this.word.setAttribute("aria-hidden", "true");
    this.pause = el("div", "zx-pause", this.root);
    el("strong", "", this.pause, text.paused);
    this.carryOn = el("span", "", this.pause, text.resume);
    this.keys = el("dl", "zx-pause-keys", this.pause);

    const bar = el("div", "zx-settings", this.root);
    bar.setAttribute("role", "group");
    bar.setAttribute("aria-label", text.settings);
    // On a narrow screen the switches fold away behind one button, clear of the way home
    const more = el("button", "zx-settings-more", bar, "⚙");
    more.type = "button";
    more.setAttribute("aria-label", text.moreSettings);
    more.setAttribute("aria-expanded", "false");
    more.addEventListener("click", () => {
      const open = !bar.classList.contains("is-open");
      bar.classList.toggle("is-open", open);
      more.setAttribute("aria-expanded", String(open));
      more.blur();
    });
    const labels: [keyof Settings, string][] = [
      ["sound", text.sound],
      ["reduceFlashing", text.reduceFlashing],
      ["autoBrake", text.autoBrake],
    ];
    for (const [key, label] of labels) {
      const button = el("button", "zx-toggle", bar, label);
      button.type = "button";
      button.setAttribute("aria-pressed", String(settings[key]));
      button.addEventListener("click", () => {
        const value = button.getAttribute("aria-pressed") !== "true";
        button.setAttribute("aria-pressed", String(value));
        onSetting(key, value);
        button.blur();
      });
      this.toggles[key] = button;
    }

    // The page the panels fly to: its count, and the way to open it
    this.timed = el("button", "zx-timed", this.root);
    this.timed.type = "button";
    this.timedLabel = el("span", "zx-timed-label", this.timed, text.timedStart);
    el("kbd", "zx-key", this.timed, "T");
    this.timed.addEventListener("click", () => {
      this.timed.blur();
      this.onTimed?.();
    });
    // The page at the end of a timed game: what went in, the best, and what to do next
    this.results = el("div", "zx-results", this.root);
    this.results.hidden = true;
    this.results.setAttribute("role", "dialog");
    this.results.setAttribute("aria-modal", "true");
    const sheet = el("div", "zx-results-sheet", this.results);
    const heading = el("h2", "zx-results-title", sheet, text.resultsTitle);
    heading.id = "zx-results-title";
    this.results.setAttribute("aria-labelledby", heading.id);
    this.resultsMade = el("p", "zx-results-made", sheet);
    this.resultsKinds = el("p", "zx-results-kinds", sheet);
    this.resultsBest = el("p", "zx-results-best", sheet);
    this.resultsRecord = el("strong", "zx-results-record", sheet, text.resultsRecord);
    const choices = el("div", "zx-results-choices", sheet);
    this.resultsAgain = el("button", "zx-book-button zx-results-again", choices, text.resultsAgain);
    this.resultsAgain.type = "button";
    this.resultsAgain.addEventListener("click", () => this.onResults?.("again"));
    const home = el("button", "zx-book-button", choices, text.resultsHome);
    home.type = "button";
    home.addEventListener("click", () => this.onResults?.("home"));
    this.results.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      this.onResults?.("close");
    });
    this.pageButton = el("button", "zx-page-button", this.root);
    this.pageButton.type = "button";
    el("span", "zx-page-label", this.pageButton, text.page);
    this.pageCount = el("span", "zx-page-count", this.pageButton, "0");
    el("kbd", "zx-key", this.pageButton, "G");
    this.pageButton.addEventListener("click", () => {
      this.pageButton.blur();
      this.onPage?.();
    });

    // Touch controls: shown once a finger has touched the screen
    this.stick = el("div", "zx-stick", this.root);
    this.knob = el("div", "zx-knob", this.stick);
    input.onStick = (x, y, ox, oy) => {
      this.stick.style.left = `${ox}px`;
      this.stick.style.top = `${oy}px`;
      this.stick.dataset.on = "1";
      this.knob.style.transform = `translate(${x * 40}px, ${y * 40}px)`;
    };
    input.onStickEnd = () => delete this.stick.dataset.on;
    // Buttons that come and go keep their place, so the others never move under a thumb
    const pad = el("div", "zx-pad", this.root);
    const skills = el("div", "zx-pad-row", pad);
    this.bounceButton = this.touchButton(skills, "zx-pad-side zx-pad-bounce", text.touchBounce, (down) =>
      input.setButton("dribble", down),
    );
    this.slowButton = this.touchButton(skills, "zx-pad-side zx-pad-slow", text.touchSlow, (down) =>
      input.setButton("slow", down),
    );
    this.touchButton(pad, "zx-pad-side zx-pad-rewind", text.touchRewind, (down) => input.setButton("rewind", down));
    // The game's own throw beside the player's, low enough to be clear of the ball in the hand
    const row = el("div", "zx-pad-row zx-pad-throws", pad);
    this.solveButton = this.touchButton(row, "zx-pad-side zx-pad-solve", text.touchSolve, (down) =>
      input.setButton("solver", down),
    );
    this.actionButton = this.touchButton(row, "zx-pad-main", text.touchGrab, (down) =>
      input.setButton("action", down),
    );
    this.setTouchSkills(false, false, false);
  }

  /**
   * Which of the touch buttons that need the ball are there: the solver's throw with the ball in
   * hand, the bounce with an orbit line in reach, slow time with ink to spend.
   */
  setTouchSkills(holding: boolean, string: boolean, ink: boolean): void {
    const key = `${holding ? 1 : 0}${string ? 1 : 0}${ink ? 1 : 0}`;
    if (key === this.lastSkills) return;
    this.lastSkills = key;
    this.solveButton.classList.toggle("is-off", !holding);
    this.bounceButton.classList.toggle("is-off", !(holding && string));
    this.slowButton.classList.toggle("is-off", !(holding && ink));
  }

  /** Shows the page at the end of a timed game and puts the keyboard on "again". */
  showResults(result: TimedResult): void {
    const text = this.text;
    const fill = (line: string): string =>
      line
        .replace("{n}", String(result.made))
        .replace("{s}", String(result.seconds))
        .replace("{best}", String(result.best));
    const names: Record<ShotKind, string> = {
      swish: text.kindSwish,
      dunk: text.kindDunk,
      alleyoop: text.kindAlleyoop,
      dipper: text.kindDipper,
      court: text.kindCourt,
      dance: text.kindDance,
    };
    this.resultsMade.textContent = fill(result.made > 0 ? text.resultsMade : text.resultsNone);
    // A line never breaks between the sign and its number
    const kinds = result.kinds.map((entry) => `${names[entry.kind]} ×\u00a0${entry.made}`);
    this.resultsKinds.textContent = kinds.join(" · ");
    this.resultsKinds.hidden = result.kinds.length === 0;
    this.resultsBest.textContent = fill(text.resultsBest);
    this.resultsRecord.hidden = !result.record;
    this.results.hidden = false;
    this.resultsAgain.focus();
  }

  hideResults(): void {
    this.results.hidden = true;
    if (this.results.contains(document.activeElement)) (document.activeElement as HTMLElement).blur();
  }

  /** The button of the timed game: what it says, and whether the clock runs. */
  setTimed(label: string, running: boolean): void {
    if (this.timedLabel.textContent !== label) this.timedLabel.textContent = label;
    this.timed.classList.toggle("is-running", running);
  }

  setScore(value: number): void {
    this.score.textContent = String(value);
  }

  setSetting(key: keyof Settings, value: boolean): void {
    this.toggles[key]?.setAttribute("aria-pressed", String(value));
  }

  /** True when the game is played with fingers. */
  get touch(): boolean {
    return this.input.touch || (this.coarse?.matches ?? false);
  }

  setHint(key: HintKey | null): void {
    const touchKey = key !== null && this.touch ? TOUCH_HINTS[key] : undefined;
    const value = key === null ? "" : String(this.text[touchKey ?? key]);
    if (value === this.lastHint) return;
    this.lastHint = value;
    this.hint.textContent = value;
  }

  /** Marks the planet in reach at a screen position in CSS pixels; null hides the mark. */
  setMark(at: { x: number; y: number; size: number; name: string } | null): void {
    if (at === null) {
      this.mark.hidden = true;
      return;
    }
    this.mark.hidden = false;
    this.mark.style.transform = `translate(${at.x}px, ${at.y}px)`;
    this.mark.style.setProperty("--zx-mark", `${Math.max(34, at.size)}px`);
    // Near the right edge the name goes to the left of the mark, where there is room for it
    this.mark.classList.toggle("is-right", at.x > this.root.clientWidth * 0.75);
    this.markName.textContent = at.name;
  }

  /** Points out the hoop or the lake at a screen position in CSS pixels; null hides it. */
  /**
   * Puts away what play shows over the picture: the wind-up bar, the aim ring, the planet's mark,
   * the beacons of the places and the lamp of the beat. The beacons of the tunnel's walls are
   * left to `feedBeacons`.
   */
  clearPlay(): void {
    this.setCharge(-1, -1, 0);
    this.setAimRing(null, false, 0);
    this.arrows.clear();
    this.setMark(null);
    for (const name of PLAY_BEACONS) this.setBeacon(name, null);
    this.setBeat(null);
  }

  /** The lamp of the eight-bit universe: lit on the beat, dark between; null puts it away. */
  setBeat(on: boolean | null): void {
    this.beat.hidden = on === null;
    this.beat.classList.toggle("is-on", on === true);
  }

  setBeacon(name: BeaconName, at: { x: number; y: number; size: number } | null): void {
    const beacon = this.beacons[name];
    if (at === null) {
      beacon.hidden = true;
      return;
    }
    beacon.hidden = false;
    beacon.style.transform = `translate(${at.x}px, ${at.y}px)`;
    beacon.style.setProperty("--zx-mark", `${Math.max(26, at.size)}px`);
  }

  /** The name of star `index` of the Dipper, at the star's place on screen; null hides it. */
  setStarName(index: number, at: { x: number; y: number } | null): void {
    const mark = this.starNames[index];
    if (!mark) return;
    mark.hidden = at === null;
    if (at) mark.style.transform = `translate(${at.x}px, ${at.y}px)`;
  }

  /** Wind-up of the throw, 0..1; negative hides the bar. */
  setCharge(value: number, sweet: number, half: number): void {
    this.charge.hidden = value < 0;
    this.chargeFill.style.transform = `scaleX(${Math.min(1, Math.max(0, value))})`;
    // The yellow stretch: let go while the bar ends inside it
    this.chargeZone.hidden = sweet < 0;
    if (sweet < 0) return;
    const from = Math.max(0, sweet - half);
    const to = Math.min(1, sweet + half);
    this.chargeZone.style.left = `${from * 100}%`;
    this.chargeZone.style.width = `${(to - from) * 100}%`;
    this.charge.classList.toggle("is-sweet", value >= from && value <= to);
  }

  /** The circle, `size` pixels wide, the crosshair has to be put in for a throw that goes in; null hides it. */
  setAimRing(at: { x: number; y: number } | null, locked: boolean, size: number): void {
    this.aimRing.hidden = at === null;
    if (at === null) return;
    this.aimRing.style.transform = `translate(${at.x}px, ${at.y}px)`;
    this.aimRing.style.setProperty("--zx-ring", `${Math.round(size)}px`);
    this.aimRing.classList.toggle("is-locked", locked);
  }

  /** Rings a flying ball too small to see at a screen position in CSS pixels; null takes it away. */
  setBallRing(at: { x: number; y: number } | null): void {
    this.ballRing.hidden = at === null;
    if (at) this.ballRing.style.transform = `translate(${at.x}px, ${at.y}px)`;
  }

  /** The pots shake once: there is not the ink for what was asked. */
  shakeInk(): void {
    this.ink.dataset.on = "0";
    void this.ink.offsetWidth;
    this.ink.dataset.on = "1";
  }

  /**
   * How full the four pots are, 0..1 each, and whether ink is being spent right now. What the ink
   * is for is not said until some was `earned`.
   */
  setInk(levels: readonly number[], burning: boolean, earned: boolean): void {
    const key = `${levels.map((level) => Math.round(level * 50)).join(",")}${burning ? "!" : ""}${earned ? "+" : ""}`;
    if (key === this.lastInk) return;
    this.lastInk = key;
    let total = 0;
    for (let i = 0; i < this.pots.length; i++) {
      const level = Math.min(1, Math.max(0, levels[i] ?? 0));
      total += level;
      this.pots[i].style.transform = `scaleY(${level})`;
    }
    this.ink.classList.toggle("is-burning", burning);
    this.ink.classList.toggle("is-new", !earned);
    this.ink.classList.toggle("is-empty", total <= 0);
    this.ink.setAttribute("aria-label", `${this.text.inkPots}: ${total.toFixed(1)} / ${this.pots.length}`);
  }

  /**
   * Marks the point of the orbit line the ball can be bounced on, with the count of the row of
   * bounces on the beat; null hides the mark.
   */
  setString(at: { x: number; y: number } | null, combo: number): void {
    this.string.hidden = at === null;
    if (at === null) return;
    this.string.style.transform = `translate(${at.x}px, ${at.y}px)`;
    if (combo === this.lastCombo) return;
    this.lastCombo = combo;
    this.stringCount.textContent = combo >= 2 ? `×${combo}` : "";
    // Each new count lands with a small jump
    this.stringCount.dataset.on = "0";
    void this.stringCount.offsetWidth;
    this.stringCount.dataset.on = "1";
  }

  /** How many panels the page of this round holds. */
  setPage(count: number): void {
    const value = String(count);
    if (this.pageCount.textContent === value) return;
    this.pageCount.textContent = value;
    // A new panel lands with a small jump
    this.pageButton.dataset.on = "0";
    void this.pageButton.offsetWidth;
    this.pageButton.dataset.on = "1";
  }

  /**
   * The solver's panel: a row for each flight tried and each quantity told so far, the curve of
   * the flights' convergence (1 the widest miss, 0 the throw that goes in), and a sentence on
   * what is being told. Null puts it away.
   */
  setSolver(panel: SolverPanel | null): void {
    this.solver.hidden = panel === null;
    if (panel === null) return;
    this.solverRows.replaceChildren();
    for (const row of panel.rows) {
      const li = el("li", "", this.solverRows);
      li.classList.toggle("is-trial", row.trial);
      li.classList.toggle("is-final", row.final);
      li.classList.toggle("is-now", row.now);
      el("span", "", li, row.label);
      el("span", "", li, row.value);
    }
    const points: string[] = [];
    this.solverDots.replaceChildren();
    const count = panel.heights.length;
    for (let i = 0; i < Math.min(panel.dots, count); i++) {
      const final = i === count - 1;
      const x = count === 1 ? 60 : 6 + (108 * i) / (count - 1);
      const y = 38 - 32 * panel.heights[i];
      points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
      const dot = document.createElementNS(SVG_NS, "circle");
      dot.setAttribute("cx", x.toFixed(1));
      dot.setAttribute("cy", y.toFixed(1));
      dot.setAttribute("r", final ? "3.4" : "2.2");
      if (final) dot.setAttribute("class", "is-final");
      this.solverDots.append(dot);
    }
    this.solverCurve.setAttribute("points", points.join(" "));
    this.solverSay.textContent = panel.say;
  }

  /** Whether the main touch button plucks or shoots. */
  setHolding(holding: boolean): void {
    const label = holding ? this.text.touchShoot : this.text.touchGrab;
    if (this.actionButton.textContent !== label) this.actionButton.textContent = label;
  }

  /**
   * Silences the words while a show has the screen, the one still up included, and holds the
   * cards back until it is over.
   */
  hush(on: boolean): void {
    this.hushed = on;
    this.cards.hold(on);
    if (on) delete this.word.dataset.on;
  }

  /** Pops a sound-effect word at a screen position for a moment. */
  popWord(text: string, x: number, y: number): void {
    if (this.hushed) return;
    this.word.textContent = text;
    this.word.style.left = `${x}px`;
    this.word.style.top = `${y}px`;
    this.word.dataset.on = "0";
    void this.word.offsetWidth;
    this.word.dataset.on = "1";
    window.clearTimeout(this.wordTimer);
    this.wordTimer = window.setTimeout(() => delete this.word.dataset.on, 700);
  }

  /** Shows a card just made, its seal, `label` and its name, for a few seconds. */
  showCard(seal: string, label: string, name: string): void {
    this.cards.add([seal, label, name]);
  }

  private putCard([seal, label, name]: [string, string, string]): void {
    this.card.replaceChildren();
    el("span", "zx-card-seal", this.card, seal);
    const words = el("span", "zx-card-words", this.card);
    el("small", "", words, label);
    el("strong", "", words, name);
    this.card.hidden = false;
  }

  /** Shows or hides the pause, with what each key does, or each thumb. */
  setPaused(paused: boolean): void {
    if (paused) {
      this.carryOn.textContent = this.touch ? this.text.resumeTouch : this.text.resume;
      this.keys.replaceChildren();
      for (const [key, does] of this.touch ? this.text.keysTouch : this.text.keys) {
        el("dt", "", this.keys, key);
        el("dd", "", this.keys, does);
      }
    }
    this.pause.hidden = !paused;
  }

  dispose(): void {
    window.clearTimeout(this.wordTimer);
    this.cards.dispose();
    this.root.remove();
  }

  private touchButton(
    parent: HTMLElement,
    className: string,
    label: string,
    set: (down: boolean) => void,
  ): HTMLButtonElement {
    const button = el("button", `zx-pad-button ${className}`, parent, label);
    button.type = "button";
    const down = (e: Event): void => {
      e.preventDefault();
      set(true);
    };
    const up = (e: Event): void => {
      e.preventDefault();
      set(false);
    };
    button.addEventListener("touchstart", down, { passive: false });
    button.addEventListener("touchend", up, { passive: false });
    button.addEventListener("touchcancel", up, { passive: false });
    return button;
  }
}

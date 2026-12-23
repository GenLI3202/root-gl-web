/**
 * The door to the snow game. Somebody who fell through a cave of ice plays here inside the snow
 * game's page (`/play/?from=snow` in a frame of it): after ninety seconds of play the page asks
 * once whether they want to go back or stay, and the link at the upper left leads back at any
 * time. The two pages only speak through messages; opened on its own the address is the plain game.
 */
import type { GameLocale } from "../i18n";

/** Seconds of play before the question. */
export const SNOW_SECONDS = 90;
/** The question waits this long at most for a ball that is in the air. */
const PATIENCE = 6;
/** Seconds of play after the picture of a basket before it may come: the basket is seen first. */
const SAVOUR = 2.5;
/** Milliseconds before the keyboard is on the answer. */
const FOCUS = 900;

/** What this page tells the snow game: the first picture is up; the visitor comes back. */
export type DoorMessage =
  | { source: "zhaixing"; type: "ready" }
  | { source: "zhaixing"; type: "home"; made: number };

const TEXT: Record<GameLocale, Record<"home" | "title" | "made" | "none" | "back" | "stay", string>> = {
  en: {
    home: "Back to the snow",
    title: "Ninety seconds are up",
    made: "{n} in. The mountain is waiting.",
    none: "The mountain is waiting.",
    back: "Back to the snow",
    stay: "Stay up here",
  },
  zh: {
    home: "回雪场",
    title: "九十秒到了",
    made: "进了 {n} 个。雪场还等着你。",
    none: "雪场还等着你。",
    back: "回雪场",
    stay: "继续摘星",
  },
  de: {
    home: "Zurück in den Schnee",
    title: "Neunzig Sekunden sind um",
    made: "{n} getroffen. Der Berg wartet.",
    none: "Der Berg wartet.",
    back: "Zurück in den Schnee",
    stay: "Hier oben bleiben",
  },
};

/** Counts the seconds that are played and says when to ask: once, and not across a throw. */
export class DoorClock {
  private played = 0;
  private since = SAVOUR;
  private asked = false;

  /** True on the one frame the question comes. `phase` and `ball` as on the game's root. */
  tick(dt: number, phase: string | undefined, ball: string | undefined): boolean {
    if (this.asked) return false;
    if (phase === "play" || phase === "show") this.played += dt;
    this.since = phase === "show" ? 0 : this.since + dt;
    if (this.played < SNOW_SECONDS || phase !== "play" || this.since < SAVOUR) return false;
    if (ball === "flight" && this.played < SNOW_SECONDS + PATIENCE) return false;
    this.asked = true;
    return true;
  }
}

export class SnowDoor {
  private readonly clock = new DoorClock();
  private readonly text: (typeof TEXT)[GameLocale];
  private readonly off = new AbortController();
  private readonly link: HTMLAnchorElement | null;
  private panel: HTMLElement | null = null;
  private focus = 0;
  private said = false;
  private left = false;

  /** The door, when this page stands in a page of the same site; null on its own. */
  static find(root: HTMLElement, locale: GameLocale): SnowDoor | null {
    if (new URLSearchParams(location.search).get("from") !== "snow" || window.parent === window) return null;
    try {
      if (window.parent.location.origin !== location.origin) return null;
    } catch {
      return null;
    }
    return new SnowDoor(root, locale);
  }

  private constructor(
    private readonly root: HTMLElement,
    locale: GameLocale,
  ) {
    this.text = TEXT[locale];
    this.link = root.querySelector<HTMLAnchorElement>(".zx-home");
    if (this.link) this.link.textContent = `← ${this.text.home}`;
    // The game takes the link itself and keeps the page of the round first; whatever it leaves
    // alone must still not load the valley inside the snow
    const back = (event: MouseEvent): void => {
      const plain = !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey);
      if (event.defaultPrevented || !plain || !this.link?.contains(event.target as Node)) return;
      event.preventDefault();
      this.leave();
    };
    root.addEventListener("click", back, { signal: this.off.signal });
  }

  /** Call before every frame of the game; false while the question is up and the game stands still. */
  frame(dt: number, hold: () => void): boolean {
    if (!this.said) {
      this.said = true;
      this.tell({ source: "zhaixing", type: "ready" });
    }
    if (this.panel || this.left) return false;
    const { phase, ball } = this.root.dataset;
    if (!this.clock.tick(dt, phase, ball)) return true;
    hold();
    this.ask();
    return false;
  }

  /** Back to the snow, with what was made here; the game calls it once its page is kept. */
  leave(): void {
    if (this.left) return;
    this.left = true;
    this.panel?.remove();
    this.tell({ source: "zhaixing", type: "home", made: Number(this.root.dataset.score ?? 0) || 0 });
  }

  dispose(): void {
    window.clearTimeout(this.focus);
    this.off.abort();
    this.panel?.remove();
  }

  private tell(message: DoorMessage): void {
    window.parent.postMessage(message, location.origin);
  }

  private ask(): void {
    const { text } = this;
    const made = Number(this.root.dataset.score ?? 0) || 0;
    const panel = document.createElement("section");
    panel.className = "zx-results zx-snow";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", text.title);
    const sheet = document.createElement("div");
    sheet.className = "zx-results-sheet";
    const title = document.createElement("h2");
    title.className = "zx-results-title";
    title.textContent = text.title;
    const line = document.createElement("p");
    line.className = "zx-results-made";
    line.textContent = made > 0 ? text.made.replace("{n}", String(made)) : text.none;
    const row = document.createElement("div");
    row.className = "zx-results-choices";
    const button = (label: string, call: () => void): HTMLButtonElement => {
      const one = document.createElement("button");
      one.type = "button";
      one.className = "zx-book-button";
      one.textContent = label;
      one.addEventListener("click", call);
      return one;
    };
    const shut = (): void => {
      window.clearTimeout(this.focus);
      panel.remove();
      this.panel = null;
    };
    const back = button(text.back, () => {
      shut();
      if (this.link) this.link.click();
      else this.leave();
    });
    back.dataset.back = "";
    const stay = button(text.stay, shut);
    stay.dataset.stay = "";
    row.append(back, stay);
    sheet.append(title, line, row);
    panel.append(sheet);
    // Keys on the question are not play
    panel.addEventListener("keydown", (event) => event.stopPropagation());
    this.root.append(panel);
    this.panel = panel;
    // Not at once: a key meant for the throw would answer for the visitor
    this.focus = window.setTimeout(() => back.focus(), FOCUS);
  }
}

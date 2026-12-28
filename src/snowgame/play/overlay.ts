/**
 * What lies over the mountain and waits for an answer: how it is played, and the book of moves. One at a
 * time; the ride stands still meanwhile and goes on from the same spot.
 */
import type { Skill } from "../sim/skills";
import type { SnowGame } from "./game";

export type Over = "help" | "book";

const DIALOG: Record<Over, string> = { help: "[data-helping]", book: "[data-leafing]" };
/** What gets the keyboard first */
const FIRST: Record<Over, string> = { help: "[data-understood]", book: "[data-shut]" };
/** Milliseconds in which a second press clears everything */
const SURE = 4000;

export class Overlay {
  on: Over | null = null;
  /** The ride was stopped for this, and goes on after it */
  private rode = false;
  private opener: HTMLElement | null = null;
  private unsure = 0;

  constructor(
    private readonly root: HTMLElement,
    private readonly game: SnowGame,
  ) {
    const click = (what: string, call: (button: HTMLElement) => void): void =>
      root.querySelectorAll<HTMLElement>(what).forEach((b) => b.addEventListener("click", () => call(b)));
    click("[data-shut]", () => this.close());
    click("[data-drill]", (b) => {
      this.hide();
      this.game.practise(b.dataset.drill as Skill);
    });
    click("[data-over-again]", (b) => this.startOver(b));
    const leafing = this.dialog("book");
    leafing.addEventListener("click", (e) => e.target === leafing && this.close());
  }

  private dialog(what: Over): HTMLElement {
    const found = this.root.querySelector<HTMLElement>(DIALOG[what]);
    if (!found) throw new Error(`the page has no ${DIALOG[what]}`);
    return found;
  }

  /** `by`: the button that opened it, which has the keyboard again afterwards */
  open(what: Over, by: HTMLElement | null = null): void {
    if (this.on) return;
    const { game } = this;
    this.rode = game.phase !== "paused";
    game.pause();
    if (!["paused", "ready", "drawn"].includes(game.phase)) return;
    this.rode &&= game.phase === "paused";
    this.show(what);
    this.opener = by;
  }

  private show(what: Over): void {
    this.on = what;
    this.game.hands.away = true;
    this.root.dataset.over = what;
    this.root.classList.toggle("asking", what === "help");
    const dialog = this.dialog(what);
    for (const other of this.root.children) if (other instanceof HTMLElement) other.inert = other !== dialog;
    const list = dialog.querySelector(".tiers");
    if (list) list.scrollTop = 0;
    dialog.querySelector<HTMLElement>(FIRST[what])?.focus({ preventScroll: true });
  }

  private hide(): void {
    this.on = null;
    this.game.hands.away = false;
    delete this.root.dataset.over;
    this.root.classList.remove("asking");
    for (const other of this.root.children) if (other instanceof HTMLElement) other.inert = false;
    this.root.querySelector("[data-over-again]")?.classList.remove("unsure");
  }

  close(): void {
    if (!this.on) return;
    this.hide();
    if (this.rode) this.game.resume();
    // On the way the keys belong to the ride again
    if (this.rode) (document.activeElement as HTMLElement | null)?.blur();
    else this.opener?.focus({ preventScroll: true });
  }

  private startOver(button: HTMLElement): void {
    window.clearTimeout(this.unsure);
    if (!button.classList.contains("unsure")) {
      button.classList.add("unsure");
      this.unsure = window.setTimeout(() => button.classList.remove("unsure"), SURE);
      return;
    }
    button.classList.remove("unsure");
    this.game.startOver();
  }
}

/**
 * What lies over the mountain and waits for an answer: the keys, the book of moves, the offer of a
 * move whose key is still locked. One at a time; the ride stands still meanwhile and goes on from
 * the same spot.
 */
import { SKILLS } from "../sim/skills";
import type { Skill } from "../sim/skills";
import type { SnowGame } from "./game";

export type Over = "help" | "book" | "offer";

const DIALOG: Record<Over, string> = {
  help: "[data-helping]",
  book: "[data-leafing]",
  offer: "[data-offer]",
};
/** What gets the keyboard first; the next one if that is out of use */
const FIRST: Record<Over, readonly string[]> = {
  help: ["[data-understood]"],
  book: ["[data-have-all]:not([disabled])", "[data-shut]"],
  offer: ["[data-now]"],
};
/** Milliseconds before the offer takes the keyboard */
const REFLEX = 700;
/** Milliseconds in which a second press clears everything */
const SURE = 4000;

export class Overlay {
  on: Over | null = null;
  /** The ride was stopped for this, and goes on after it */
  private rode = false;
  private skill: Skill | null = null;
  /** The move taken last while this was open */
  private taken: Skill | null = null;
  private opener: HTMLElement | null = null;
  private unsure = 0;
  private reflex = 0;

  constructor(
    private readonly root: HTMLElement,
    private readonly game: SnowGame,
    /** Says how a move is used */
    private readonly tell: (skill: Skill) => void,
  ) {
    const click = (what: string, call: (button: HTMLElement) => void): void =>
      root.querySelectorAll<HTMLElement>(what).forEach((b) => b.addEventListener("click", () => call(b)));
    click("[data-shut]", () => this.close());
    click("[data-have]", (b) => this.take(b.dataset.have as Skill));
    click("[data-have-all]", () => {
      this.game.own(...SKILLS);
      this.taken = null;
      this.focus("[data-leafing] [data-shut]");
    });
    click("[data-drill]", (b) => this.practise(b.dataset.drill as Skill));
    click("[data-over-again]", (b) => this.startOver(b));
    click("[data-now]", () => {
      if (this.skill) this.take(this.skill);
      this.close();
    });
    click("[data-first]", () => this.skill && this.practise(this.skill, true));
    const leafing = this.dialog("book");
    leafing.addEventListener("click", (e) => e.target === leafing && this.close());
  }

  private dialog(what: Over): HTMLElement {
    const found = this.root.querySelector<HTMLElement>(DIALOG[what]);
    if (!found) throw new Error(`the page has no ${DIALOG[what]}`);
    return found;
  }

  private focus(what: string): void {
    this.root.querySelector<HTMLElement>(what)?.focus({ preventScroll: true });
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
    if (what === "book") game.found();
  }

  /** The key of a move was pressed that is not the player's yet; the ride has stopped for it */
  offer(skill: Skill): void {
    this.skill = skill;
    this.root.querySelectorAll<HTMLElement>("[data-about]").forEach((about) => {
      about.hidden = about.dataset.about !== skill;
    });
    this.rode = true;
    this.opener = null;
    this.show("offer");
    // A key pressed for the ride that is still under way is no answer
    this.reflex = window.setTimeout(() => this.on === "offer" && this.first("offer"), REFLEX);
  }

  private show(what: Over): void {
    this.on = what;
    this.taken = null;
    this.game.hands.away = true;
    this.root.dataset.over = what;
    this.root.classList.toggle("asking", what === "help");
    const dialog = this.dialog(what);
    for (const other of this.root.children) if (other instanceof HTMLElement) other.inert = other !== dialog;
    const list = dialog.querySelector(".tiers");
    if (list) list.scrollTop = 0;
    if (what === "offer") (document.activeElement as HTMLElement | null)?.blur();
    else this.first(what);
  }

  private first(what: Over): void {
    const dialog = this.dialog(what);
    const first = FIRST[what].map((one) => dialog.querySelector<HTMLElement>(one)).find(Boolean);
    first?.focus({ preventScroll: true });
  }

  private hide(): void {
    window.clearTimeout(this.reflex);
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
    if (this.taken) this.tell(this.taken);
    // On the way the keys belong to the ride again
    if (this.rode) (document.activeElement as HTMLElement | null)?.blur();
    else this.opener?.focus({ preventScroll: true });
  }

  private take(skill: Skill): void {
    this.game.own(skill);
    this.taken = skill;
    if (this.on === "book") this.focus(`[data-drill="${skill}"]`);
  }

  private practise(skill: Skill, between = false): void {
    this.hide();
    this.game.practise(skill, between);
  }

  private startOver(button: HTMLElement): void {
    window.clearTimeout(this.unsure);
    if (!button.classList.contains("unsure")) {
      button.classList.add("unsure");
      this.unsure = window.setTimeout(() => button.classList.remove("unsure"), SURE);
      return;
    }
    button.classList.remove("unsure");
    this.taken = null;
    this.game.startOver();
  }
}

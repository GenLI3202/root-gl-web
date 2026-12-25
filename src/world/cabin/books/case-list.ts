/**
 * The case one stands before, for the page: every book a button that lies over its spine on the
 * picture, in a list that a screen reader reads out, with the case's name, a way back and the link to
 * the plain page over it. What the buttons lie on is drawn by the scene.
 */
import { make } from "./card";
import type { CaseId, StudyLibrary } from "./library";
import type { Volume } from "./shelve";

/** A press that moves less than so many points is a press, and else the case is moved along */
const SLOP = 7;

/** Where a spine is on the stage, in points */
export interface Spot {
  left: number;
  top: number;
  wide: number;
  high: number;
}

export interface CaseEvents {
  onPress(index: number): void;
  /** The book under the pointer or with the focus; null when there is none */
  onChoose(index: number | null): void;
  onDrag(dx: number, dy: number): void;
  onBack(): void;
}

export class CaseList {
  readonly root: HTMLElement;
  private readonly list: HTMLUListElement;
  private readonly name: HTMLElement;
  private readonly spines = new Map<number, HTMLButtonElement>();
  private readonly spots = new Map<number, Spot>();
  private pointed: number | null = null;
  private focused: number | null = null;
  private told: number | null = null;
  private dragged = false;
  private hushed = false;

  constructor(private readonly library: StudyLibrary, id: CaseId, volumes: readonly Volume[], private readonly events: CaseEvents) {
    const { label, count } = library.cases[id];
    const title = make("h2", "", label, make("small", "", count));
    title.id = "study-case-title";
    const plain = make("a", "case-plain", library.words.plain);
    plain.href = library.page;
    const back = make("button", "case-back", library.words.stepBack);
    back.type = "button";
    back.addEventListener("click", () => events.onBack());
    this.list = make("ul", "case-spines");
    this.list.setAttribute("role", "list");
    this.list.setAttribute("aria-labelledby", title.id);
    for (const { index } of volumes) this.list.append(make("li", "", this.spineOf(index)));
    this.name = make("div", "case-name");
    this.name.hidden = true;
    this.name.setAttribute("aria-hidden", "true");
    this.root = make("div", "study-case", make("div", "case-bar", title, plain, back), this.list, this.name);
    this.root.setAttribute("role", "group");
    this.root.setAttribute("aria-labelledby", title.id);
    this.drags();
  }

  private spineOf(index: number): HTMLButtonElement {
    const { title, author } = this.library.books[index];
    const button = make("button", "case-spine");
    button.type = "button";
    button.dataset.book = this.library.books[index].id;
    button.setAttribute("aria-label", `${title}, ${author}`);
    button.tabIndex = this.spines.size === 0 ? 0 : -1;
    button.addEventListener("click", () => {
      if (!this.dragged) this.events.onPress(index);
    });
    button.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse") this.point(index);
    });
    button.addEventListener("pointerleave", () => this.point(null));
    button.addEventListener("focus", () => {
      this.focused = index;
      for (const [other, one] of this.spines) one.tabIndex = other === index ? 0 : -1;
      this.tell();
    });
    button.addEventListener("blur", () => {
      this.focused = null;
      this.tell();
    });
    this.spines.set(index, button);
    return button;
  }

  private point(index: number | null): void {
    this.pointed = index;
    this.tell();
  }

  /** The one the pointer is on, or else the one the keyboard is at */
  get chosen(): number | null {
    return this.pointed ?? (this.byKeys ? this.focused : null);
  }

  private get byKeys(): boolean {
    return this.focused !== null && (this.spines.get(this.focused)?.matches(":focus-visible") ?? false);
  }

  private tell(): void {
    if (this.chosen === this.told) return;
    this.told = this.chosen;
    this.events.onChoose(this.told);
    this.label();
  }

  /** The keyboard goes to a book */
  focus(index: number): void {
    this.spines.get(index)?.focus({ preventScroll: true });
    this.tell();
  }

  get focusedBook(): number | null {
    return this.focused;
  }

  /** Nothing is named while a book is out before the eye */
  quiet(on: boolean): void {
    this.hushed = on;
    this.root.toggleAttribute("data-quiet", on);
    this.label();
  }

  /** Where the spines are on the stage now; `wide` when not all of the case is on it */
  place(spots: ReadonlyMap<number, Spot>, wide: boolean): void {
    this.list.toggleAttribute("data-wide", wide);
    for (const [index, spot] of spots) {
      const before = this.spots.get(index);
      if (before && Math.abs(before.left - spot.left) + Math.abs(before.top - spot.top) +
        Math.abs(before.wide - spot.wide) + Math.abs(before.high - spot.high) < 0.2) continue;
      this.spots.set(index, spot);
      const button = this.spines.get(index);
      if (!button) continue;
      button.style.transform = `translate(${spot.left.toFixed(1)}px, ${spot.top.toFixed(1)}px)`;
      button.style.width = `${spot.wide.toFixed(1)}px`;
      button.style.height = `${spot.high.toFixed(1)}px`;
    }
    this.label();
  }

  private label(): void {
    const index = this.chosen;
    const spot = index === null || this.hushed ? undefined : this.spots.get(index);
    this.name.hidden = !spot;
    if (index === null || !spot) return;
    const { title, author } = this.library.books[index];
    if (this.name.dataset.of !== String(index)) {
      this.name.dataset.of = String(index);
      this.name.replaceChildren(title, make("small", "", author));
    }
    this.name.toggleAttribute("data-ring", this.pointed === null);
    const [w, h, within] = [this.name.offsetWidth, this.name.offsetHeight, this.root.clientWidth || innerWidth];
    const x = Math.min(within - w - 12, Math.max(12, spot.left + spot.wide / 2 - w / 2));
    // Over the head of the book, or under its foot where the bar is
    const over = spot.top - h - 10;
    this.name.style.transform = `translate(${x.toFixed(1)}px, ${(over > 64 ? over : spot.top + spot.high + 10).toFixed(1)}px)`;
  }

  private drags(): void {
    let from: { x: number; y: number; id: number } | null = null;
    const { list, events } = this;
    list.addEventListener("pointerdown", (event) => {
      this.dragged = false;
      if (event.button === 0 && !from) from = { x: event.clientX, y: event.clientY, id: event.pointerId };
    });
    list.addEventListener("pointermove", (event) => {
      if (!from || from.id !== event.pointerId) return;
      const [dx, dy] = [event.clientX - from.x, event.clientY - from.y];
      if (!this.dragged) {
        if (Math.hypot(dx, dy) < SLOP) return;
        this.dragged = true;
        this.point(null);
        list.setPointerCapture(event.pointerId);
      }
      from = { ...from, x: event.clientX, y: event.clientY };
      events.onDrag(dx, dy);
    });
    const end = (event: PointerEvent): void => {
      if (from?.id === event.pointerId) from = null;
    };
    list.addEventListener("pointerup", end);
    list.addEventListener("pointercancel", end);
    // Beside the books, with a press that is no drag: a step back
    list.addEventListener("click", (event) => {
      if (event.target === list && !this.dragged) events.onBack();
    });
  }
}

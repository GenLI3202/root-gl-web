/**
 * The page of the round and the pages before it, shown over the game: leaf through them, save
 * one as an image, or close the round and start a new page. All of it DOM.
 */
import type { GameStrings } from "../i18n";

export interface BookPage {
  image: Blob;
  /** "No. 3 · 10 Dec 2026" */
  label: string;
  /** Name the image is saved under. */
  filename: string;
  /** True for the page of the round still being played. */
  current: boolean;
}

/** A card as the book lists it. */
export interface BookCard {
  seal: string;
  name: string;
  how: string;
  made: boolean;
}

export interface BookHandlers {
  /** The visitor goes back to the game. */
  close(): void;
  /** The visitor closes the round: the page is kept and a new one begins. */
  finish(): void;
}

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

export class Book {
  /** True while the book is on screen; the game stands still then. */
  open = false;
  private readonly root: HTMLElement;
  private readonly image: HTMLImageElement;
  private readonly empty: HTMLElement;
  private readonly where: HTMLElement;
  private readonly older: HTMLButtonElement;
  private readonly newer: HTMLButtonElement;
  private readonly save: HTMLAnchorElement;
  private readonly fresh: HTMLButtonElement;
  private readonly back: HTMLButtonElement;
  private readonly cards: HTMLDetailsElement;
  private readonly cardsTitle: HTMLElement;
  private readonly cardList: HTMLOListElement;
  private pages: BookPage[] = [];
  private urls: string[] = [];
  private at = 0;
  private readonly onKey = (event: KeyboardEvent): void => this.key(event);

  constructor(host: HTMLElement, text: GameStrings, private readonly handlers: BookHandlers) {
    this.root = el("div", "zx-book", host);
    this.root.hidden = true;
    this.root.setAttribute("role", "dialog");
    this.root.setAttribute("aria-modal", "true");
    this.root.setAttribute("aria-label", text.page);
    const sheet = el("div", "zx-book-sheet", this.root);
    this.image = el("img", "zx-book-page", sheet);
    this.image.alt = "";
    this.empty = el("p", "zx-book-empty", sheet, text.pageEmpty);
    const bar = el("div", "zx-book-bar", this.root);
    this.older = el("button", "zx-book-button zx-book-turn", bar, "‹");
    this.older.type = "button";
    this.older.setAttribute("aria-label", text.pageOlder);
    this.where = el("span", "zx-book-where", bar);
    this.where.setAttribute("aria-live", "polite");
    this.newer = el("button", "zx-book-button zx-book-turn", bar, "›");
    this.newer.type = "button";
    this.newer.setAttribute("aria-label", text.pageNewer);
    this.save = el("a", "zx-book-button", bar, text.pageSave);
    this.fresh = el("button", "zx-book-button", bar, text.pageNew);
    this.fresh.type = "button";
    this.back = el("button", "zx-book-button zx-book-back", bar, text.pageBack);
    this.back.type = "button";
    // The cards, folded away until asked for
    this.cards = el("details", "zx-book-cards", this.root);
    this.cardsTitle = el("summary", "zx-book-cards-title", this.cards);
    this.cardList = el("ol", "zx-book-cards-list", this.cards);
    el("p", "zx-book-note", this.root, text.pageKept);

    this.older.addEventListener("click", () => this.turn(-1));
    this.newer.addEventListener("click", () => this.turn(1));
    this.fresh.addEventListener("click", () => this.handlers.finish());
    this.back.addEventListener("click", () => this.handlers.close());
    // Where the book scrolls, the list opens below the edge of the screen: bring it up
    this.cards.addEventListener("toggle", () => {
      if (this.cards.open) this.cards.scrollIntoView({ block: "nearest" });
    });
  }

  /** Shows `pages`, oldest first, opened at the newest. */
  /** Lists the cards under `title`, those made with their seal in red. */
  setCards(cards: readonly BookCard[], title: string): void {
    this.cardsTitle.textContent = title;
    this.cardList.replaceChildren();
    for (const card of cards) {
      const item = el("li", card.made ? "is-made" : "", this.cardList);
      el("span", "zx-book-card-seal", item, card.seal);
      el("strong", "zx-book-card-name", item, card.name);
      el("span", "zx-book-card-how", item, card.how);
    }
  }

  show(pages: BookPage[]): void {
    this.release();
    this.pages = pages;
    this.urls = pages.map((page) => URL.createObjectURL(page.image));
    this.at = Math.max(0, pages.length - 1);
    if (!this.open) {
      this.open = true;
      this.root.hidden = false;
      window.addEventListener("keydown", this.onKey, true);
    }
    this.draw();
    // From the top, where the page is: on a small screen the way back lies below it
    this.root.scrollTop = 0;
    this.back.focus({ preventScroll: true });
  }

  hide(): void {
    if (!this.open) return;
    this.open = false;
    this.root.hidden = true;
    window.removeEventListener("keydown", this.onKey, true);
    this.release();
  }

  dispose(): void {
    this.hide();
    this.root.remove();
  }

  private turn(by: number): void {
    const next = Math.min(this.pages.length - 1, Math.max(0, this.at + by));
    if (next === this.at) return;
    this.at = next;
    this.draw();
  }

  private draw(): void {
    const page = this.pages[this.at];
    this.image.hidden = !page;
    this.empty.hidden = Boolean(page);
    this.save.hidden = !page;
    this.fresh.hidden = !page?.current;
    this.older.disabled = this.at <= 0;
    this.newer.disabled = this.at >= this.pages.length - 1;
    this.where.textContent = page ? `${page.label} · ${this.at + 1} / ${this.pages.length}` : "";
    if (!page) return;
    this.image.src = this.urls[this.at];
    this.image.alt = page.label;
    this.save.href = this.urls[this.at];
    this.save.download = page.filename;
  }

  /** Keys while the book is open: none of them reach the game. */
  private key(event: KeyboardEvent): void {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    event.stopPropagation();
    if (event.code === "Escape" || event.code === "KeyG") {
      event.preventDefault();
      this.handlers.close();
    } else if (event.code === "ArrowLeft") {
      this.turn(-1);
    } else if (event.code === "ArrowRight") {
      this.turn(1);
    } else if (event.code === "Tab") {
      // Focus stays among the buttons of the book and the title of its cards
      const stops = [this.older, this.newer, this.save, this.fresh, this.back, this.cardsTitle].filter(
        (node) => !node.hidden && !(node instanceof HTMLButtonElement && node.disabled),
      );
      const here = stops.indexOf(document.activeElement as HTMLElement);
      const next = stops[(here + (event.shiftKey ? -1 : 1) + stops.length) % stops.length];
      event.preventDefault();
      next?.focus();
    }
  }

  private release(): void {
    for (const url of this.urls) URL.revokeObjectURL(url);
    this.urls = [];
  }
}

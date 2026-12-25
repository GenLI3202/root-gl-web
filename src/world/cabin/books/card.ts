/**
 * The open book as a dialog of the page: its card on paper, cut into leaves by the browser's own
 * columns, so that every word is real text. Two pages side by side where there is room, one on an
 * upright phone. The scene has brought the drawn book to the same place when this comes over it.
 */
import type { CaseId, StudyBook, StudyFigure, StudyWords } from "./library";

const CJK = /[\u3400-\u9fff]/;
/** From so wide on two pages lie side by side */
const TWO_PAGES = 700;
/** Points about the book: the row of buttons under it, air over it and beside it */
const UNDER = 68;
const OVER = 20;
const BESIDE = 20;
/** Height of a page to its width, and the largest it gets */
const TALL = 1.4;
const LARGEST = { two: 470, one: 420 } as const;
/** Points by which the boards of the cover stand out about the leaves */
export const RIM = 7;
/** Points of a page's bare margin on a large and on a small one */
const MARGIN = { large: 34, small: 20 } as const;
const LEAF_MS = 420;
/** A finger that goes so far to the side takes the neighbour */
const SWIPE = 56;

/** The ink drawings of the covers, as the reading page has them (`BookDialog.astro`) */
const MOTIF: Record<CaseId, "plum" | "mountains" | "planet"> = {
  literature: "plum", ideas: "plum", polecon: "mountains", wuxia: "mountains", scifi: "planet",
};
const WASH =
  '<path class="wash" d="M0 132c14-12 26-18 38-10 10-14 24-20 36-8 12-8 26-6 46 6v40H0z"/>' +
  '<path class="wash" d="M0 148c18-10 30-12 44-4 14-8 30-8 50 2l26 14H0z"/>';
const DRAWN = {
  plum:
    '<path class="ink" d="M2 22c14 4 22 14 26 30 3 12 8 22 18 30"/>' +
    '<path class="thin" d="M14 26c6-6 12-6 18-12M26 46c-8 2-12 8-16 12"/>' +
    '<g class="blossom"><circle cx="46" cy="82" r="3.4"/><circle cx="32" cy="14" r="3.2"/>' +
    '<circle cx="10" cy="58" r="3"/><circle cx="30" cy="62" r="3.4"/><circle cx="20" cy="30" r="2.4"/></g>',
  mountains:
    '<path class="wash" d="M0 120c10-14 18-26 28-22 6-16 16-30 28-18 8-8 18-4 24 6 12 14 26 24 40 28v60H0z"/>' +
    '<path class="thin" d="M28 98c6-16 16-30 28-18M86 112l10 0l-2 2h-6z"/>',
  planet:
    '<circle class="moon" cx="32" cy="92" r="14"/>' +
    '<ellipse class="thin" cx="32" cy="92" rx="24" ry="6" transform="rotate(-18 32 92)"/>' +
    '<circle cx="22" cy="30" r="1.2"/><circle cx="12" cy="58" r="1"/><circle cx="44" cy="44" r="1.1"/>',
} as const;

export function make<K extends keyof HTMLElementTagNameMap>(
  tag: K, name = "", ...inside: (Node | string | null | undefined | false)[]
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  if (name) element.className = name;
  element.append(...inside.filter((one): one is Node | string => Boolean(one)));
  return element;
}

/** Text with the language it is in, so that it is read out and set as such */
const spoken = <T extends HTMLElement>(element: T, text: string): T => {
  if (CJK.test(text)) element.lang = "zh";
  return element;
};

export interface Spread {
  /** Page of the book, in points of the stage: left edge, top, and size of one page */
  left: number;
  top: number;
  page: number;
  high: number;
  /** Two pages, or one with the back of the book at its left edge */
  two: boolean;
}

export function spreadOn(wide: number, high: number): Spread {
  const two = wide >= TWO_PAGES;
  const tall = high - UNDER - OVER;
  const most = Math.min(two ? LARGEST.two : LARGEST.one, (wide - 2 * BESIDE) / (two ? 2 : 1));
  // On a low screen the pages are broader than a book's, or nothing would stand on them
  const page = Math.round(Math.min(most, Math.max(tall / TALL, two ? 330 : 0)));
  const height = Math.round(Math.min(tall, page * (two ? TALL : 1.62)));
  const left = Math.round((wide - page * (two ? 2 : 1)) / 2);
  return { left, top: Math.round(OVER + (tall - height) / 2), page, high: height, two };
}

export interface CardEvents {
  onPutBack(): void;
  onBeside(step: 1 | -1): void;
  onLeaf(): void;
}

export class Card {
  readonly root: HTMLElement;
  private readonly leaves: HTMLElement;
  private readonly glass: HTMLElement;
  private readonly flow: HTMLElement;
  private readonly folio: HTMLElement;
  private readonly back: HTMLButtonElement;
  private readonly on: HTMLButtonElement;
  private readonly sides: Record<-1 | 1, HTMLButtonElement>;
  private spread: Spread = { left: 0, top: 0, page: 300, high: 420, two: true };
  private leaf = 0;
  private count = 1;
  private turning = 0;
  /** Whether it lies open before the visitor */
  shown = false;

  constructor(private readonly words: StudyWords, private readonly events: CardEvents, private readonly flies: boolean) {
    const button = (name: string, label: string, act: () => void): HTMLButtonElement => {
      const element = make("button", name);
      element.type = "button";
      element.addEventListener("click", act);
      if (label) element.setAttribute("aria-label", label);
      return element;
    };
    const arrow = (way: 1 | -1): string =>
      `<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="${way > 0 ? "M6 3 L11 8 L6 13" : "M10 3 L5 8 L10 13"}"/></svg>`;
    this.flow = make("div", "book-flow");
    this.glass = make("div", "book-glass", this.flow);
    this.back = button("book-leaf", words.leafBack, () => this.turnLeaf(-1));
    this.on = button("book-leaf", words.leafOn, () => this.turnLeaf(1));
    this.back.innerHTML = arrow(-1);
    this.on.innerHTML = arrow(1);
    this.folio = make("div", "book-folio", this.back, make("span", "book-count"), this.on);
    this.leaves = make("div", "book-leaves", this.glass, this.folio);
    this.sides = {
      [-1]: button("book-side", words.before, () => events.onBeside(-1)),
      1: button("book-side", words.after, () => events.onBeside(1)),
    } as Record<-1 | 1, HTMLButtonElement>;
    this.sides[-1].innerHTML = arrow(-1);
    this.sides[1].innerHTML = arrow(1);
    const put = button("book-put", "", () => events.onPutBack());
    put.textContent = words.putBack;
    const tools = make("div", "book-tools", this.sides[-1], put, this.sides[1]);
    this.root = make("div", "study-book", this.leaves, tools);
    this.root.setAttribute("role", "dialog");
    this.root.setAttribute("aria-modal", "true");
    this.root.setAttribute("aria-labelledby", "study-book-title");
    this.root.inert = true;
    this.root.hidden = true;
    this.root.addEventListener("click", (event) => {
      if (event.target === this.root) events.onPutBack();
    });
    this.swipes();
    // Whatever is tabbed to is brought on to the open pages
    this.flow.addEventListener("focusin", (event) => {
      if (event.target instanceof HTMLElement) this.leafTo(this.leafOf(event.target));
    });
    this.glass.addEventListener("scroll", () => {
      this.glass.scrollLeft = 0;
      this.glass.scrollTop = 0;
    });
  }

  /** Lay a book's card out, not to be seen yet */
  fill(book: StudyBook, cloth: string, neighbours: { before: boolean; after: boolean }): void {
    this.root.style.setProperty("--cloth", cloth);
    this.flow.replaceChildren(...this.pagesOf(book));
    this.sides[-1].disabled = !neighbours.before;
    this.sides[1].disabled = !neighbours.after;
    this.stopTurning();
    this.leaf = 0;
    this.root.hidden = false;
    this.lay();
  }

  /** Drawn once before anybody can see it, so that its letters and its paper are there for the first book */
  warm(on: boolean): void {
    this.root.toggleAttribute("data-warm", on);
  }

  /** Sizes for the stage as it is now */
  resize(wide: number, high: number): Spread {
    this.spread = spreadOn(wide, high);
    this.lay();
    return this.spread;
  }

  show(on: boolean): void {
    if (on === this.shown) return;
    this.shown = on;
    this.root.inert = !on;
    this.root.toggleAttribute("data-shown", on);
    if (on) this.flow.querySelector<HTMLElement>("#study-book-title")?.focus({ preventScroll: true });
  }

  /** It is back in its row: nothing of it stays on the page */
  clear(): void {
    this.root.hidden = true;
    this.flow.replaceChildren();
  }

  /** One leaf on or back; false when there is none */
  turnLeaf(step: 1 | -1): boolean {
    const next = this.leaf + step;
    if (next < 0 || next >= this.count) return false;
    this.stopTurning();
    if (this.flies) this.fly(step, next);
    else this.leafTo(next);
    this.events.onLeaf();
    return true;
  }

  private get step(): number {
    return this.spread.page * (this.spread.two ? 2 : 1);
  }

  private lay(): void {
    const { left, top, page, high, two } = this.spread;
    const margin = page > 330 && high > 400 ? MARGIN.large : MARGIN.small;
    const { style } = this.root;
    for (const [name, value] of Object.entries({ left, top, page, high, margin, rim: RIM })) style.setProperty(`--${name}`, `${value}px`);
    this.root.toggleAttribute("data-two", two);
    this.count = 1;
    if (this.root.hidden) return;
    const from = this.flow.getBoundingClientRect().left;
    const ends = [...this.flow.children].flatMap((part) => [...part.getClientRects()].map(({ right }) => right - from));
    const pages = Math.ceil((Math.max(1, ...ends) + margin - 4) / page);
    this.count = Math.max(1, Math.ceil(pages / (two ? 2 : 1)));
    this.leafTo(Math.min(this.leaf, this.count - 1));
  }

  private leafOf(element: HTMLElement): number {
    const from = element.getBoundingClientRect().left - this.flow.getBoundingClientRect().left;
    return Math.min(this.count - 1, Math.max(0, Math.floor((from + 2) / this.step)));
  }

  private leafTo(leaf: number): void {
    this.leaf = leaf;
    this.flow.style.transform = `translateX(${-leaf * this.step}px)`;
    this.folio.hidden = this.count < 2;
    this.back.disabled = leaf === 0;
    this.on.disabled = leaf === this.count - 1;
    const count = this.folio.querySelector(".book-count");
    if (count) count.textContent = `${leaf + 1} / ${this.count}`;
  }

  /** The paper itself goes over: copies of the pages that are on it, taken away once it lies */
  private fly(step: 1 | -1, next: number): void {
    const { page, two } = this.spread;
    const before = this.leaf;
    /** One page of the spread `leaf` as it stands, for a side of the leaf that turns */
    const copy = (leaf: number, right: boolean, name: string): HTMLElement => {
      const text = this.flow.cloneNode(true) as HTMLElement;
      text.querySelectorAll("[id]").forEach((element) => element.removeAttribute("id"));
      text.style.transform = `translateX(${-leaf * this.step - (two && right ? page : 0)}px)`;
      return make("div", `book-copy ${name}`, text);
    };
    this.leafTo(next);
    const sheet = make("div", "book-turning");
    if (two) {
      // Under the leaf the page it leaves lies bare already, and the one it comes down on still shows the old
      sheet.append(
        copy(before, step < 0, step > 0 ? "lies-left" : "lies-right"),
        make("div", `book-sheet ${step > 0 ? "goes-on" : "goes-back"}`,
          copy(step > 0 ? before : next, true, "front"), copy(step > 0 ? next : before, false, "rear"))
      );
    } else {
      sheet.append(make("div", `book-sheet ${step > 0 ? "goes-on" : "goes-back"}`,
        copy(step > 0 ? before : next, false, "front"), make("div", "book-copy rear")));
    }
    sheet.setAttribute("aria-hidden", "true");
    sheet.inert = true;
    this.leaves.append(sheet);
    this.turning = window.setTimeout(() => this.stopTurning(), LEAF_MS);
  }

  private stopTurning(): void {
    window.clearTimeout(this.turning);
    this.leaves.querySelector(".book-turning")?.remove();
  }

  private swipes(): void {
    let from: { x: number; y: number; id: number } | null = null;
    this.root.addEventListener("pointerdown", (event) => {
      from = event.pointerType === "mouse" ? null : { x: event.clientX, y: event.clientY, id: event.pointerId };
    });
    this.root.addEventListener("pointerup", (event) => {
      if (!from || from.id !== event.pointerId) return;
      const [dx, dy] = [event.clientX - from.x, event.clientY - from.y];
      from = null;
      // Whoever has marked words with the finger did not swipe
      if (Math.abs(dx) < SWIPE || Math.abs(dx) < Math.abs(dy) * 1.6 || !getSelection()?.isCollapsed) return;
      this.events.onBeside(dx < 0 ? 1 : -1);
    });
    this.root.addEventListener("pointercancel", () => (from = null));
  }

  private pagesOf(book: StudyBook): HTMLElement[] {
    const { words } = this;
    const art = document.createElement("div");
    art.innerHTML = `<svg viewBox="0 0 120 160" preserveAspectRatio="xMidYMax slice">${WASH}${DRAWN[MOTIF[book.case]]}</svg>`;
    const cover = make("div", "book-cover", art.firstElementChild, spoken(make("span", "", book.cover), book.cover));
    cover.setAttribute("aria-hidden", "true");
    cover.toggleAttribute("data-latin", !CJK.test(book.cover));

    const title = spoken(make("h2", "book-title", book.title), book.title);
    title.id = "study-book-title";
    title.tabIndex = -1;
    const { facts, epigraph } = book;
    const link = book.link ? make("a", "book-link", `${words.openIn} ↗`) : null;
    if (link && book.link) {
      link.href = book.link;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
    const meter = facts && make("div", "book-meter", make("span"));
    if (meter && facts) {
      meter.setAttribute("aria-hidden", "true");
      (meter.firstElementChild as HTMLElement).style.width = `${facts.progress}%`;
    }
    const head = make("header", "book-head",
      title,
      book.altTitle && spoken(make("p", "book-alt", book.altTitle), book.altTitle),
      book.fullTitle && spoken(make("p", "book-full", book.fullTitle), book.fullTitle),
      make("p", "book-author", book.author),
      book.recent && make("p", "book-recent", words.recent));
    const read = facts && make("div", "book-facts",
      make("p", "book-lead", make("span", "", facts.hours), make("span", "", facts.status)),
      meter,
      make("p", "book-small", make("span", "", facts.opened), facts.marks && make("span", "", facts.marks)));
    const about = book.about ? make("p", "book-about", book.about) : null;
    const notes = book.notes && make("section", "book-notes",
      make("h3", "", words.notes), ...book.notes.map((text) => make("p", "", text)));
    const kept = epigraph && make("figure", "book-kept",
      make("h3", "", words.keepLine),
      spoken(make("blockquote", "", epigraph.text), epigraph.text),
      make("figcaption", "", spoken(make("span", "", `— ${epigraph.source}`), epigraph.source), make("em", "", epigraph.translation)));
    const figures = book.characters?.length
      ? make("section", "book-figures", make("h3", "", words.characters), ...book.characters.map((one) => this.figure(one)))
      : null;
    // Nothing but a title and its dates: they stand where a title page has them
    head.toggleAttribute("data-alone", !(about || notes || kept || figures));
    // What was thought of it comes before the hours it took
    return [cover, head, notes, about, kept, read, figures, link].filter((one): one is HTMLElement => Boolean(one));
  }

  private figure({ name, nameEn, work, quote, translation, avatar, note }: StudyFigure): HTMLElement {
    const picture = make("img");
    picture.src = avatar;
    picture.alt = nameEn;
    [picture.width, picture.height] = [80, 100];
    return make("article", "book-figure",
      picture,
      make("div", "",
        make("h4", "", spoken(make("span", "", name), name), name !== nameEn && make("small", "", nameEn)),
        work && spoken(make("p", "book-work", work), work),
        spoken(make("blockquote", "", `「${quote}」`), quote),
        make("p", "book-meaning", translation),
        note && make("p", "book-own", make("small", "", this.words.myTake), note)));
  }
}

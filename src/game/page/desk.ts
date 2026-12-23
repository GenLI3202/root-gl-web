/**
 * Where the panels of a round are collected and made into its page: keeps the pictures of the
 * made shots, draws the page, shows the book, and keeps finished pages in the browser.
 */
import type { GameStrings } from "../i18n";
import { CARD_IDS, CARD_SEALS, type CardId } from "../play/cards";
import { cssOf, INK } from "../render/palette";
import { Book, type BookPage } from "./book";
import { composePage, type PageInk, type PagePanel } from "./compose";
import { choosePanels, FullPage, type PanelInfo } from "./layout";
import { PageStore, type StoredPage } from "./store";

export interface DeskHandlers {
  /** The book was closed: the game goes on. */
  closed(): void;
  /** The number of panels on the page of the round changed. */
  changed(count: number): void;
  /** The page of the round was kept: a new round begins. */
  kept(): void;
  /** The cards made here, and those made in the round. */
  cards(): { made: ReadonlyMap<CardId, number>; round: readonly CardId[] };
}

/** A page as a file: JPEG, a few hundred kilobytes where a PNG of the halftone dots is megabytes. */
function toBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
}

export class PageDesk {
  private readonly panels: PagePanel[] = [];
  private readonly book: Book;
  private readonly store = new PageStore();
  /** True from the moment the book is asked for until it is closed. */
  private showing = false;
  /** Knows whether the page has been shown for being full. */
  private readonly full = new FullPage();

  constructor(
    private readonly root: HTMLElement,
    private readonly text: GameStrings,
    private readonly locale: string,
    private readonly handlers: DeskHandlers,
  ) {
    this.book = new Book(root, text, {
      close: () => this.close(),
      finish: () => void this.finish(),
    });
  }

  /** True while the book is on screen or on its way there. */
  get open(): boolean {
    return this.showing;
  }

  /** Panels on the page of the round. */
  get count(): number {
    return choosePanels(this.panels).length;
  }

  /** True once, when the page has just taken its last panel: time to show it. */
  takeFull(): boolean {
    return this.full.take(this.count);
  }

  /** A shot went in: its picture joins the page. */
  add(image: HTMLCanvasElement, info: PanelInfo): void {
    this.panels.push({ ...info, image });
    this.handlers.changed(this.count);
  }

  /**
   * The basket of this picture was run back over by a rewind: it leaves the page of the round.
   * False when it is not there any more, because that page was kept and a new one begun.
   */
  remove(image: HTMLCanvasElement): boolean {
    const at = this.panels.findIndex((panel) => panel.image === image);
    if (at < 0) return false;
    this.panels.splice(at, 1);
    this.full.changed(this.count);
    this.handlers.changed(this.count);
    return true;
  }

  /** Opens the book at the page of the round, with the kept pages before it. */
  async show(): Promise<void> {
    this.showing = true;
    await this.store.open();
    const kept = await this.store.all();
    const pages = kept.map((page) => this.bookPage(page));
    if (this.panels.length > 0) {
      const number = (kept[kept.length - 1]?.id ?? 0) + 1;
      const image = await toBlob(this.draw(number, Date.now()));
      if (image) pages.push({ image, label: this.label(number, Date.now()), filename: this.filename(number), current: true });
    }
    // Closed again while the page was being drawn
    if (!this.showing) return;
    const { made } = this.handlers.cards();
    this.book.setCards(
      CARD_IDS.map((id) => ({
        seal: CARD_SEALS[id],
        name: this.text.cards[id][0],
        how: this.text.cards[id][1],
        made: made.has(id),
      })),
      this.text.cardsTitle.replace("{n}", String(made.size)).replace("{all}", String(CARD_IDS.length)),
    );
    this.book.show(pages);
  }

  /** Keeps the page of the round and starts a new one. Resolves once it is kept. */
  async keep(): Promise<void> {
    if (this.panels.length === 0) return;
    await this.store.open();
    const kept = await this.store.all();
    const now = Date.now();
    const image = await toBlob(this.draw((kept[kept.length - 1]?.id ?? 0) + 1, now));
    if (!image) return;
    await this.store.add(this.count, image, now);
    this.handlers.kept();
    this.panels.length = 0;
    this.full.changed(0);
    this.handlers.changed(0);
  }

  dispose(): void {
    this.book.dispose();
  }

  private close(): void {
    this.showing = false;
    this.book.hide();
    this.handlers.closed();
  }

  private async finish(): Promise<void> {
    await this.keep();
    if (this.showing) await this.show();
  }

  private draw(number: number, now: number): HTMLCanvasElement {
    const style = getComputedStyle(this.root);
    const ink: PageInk = {
      paper: style.getPropertyValue("--zx-paper").trim() || "white",
      ink: style.getPropertyValue("--zx-ink").trim() || "black",
      seal: style.getPropertyValue("--zx-seal").trim() || "black",
      pencil: style.getPropertyValue("--zx-pencil").trim() || "black",
      frames: {
        brush: cssOf(INK.inkBlack),
        screen: cssOf(INK.pixelDeep),
        grid: cssOf(INK.pixelGrid),
        night: cssOf(INK.neonNight),
        glow: cssOf(INK.neonGlow),
        card: cssOf(INK.scrapCard),
        tape: cssOf(INK.scrapMustard),
      },
    };
    return composePage(
      this.panels,
      {
        title: this.text.title,
        number: this.text.pageNumber.replace("{n}", String(number)),
        date: new Date(now).toLocaleDateString(this.locale, { year: "numeric", month: "short", day: "numeric" }),
        made: this.text.pageMade.replace("{n}", String(this.panels.length)),
        planets: this.text.planets,
        seals: this.handlers.cards().round.map((id) => CARD_SEALS[id]),
        how: {
          dunk: this.text.kindDunk,
          swish: this.text.kindSwish,
          beyond: this.text.kindBeyond,
          wallPixel: this.text.kindWallPixel,
          wallNeon: this.text.kindWallNeon,
          wallScrap: this.text.kindWallScrap,
          solver: this.text.kindSolver,
          dipper: this.text.kindDipper,
          court: this.text.kindCourt,
          three: this.text.kindThree,
          dance: this.text.kindDance,
        },
      },
      ink,
    );
  }

  private label(number: number, t: number): string {
    const date = new Date(t).toLocaleDateString(this.locale, { year: "numeric", month: "short", day: "numeric" });
    return `${this.text.pageNumber.replace("{n}", String(number))} · ${date}`;
  }

  private filename(number: number): string {
    return `zhaixing-page-${String(number).padStart(2, "0")}.jpg`;
  }

  private bookPage(page: StoredPage): BookPage {
    return { image: page.image, label: this.label(page.id, page.t), filename: this.filename(page.id), current: false };
  }
}

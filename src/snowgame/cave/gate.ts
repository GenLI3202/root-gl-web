/**
 * The way over to the other game: its page, opened in a frame over this one, while the mountain
 * stands still behind it. The two only speak through messages (`src/game/play/snow-door.ts` is the
 * other side); nothing of its code is imported here.
 */
import { language } from "../play/words";

/** Seconds after which nobody waits any longer for the other side */
const PATIENCE = 25;
/** Milliseconds between two looks whether the other page has said that it cannot run */
const LOOKS = 1000;

export interface GateNews {
  /** Its first picture is there */
  ready: () => void;
  /** Back again, with so many baskets; `null` when the other side never opened */
  home: (made: number | null) => void;
}

export class Gate {
  private frame: HTMLIFrameElement | null = null;
  private wait = 0;
  private watch = 0;
  private off: AbortController | null = null;

  constructor(private readonly place: HTMLElement) {}

  open(news: GateNews): void {
    this.close();
    const lang = language();
    const frame = document.createElement("iframe");
    frame.src = `${lang === "en" ? "" : `/${lang}`}/play/?from=snow`;
    frame.title = "";
    frame.allow = "autoplay; fullscreen";
    const off = new AbortController();
    this.off = off;
    const hear = (event: MessageEvent): void => {
      if (event.origin !== location.origin || event.source !== frame.contentWindow) return;
      const data: unknown = event.data;
      if (typeof data !== "object" || data === null || !("source" in data) || data.source !== "zhaixing") return;
      const { type, made } = data as { type?: unknown; made?: unknown };
      if (type === "ready") {
        window.clearTimeout(this.wait);
        window.clearInterval(this.watch);
        this.place.classList.add("open");
        frame.contentWindow?.focus();
        news.ready();
      } else if (type === "home") {
        news.home(typeof made === "number" && Number.isFinite(made) ? Math.max(0, Math.floor(made)) : 0);
      }
    };
    window.addEventListener("message", hear, { signal: off.signal });
    this.wait = window.setTimeout(() => news.home(null), PATIENCE * 1000);
    this.watch = window.setInterval(() => {
      const root = frame.contentDocument?.querySelector<HTMLElement>("[data-zx-root]");
      if (["failed", "unsupported"].includes(root?.dataset.state ?? "")) news.home(null);
    }, LOOKS);
    this.place.append(frame);
    this.frame = frame;
  }

  /** The dark comes over the other side first; it is taken away once nobody can see it */
  close(): void {
    window.clearTimeout(this.wait);
    window.clearInterval(this.watch);
    this.off?.abort();
    this.off = null;
    this.place.classList.remove("open");
    this.frame?.remove();
    this.frame = null;
  }
}

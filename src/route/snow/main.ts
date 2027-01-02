/**
 * Stands the snow school's page up: finds the page's own titles, signs and links, builds the world
 * they are pinned into, and keeps both in step with this browser's progress, the front foot, the
 * language and the theme. Loaded only where the page has decided to stand (index.astro).
 */
import type { SnowLevelId } from "@/data/snow/types";
import type { StandingRoute, StandParts } from "../page";
import { raiseRoute, wakeCard } from "../stage";
import type { Route } from "../stage";
import type { LevelStops } from "./land";
import { makeSnowWorld } from "./world";
import type { SnowElements } from "./world";

export interface SnowParts extends StandParts {
  /** the lessons ticked off in this browser */
  done: () => readonly string[];
}

export async function standSnow({ page, canvas, screen, done, corner, onBuilt, onReady, onLost }: SnowParts): Promise<StandingRoute> {
  const root = document.documentElement;
  wakeCard(canvas);
  const one = (query: string): HTMLElement | null => page.querySelector<HTMLElement>(query);
  const sections = [...page.querySelectorAll<HTMLElement>("[data-level-id]")];
  const levels = sections.map((el): LevelStops => ({
    id: el.dataset.levelId as SnowLevelId,
    stops: [...el.querySelectorAll<HTMLElement>("[data-stop]")].map((s) => s.dataset.stop ?? ""),
  }));
  const els: SnowElements = {
    plaque: one("[data-plaque]"),
    notice: one("[data-notice]"),
    warmup: one("[data-warmup]"),
    stretch: one("[data-stretch]"),
    hut: one("[data-hut]"),
    game: one("[data-game]"),
    more: one("[data-more]"),
    stops: new Map([...page.querySelectorAll<HTMLElement>("[data-stop]")].map((el) => [el.dataset.stop ?? "", el])),
    gates: new Map(sections.map((el) => [el.dataset.levelId ?? "", el.querySelector<HTMLElement>("[data-gate]") ?? el])),
  };

  let route: Route | null = null;
  const world = await makeSnowWorld(levels, els, () => route?.touch());

  /* the name of the part one is in, at the top of the picture */
  const names = sections.map((el) => el.querySelector<HTMLElement>("[data-level-name]"));
  let part = -2;
  const move = (at: number): void => {
    page.classList.toggle("at-door", at < 0.3);
    const quiet = world.hush.some(([from, to]) => at >= from && at < to);
    const now = quiet ? -1 : world.parts.reduce((found, start, i) => (at >= start ? i : found), -1);
    if (now === part) return;
    part = now;
    names.forEach((el, i) => {
      el?.classList.toggle("is-here", i === now);
      /* the headings stay for whoever listens; only the one in sight can be stepped onto */
      el?.querySelector("button")?.setAttribute("tabindex", i === now ? "0" : "-1");
    });
  };

  onBuilt();
  route = raiseRoute({ canvas, world, screen, corner, onReady, onLost, onMove: move });

  const paint = (): void => {
    world.dress(root.classList.contains("snow-night"));
    world.mark(done());
    route?.touch();
  };
  const foot = (): void => world.turn(root.dataset.stance === "goofy");
  const measure = (): void => route?.measure();
  foot();
  paint();

  const theme = new MutationObserver(paint);
  theme.observe(root, { attributes: true, attributeFilter: ["class"] });
  const events: [string, () => void][] = [
    ["snow-stance", foot],
    ["snow-stance", measure],
    ["training-lang", measure],
    ["storage", paint],
    ["pageshow", paint],
  ];
  for (const [name, run] of events) window.addEventListener(name, run);
  /* the page's own letters arrive late and change how wide things are */
  void document.fonts?.ready.then(measure);

  return {
    goTo: (place, how) => route?.goTo(place, how),
    lower() {
      theme.disconnect();
      for (const [name, run] of events) window.removeEventListener(name, run);
      names.forEach((el) => {
        el?.classList.remove("is-here");
        el?.querySelector("button")?.removeAttribute("tabindex");
      });
      page.classList.remove("at-door");
      route?.lower();
    },
    get at() {
      return route?.at ?? 0;
    },
    get here() {
      return route?.here ?? null;
    },
  };
}

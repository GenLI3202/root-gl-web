/**
 * Stands the climbing course's page up: finds the page's own title, signs and links, builds the
 * wall they are pinned to, and keeps both in step with the language and the theme. Loaded only
 * where the page has decided to stand (ClimbStand.astro).
 */
import type { StandingRoute, StandParts } from "../page";
import { raiseRoute, wakeCard } from "../stage";
import type { Route } from "../stage";
import type { Spans } from "./spans";
import type { LevelStops } from "./stops";
import { makeClimbWorld } from "./world";

export async function standClimb({ page, canvas, screen, corner, onBuilt, onReady, onLost }: StandParts): Promise<StandingRoute> {
  const root = document.documentElement;
  wakeCard(canvas);
  const one = (query: string): HTMLElement | null => page.querySelector<HTMLElement>(query);
  const sections = [...page.querySelectorAll<HTMLElement>("[data-level-id]")];
  const levels = sections.map((el): LevelStops => ({
    id: el.dataset.levelId ?? "",
    stops: [...el.querySelectorAll<HTMLElement>("[data-stop]")].map((s) => s.dataset.stop ?? ""),
  }));
  const rooms = new Map(
    levels.flatMap((l) => l.stops).map((id) => {
      const el = document.createElement("i");
      el.dataset.pin = "";
      el.ariaHidden = "true";
      return [id, el] as const;
    }),
  );
  /* worked out when the page was built (ClimbStand.astro) */
  const spans = JSON.parse(document.querySelector<HTMLElement>("[data-spans]")?.dataset.spans ?? "{}") as Record<string, Spans>;
  const parts = {
    rooms,
    warmup: one("[data-warmup]"),
    after: one("[data-after]"),
    more: one("[data-more]"),
    stops: new Map([...page.querySelectorAll<HTMLElement>("[data-stop]")].map((el) => [el.dataset.stop ?? "", el])),
    gates: new Map(sections.map((el) => [el.dataset.levelId ?? "", el.querySelector<HTMLElement>("[data-gate]") ?? el])),
  };
  const world = await makeClimbWorld(levels, parts, spans);

  /* the name of the part one is in, at the top of the picture */
  const names = sections.map((el) => el.querySelector<HTMLElement>("[data-level-name]"));
  /* no card under the name of the part one is in */
  const headroom = (): number => Math.max(...names.map((el) => (el ? el.offsetTop + el.offsetHeight : 0))) + 6;
  let part = -2;
  const move = (at: number): void => {
    page.classList.toggle("at-foot", at < 0.3);
    const now = world.parts.reduce((found, start, i) => (at >= start ? i : found), -1);
    if (now === part) return;
    part = now;
    names.forEach((el, i) => el?.classList.toggle("is-here", i === now));
  };

  world.dress(root.classList.contains("climb-night"));
  page.append(...rooms.values());
  onBuilt();
  let route: Route;
  try {
    route = raiseRoute({ canvas, world, screen, corner, onReady, onLost, onMove: move, headroom });
  } catch (error) {
    rooms.forEach((el) => el.remove());
    world.dispose();
    throw error;
  }
  let up = true;
  const paint = (): void => {
    world.dress(root.classList.contains("climb-night"));
    route.touch();
  };
  const measure = (): void => route.measure();
  const theme = new MutationObserver(paint);
  theme.observe(root, { attributes: true, attributeFilter: ["class"] });
  window.addEventListener("training-lang", measure);
  /* the page's own letters arrive late and change how wide things are */
  void document.fonts?.ready.then(() => up && measure());

  return {
    goTo: (place, how) => route.goTo(place, how),
    lower() {
      up = false;
      theme.disconnect();
      window.removeEventListener("training-lang", measure);
      names.forEach((el) => el?.classList.remove("is-here"));
      page.classList.remove("at-foot");
      route.lower();
      rooms.forEach((el) => el.remove());
    },
    get at() {
      return route.at;
    },
    get here() {
      return route.here;
    },
  };
}

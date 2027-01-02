import { pageIds } from "@/data/lessons/ids";
import { nextLesson, parseProgress, toggleDone, type SnowProgress } from "@/data/snow/progress";
import { freshWays, opensNext, stateOf } from "@/lib/tree/state";

/**
 * What a skill tree does in the browser (SkillTree.astro): marks how far one has come, opens the
 * card of a sign, ticks off, and leads the eye to a sign. Places are not reckoned here; they are in
 * the page.
 *
 * To the rest of the page it says `course-ticked` (on window) when something was ticked on a card,
 * and it hears `route-flat` on a sign, by which page.ts tells where one stood in the world.
 */

/** the same width as in styles/skill-tree.css: from here on the wide picture, and the card in a corner */
const WIDE = "(min-width: 1100px)";
/** what lies over the picture at the window's upper edge at most */
const HEAD = 20;

interface Sign {
  id: string;
  needs: string[];
  el: HTMLElement;
}

export function growTree(root: HTMLElement): void {
  const page = document.documentElement;
  const card = root.querySelector<HTMLElement>("[data-tree-card]")!;
  const about = root.querySelector<HTMLTemplateElement>("[data-about]")!.content;
  const part = <T extends HTMLElement>(name: string): T => card.querySelector<T>(`[data-${name}]`)!;
  const signs: Sign[] = [...root.querySelectorAll<HTMLElement>("[data-skill]")].map((el) => ({
    id: el.dataset.skill ?? "",
    needs: (el.dataset.needs ?? "").split(" ").filter(Boolean),
    el,
  }));
  const signOf = new Map(signs.map((s) => [s.id, s]));
  const course = (root.dataset.ids ?? "").split(" ");
  const store = root.dataset.store ?? "";
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const wide = matchMedia(WIDE);
  /** the sign one is at, with or without its card */
  let chosen: string | null = null;
  /** ticks that cannot be stored last until the page closes */
  let kept: SnowProgress | null = null;

  const get = (from: () => Storage, key: string): string | null => {
    try {
      return from().getItem(key);
    } catch {
      return null;
    }
  };
  const set = (to: () => Storage, key: string, value: string): boolean => {
    try {
      to().setItem(key, value);
      return true;
    } catch {
      return false;
    }
  };
  const read = (): SnowProgress => kept ?? parseProgress(get(() => localStorage, store), course);
  const isShown = (): boolean => root.getClientRects().length > 0;

  function paint(): void {
    const progress = read();
    const { done } = progress;
    const next = nextLesson(progress, pageIds());
    for (const { id, el } of signs) {
      const state = stateOf(id, course, done, next);
      el.dataset.state = state;
      if (state === "next") el.setAttribute("aria-current", "step");
      else el.removeAttribute("aria-current");
      el.querySelectorAll<HTMLElement>("[data-said]").forEach((s) => (s.hidden = s.dataset.said !== state));
    }
    root.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
      const own = (el.dataset.count ?? "").split(" ");
      el.querySelector("[data-n]")!.textContent = String(own.filter((id) => done.includes(id)).length);
    });
    root.querySelectorAll<SVGElement>("svg [data-done]").forEach((way) => {
      way.classList.toggle("is-done", (way.dataset.done ?? "").split(">").every((id) => done.includes(id)));
    });
    if (isShown()) light(done);
    if (!card.hidden && chosen) part("did").setAttribute("aria-pressed", String(done.includes(chosen)));
  }

  /** draws the ways that have opened since the tree was last seen, once; the first look of a visit is only remembered */
  function light(done: readonly string[]): void {
    const key = `${store}-seen`;
    const before = get(() => sessionStorage, key);
    set(() => sessionStorage, key, done.join(" "));
    if (before === null || calm.matches) return;
    const seen = before.split(" ");
    const fresh = freshWays(signs, done, seen);
    const from = done.filter((id) => !seen.includes(id));
    const picture = root.querySelector<HTMLElement>(`.tree-picture.${wide.matches ? "wide" : "tall"}`)!;
    picture.querySelectorAll<SVGElement>("[data-done]").forEach((way) => {
      if (!fresh.includes(way.dataset.done ?? "")) return;
      way.classList.add("is-fresh");
      /* a line may be of several pieces, each with its own turn */
      const turns = way.getAnimations({ subtree: true }).map((a) => a.finished);
      void Promise.allSettled(turns).then(() => way.classList.remove("is-fresh"));
    });
    picture.querySelectorAll<SVGElement>("[data-way]").forEach((way) => {
      if (!from.includes((way.dataset.way ?? "").split(">")[0])) return;
      const line = way instanceof SVGUseElement ? picture.querySelector<SVGElement>(way.getAttribute("href") ?? "") : way;
      if (!line) return;
      const gleam = line.cloneNode() as SVGElement;
      gleam.removeAttribute("id");
      delete gleam.dataset.way;
      gleam.setAttribute("class", "is-gleam");
      gleam.setAttribute("stroke-width", way.getAttribute("stroke-width") ?? "6");
      gleam.setAttribute("pathLength", "1");
      gleam.setAttribute("fill", "none");
      gleam.addEventListener("animationend", () => gleam.remove(), { once: true });
      picture.querySelector("svg")!.append(gleam);
    });
  }

  function choose(id: string | null): void {
    chosen = id;
    for (const s of signs) {
      s.el.classList.toggle("chosen", s.id === id);
      /* where one stands up from (route/page.ts): only a lesson has a place in the world */
      s.el.toggleAttribute("data-here", s.id === id && course.includes(s.id));
    }
  }

  const of = <T extends Element>(id: string, query: string): T => about.querySelector<T>(`[data-of="${id}"] > ${query}`)!;

  function open(id: string): void {
    const sign = signOf.get(id);
    if (!sign) return;
    const written = course.includes(id);
    /* hidden for a moment, so that it comes up anew for another sign */
    card.hidden = true;
    choose(id);
    part("title").replaceChildren(...of(id, "h3").cloneNode(true).childNodes);
    part("shown").replaceChildren(...(written ? [sign.el.querySelector("img")!.cloneNode()] : []));
    const rows = { needs: sign.needs, leads: written ? opensNext(id, signs).map((s) => s.id) : [] };
    card.querySelectorAll<HTMLElement>("[data-row]").forEach((row) => {
      const list = rows[row.dataset.row as keyof typeof rows];
      row.hidden = list.length === 0;
      row.querySelector("div")!.replaceChildren(...list.map((to) => of(to, "button").cloneNode(true)));
    });
    card.classList.toggle("locked", !written);
    if (written) {
      part("enter").setAttribute("href", sign.el.getAttribute("href") ?? "");
      part("did").setAttribute("aria-pressed", String(read().done.includes(id)));
    }
    const { left, width } = sign.el.getBoundingClientRect();
    card.classList.toggle("left", left + width / 2 > window.innerWidth / 2);
    void card.offsetWidth;
    card.hidden = false;
    card.scrollTop = 0;
    card.focus({ preventScroll: true });
    show(sign.el);
  }

  function close(back: boolean): void {
    if (card.hidden) return;
    const was = chosen;
    card.hidden = true;
    choose(null);
    if (back && was) signOf.get(was)?.el.focus({ preventScroll: true });
  }

  /** brings a sign into the part of the window that the card leaves free */
  function show(el: HTMLElement): void {
    const { top, bottom, height } = el.getBoundingClientRect();
    const room = window.innerHeight - (wide.matches ? 0 : card.offsetHeight);
    if (top >= HEAD && bottom <= room - HEAD) return;
    window.scrollBy({ top: top + height / 2 - room / 2, behavior: calm.matches ? "instant" : "smooth" });
  }

  root.addEventListener("click", (e) => {
    const at = e.target as HTMLElement;
    const to = at.closest<HTMLElement>("[data-to]")?.dataset.to;
    if (to) return open(to);
    if (at.closest("[data-close]")) return close(true);
    if (at.closest("[data-did]") && chosen) {
      const progress = read();
      const now = toggleDone(progress, chosen, !progress.done.includes(chosen));
      kept = set(() => localStorage, store, JSON.stringify(now)) ? null : now;
      paint();
      window.dispatchEvent(new CustomEvent("course-ticked"));
      return;
    }
    const id = at.closest<HTMLElement>("[data-skill]")?.dataset.skill;
    if (!id || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    /* the same sign again: into the lesson */
    if (id === chosen && !card.hidden && course.includes(id)) return;
    e.preventDefault();
    open(id);
  });
  document.addEventListener("click", (e) => {
    /* a chip has put another list in its own place by now: the path still knows where it was */
    const path = e.composedPath();
    if (!path.includes(card) && !path.some((el) => el instanceof HTMLElement && el.dataset.skill)) close(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close(true);
  });

  /** stops at the place the address names: a sign, or one of the page's other places */
  function arrive(): void {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id || !isShown()) return;
    const place = document.querySelector<HTMLElement>(`[data-place="${CSS.escape(id)}"]`);
    if (!place) return;
    close(false);
    if (signOf.has(id)) choose(id);
    place.scrollIntoView({ block: "center", behavior: "instant" });
  }
  root.addEventListener("route-flat", (e) => choose((e.target as HTMLElement).dataset.skill ?? null));

  paint();
  /* on the way back through the history the browser knows better where one was */
  const [came] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  if (!came || came.type === "navigate") arrive();
  window.addEventListener("hashchange", arrive);
  window.addEventListener("pageshow", paint);
  window.addEventListener("storage", paint);
  /* laid flat, the tree is seen for the first time; stood up, its card must not stay behind */
  let shown = isShown();
  new MutationObserver(() => {
    if (shown === isShown()) return;
    shown = !shown;
    if (shown) paint();
    else close(false);
  }).observe(page, { attributeFilter: ["class"] });
}

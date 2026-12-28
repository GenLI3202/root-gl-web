import * as climb from "@/data/climb/progress";
import * as snow from "@/data/snow/progress";

/**
 * Turns the pages of a lesson in three acts (LessonActs.astro), with the picture following; the steps
 * and their captions are the player's own. The player beside it is only spoken to by its events (docs/app/lesson/player.js
 * in the engine repo): "<course>-show" in; "-beat" and "-mistake" out.
 */
type Act = "why" | "how" | "try";
const isAct = (id: string): id is Act => id === "why" || id === "how" || id === "try";

interface Shown {
  id: string | null;
  scene: string;
}
type Ask = { why?: number; scene?: string; beat?: string | null; mistake?: string | null; walk?: string | number; say?: string; near?: boolean };

/** as in the styles of LessonActs.astro: one column */
const NARROW = matchMedia("(max-width: 979px) and (min-height: 501px), (max-width: 639px)");

/** Away for the eye and for a screen reader, but a search in the page still finds it and brings it back */
const away = (el: Element, off: boolean): void => {
  if (off) el.setAttribute("hidden", "until-found");
  else el.removeAttribute("hidden");
};

export function startActs(main: HTMLElement): void {
  const course = main.dataset.acts === "snow" ? "snow" : "climb";
  const all = <T extends HTMLElement>(q: string): T[] => [...main.querySelectorAll<T>(q)];
  const player = main.querySelector<HTMLElement>(`[data-${course}]`);
  const acts = all("[data-act]");
  const sees = all<HTMLButtonElement>("[data-see]");
  const watch = main.querySelector<HTMLElement>("[data-watch]");
  const tools = main.querySelector<HTMLButtonElement>("[data-tools-open]");
  const marks = main.querySelector<HTMLElement>("[data-marks]");
  let act: Act = isAct(main.dataset.at ?? "") ? (main.dataset.at as Act) : "why";
  /** the step told last, to come back to after a mistake */
  let step: Ask = { walk: 0 };

  const show = (detail: Ask): void => {
    player?.dispatchEvent(new CustomEvent(`${course}-show`, { detail }));
  };
  const picture = (near: boolean): void => {
    if (act === "why") show({ why: 0, near });
    else if (act === "how") show({ ...step, near });
    else show({ ...(JSON.parse(main.dataset.works ?? "{}") as Ask), near });
  };
  const paint = (): void => {
    acts.forEach((el) => away(el, el.id !== act));
    main.dataset.at = act;
    all("[data-tabs] [data-to]").forEach((a) => {
      if (a.dataset.to === act) a.setAttribute("aria-current", "step");
      else a.removeAttribute("aria-current");
    });
  };
  /* An address that names an act leads to the picture, also when one comes back to it: the browser is
     not to put the page back where it was left. Without the name it may */
  const restore = (): void => {
    if (player) history.scrollRestoration = isAct(location.hash.slice(1)) ? "manual" : "auto";
  };
  const leaveWatch = (): void => {
    delete main.dataset.watching;
    if (watch) watch.hidden = true;
  };

  /** Goes to an act; the second starts at its first step unless told to go `back` to where it was. The address keeps it, so a reload or a link comes back here */
  function go(to: Act, { back = false, near = true, focus = false, address = true } = {}): void {
    leaveWatch();
    act = to;
    if (!back) step = { walk: 0 };
    paint();
    picture(near);
    if (address) {
      history.replaceState(history.state, "", `${location.pathname}${location.search}${to === "why" ? "" : `#${to}`}`);
      restore();
    }
    if (focus) document.getElementById(to)?.focus({ preventScroll: true });
  }

  main.addEventListener("click", (e) => {
    const from = e.target instanceof Element ? e.target : null;
    const link = from?.closest<HTMLElement>("[data-to]");
    const see = from?.closest<HTMLElement>("[data-see]");
    if (link && isAct(link.dataset.to ?? "")) {
      e.preventDefault();
      go(link.dataset.to as Act, { focus: !link.closest("[data-tabs]") });
    } else if (see) {
      const on = see.getAttribute("aria-pressed") !== "true";
      if (!on) return go("how", { back: true });
      if (watch) watch.hidden = false;
      main.dataset.watching = "";
      /* on a phone the way back stands right under the picture, not under a row of controls */
      if (NARROW.matches) toolbox(false);
      show({ scene: see.dataset.sceneOf, mistake: see.dataset.see, near: true });
    } else if (from?.closest("[data-right]")) go("how", { back: true, focus: true });
    else if (from?.closest("[data-tools-open]") && player && tools) {
      const open = tools.getAttribute("aria-expanded") !== "true";
      toolbox(open);
    }
  });

  function toolbox(open: boolean): void {
    if (player) player.dataset.tools = open ? "bar speed views layers hint" : "";
    tools?.setAttribute("aria-expanded", String(open));
    if (marks) away(marks, !open);
  }

  player?.addEventListener(`${course}-mistake`, (e) => {
    const now = (e as CustomEvent<Shown>).detail;
    sees.forEach((b) => b.setAttribute("aria-pressed", String("watching" in main.dataset && b.dataset.see === now.id && b.dataset.sceneOf === now.scene)));
  });
  player?.addEventListener(`${course}-beat`, (e) => {
    const { id, scene } = (e as CustomEvent<Shown>).detail;
    if (act === "how" && id && !("watching" in main.dataset)) step = { scene, walk: id };
  });

  /* a search in the page has found something in what was away, or an address leads into it: that one is still to be read */
  main.addEventListener("beforematch", (e) => {
    const found = e.target instanceof HTMLElement ? e.target : null;
    if (!found) return;
    if (found === marks) toolbox(true);
    else if (isAct(found.id) && found.id !== act) go(found.id, { near: false, address: false });
  });

  /* an address with the name of a door opens it */
  const arrive = (): void => {
    const id = decodeURIComponent(location.hash.slice(1));
    const door = id ? main.querySelector<HTMLDetailsElement>(`details#${CSS.escape(id)}`) : null;
    if (door) {
      const inside = door.closest<HTMLElement>("[data-act]")?.id ?? "";
      if (isAct(inside) && inside !== act) go(inside, { near: false });
      door.open = true;
      door.scrollIntoView({ block: "start" });
    } else if (isAct(id) && id !== act) go(id);
  };
  window.addEventListener("hashchange", () => {
    restore();
    arrive();
  });
  /* the browser may keep the whole page to bring it back as it is: then it is left at its picture */
  window.addEventListener("pagehide", (e) => {
    if (e.persisted && player && isAct(location.hash.slice(1))) window.scrollTo({ top: 0, behavior: "instant" });
  });

  /* the tick at the end, kept as before */
  const { readProgress, writeProgress } = course === "snow" ? snow : climb;
  const id = main.dataset.id ?? "";
  const ids = main.dataset.ids?.split(" ") ?? [];
  const done = main.querySelector<HTMLButtonElement>("[data-done]");
  let progress: snow.SnowProgress = { ...readProgress(ids), last: id };
  writeProgress(progress);
  const tick = (): void => {
    done?.setAttribute("aria-pressed", String(progress.done.includes(id)));
  };
  done?.addEventListener("click", () => {
    progress = snow.toggleDone({ ...readProgress(ids), last: id }, id, !progress.done.includes(id));
    writeProgress(progress);
    tick();
    main.dispatchEvent(new Event("lesson-ticked"));
  });
  tick();

  paint();
  arrive();
}

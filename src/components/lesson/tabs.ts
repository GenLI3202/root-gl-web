import * as climb from "@/data/climb/progress";
import * as snow from "@/data/snow/progress";

/** The bar with the lessons of a section (LessonTabs.astro): its ticks, and the arrow keys from one lesson to the next */
export function startTabs(bar: HTMLElement): void {
  const tabs = [...bar.querySelectorAll<HTMLAnchorElement>("[data-tab]")];
  const main = bar.closest<HTMLElement>("[data-acts]");
  const { readProgress } = main?.dataset.acts === "snow" ? snow : climb;

  const tick = (): void => {
    const { done } = readProgress(main?.dataset.ids?.split(" ") ?? []);
    tabs.forEach((a) => {
      const mark = a.querySelector<HTMLElement>("[data-tick]");
      if (mark) mark.hidden = !done.includes(a.dataset.tab ?? "");
    });
  };
  tick();
  main?.addEventListener("lesson-ticked", tick);
  /* back from another lesson, the page may be the one the browser had kept */
  window.addEventListener("pageshow", tick);

  /* the picture, a slider and an open field keep their arrows */
  document.addEventListener("keydown", (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!step || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return;
    if (e.target instanceof Element && e.target.closest("[data-climb], [data-snow], input, textarea, select, [contenteditable]")) return;
    tabs[tabs.findIndex((a) => a.hasAttribute("aria-current")) + step]?.click();
  });
}

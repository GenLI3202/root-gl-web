import * as climb from "@/data/climb/progress";
import * as snow from "@/data/snow/progress";

/** The ways on at the end of a lesson (AfterThis.astro): which are ticked off, and the moment they come forward */
export function startAfter(box: HTMLElement): void {
  const main = box.closest<HTMLElement>("[data-acts]");
  const { readProgress } = main?.dataset.acts === "snow" ? snow : climb;

  const tick = (): string[] => {
    const { done } = readProgress(main?.dataset.ids?.split(" ") ?? []);
    box.querySelectorAll<HTMLElement>("[data-way]:not([data-state=locked])").forEach((a) => {
      a.dataset.state = done.includes(a.dataset.way ?? "") ? "done" : "open";
    });
    return done;
  };
  tick();
  main?.addEventListener("lesson-ticked", () => {
    const now = tick().includes(main.dataset.id ?? "");
    box.classList.toggle("fresh", now);
    const done = main.querySelector("[data-done]");
    if (!now || !done) return;
    /* they come below the button: the page moves up by what is hidden of them, as long as the button stays in sight */
    const by = Math.min(Math.ceil(box.getBoundingClientRect().bottom) - innerHeight, done.getBoundingClientRect().top - 12);
    if (by > 0) window.scrollBy({ top: by, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  });
  /* back from another lesson, the page may be the one the browser had kept */
  window.addEventListener("pageshow", tick);
}

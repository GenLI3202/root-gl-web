/**
 * Keeps the words of the plain home page's first screen out from under the fixed button to the
 * valley. Which words would lie there depends on the window, the language, the fonts and the
 * weather, so it is measured: the block whose words would lie under the button starts below the
 * first screen instead, and everything after it follows. A column of text that stays clear of the
 * button, as in a wide window, is left as it is.
 */

/** What can be moved down: a block of the opening part, a drawing's label, or a later section */
const BLOCKS =
  ".hero .container > :not(.paper-anchor), .hero figcaption, .home-flat > :not(.hero)";
/** The space kept between a word and the button, in pixels */
const AIR = 8;

/** The height of the window with a phone's address bar shown: that of the first screen */
function firstScreen(): number {
  const probe = document.createElement("div");
  probe.style.cssText = "position:fixed;top:0;height:100svh;visibility:hidden";
  document.body.append(probe);
  const height = probe.offsetHeight;
  probe.remove();
  return height || window.innerHeight;
}

/** The lines of text inside an element, as boxes in the window */
function lines(el: Element): DOMRect[] {
  const found: DOMRect[] = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    if (!walker.currentNode.textContent?.trim()) continue;
    const range = document.createRange();
    range.selectNodeContents(walker.currentNode);
    found.push(...range.getClientRects());
  }
  return found;
}

function clear(flat: HTMLElement): void {
  const scroll = window.scrollY;
  for (const moved of flat.querySelectorAll<HTMLElement>("[data-below-fold]")) {
    moved.style.paddingTop = "";
    moved.removeAttribute("data-below-fold");
  }
  const button = document
    .querySelector<HTMLElement>('[data-home-views] [data-view-to="valley"]')
    ?.getBoundingClientRect();
  if (button?.width) {
    const fold = firstScreen();
    // Where the button lies on the first screen, counted from the top of the page
    const top = fold - (window.innerHeight - button.top) - AIR;
    for (const block of flat.querySelectorAll<HTMLElement>(BLOCKS)) {
      const start = block.getBoundingClientRect().top + window.scrollY;
      const under = lines(block).some(
        (line) =>
          line.bottom + window.scrollY > top &&
          line.top + window.scrollY < fold &&
          line.right > button.left - AIR &&
          line.left < button.right + AIR
      );
      if (!under) continue;
      const own = parseFloat(getComputedStyle(block).paddingTop);
      block.style.paddingTop = `${Math.ceil(own + fold - start)}px`;
      block.setAttribute("data-below-fold", "");
      break;
    }
  }
  if (window.scrollY !== scroll) window.scrollTo({ top: scroll, behavior: "instant" });
}

let watched: ResizeObserver | null = null;
let pending = 0;
/** A window that only grows lower or taller does not change the page's own size */
let resized: () => void = () => {};

/** Call on every arrival at a page; it does nothing where there is no plain home page */
export function keepFirstScreenClear(): void {
  watched?.disconnect();
  const flat = document.querySelector<HTMLElement>("[data-home] > .home-flat");
  if (!flat) return;
  const later = (): void => {
    cancelAnimationFrame(pending);
    pending = requestAnimationFrame(() => {
      if (flat.isConnected) clear(flat);
    });
  };
  // The fonts, the weather line and the change from the valley all change the page's size
  watched = new ResizeObserver(later);
  watched.observe(flat);
  window.removeEventListener("resize", resized);
  resized = later;
  window.addEventListener("resize", resized);
  clear(flat);
}

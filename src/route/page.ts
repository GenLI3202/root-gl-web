/**
 * The page around a standing route: raises it when the page has decided to stand (Stand.astro), and
 * leads the eye to the place the address names. The button in the corner lays the page flat and
 * stands it up again wherever one is, at the same stop both ways; the graphics card may ask for the
 * flat page too. The world itself is loaded only when it is needed.
 */
import type { Box } from "./stage";

export interface StandingRoute {
  /** a stop, or a place counted in screens of scrolling */
  goTo(place: string | number, how?: { jump?: boolean }): void;
  lower(): void;
  readonly at: number;
  /** the stop nearest to the eye; none at the first picture */
  readonly here: string | null;
}

export interface StandParts {
  page: HTMLElement;
  canvas: HTMLCanvasElement;
  screen: HTMLElement;
  /** where the button to the flat page lies */
  corner: () => Box | null;
  /** the world is built, and the page is about to be measured: from here on it has to stand */
  onBuilt: () => void;
  onReady: () => void;
  onLost: () => void;
}

export interface StandPage {
  /** the element that holds the page's pinned things */
  page: HTMLElement | null;
  /** localStorage key of the choice between flat and standing, the same as Stand.astro's */
  store: string;
  /**
   * finds what stands for the route's stops on the flat page. Its `data-place` names the stop, or its
   * id does; `data-here` marks the one the visitor has picked out
   */
  places: string;
  /** loads the world and raises it */
  raise: (parts: StandParts) => Promise<StandingRoute>;
}

export interface Standing {
  /** leads the eye to a stop; false when the page lies flat */
  goTo(id: string): boolean;
}

/** lets the browser answer the visitor between two pieces of a world that takes long to build */
export const breathe = (): Promise<void> => new Promise((go) => setTimeout(go));

/** pixels: whoever has scrolled less on the flat page has not left the place it was laid down at */
const STAYED = 40;

export function standPage({ page, store, places, raise }: StandPage): Standing {
  const root = document.documentElement;
  const canvasOf = (): HTMLCanvasElement | null => document.querySelector("[data-scene]");
  const screen = document.querySelector<HTMLElement>("[data-screen]");
  const views = document.querySelector<HTMLElement>("[data-views]");
  const buttonTo = (view: string): HTMLButtonElement | null => views?.querySelector<HTMLButtonElement>(`[data-view-to="${view}"]`) ?? null;
  let route: StandingRoute | null = null;
  /** counts the times the page stood up or lay down, so that a world which comes late knows it is no longer wanted */
  let turn = 0;
  /** where the page was last laid flat: the place in the world, its stop, and how far the flat page was scrolled then */
  let left: { at: number; here: string | null; y: number } | null = null;

  const nameOf = (el: HTMLElement): string => el.dataset.place ?? el.id;
  const stopOf = (id: string): HTMLElement | null => page?.querySelector<HTMLElement>(`[data-place="${CSS.escape(id)}"]`) ?? document.getElementById(id);

  const corner = (): Box | null => {
    const box = views?.getBoundingClientRect();
    return box?.width ? [box.left, box.top, box.right, box.bottom] : null;
  };

  /** a canvas keeps its context: the next world gets a new one */
  function renew(): void {
    const old = canvasOf();
    old?.replaceWith(old.cloneNode(false));
  }

  /** lays the page flat, with the stop one stood at in the middle of the window */
  function lie(): void {
    turn += 1;
    const stood = route && { at: route.at, here: route.here };
    route?.lower();
    route = null;
    root.classList.remove("stood", "is-up", "is-elsewhere");
    renew();
    if (!stood) return;
    const stop = stood.here ? stopOf(stood.here) : null;
    if (stop) stop.scrollIntoView({ block: "center", behavior: "instant" });
    else window.scrollTo({ top: 0, behavior: "instant" });
    stop?.dispatchEvent(new CustomEvent("route-flat", { bubbles: true }));
    left = { at: stood.at, here: stood.here, y: window.scrollY };
  }

  /** the place in the world for what the flat page shows: just where one left it, the stop one has picked out, or the one in the middle */
  function place(): string | number {
    const all = [...(page?.querySelectorAll<HTMLElement>(places) ?? [])];
    const picked = all.find((el) => {
      const { top, bottom } = el.getBoundingClientRect();
      return el.hasAttribute("data-here") && top < window.innerHeight && bottom > 0;
    });
    if (left && Math.abs(window.scrollY - left.y) < STAYED && (!picked || nameOf(picked) === left.here)) return left.at;
    if (picked) return nameOf(picked);
    if (window.scrollY < window.innerHeight / 3) return 0;
    const off = (el: HTMLElement): number => {
      const { top, left: x, width, height } = el.getBoundingClientRect();
      return Math.hypot(top + height / 2 - window.innerHeight / 2, x + width / 2 - window.innerWidth / 2);
    };
    const near = all.reduce<HTMLElement | null>((a, el) => (a && off(a) <= off(el) ? a : el), null);
    return near ? nameOf(near) : 0;
  }

  /** `to` is where the eye begins; without it, at the stop in the address, or where the browser has scrolled to */
  async function stand(to?: string | number): Promise<void> {
    const canvas = canvasOf();
    if (!page || !canvas || !screen) return;
    turn += 1;
    const mine = turn;
    const standing = (): boolean => root.classList.contains("stood");
    try {
      const raised = await raise({
        page,
        canvas,
        screen,
        corner,
        /* a flat page stays there to be read until its world can take over */
        onBuilt: () => {
          if (mine === turn && !standing() && to !== undefined) root.classList.add("stood", "is-elsewhere");
        },
        onReady: () => {
          root.classList.toggle("is-up", standing());
          root.classList.remove("is-elsewhere");
        },
        onLost: lie,
      });
      /* the visitor went back to the flat page while the world was loading */
      if (mine !== turn) return raised.lower();
      /* over a weak line the page has given up waiting (Stand.astro) and is being read by now */
      if (!standing()) {
        raised.lower();
        return renew();
      }
      route = raised;
      const start = to ?? location.hash.slice(1);
      if (start !== "") route.goTo(start, { jump: true });
    } catch (error) {
      console.warn("The route stays flat:", error);
      if (mine === turn) lie();
    }
  }

  if (root.classList.contains("stood")) void stand();

  /* on a narrow window the first button takes the whole lower edge, and the one in the corner stands on it */
  const first = page?.querySelector<HTMLElement>("[data-first]");
  if (first) new ResizeObserver(() => root.style.setProperty("--first", `${first.offsetHeight}px`)).observe(first);

  const choose = (view: "flat" | "stood"): void => {
    try {
      localStorage.setItem(store, view);
    } catch {
      /* private mode: the choice lasts until the page closes */
    }
    /* what the address asked for was for that once */
    const address = new URL(location.href);
    if (!address.searchParams.has("tree")) return;
    address.searchParams.delete("tree");
    history.replaceState(history.state, "", address);
  };
  /* the button that was pressed goes: whoever is on it with a keyboard goes on from the other one */
  const [down, up] = [buttonTo("flat"), buttonTo("stood")];
  down?.addEventListener("click", () => {
    const held = document.activeElement === down;
    choose("flat");
    lie();
    if (held) up?.focus({ preventScroll: true });
  });
  up?.addEventListener("click", async () => {
    if (up.ariaBusy === "true") return;
    const held = document.activeElement === up;
    choose("stood");
    up.ariaBusy = "true";
    await stand(place());
    up.ariaBusy = "false";
    if (held && root.classList.contains("stood")) down?.focus({ preventScroll: true });
  });
  window.addEventListener("hashchange", () => route?.goTo(location.hash.slice(1)));

  return {
    goTo(id) {
      route?.goTo(id);
      return !!route;
    },
  };
}

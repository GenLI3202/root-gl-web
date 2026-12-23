/**
 * The page around a standing route: raises it when the page has decided to stand (Stand.astro),
 * lays it flat again when the visitor or the graphics card asks for that, and leads the eye to the
 * place the address names. The world itself is loaded only when it is needed.
 */
export interface StandingRoute {
  goTo(id: string, how?: { jump?: boolean }): void;
  lower(): void;
  readonly at: number;
}

export interface StandParts {
  page: HTMLElement;
  canvas: HTMLCanvasElement;
  screen: HTMLElement;
  onReady: () => void;
  onLost: () => void;
}

export interface StandPage {
  /** the element that holds the page's pinned things */
  page: HTMLElement | null;
  /** localStorage key of the choice between flat and standing, the same as Stand.astro's */
  store: string;
  /** loads the world and raises it */
  raise: (parts: StandParts) => Promise<StandingRoute>;
}

export interface Standing {
  /** leads the eye to a stop; false when the page lies flat */
  goTo(id: string): boolean;
}

/** lets the browser answer the visitor between two pieces of a world that takes long to build */
export const breathe = (): Promise<void> => new Promise((go) => setTimeout(go));

export function standPage({ page, store, raise }: StandPage): Standing {
  const root = document.documentElement;
  const canvasOf = (): HTMLCanvasElement | null => document.querySelector("[data-scene]");
  const screen = document.querySelector<HTMLElement>("[data-screen]");
  let route: StandingRoute | null = null;
  /** counts the times the page stood up or lay down, so that a world which comes late knows it is no longer wanted */
  let turn = 0;

  function lie(): void {
    turn += 1;
    route?.lower();
    route = null;
    root.classList.remove("stood", "is-up");
    /* a canvas keeps its context: the next world gets a new one */
    const old = canvasOf();
    old?.replaceWith(old.cloneNode(false));
  }

  async function stand(): Promise<void> {
    const canvas = canvasOf();
    if (!page || !canvas || !screen) return;
    root.classList.add("stood");
    turn += 1;
    const mine = turn;
    try {
      const raised = await raise({ page, canvas, screen, onReady: () => root.classList.toggle("is-up", root.classList.contains("stood")), onLost: lie });
      /* the visitor went back to the flat page while the world was loading */
      if (mine !== turn) return raised.lower();
      route = raised;
      /* over a weak line the page has given up waiting (Stand.astro) and is being read by now */
      if (!root.classList.contains("stood")) return lie();
      const id = location.hash.slice(1);
      if (id) route.goTo(id, { jump: true });
    } catch (error) {
      console.warn("The route stays flat:", error);
      if (mine === turn) lie();
    }
  }

  if (root.classList.contains("stood")) void stand();

  document.querySelectorAll<HTMLButtonElement>("[data-view-to]").forEach((b) =>
    b.addEventListener("click", () => {
      const flat = b.dataset.viewTo === "flat";
      try {
        localStorage.setItem(store, flat ? "flat" : "stood");
      } catch {
        /* private mode: the choice lasts until the page closes */
      }
      if (flat) lie();
      else void stand();
      window.scrollTo(0, 0);
    }),
  );
  window.addEventListener("hashchange", () => route?.goTo(location.hash.slice(1)));

  return {
    goTo(id) {
      route?.goTo(id);
      return !!route;
    },
  };
}

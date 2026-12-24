import { gameLocale } from "./i18n";
import { Game } from "./play/game";
import { Pace } from "./render/pace";
import { ComicPipeline } from "./render/pipeline";
import { MAX_FRAME } from "./sim/clock";
import type { ShowKind } from "./show/plan";
import { SnowDoor } from "./play/snow-door";
import { exitOf, gameText } from "./ways";
import { UNIVERSES } from "./play/universes";
import { Studio, type StudioMoment, type StudioOptions } from "./studio";

export interface GameHandle {
  dispose(): void;
}

interface Runner {
  resize(width: number, height: number): void;
  frame(dt: number): void;
  dispose(): void;
  /** What has to be ready before the first picture. */
  warm?(): Promise<void>;
  /** Silent and with no key down, for as long as the page asks something. */
  standStill?(): void;
  /** False while a held or captured picture is up that a change of size would lose. */
  readonly settled?: boolean;
}

/** Longest the title stands, in milliseconds, while the first pictures are being prepared. */
const WARM_LIMIT = 6000;

/**
 * How finely to draw: every pixel of a laptop's screen at sixty pictures a second, three quarters
 * of a phone's at thirty; coarser where the device cannot follow.
 */
function paceOf(): Pace {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const phone = matchMedia("(pointer: coarse)").matches && Math.min(innerWidth, innerHeight) < 820;
  return phone
    ? new Pace({ top: Math.max(1, dpr * 0.75), floor: Math.min(1, dpr * 0.75), frame: 1 / 27 })
    : new Pace({ top: dpr, floor: Math.max(0.75, dpr * 0.45), frame: 1 / 50 });
}

const MOMENTS: StudioMoment[] = ["cruise", "freeze", "flatten", "impact", "print", "tear", "fly"];

/** Reads the studio request from the address, e.g. `?studio=boom&at=print`. Development only. */
function studioRequest(): Pick<StudioOptions, "kind" | "at" | "universe"> | null {
  if (!import.meta.env.DEV) return null;
  const params = new URLSearchParams(location.search);
  const kind = params.get("studio");
  if (kind !== "boom" && kind !== "swish") return null;
  const universe = UNIVERSES.find((name) => name === params.get("universe"));
  const at = params.get("at");
  if (at === null) return { kind, universe };
  if ((MOMENTS as string[]).includes(at)) return { kind, universe, at: at as StudioMoment };
  const seconds = Number(at);
  return Number.isFinite(seconds) ? { kind, universe, at: seconds } : { kind, universe };
}

/**
 * Starts the game inside `root`, which must contain a canvas with `data-zx-canvas`. Returns a
 * handle that stops the loop and frees every GPU resource.
 */
export function boot(root: HTMLElement): GameHandle {
  const canvas = root.querySelector<HTMLCanvasElement>("[data-zx-canvas]");
  if (!canvas) throw new Error("Game canvas is missing");

  const pace = paceOf();
  let pipeline: ComicPipeline;
  try {
    pipeline = new ComicPipeline(canvas, { pixelRatio: pace.scale });
  } catch {
    root.dataset.state = "unsupported";
    return { dispose: () => undefined };
  }

  const params = new URLSearchParams(location.search);
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const reduced = reducedMotion || params.get("reduced") === "1";
  const studio = studioRequest();
  const door = studio ? null : SnowDoor.find(root, gameLocale(root.dataset.locale));
  const startRunner = (): Runner => {
    if (studio) {
      root.dataset.mode = "studio";
      const shown = new Studio(pipeline, {
        kind: studio.kind,
        at: studio.at,
        universe: studio.universe,
        show: { reducedFlash: reduced, reducedMotion: reduced, short: false },
      });
      Object.assign(window, { __studio: shown });
      return shown;
    }
    const locale = gameLocale(root.dataset.locale);
    const outside = door ? "snow" : root.dataset.outside === "site" ? "site" : "valley";
    return new Game(root, canvas, pipeline, {
      text: gameText(locale, outside),
      reduced,
      // Out of a cave of ice one falls through the same dark as out of the lake
      fromLake: params.get("from") === "lake" || door !== null,
      leave: door ? () => door.leave() : undefined,
      exit: exitOf(locale, outside),
      debug: import.meta.env.DEV || params.has("probe"),
      // `?fall=0.4` holds the fall at that second, for looking at one frame of it
      holdFall: import.meta.env.DEV && params.has("fall") ? Number(params.get("fall")) : null,
    });
  };
  let runner: Runner;
  try {
    runner = startRunner();
  } catch (error) {
    // Nothing will be drawn with it: the graphics memory goes back, and the page reports the failure
    pipeline.dispose();
    throw error;
  }
  const resize = (): void => {
    const width = Math.max(1, root.clientWidth);
    const height = Math.max(1, root.clientHeight);
    pipeline.setPixelRatio(pace.scale);
    pipeline.setSize(width, height);
    runner.resize(width, height);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(root);
  resize();

  let raf = 0;
  let last = performance.now();
  let running = true;
  let warm = false;
  const tick = (now: number): void => {
    if (!running) return;
    const passed = (now - last) / 1000;
    last = now;
    if (runner.settled !== false && pace.frame(passed)) resize();
    if (door?.frame(Math.min(MAX_FRAME, passed), () => runner.standStill?.()) !== false) runner.frame(Math.min(MAX_FRAME, passed));
    root.dataset.frames = String(Number(root.dataset.frames ?? 0) + 1);
    raf = requestAnimationFrame(tick);
  };
  const setRunning = (value: boolean): void => {
    if (value === running) return;
    running = value;
    cancelAnimationFrame(raf);
    if (running && warm) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  };
  const onVisibility = (): void => setRunning(!document.hidden);
  document.addEventListener("visibilitychange", onVisibility);

  // The title stands until the first pictures can follow each other without a hitch
  let gone = false;
  const begin = (): void => {
    if (gone || warm) return;
    warm = true;
    root.dataset.state = "running";
    last = performance.now();
    if (running) raf = requestAnimationFrame(tick);
  };
  const limit = window.setTimeout(begin, WARM_LIMIT);
  void Promise.resolve(runner.warm?.()).then(begin, begin);

  return {
    dispose(): void {
      gone = true;
      running = false;
      window.clearTimeout(limit);
      cancelAnimationFrame(raf);
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      door?.dispose();
      runner.dispose();
      pipeline.dispose();
      delete root.dataset.state;
      delete root.dataset.mode;
      delete root.dataset.frames;
    },
  };
}

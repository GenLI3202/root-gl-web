/**
 * A page that stands up: the browser's own scrolling moves an eye along a track through a world,
 * and the page's own elements (titles, signs, links) stay pinned to places in it. Nothing here
 * knows what the world shows; `snow/` is one, and a climbing wall can be another.
 *
 * Needs an element with room to scroll. Pinned elements are `position: fixed` at the top left of
 * the window (the page's style sheet says so); this moves them with a transform and nothing else,
 * so their order, their text and their links are the page's.
 */
import { MathUtils, PerspectiveCamera, Vector3, WebGLRenderer } from "three";
import type { Scene } from "three";
import { track } from "./track";
import type { Key, Pose } from "./track";

export interface Frame {
  width: number;
  height: number;
  /** a phone held upright */
  tall: boolean;
}

/** A place to jump to; `at` counts screens of scrolling */
export interface Stop {
  id: string;
  at: number;
}

export interface Pin {
  el: HTMLElement;
  spot: Vector3;
  /** where along the page it is seen at its own size */
  at: number;
  /** where along the page it is there at all */
  show: readonly [number, number];
  /**
   * sheet: painted on something, so it grows and shrinks with it. tag: a sign one reads on the way, so it never
   * gets too small to read; its card (`[data-card]`) gives way to the cards of nearer signs and to the mark
   * (`[data-mark]`, a number on its post, if there is one) of the sign one stands at. What should shrink with
   * the distance all the same finds the rest of the way in `--s`
   */
  kind: "sheet" | "tag";
  /** a sheet's width in metres; the element gets it in pixels as seen from `at`, and every pin a metre there as `--m` */
  wide?: number;
  /** a sheet's height in metres, when it covers all of what it is on */
  high?: number;
  /** a sheet no sign shines through */
  wall?: boolean;
  /** a card in the middle of a sheet: it hangs higher where it would cover this sheet, which has words of its own */
  over?: HTMLElement;
  /** degrees it leans in the picture */
  tilt?: number;
}

export interface View {
  at: number;
  camera: PerspectiveCamera;
  frame: Frame;
  /** milliseconds */
  now: number;
  moving: boolean;
}

export interface RouteWorld {
  scene: Scene;
  stops: readonly Stop[];
  /** screens of scrolling from the first picture to the last */
  length: number;
  keys(frame: Frame): Key[];
  pins(frame: Frame): Pin[];
  /** before each picture: "draw" when something changed, "later" when something will, "still" when nothing moves */
  step(view: View): "draw" | "later" | "still";
  dispose(): void;
}

export interface Route {
  /** leads the eye to a stop, or to a place counted in screens, by scrolling the page there */
  goTo(place: string | number, how?: { jump?: boolean }): void;
  /** draws once more: colours or pictures changed */
  touch(): void;
  /** measures the pinned elements again: their text changed */
  measure(): void;
  /** takes the world down and leaves the page as it was */
  lower(): void;
  readonly at: number;
  /** the stop nearest to the eye; none at the first picture */
  readonly here: string | null;
}

export interface RouteOptions {
  canvas: HTMLCanvasElement;
  world: RouteWorld;
  /** an element as high as one screen of scrolling, which stays the same when a phone hides its address bar */
  screen: HTMLElement;
  /** the first picture is on the canvas */
  onReady?: () => void;
  /** the graphics card gave up: show the page without the world */
  onLost?: () => void;
  onMove?: (at: number) => void;
  /** pixels at the top of the window that the page keeps for its own buttons: no card lies there */
  headroom?: () => number;
  /** a button of the page's own that stands in the picture: no card lies under it either */
  corner?: () => Box | null;
}

/** left, top, right, bottom */
export type Box = readonly [number, number, number, number];

interface PinState extends Pin {
  /** pixels a metre takes at its own size */
  size: number;
  card: HTMLElement | null;
  /** the card's box around the pin's point, at its own size: on the way, and when one stands there and it says more */
  box: Box;
  near: Box;
  /** the mark's, likewise */
  mark: Box | null;
  /** how high the card is that hangs in the middle of a sheet without a size of its own */
  hung: number;
  shown: boolean;
  quiet: boolean;
  now: boolean;
}

/** how long the eye takes to catch up with the page, ms */
const LAG = 80;
const TAG_SCALE = [0.74, 1.15] as const;
const EDGE = 10;
/** pixels between a card and the page's own button */
const GAP = 8;
const BACK = 30;
/** screens of scrolling: this near, a stop is the one in front of the eye; farther than this, its card says nothing yet */
const NOW = 0.36;
const AHEAD = 1.6;
/** and this near, a sign's mark is large enough to stand on another's card */
const PASSING = 0.62;

/** at once, whatever the site's style sheet says about gliding: the eye glides by itself */
const scrollTo = (top: number): void => window.scrollTo({ top, behavior: "instant" });

const focal = (height: number, fov: number): number => height / 2 / Math.tan((fov * Math.PI) / 360);

function place(camera: PerspectiveCamera, pose: Pose): void {
  camera.position.set(pose.x, pose.y, pose.z);
  camera.rotation.set(MathUtils.degToRad(pose.pitch), MathUtils.degToRad(pose.yaw), 0, "YXZ");
  if (camera.fov !== pose.fov) {
    camera.fov = pose.fov;
    camera.updateProjectionMatrix();
  }
  camera.updateMatrixWorld();
}

const dotsOf = (): number => Math.min(window.devicePixelRatio || 1, 2);

/** the same whether the card is woken early or not */
const cardOf = (canvas: HTMLCanvasElement): WebGL2RenderingContext | null =>
  canvas.getContext("webgl2", { alpha: false, antialias: true, powerPreference: "high-performance" });

/**
 * Asks the graphics card for the canvas in its full size. The card takes a while, and whoever asks it for more meanwhile
 * has to wait for it: a page that calls this before it builds its world finds the card ready when the world is
 */
export function wakeCard(canvas: HTMLCanvasElement): void {
  const dots = dotsOf();
  const [width, height] = [canvas.clientWidth, canvas.clientHeight].map((v) => Math.floor(v * dots));
  if (!width || !height) return;
  Object.assign(canvas, { width, height });
  /* sends it off: otherwise the card would hear of it only with the first question that has to wait for an answer */
  cardOf(canvas)?.flush();
}

export function raiseRoute({ canvas, world, screen, onReady, onLost, onMove, headroom, corner }: RouteOptions): Route {
  const context = cardOf(canvas);
  if (context?.isContextLost()) throw new Error("The graphics card gave up");
  const renderer = new WebGLRenderer({ canvas, context: context ?? undefined });
  renderer.autoClear = true;
  const camera = new PerspectiveCamera(50, 1, 0.12, 900);
  const cleanups: (() => void)[] = [];
  let frame: Frame = { width: 1, height: 1, tall: false };
  let unit = 1;
  let pose: (at: number) => Pose = () => ({ x: 0, y: 0, z: 0, yaw: 0, pitch: 0, fov: 50 });
  let pins: PinState[] = [];
  let at = 0;
  let last = 0;
  let queued = 0;
  /** the picture before this one asked for this one: the time between them is time the eye was on its way */
  let running = false;
  let head = -Infinity;
  let dirty = true;
  let ready = false;
  let flight: { from: number; to: number; start: number; long: number } | null = null;

  const on = <K extends keyof WindowEventMap>(name: K, run: (e: WindowEventMap[K]) => void): void => {
    window.addEventListener(name, run, { passive: true });
    cleanups.push(() => window.removeEventListener(name, run));
  };
  const target = (): number => MathUtils.clamp(window.scrollY / unit, 0, world.length);
  const wake = (): void => {
    if (!queued) queued = requestAnimationFrame(tick);
  };

  /** an element the world no longer pins looks as it did before */
  function release(el: HTMLElement): void {
    el.classList.remove("is-here", "is-quiet", "is-now");
    for (const p of ["transform", "z-index", "width", "height", "--m", "--s", "--push"]) el.style.removeProperty(p);
    delete el.dataset.at;
    el.querySelector<HTMLElement>("[data-card]")?.style.removeProperty("translate");
  }

  function measure(): void {
    const seen = new Vector3();
    const before = pins;
    head = headroom?.() ?? -Infinity;
    pins = world.pins(frame).map((pin) => {
      place(camera, pose(pin.at));
      seen.copy(pin.spot).applyMatrix4(camera.matrixWorldInverse);
      const size = focal(frame.height, camera.fov) / Math.max(0.1, -seen.z);
      if (pin.wide) pin.el.style.width = `${(pin.wide * size).toFixed(0)}px`;
      if (pin.high) pin.el.style.height = `${(pin.high * size).toFixed(0)}px`;
      pin.el.dataset.at = pin.at.toFixed(2);
      pin.el.style.setProperty("--m", `${size.toFixed(1)}px`);
      const card = pin.el.querySelector<HTMLElement>("[data-card]");
      /* what it shows already stays true until it is looked at again */
      const has = (name: string): boolean => pin.el.classList.contains(name);
      return { ...pin, size, card, box: [0, 0, 0, 0] as const, near: [0, 0, 0, 0] as const, mark: null, hung: 0, shown: has("is-here"), quiet: has("is-quiet"), now: has("is-now") };
    });
    for (const { el } of before) if (!pins.some((pin) => pin.el === el)) release(el);
    /* all sizes are set before any is read, once with every card as one meets it on the way and once as one stands at it */
    const boxOf = ({ offsetLeft: x, offsetTop: y, offsetWidth: w, offsetHeight: h }: HTMLElement): Box => [x, y, x + w, y + h];
    const boxes = (now: boolean): Box[] => {
      for (const pin of pins) if (pin.card) pin.el.classList.toggle("is-now", now);
      return pins.map(({ kind, el, card, box }) => {
        if (kind === "sheet") return [-el.offsetWidth / 2, -el.offsetHeight / 2, el.offsetWidth / 2, el.offsetHeight / 2];
        return card ? boxOf(card) : box;
      });
    };
    const [near, box] = [boxes(true), boxes(false)];
    pins = pins.map((pin, i) => {
      if (pin.card) pin.el.classList.toggle("is-now", pin.now);
      const mark = pin.kind === "tag" ? pin.el.querySelector<HTMLElement>("[data-mark]") : null;
      return { ...pin, box: box[i], near: near[i], mark: pin.card && mark ? boxOf(mark) : null, hung: pin.kind === "sheet" && pin.card && !pin.el.offsetHeight ? pin.card.offsetHeight : 0 };
    });
    dirty = true;
    wake();
  }

  function resize(): void {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    const dots = dotsOf();
    unit = screen.offsetHeight || window.innerHeight;
    if (frame.width === width && frame.height === height && renderer.getPixelRatio() === dots) return;
    frame = { width, height, tall: width / height < 0.8 };
    /* in one go: each new size is a new set of pictures for the card */
    renderer.setDrawingBufferSize(width, height, dots);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    pose = track(world.keys(frame));
    at = target();
    measure();
  }

  interface Stand {
    x: number;
    y: number;
    raw: number;
    scale: number;
    kept: Box | null;
  }
  /**
   * How far a card is moved so that it does not lie on its own number. That one stands on its post and grows with it (--s),
   * while the card stops growing and is pushed to keep inside the picture. The card goes on past the number as far as it
   * must; where there is no room for that, above it, below it or to its other side, whichever is nearest. A card that
   * has its number on a corner by design keeps it there. Null: there is no room for it at all.
   */
  function offMark(mark: Box, card: Box, [dx, dy]: [number, number], { x, y, raw, scale, kept }: Stand): [number, number] | null {
    const [l, t, r, b] = card;
    const [ml, mt, mr, mb] = mark.map((v) => v * raw);
    /* how deep a card lies on its number: by design at the size both are drawn for, and now, once it is moved */
    const [across, down] = [Math.min(r, mark[2] * scale) - Math.max(l, mark[0] * scale), Math.min(b, mark[3] * scale) - Math.max(t, mark[1] * scale)];
    const deep = Math.max(0, Math.min(across, down));
    const free = (px: number, py: number): boolean => Math.min(r + px, mr) - Math.max(l + px, ml) <= deep + 0.5 || Math.min(b + py, mb) - Math.max(t + py, mt) <= deep + 0.5;
    if (free(dx, dy)) return [dx, dy];
    const inside = (px: number, py: number): boolean =>
      x + l + px >= EDGE - 0.5 && x + r + px <= frame.width - EDGE + 0.5 && y + t + py >= Math.max(head, EDGE) - 0.5 && y + b + py <= frame.height - EDGE + 0.5 &&
      !(kept && x + r + px > kept[0] - GAP + 1 && x + l + px < kept[2] + GAP - 1 && y + b + py > kept[1] - GAP + 1 && y + t + py < kept[3] + GAP - 1);
    /* it goes on to the side it is on by design */
    const [rightOf, under] = [l + r > ml + mr, t + b > mt + mb];
    const past: [number, number] = across > down ? [dx, under ? mb - deep - t : mt + deep - b] : [rightOf ? mr - deep - l : ml + deep - r, dy];
    if (inside(...past)) return past;
    const ways: [number, number][] = [[dx, mt - GAP / 2 - b], [dx, mb + GAP / 2 - t], [ml - GAP / 2 - r, dy], [mr + GAP / 2 - l, dy]];
    const from = (way: [number, number]): number => Math.hypot(way[0] - dx, way[1] - dy);
    return ways.filter((way) => inside(...way)).sort((p, q) => from(p) - from(q))[0] ?? null;
  }

  const point = new Vector3();
  function pinAll(): void {
    /* what is spoken for in the picture: a nearer sign's card, a cloth with words on it */
    const kept = corner?.() ?? null;
    const taken: Box[] = kept ? [kept] : [];
    const walls: { box: Box; depth: number }[] = [];
    const k = focal(frame.height, camera.fov);
    const placed = pins.map((pin) => {
      point.copy(pin.spot).applyMatrix4(camera.matrixWorldInverse);
      const depth = -point.z;
      point.applyMatrix4(camera.projectionMatrix);
      const x = (point.x * 0.5 + 0.5) * frame.width;
      const y = (0.5 - point.y * 0.5) * frame.height;
      const raw = k / Math.max(depth, 0.1) / pin.size;
      const scale = pin.kind === "sheet" ? raw : MathUtils.clamp(raw, ...TAG_SCALE);
      const inRange = at >= pin.show[0] && at <= pin.show[1] && depth > 0.4;
      const seen = inRange && y > -80 && y < frame.height + 120 && x > -frame.width && x < frame.width * 2;
      const [l, t, r, b] = (Math.abs(pin.at - at) < NOW ? pin.near : pin.box).map((v) => v * scale);
      if (seen && pin.wall) walls.push({ box: [x + l, y + t, x + r, y + b], depth });
      return { pin, depth, x, y, raw, scale, seen, l, t, r, b };
    });
    placed.sort((a, b) => Math.abs(a.pin.at - at) - Math.abs(b.pin.at - at));
    for (const { pin, depth, x, y, raw, scale, seen, l, t, r, b } of placed) {
      /* behind a cloth there is nothing to see */
      const shown =
        seen &&
        (pin.kind === "sheet" ||
          !walls.some(({ box, depth: d }) => d < depth - 1 && x > box[0] - 14 && x < box[2] + 14 && y > box[1] - 16 && y < box[3] + 8));
      if (shown !== pin.shown) {
        pin.shown = shown;
        pin.el.classList.toggle("is-here", shown);
      }
      if (!shown) continue;
      if (pin.kind === "sheet") {
        taken.push([x + l, y + t, x + r, y + b]);
        /* a card in the middle of a sheet without a size of its own keeps off that other sheet, and below the page's buttons */
        if (pin.hung) {
          const half = (pin.hung * scale) / 2;
          const below = pin.over && placed.find((p) => p.pin.el === pin.over && p.seen);
          const up = below ? Math.min(0, below.y + below.t - GAP - (y + half)) : 0;
          const down = Math.max(0, head - (y + up - half));
          pin.card?.style.setProperty("translate", up || down ? `0 ${((up + down) / scale).toFixed(1)}px` : "none");
        }
      }
      else if (pin.card) {
        /* the card of the stop one stands at keeps inside the picture; its number stays on its post */
        const close = Math.abs(pin.at - at) < 0.8;
        let dx = close ? Math.max(0, EDGE - (x + l)) - Math.max(0, x + r - (frame.width - EDGE)) : 0;
        const down = close ? Math.max(0, head - (y + t)) : 0;
        const over = close && kept && x + r + dx > kept[0] - GAP && x + l + dx < kept[2] + GAP && y + t + down < kept[3] && y + b + down > kept[1] - GAP;
        let dy = over ? kept[1] - GAP - (y + b) : down;
        const place = pin.mark ? offMark(pin.mark, [l, t, r, b], [dx, dy], { x, y, raw, scale, kept }) : [dx, dy];
        if (place) [dx, dy] = place;
        const push = dx || dy ? `${(dx / scale).toFixed(1)}px ${(dy / scale).toFixed(1)}px` : "";
        pin.card.style.translate = push;
        const box: Box = [x + l + dx, y + t + dy, x + r + dx, y + b + dy];
        /* words on a cloth come before the card of a stop farther on */
        const now = Math.abs(pin.at - at) < NOW;
        /* once quiet, a card on the way needs more room to come back, or it would flicker past another */
        const room = pin.quiet && !now ? BACK : 6;
        const clear = (q: Box): boolean => box[2] < q[0] - room || box[0] > q[2] + room || box[3] < q[1] - room || box[1] > q[3] + room;
        const free = taken.every(clear);
        if (now !== pin.now) {
          pin.now = now;
          pin.el.classList.toggle("is-now", now);
        }
        /* a card without its post in the picture says nothing, unless one stands right at it */
        const lone = !now && (x < 0 || x > frame.width);
        const quiet = !place || box[1] < head || !free || lone || (!now && !walls.every((w) => clear(w.box))) || Math.abs(pin.at - at) > AHEAD || box[0] < 0 || box[2] > frame.width;
        /* a page whose numbers belong to their cards moves them along with this; without its card a number stays at its post */
        if (push && !quiet) pin.el.style.setProperty("--push", push);
        else pin.el.style.removeProperty("--push");
        if (!quiet) taken.push(box);
        if (Math.abs(pin.at - at) < PASSING && pin.mark) {
          const [ml, mt, mr, mb] = pin.mark.map((v) => v * scale);
          taken.push([x + ml, y + mt, x + mr, y + mb]);
        }
        if (quiet !== pin.quiet) {
          pin.quiet = quiet;
          pin.el.classList.toggle("is-quiet", quiet);
        }
        pin.el.style.setProperty("--s", (raw / scale).toFixed(3));
      }
      const turn = pin.tilt ? ` rotate(${pin.tilt}deg)` : "";
      pin.el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})${turn} translate(-50%, -50%)`;
      pin.el.style.zIndex = String(Math.max(1, Math.round(900 - depth * 2)));
    }
  }

  function tick(now: number): void {
    queued = 0;
    /* the eye keeps to the clock however few pictures a device draws; only the first step out of a rest is a small one */
    const gone = now - last || 16;
    const dt = running ? gone : Math.min(64, gone);
    last = now;
    if (flight) {
      const t = Math.min(1, (now - flight.start) / flight.long);
      const eased = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
      scrollTo(MathUtils.lerp(flight.from, flight.to, eased));
      if (t === 1) flight = null;
    }
    const to = target();
    const before = at;
    at = flight || Math.abs(to - at) < 0.0004 ? to : at + (to - at) * (1 - Math.exp(-dt / LAG));
    const moving = at !== before || !!flight;
    if (moving || dirty) place(camera, pose(at));
    const more = world.step({ at, camera, frame, now, moving });
    if (moving || dirty || more === "draw") {
      renderer.render(world.scene, camera);
      /* first the page: where its own buttons lie depends on how far one has come */
      if (moving || !ready || dirty) onMove?.(at);
      if (moving || dirty) pinAll();
      dirty = false;
      if (!ready) {
        ready = true;
        onReady?.();
      }
    }
    running = moving || at !== to || more !== "still";
    if (running) wake();
  }

  const goAt = (place: number, jump = false): void => {
    const to = place * unit;
    if (jump || Math.abs(to - window.scrollY) < 2) {
      scrollTo(to);
      at = target();
      dirty = true;
    } else {
      const far = Math.abs(to - window.scrollY) / unit;
      flight = { from: window.scrollY, to, start: performance.now(), long: Math.min(2800, 650 + 230 * far) };
    }
    wake();
  };
  const land = (): void => {
    flight = null;
  };

  resize();
  on("scroll", wake);
  on("wheel", land);
  on("touchstart", land);
  on("keydown", land);
  on("resize", resize);
  /* a phone may have emptied the canvas while the page was put away: what stood still is drawn once more */
  const again = (): void => {
    if (document.hidden) return;
    dirty = true;
    wake();
  };
  on("pageshow", again);
  document.addEventListener("visibilitychange", again);
  cleanups.push(() => document.removeEventListener("visibilitychange", again));
  const watch = new ResizeObserver(resize);
  watch.observe(canvas);
  cleanups.push(() => watch.disconnect());

  /* whoever walks the page by keyboard takes the eye along */
  const focused = (e: FocusEvent): void => {
    const el = e.target;
    if (!(el instanceof HTMLElement) || !el.matches(":focus-visible")) return;
    const pin = pins.find((p) => p.el.contains(el));
    if (pin && Math.abs(pin.at - target()) > 0.05) goAt(pin.at);
  };
  document.addEventListener("focusin", focused);
  cleanups.push(() => document.removeEventListener("focusin", focused));
  const lost = (e: Event): void => {
    e.preventDefault();
    onLost?.();
  };
  canvas.addEventListener("webglcontextlost", lost);
  cleanups.push(() => canvas.removeEventListener("webglcontextlost", lost));
  wake();

  return {
    goTo(place, how) {
      const to = typeof place === "number" ? place : world.stops.find((s) => s.id === place)?.at;
      if (to !== undefined) goAt(to, how?.jump);
    },
    touch() {
      dirty = true;
      wake();
    },
    measure,
    lower() {
      cancelAnimationFrame(queued);
      queued = -1;
      cleanups.forEach((run) => run());
      for (const { el } of pins) release(el);
      world.dispose();
      renderer.dispose();
    },
    /* where one is being led, or has scrolled to: the picture itself follows a little behind */
    get at() {
      return flight ? flight.to / unit : target();
    },
    get here() {
      const near = world.stops.reduce((a, b) => (Math.abs(b.at - at) < Math.abs(a.at - at) ? b : a));
      return near.at > 0 ? near.id : null;
    },
  };
}

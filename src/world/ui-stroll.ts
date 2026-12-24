/**
 * What the page does while somebody walks through the valley: keys, a stick and two buttons for
 * thumbs, and the slip that says what can be done here. The scene does the walking; the cover
 * (`ui.ts`) does everything else.
 */
import type { World } from "./app";
import type { DoorId } from "./door-names";
import type { Steering } from "./rover";
import type { Offer } from "./stroll";
import { mountRide } from "./ui-ride";

/** The keys that steer, by where they lie on the keyboard: W A S D, the arrows, Shift; Q and E turn the view */
const STEER_KEYS: ReadonlySet<string> = new Set([
  "KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight",
  "ShiftLeft", "ShiftRight", "KeyQ", "KeyE",
]);
/** How far the stick's knob goes from its middle, in CSS pixels, and from where on one runs */
const STICK_REACH = 40;
const STICK_IDLE = 0.16;
const STICK_RUNS = 0.92;
/** Milliseconds a finger rests on the picture before the bike goes on by itself */
const HOLD_MS = 170;
/** How much a turn of the wheel draws the camera nearer or farther */
const WHEEL = 0.0014;
/** Milliseconds the hint stays once one is under way: the rest of it is read while walking */
const HINT_STAYS_MS = 5000;
/** Milliseconds it is said that one has come to the top */
const ON_TOP_MS = 5000;
/** Radians a drag of one CSS pixel turns the view */
const LOOK = 0.0042;
/** Remembers, in this browser only, that the bike has been ridden: from then on nobody is told */
const RIDDEN_KEY = "shanye.ridden.v1";

export interface StrollHooks {
  root: HTMLElement;
  canvas: HTMLCanvasElement;
  stage: HTMLElement;
  world(): World | null;
  /** Listens as the cover does, and stops when the cover is taken down */
  listen<E extends Event>(
    target: EventTarget,
    type: string,
    handler: (event: E) => void,
    options?: AddEventListenerOptions
  ): void;
  flag(name: string, on: boolean): void;
  /** What the browser keeps for the next visit */
  read(key: string): string | null;
  write(key: string, value: string): void;
  /** A walk is about to begin, or could not */
  onBegin(): void;
  onFail(): void;
}

export interface StrollUi {
  walking(): boolean;
  /** Whether the visitor has ever ridden the bike */
  ridden(): boolean;
  /** Set out on foot; `riding` goes straight on to the bike */
  begin(back?: DoorId, riding?: boolean): Promise<void>;
  /** Out of the wide view straight to the hut on the summit */
  toSummit(): Promise<void>;
  end(): void;
  /** On the bike now, or off it */
  riding(on: boolean): void;
  /** Whether the key was for the walker */
  key(event: KeyboardEvent): boolean;
  /** The visitor has set out: the hint has been read */
  underWay(): void;
  offer(offer: { what: Offer; x: number; y: number } | null): void;
  /** The doors about: each has a button of its own along the picture's lower edge */
  doors(doors: readonly DoorId[]): void;
  /** A pointer on the picture: down, along by so many pixels, and up again */
  press(event: PointerEvent): void;
  drag(dx: number, dy: number): void;
  /** Whether the finger was holding the bike on its way, and did not click */
  lift(): boolean;
}

export function mountStroll(hooks: StrollHooks): StrollUi {
  const { root, canvas, stage, listen, flag } = hooks;
  const slip = root.querySelector<HTMLButtonElement>("[data-world-offer]");
  const ways = root.querySelector<HTMLElement>("[data-world-ways]");
  const wayButtons = [...(ways?.querySelectorAll<HTMLButtonElement>("[data-way]") ?? [])];
  let onTopTimer = 0;
  /** Out of the hut again: nobody has to be told where they are */
  let cameBack = false;
  /** Counts the walks begun, so that one that fails late does not end the next */
  let walks = 0;
  const marked = (what: Offer | null): void =>
    wayButtons.forEach((button) => button.toggleAttribute("data-key", button.dataset.way === what));
  const stick = root.querySelector<HTMLElement>("[data-pad-stick]");
  const knob = root.querySelector<HTMLElement>("[data-pad-knob]");
  let on = false;
  /** Which steering keys are held down, what the stick says, and whether a finger holds the bike on */
  const held = new Set<string>();
  let pushed = { side: 0, forward: 0 };
  let holding = false;
  let holdTimer = 0;
  let offered: Offer | null = null;
  let hintedRide = false;
  let ridden = hooks.read(RIDDEN_KEY) === "1";
  flag("data-ridden", ridden);

  const ride = mountRide({
    root, listen, flag, read: hooks.read, write: hooks.write,
    reading: () => hooks.world()?.reading() ?? null,
    onSprint: () => {
      if (ride.sprinting()) underWay();
      steer();
    },
  });

  const steer = (): void => {
    const key = (...codes: string[]): number => (codes.some((code) => held.has(code)) ? 1 : 0);
    const clamp = (v: number): number => Math.max(-1, Math.min(1, v));
    const onBike = hooks.world()?.riding() ?? false;
    const sprint = onBike && ride.sprinting();
    const steering: Steering = {
      forward: clamp(key("KeyW", "ArrowUp") - key("KeyS", "ArrowDown") + pushed.forward + (holding || sprint ? 1 : 0)),
      side: clamp(key("KeyD", "ArrowRight") - key("KeyA", "ArrowLeft") + pushed.side),
      turn: key("KeyE") - key("KeyQ"),
      // On foot the stick runs at its rim. In the saddle it lies there most of the time, and a
      // sprint is spent on purpose only
      run: key("ShiftLeft", "ShiftRight") === 1 || sprint ||
        (!onBike && Math.hypot(pushed.side, pushed.forward) > STICK_RUNS),
    };
    hooks.world()?.steer(steering);
  };
  const letGo = (): void => {
    held.clear();
    pushed = { side: 0, forward: 0 };
    holding = false;
    window.clearTimeout(holdTimer);
    if (knob) knob.style.transform = "";
    ride.letGo();
    steer();
  };
  let hintTimer = 0;
  const underWay = (): void => {
    if (hintTimer) return;
    hintTimer = window.setTimeout(() => flag("data-walked", true), HINT_STAYS_MS);
  };
  const hintAgain = (): void => {
    window.clearTimeout(hintTimer);
    hintTimer = 0;
    flag("data-walked", false);
  };

  const showDoors = (doors: readonly DoorId[]): void => {
    if (!ways) return;
    const before = !ways.hidden;
    ways.hidden = doors.length === 0;
    for (const button of wayButtons) button.hidden = !doors.some((door) => door === button.dataset.way);
    flag("data-ways", doors.length > 0);
    // Said once on coming up, and not again to whoever walks to and fro before the hut
    if (before || !doors.includes("snow")) return;
    if (cameBack) {
      cameBack = false;
      return;
    }
    flag("data-on-top", true);
    window.clearTimeout(onTopTimer);
    onTopTimer = window.setTimeout(() => flag("data-on-top", false), ON_TOP_MS);
  };

  const end = (): void => {
    if (!on) return;
    letGo();
    on = false;
    canvas.removeEventListener("wheel", wheel);
    canvas.removeEventListener("touchstart", hold);
    offered = null;
    if (slip) slip.hidden = true;
    showDoors([]);
    hintAgain();
    delete root.dataset.offer;
    delete root.dataset.stage;
    ride.riding(false);
    for (const name of ["data-walking", "data-riding"]) flag(name, false);
  };

  const mount = (): void => {
    const world = hooks.world();
    if (!world) return;
    underWay();
    world.ride();
  };
  const jump = (): void => {
    underWay();
    hooks.world()?.jump();
  };
  /** The one key for whatever is at hand: the door one stands before, or else the bike */
  const use = (): void => {
    if (!hooks.world()?.use()) mount();
  };

  // ── Thumbs ──────────────────────────────────────────────────────────────────────────
  /** A finger that begins at the screen's edge steers, and does not turn back to the last page */
  const hold = (event: TouchEvent): void => event.preventDefault();
  if (stick && knob) {
    listen(stick, "touchstart", hold, { passive: false });
    let finger: number | null = null;
    const push = (event: PointerEvent): void => {
      const box = stick.getBoundingClientRect();
      const x = (event.clientX - box.left - box.width / 2) / STICK_REACH;
      const y = (event.clientY - box.top - box.height / 2) / STICK_REACH;
      const size = Math.hypot(x, y);
      const cut = size > 1 ? 1 / size : 1;
      pushed = size < STICK_IDLE ? { side: 0, forward: 0 } : { side: x * cut, forward: -y * cut };
      knob.style.transform = `translate(${x * cut * STICK_REACH}px, ${y * cut * STICK_REACH}px)`;
      steer();
    };
    listen(stick, "pointerdown", (event: PointerEvent) => {
      if (finger !== null) return;
      event.preventDefault();
      finger = event.pointerId;
      stick.setPointerCapture(event.pointerId);
      underWay();
      push(event);
    });
    listen(stick, "pointermove", (event: PointerEvent) => {
      if (event.pointerId === finger) push(event);
    });
    const release = (event: PointerEvent): void => {
      if (event.pointerId !== finger) return;
      finger = null;
      pushed = { side: 0, forward: 0 };
      knob.style.transform = "";
      steer();
    };
    listen(stick, "pointerup", release);
    listen(stick, "pointercancel", release);
  }

  listen(root, "click", (event: MouseEvent) => {
    if (!on || !(event.target instanceof Element)) return;
    const way = event.target.closest<HTMLElement>("[data-way]")?.dataset.way;
    if (way) {
      underWay();
      hooks.world()?.choose(way as DoorId);
      return;
    }
    if (event.target.closest("[data-world-offer]")) {
      if (offered === "leap") jump();
      else use();
    } else if (event.target.closest("[data-pad-jump]")) jump();
    else if (event.target.closest("[data-pad-ride]")) mount();
  });

  // ── Keys and wheel ──────────────────────────────────────────────────────────────────
  listen(document, "keyup", (event: KeyboardEvent) => {
    if (held.delete(event.code)) steer();
  });
  listen(window, "blur", () => {
    if (on) letGo();
  });
  // Heard only on a walk: at any other time the wheel is the page's, and must not wait for us
  const wheel = (event: WheelEvent): void => {
    event.preventDefault();
    hooks.world()?.draw(event.deltaY * WHEEL);
  };

  const key = (event: KeyboardEvent): boolean => {
    if (!on) return false;
    const { code } = event;
    const within = (selector: string): boolean =>
      event.target instanceof Element && event.target.closest(selector) !== null;
    // Sliders keep their arrows and buttons their space bar
    if (code.startsWith("Arrow") && within("[data-world-dial], [data-paper]")) return false;
    if (code === "Space" && within("button, a, input")) return false;
    if (STEER_KEYS.has(code)) {
      if (!code.startsWith("Shift")) {
        event.preventDefault();
        underWay();
      }
      held.add(code);
      steer();
      return true;
    }
    if (code === "Space") {
      event.preventDefault();
      if (!event.repeat) jump();
      return true;
    }
    if (code === "KeyF") {
      event.preventDefault();
      if (!event.repeat) use();
      return true;
    }
    return false;
  };

  const begin = async (back?: DoorId, riding = false, look = false): Promise<void> => {
    const world = hooks.world();
    if (!world || on) return;
    on = true;
    walks += 1;
    const mine = walks;
    cameBack = back !== undefined && !look;
    hooks.onBegin();
    flag("data-walking", true);
    canvas.addEventListener("wheel", wheel, { passive: false });
    canvas.addEventListener("touchstart", hold, { passive: false });
    canvas.style.cursor = "";
    // Away from whatever button had the focus: the space bar is for leaping now
    stage.focus({ preventScroll: true });
    try {
      await world.walk(back, look);
      if (riding && on) world.ride();
    } catch (error: unknown) {
      console.warn("The walker could not come; staying with the picture.", error);
      // Whoever has gone elsewhere meanwhile is left where they are
      if (!on || mine !== walks) return;
      end();
      hooks.onFail();
    }
  };

  return {
    walking: () => on,
    end,
    key,
    underWay,
    ridden: () => ridden,
    toSummit: () => begin("snow", false, true),
    begin: (back, riding) => begin(back, riding),
    riding(now): void {
      if (!on) return;
      flag("data-riding", now);
      ride.riding(now);
      // A stick held at its rim ran on foot, and does not sprint in the saddle
      if (now) steer();
      if (now && !ridden) {
        ridden = true;
        flag("data-ridden", true);
        hooks.write(RIDDEN_KEY, "1");
      }
      // The hint for the saddle is read when one first sits in it
      if (now && !hintedRide) hintAgain();
      hintedRide ||= now;
    },
    offer(next): void {
      if (!slip) return;
      offered = next?.what ?? null;
      // A door has its button below; the slip is for what lies about
      slip.hidden = !next || !on || !(next.what === "ride" || next.what === "leap");
      marked(offered);
      if (!next) {
        delete root.dataset.offer;
        return;
      }
      slip.dataset.what = next.what;
      root.dataset.offer = next.what;
      slip.style.left = `${next.x}px`;
      slip.style.top = `${next.y}px`;
    },
    doors(next): void {
      if (on) showDoors(next);
    },
    press(event): void {
      if (event.pointerType === "mouse" || !hooks.world()?.riding()) return;
      window.clearTimeout(holdTimer);
      holdTimer = window.setTimeout(() => {
        holding = true;
        underWay();
        steer();
      }, HOLD_MS);
    },
    drag(dx, dy): void {
      hooks.world()?.look(-dx * LOOK, dy * LOOK);
    },
    lift(): boolean {
      window.clearTimeout(holdTimer);
      const was = holding;
      holding = false;
      if (was) steer();
      return was;
    },
  };
}

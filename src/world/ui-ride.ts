/**
 * The board on the bars and the sprint button, as the page shows them: a few times a second the
 * scene is asked what the legs are doing, and only what has changed is written down.
 */
import type { RideReading } from "./rover";
import { CRITICAL_WATTS } from "./ride-power";

/** Milliseconds between two looks at the numbers: often enough to follow, seldom enough to read */
const READ_EVERY_MS = 400;
/** Remembers, in this browser only, that one has sprinted: from then on nobody is told how */
const SPRINTED_KEY = "shanye.sprinted.v1";
/** What a number has to change by before another is written, so that none flickers between two */
const HOLDS = { speed: 0.05, grade: 0.7, watts: 2, cadence: 1.5 } as const;

type Shown = keyof typeof HOLDS;

/** The number to show next: the one that stands there, unless the new one is clearly another */
export function settled(shown: number, now: number, holds: number): number {
  return Math.abs(now - shown) < holds && now !== 0 ? shown : now;
}

/** The four numbers in the units a rider reads them in: km/h, per cent, watts, turns a minute */
export function inRidersUnits({ speed, grade, watts, cadence }: RideReading): Record<Shown, number> {
  // As good as standing is standing
  return { speed: speed < 0.05 ? 0 : speed * 3.6, grade: grade * 100, watts, cadence };
}

/** Written as the language writes it, with a real minus and never a minus nought */
export function written(value: number, digits: number, language: string): string {
  const rounded = Number(value.toFixed(digits));
  const size = Math.abs(rounded).toLocaleString(language, {
    minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: false,
  });
  return rounded < 0 ? `\u2212${size}` : size;
}

export interface RideUi {
  /** On the bike now, or off it */
  riding(on: boolean): void;
  /** Whether a finger holds the sprint button */
  sprinting(): boolean;
  letGo(): void;
}

interface RideHooks {
  root: HTMLElement;
  reading(): RideReading | null;
  listen<E extends Event>(
    target: EventTarget, type: string, handler: (event: E) => void, options?: AddEventListenerOptions
  ): void;
  flag(name: string, on: boolean): void;
  read(key: string): string | null;
  write(key: string, value: string): void;
  /** The sprint button was pressed or let go */
  onSprint(): void;
}

export function mountRide(hooks: RideHooks): RideUi {
  const { root, listen, flag } = hooks;
  const board = root.querySelector<HTMLElement>("[data-ride-board]");
  const button = root.querySelector<HTMLButtonElement>("[data-pad-sprint]");
  const meter = board?.querySelector<HTMLElement>("[role=meter]");
  const places = new Map(
    (Object.keys(HOLDS) as Shown[]).map((name) => [name, board?.querySelector<HTMLElement>(`[data-ride-${name}]`)])
  );
  const language = document.documentElement.lang || "en";
  const shown: Record<Shown, number> = { speed: 0, grade: 0, watts: 0, cadence: 0 };
  let timer = 0;
  let finger: number | null = null;
  let sprinted = hooks.read(SPRINTED_KEY) === "1";
  flag("data-sprinted", sprinted);

  const put = (name: Shown, value: number): void => {
    shown[name] = settled(shown[name], value, HOLDS[name]);
    const place = places.get(name);
    const text = written(shown[name], name === "speed" ? 1 : 0, language);
    if (place && place.textContent !== text) place.textContent = text;
  };
  const stop = (): void => {
    window.clearInterval(timer);
    timer = 0;
  };
  const look = (): void => {
    if (!root.isConnected) return stop();
    const reading = hooks.reading();
    if (!reading) return;
    const units = inRidersUnits(reading);
    for (const name of places.keys()) put(name, units[name]);
    const left = reading.reserve.toFixed(3);
    if (root.style.getPropertyValue("--reserve") !== left) {
      root.style.setProperty("--reserve", left);
      meter?.setAttribute("aria-valuenow", String(Math.round(reading.reserve * 100)));
    }
    if (root.hasAttribute("data-spent") !== reading.spent) flag("data-spent", reading.spent);
    if (!sprinted && reading.watts > CRITICAL_WATTS) {
      sprinted = true;
      hooks.write(SPRINTED_KEY, "1");
      flag("data-sprinted", true);
    }
  };

  const release = (event?: PointerEvent): void => {
    if (finger === null || (event && event.pointerId !== finger)) return;
    finger = null;
    button?.removeAttribute("data-held");
    hooks.onSprint();
  };
  if (button) {
    // A finger that rests on the button sprints: it neither scrolls nor opens a menu
    listen(button, "touchstart", (event: TouchEvent) => event.preventDefault(), { passive: false });
    listen(button, "contextmenu", (event: Event) => event.preventDefault());
    listen(button, "pointerdown", (event: PointerEvent) => {
      if (finger !== null) return;
      event.preventDefault();
      finger = event.pointerId;
      button.setPointerCapture(event.pointerId);
      button.setAttribute("data-held", "");
      hooks.onSprint();
    });
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
      listen(button, type, (event: PointerEvent) => release(event));
    }
  }

  return {
    riding(on): void {
      stop();
      if (!on) return release();
      look();
      timer = window.setInterval(look, READ_EVERY_MS);
    },
    sprinting: () => finger !== null,
    letGo: () => release(),
  };
}

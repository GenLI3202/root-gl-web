/**
 * The study's round window as a place of its own: whoever stops before it, or presses it, is taken
 * up to it, and the picture is then the whole ring with the far bank in it, as one would hang it on a
 * wall. On the page it has no more than the way back that the bookcases have too.
 */
import type { Pose, Vec3 } from "../camera";
import type { Nook } from "../stage";
import { make } from "./books/card";
import { MOON, ROOM, headingIn, inCabin, inValley } from "./plan";
import { PLACE } from "../layout";

export const MOON_WINDOW = "window";

/** The eye stands so far before the wall, so that the bank lies in the ring as large as from the room */
const FAR = 4.9;
const EYE_OVER = 0.02;
/** What is left about the ring, as a part of its radius: over and under it, and at either side */
const ABOUT = { high: 1.14, wide: 1.06 } as const;
/** Where one stands meanwhile, in the cabin's frame: beside the ring, before the end of the next case */
const STAND: Vec3 = [1.27, ROOM.floor, 3.2];
/** Metres before the window within which one stops before it, the tea table between */
const STOPPED_BEFORE = 3.6;
/** A press that moves less than so many points is a press */
const SLOP = 7;

export interface Screen {
  wide: number;
  high: number;
}

/** How the window is looked at from close by: all of the ring, whatever the shape of the screen */
export function moonPose({ wide, high }: Screen): Pose {
  const half = Math.max(MOON.rim * ABOUT.high, (MOON.rim * ABOUT.wide * high) / wide) / FAR;
  const fov = (Math.atan(half) * 360) / Math.PI;
  return {
    position: inValley([MOON.x, MOON.y + EYE_OVER, ROOM.halfZ - FAR]),
    target: inValley([MOON.x, MOON.y, ROOM.halfZ]),
    // Reckoned for this very screen: it is not to be widened for a narrow one
    fov,
    widest: fov,
  };
}

/** Whether a look from within the room meets the window or its ring */
export function meetsMoon(origin: Vec3, direction: Vec3): boolean {
  const [x, z] = inCabin(origin[0], origin[2]);
  const [ax, az] = inCabin(origin[0] + direction[0], origin[2] + direction[2]);
  const t = (ROOM.halfZ - z) / (az - z);
  if (!(t > 0) || az <= z) return false;
  const y = origin[1] - PLACE.cabin.y + direction[1] * t;
  return Math.hypot(x + (ax - x) * t - MOON.x, y - MOON.y) < MOON.rim;
}

const FRONT: Vec3 = [MOON.x, MOON.y, ROOM.halfZ];

export const moonNook = (screen: () => Screen): Nook => ({
  id: MOON_WINDOW,
  at: inValley(STAND),
  heading: headingIn([MOON.x, 0, 0], FRONT),
  front: inValley(FRONT),
  within: STOPPED_BEFORE,
  // One looks at it who looks at any part of the ring
  facing: (away) => Math.atan(MOON.rim / away),
  // Straight on from where one stands: a step back, and the window is free beside one
  beyond: inValley([STAND[0], MOON.y, ROOM.halfZ + 6]),
  look: () => moonPose(screen()),
});

/** The page's part while one is there: the way back, by its button, by Escape or by a press on the picture */
export class MoonPage {
  private readonly root: HTMLElement;
  private shown = false;

  constructor(private readonly host: HTMLElement, private readonly world: HTMLElement | null, stepBack: string, private readonly leave: () => void) {
    const back = make("button", "case-back", stepBack);
    back.type = "button";
    this.root = make("div", "study-case study-window", make("div", "case-bar", back));
    this.root.tabIndex = -1;
    let from: PointerEvent | null = null;
    this.root.addEventListener("pointerdown", (event) => {
      from = event;
    });
    this.root.addEventListener("click", (event) => {
      const dragged = from !== null && Math.hypot(event.clientX - from.clientX, event.clientY - from.clientY) > SLOP;
      from = null;
      if (!dragged || event.target === back) this.leave();
    });
    window.addEventListener("keydown", this.key, true);
  }

  private readonly key = (event: KeyboardEvent): void => {
    if (!this.shown || event.key !== "Escape" || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    this.leave();
  };

  /** Lays it over the picture or takes it away; whether that was anything new */
  show(on: boolean): boolean {
    if (on === this.shown) return false;
    this.shown = on;
    this.host.hidden = !on;
    if (on) {
      this.host.replaceChildren(this.root);
      this.world?.setAttribute("data-shelf", MOON_WINDOW);
      // The next key that goes about the page finds the way back; nothing is ringed until then
      this.root.focus({ preventScroll: true });
    } else {
      this.root.remove();
      this.world?.removeAttribute("data-shelf");
    }
    return true;
  }

  dispose(): void {
    window.removeEventListener("keydown", this.key, true);
  }
}

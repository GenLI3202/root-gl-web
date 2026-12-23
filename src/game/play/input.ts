import { focusKind, isGameKey } from "./keys";

/**
 * Keyboard, mouse and touch gathered into one intent per frame. Held controls are read as they
 * stand; presses are edges that `read` hands out once.
 */

export interface Intent {
  /** Strafe right, rise, fly forward: each -1..1 in the frame of the view. */
  moveX: number;
  moveY: number;
  moveZ: number;
  boost: boolean;
  /** Turn of the view since the last read, in radians: right and up are positive. */
  lookX: number;
  lookY: number;
  /** The main action is held: winds a throw up while a ball is in hand. */
  action: boolean;
  /** The main action was pressed: plucks when no ball is in hand. */
  actionPressed: boolean;
  pluckPressed: boolean;
  solverPressed: boolean;
  recallPressed: boolean;
  /** Bounce the ball off the orbit line in reach. */
  dribblePressed: boolean;
  /** Open the page of the round. */
  pagePressed: boolean;
  /** Starts the timed game, or gives a running one up. */
  timedPressed: boolean;
  /** Bullet time is held. */
  slow: boolean;
  rewind: boolean;
  pausePressed: boolean;
  mutePressed: boolean;
  /** Any key, button or touch went down: skips the opening and lets sound start. */
  anyPressed: boolean;
}

const MOUSE_SENS = 0.0023;
/** The most pixels one move of a free pointer counts for: coming back over the picture is a jump. */
const FREE_STEP = 90;
const TOUCH_SENS = 0.0052;
const KEY_TURN = 1.7;
const STICK_RADIUS = 56;

export type TouchButton = "action" | "rewind" | "dribble" | "slow" | "solver";

export class Input {
  private readonly keys = new Set<string>();
  private readonly pressed = new Set<string>();
  private lookX = 0;
  private lookY = 0;
  private mouseDown = false;
  private mouseSlow = false;
  private any = false;
  private stickId = -1;
  private stickX = 0;
  private stickY = 0;
  private stickOriginX = 0;
  private stickOriginY = 0;
  private lookId = -1;
  private lookLastX = 0;
  private lookLastY = 0;
  private readonly buttons: Record<TouchButton, boolean> = {
    action: false,
    rewind: false,
    dribble: false,
    slow: false,
    solver: false,
  };
  private readonly off: (() => void)[] = [];
  /** True once a touch has been seen: the game then shows its touch controls. */
  touch = false;
  /** Called when the stick moves, with its offset in -1..1, or null when it is let go. */
  onStick: ((x: number, y: number, originX: number, originY: number) => void) | null = null;
  onStickEnd: (() => void) | null = null;

  constructor(private readonly surface: HTMLElement) {
    const on = <K extends keyof WindowEventMap>(
      target: Window | HTMLElement | Document,
      type: K,
      handler: (event: WindowEventMap[K]) => void,
      options?: AddEventListenerOptions,
    ): void => {
      target.addEventListener(type, handler as EventListener, options);
      this.off.push(() => target.removeEventListener(type, handler as EventListener, options));
    };
    on(window, "keydown", (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      // A key that presses a focused button, or moves the keyboard on, is not read as play
      if (!isGameKey(e.code, focusKind(e.target))) return;
      if (!e.repeat) {
        this.pressed.add(e.code);
        this.any = true;
      }
      this.keys.add(e.code);
      if (e.code === "Space" || e.code.startsWith("Arrow")) e.preventDefault();
    });
    on(window, "keyup", (e) => this.keys.delete(e.code));
    on(window, "blur", () => this.release());
    on(surface, "mousedown", (e) => {
      if (e.button !== 0) return;
      this.mouseDown = true;
      this.pressed.add("Mouse");
      this.any = true;
      if (!this.touch && document.pointerLockElement !== surface) {
        // Not every browser lets a page hide the pointer; the arrow keys turn the view as well
        void Promise.resolve(surface.requestPointerLock?.()).catch(() => undefined);
      }
    });
    on(surface, "mousedown", (e) => {
      if (e.button === 2) this.mouseSlow = true;
    });
    on(window, "mouseup", (e) => {
      if (e.button === 0) this.mouseDown = false;
      if (e.button === 2) this.mouseSlow = false;
    });
    on(window, "mousemove", (e) => {
      if (this.touch) return;
      const held = document.pointerLockElement === surface;
      // The view turns with the pointer over the picture before the first click has taken hold
      // of it: a new player told to move the crosshair moves the mouse, and it has to answer
      if (!held && e.target !== surface) return;
      const most = held ? Infinity : FREE_STEP;
      this.lookX += Math.max(-most, Math.min(most, e.movementX)) * MOUSE_SENS;
      this.lookY -= Math.max(-most, Math.min(most, e.movementY)) * MOUSE_SENS;
    });
    on(surface, "contextmenu", (e) => e.preventDefault());
    on(surface, "touchstart", (e) => this.touchStart(e), { passive: false });
    on(surface, "touchmove", (e) => this.touchMove(e), { passive: false });
    on(surface, "touchend", (e) => this.touchEnd(e), { passive: false });
    on(surface, "touchcancel", (e) => this.touchEnd(e), { passive: false });
  }

  /** A touch button of the interface went down or up. */
  setButton(name: TouchButton, down: boolean): void {
    if (down && !this.buttons[name]) {
      this.pressed.add(`Touch:${name}`);
      this.any = true;
    }
    this.buttons[name] = down;
  }

  read(dt: number): Intent {
    const k = this.keys;
    const axis = (plus: string[], minus: string[]): number =>
      (plus.some((c) => k.has(c)) ? 1 : 0) - (minus.some((c) => k.has(c)) ? 1 : 0);
    const turnX = axis(["ArrowRight"], ["ArrowLeft"]) * KEY_TURN * dt;
    const turnY = axis(["ArrowUp"], ["ArrowDown"]) * KEY_TURN * dt;
    const p = this.pressed;
    const intent: Intent = {
      moveX: axis(["KeyD"], ["KeyA"]) + this.stickX,
      moveY: axis(["Space"], ["KeyC"]),
      moveZ: axis(["KeyW"], ["KeyS"]) - this.stickY,
      boost: k.has("ShiftLeft") || k.has("ShiftRight"),
      lookX: this.lookX + turnX,
      lookY: this.lookY + turnY,
      action: this.mouseDown || this.buttons.action || k.has("Enter"),
      actionPressed: p.has("Mouse") || p.has("Touch:action") || p.has("Enter"),
      pluckPressed: p.has("KeyE"),
      solverPressed: p.has("KeyF") || p.has("Touch:solver"),
      recallPressed: p.has("KeyQ"),
      dribblePressed: p.has("KeyB") || p.has("Touch:dribble"),
      pagePressed: p.has("KeyG"),
      timedPressed: p.has("KeyT"),
      // A tap shorter than a frame still asks once
      slow: k.has("KeyV") || p.has("KeyV") || this.mouseSlow || this.buttons.slow,
      rewind: k.has("KeyR") || this.buttons.rewind,
      pausePressed: p.has("KeyP") || p.has("Escape"),
      mutePressed: p.has("KeyM"),
      anyPressed: this.any,
    };
    this.lookX = 0;
    this.lookY = 0;
    this.any = false;
    p.clear();
    return intent;
  }

  /** Lets go of everything held, as when the window loses focus. */
  release(): void {
    this.keys.clear();
    this.mouseDown = false;
    this.mouseSlow = false;
    this.buttons.action = false;
    this.buttons.rewind = false;
    this.buttons.dribble = false;
    this.buttons.slow = false;
    this.buttons.solver = false;
    this.stickId = -1;
    this.stickX = 0;
    this.stickY = 0;
    this.lookId = -1;
    this.onStickEnd?.();
  }

  dispose(): void {
    for (const off of this.off) off();
    if (document.pointerLockElement === this.surface) document.exitPointerLock();
  }

  private touchStart(e: TouchEvent): void {
    e.preventDefault();
    this.touch = true;
    this.any = true;
    const half = this.surface.clientWidth / 2;
    for (const t of Array.from(e.changedTouches)) {
      if (t.clientX < half && this.stickId < 0) {
        this.stickId = t.identifier;
        this.stickOriginX = t.clientX;
        this.stickOriginY = t.clientY;
        this.onStick?.(0, 0, t.clientX, t.clientY);
      } else if (this.lookId < 0) {
        this.lookId = t.identifier;
        this.lookLastX = t.clientX;
        this.lookLastY = t.clientY;
      }
    }
  }

  private touchMove(e: TouchEvent): void {
    e.preventDefault();
    for (const t of Array.from(e.changedTouches)) {
      if (t.identifier === this.stickId) {
        let x = (t.clientX - this.stickOriginX) / STICK_RADIUS;
        let y = (t.clientY - this.stickOriginY) / STICK_RADIUS;
        const l = Math.hypot(x, y);
        if (l > 1) {
          x /= l;
          y /= l;
        }
        this.stickX = x;
        this.stickY = y;
        this.onStick?.(x, y, this.stickOriginX, this.stickOriginY);
      } else if (t.identifier === this.lookId) {
        this.lookX += (t.clientX - this.lookLastX) * TOUCH_SENS;
        this.lookY -= (t.clientY - this.lookLastY) * TOUCH_SENS;
        this.lookLastX = t.clientX;
        this.lookLastY = t.clientY;
      }
    }
  }

  private touchEnd(e: TouchEvent): void {
    e.preventDefault();
    for (const t of Array.from(e.changedTouches)) {
      if (t.identifier === this.stickId) {
        this.stickId = -1;
        this.stickX = 0;
        this.stickY = 0;
        this.onStickEnd?.();
      } else if (t.identifier === this.lookId) {
        this.lookId = -1;
      }
    }
  }
}

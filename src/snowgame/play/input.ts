/**
 * The player's hands. Two arrows steer, the space bar is low, the arrow down puts the board across;
 * W A S D do the same. On glass the left thumb slides sideways and two buttons of the page are the
 * other two. They only move the body: what comes of it is the ride's matter. Every press is seen by
 * at least one step of the ride, however short it was.
 */
import type { Limbs } from "../sim/stance";

/** What the page has buttons for: low on the edge and up again, the board across */
export type Move = "low" | "across";
export const MOVES: readonly Move[] = ["low", "across"];
/** Something that can be held down */
export type Name = "left" | "right" | Move;

const KEYS: Record<string, Name> = {
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  Space: "low",
  ArrowDown: "across",
  KeyS: "across",
};
/** Whoever tries one of these first is off as well, and on foot they lead on */
const GO: readonly string[] = ["ArrowUp", "KeyW", "Enter"];

/** Pixels a thumb rests within, and moved so far it means all the way */
const REST = 7;
const REACH = 42;

export const STILL: Limbs = { steer: 0, crouch: 0, tall: 0, low: 0 };

interface Thumb {
  id: number;
  x: number;
  y: number;
  aside: number;
}

export class Hands {
  /** What a script or a recording asks for, instead of the player */
  script: ((time: number) => Partial<Limbs>) | null = null;
  /** Called on the first key or touch */
  onFirst: (() => void) | null = null;
  /** Called on every press of one of the two */
  onMove: ((move: Move) => void) | null = null;
  /** Any key or touch at all: for the chair, and for hurrying on */
  onAny: ((code: string | null) => void) | null = null;
  /** Where the left thumb is and how far it has gone aside, -1 … 1; for the page to draw */
  onThumb: ((at: Thumb | null) => void) | null = null;
  /** Something lies over the mountain that has the keys for itself */
  away = false;
  /** What is down, by key or by button, the last one last */
  private readonly down = new Map<string, Name>();
  private readonly struck = new Set<Move>();
  /** Held since before the last `drop`: they count no more until they have been let go */
  private readonly old = new Map<string, Name>();
  private thumb: Thumb | null = null;
  /** Another finger on the glass, or a key that only says go: nothing it could steer, but somebody is there */
  private readonly others = new Set<number | string>();
  private readonly off = new AbortController();

  constructor(private readonly surface: HTMLElement) {
    const { signal } = this.off;
    window.addEventListener("keydown", (e) => this.key(e), { signal });
    window.addEventListener("keyup", (e) => this.up(e.code), { signal });
    window.addEventListener("blur", () => this.release(), { signal });
    surface.addEventListener("pointerdown", (e) => this.press(e), { signal });
    // Claimed as a touch as well: Safari would turn back a page for a thumb coming from its edge
    surface.addEventListener("touchstart", (e) => e.preventDefault(), { signal, passive: false });
    surface.addEventListener("pointermove", (e) => this.drag(e), { signal });
    for (const name of ["pointerup", "pointercancel"] as const) {
      surface.addEventListener(name, (e) => this.lift(e), { signal });
    }
  }

  dispose(): void {
    this.off.abort();
  }

  holds(what: Name): boolean {
    return [...this.down.values()].includes(what);
  }

  /** What is held down now, as one would name it */
  get names(): readonly Name[] {
    const { steer, crouch, low } = this.now;
    return [
      ...(steer < -0.15 ? (["left"] as const) : steer > 0.15 ? (["right"] as const) : []),
      ...(low ? (["low"] as const) : []),
      ...(crouch ? (["across"] as const) : []),
    ];
  }

  /** Keys that count no more until they have been let go */
  get stale(): readonly Name[] {
    return [...new Set(this.old.values())];
  }

  /** Whether anything at all is pressed */
  get busy(): boolean {
    return this.down.size > 0 || this.thumb !== null || this.others.size > 0;
  }

  /** What is held now is over, or one thing of it: it counts again once it has been let go and taken up anew */
  drop(only?: Move): void {
    for (const [by, name] of this.down) if (!only || name === only) this.old.set(by, name);
    if (only) {
      for (const by of this.old.keys()) this.down.delete(by);
      this.struck.delete(only);
      return;
    }
    // A thumb that only rests there holds nothing
    if (this.thumb && this.thumb.aside !== 0) {
      this.old.set(`finger ${this.thumb.id}`, this.thumb.aside < 0 ? "left" : "right");
      this.point(null);
    }
    this.down.clear();
    this.struck.clear();
  }

  release(): void {
    this.old.clear();
    this.down.clear();
    this.struck.clear();
    this.others.clear();
    this.point(null);
  }

  private point(at: Thumb | null): void {
    this.thumb = at;
    this.onThumb?.(at);
  }

  private take(by: string, name: Name): void {
    this.old.delete(by);
    this.down.delete(by);
    this.down.set(by, name);
    if (name !== "low" && name !== "across") return;
    this.struck.add(name);
    this.onMove?.(name);
  }

  private up(by: string): void {
    // A key let go counts whatever else is held, or it would stay down
    this.down.delete(by);
    this.old.delete(by);
    this.others.delete(by);
  }

  /** One of the page's two buttons, under a finger or let go of; `by` tells several fingers apart */
  move(move: Move, on: boolean, by: number | string = 0): void {
    if (!on) {
      this.up(`button ${by}`);
      return;
    }
    if (this.away) return;
    this.first();
    this.take(`button ${by}`, move);
  }

  private key(e: KeyboardEvent): void {
    const target = e.target instanceof Element ? e.target : null;
    const button = target?.closest("a, button");
    // Still held from the ride as a card came up: that does not press the card's button
    if (e.repeat && e.code === "Space" && button) e.preventDefault();
    if (this.away || e.metaKey || e.ctrlKey || e.altKey) return;
    if (target?.closest("input, textarea, select")) return;
    const name = KEYS[e.code];
    if (!e.repeat && !button) this.onAny?.(e.code);
    if (!name) {
      if (button || !GO.includes(e.code)) return;
      e.preventDefault();
      this.others.add(e.code);
      this.first();
      return;
    }
    // A button that has the keyboard is pressed by the space bar
    if (e.code === "Space" && button) return;
    e.preventDefault();
    if (e.repeat || this.old.has(e.code)) return;
    this.first();
    this.take(e.code, name);
  }

  private first(): void {
    const call = this.onFirst;
    this.onFirst = null;
    call?.();
  }

  private press(e: PointerEvent): void {
    this.first();
    this.onAny?.(null);
    if (e.pointerType === "mouse") return;
    this.surface.setPointerCapture(e.pointerId);
    this.others.add(e.pointerId);
    if (this.thumb || e.clientX > this.surface.clientWidth * 0.55) return;
    this.point({ id: e.pointerId, x: e.clientX, y: e.clientY, aside: 0 });
  }

  private drag(e: PointerEvent): void {
    const { thumb } = this;
    if (thumb?.id !== e.pointerId) return;
    const gone = e.clientX - thumb.x;
    // The middle comes along when the thumb wanders off, so that the way back is never long
    const over = Math.abs(gone) - REACH * 1.25;
    if (over > 0) thumb.x += Math.sign(gone) * over;
    const far = Math.max(0, Math.abs(gone) - REST) / (REACH - REST);
    thumb.aside = Math.sign(gone) * Math.min(1, far * 1.15);
    this.point(thumb);
  }

  private lift(e: PointerEvent): void {
    this.others.delete(e.pointerId);
    this.old.delete(`finger ${e.pointerId}`);
    if (this.thumb?.id === e.pointerId) this.point(null);
  }

  /** Of two opposite keys held at once, the one pressed last counts */
  private get now(): Limbs {
    let steer = this.thumb?.aside ?? 0;
    for (const name of this.down.values()) {
      if (name === "left") steer = -1;
      else if (name === "right") steer = 1;
    }
    return { steer, crouch: this.holds("across") ? 1 : 0, tall: 0, low: this.holds("low") ? 1 : 0 };
  }

  /** What the body does in this step */
  read(time: number): Limbs {
    if (this.script) return { ...STILL, ...this.script(time) };
    const { now, struck } = this;
    if (struck.has("low")) now.low = 1;
    if (struck.has("across")) now.crouch = 1;
    struck.clear();
    return now;
  }
}

/**
 * The player's hands. Keyboard: left and right are the edges, up stands tall, down crouches;
 * W A S D do the same. Touch: the left thumb slides sideways, the right one up and down. The moves
 * of the course have keys of their own, and round buttons on the page do the same as they do.
 */
import type { Controls } from "../sim/ride";

const KEYS: Record<string, "left" | "right" | "up" | "down"> = {
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  ArrowUp: "up",
  KeyW: "up",
  ArrowDown: "down",
  KeyS: "down",
};

/** The moves on keys: brake across the hill, drift like a leaf, change edges, help in a fall, hop,
 *  the edge alone, the other foot in front */
export type Move = "slip" | "leaf" | "turn" | "help" | "hop" | "carve" | "switch";
export const MOVE_KEYS: Record<string, Move> = {
  Space: "slip",
  KeyQ: "leaf",
  KeyE: "turn",
  KeyF: "help",
  KeyR: "hop",
  KeyC: "carve",
  KeyX: "switch",
};

/** Something that can be held down: an arrow, or a move */
export type Name = "left" | "right" | "up" | "down" | Move;

/** Seconds that a tap on the edge change keeps steering */
const LATCH = 1.1;

/** A thumb moved this far, in pixels, means all the way */
const REACH = 46;
const REST = 8;

interface Thumb {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
}

export class Hands {
  /** What a script or a recording asks for, instead of the player */
  script: ((time: number) => Partial<Controls>) | null = null;
  /** Called on the first key or touch */
  onFirst: (() => void) | null = null;
  private readonly down = new Map<string, number>();
  /** Something lies over the mountain that has the keys for itself */
  away = false;
  /** Moves held down now, and called on every press of one */
  readonly held = new Set<Move>();
  onMove: ((move: Move) => void) | null = null;
  /** Any key or touch at all: for the chair, and for hurrying on */
  onAny: ((code: string | null) => void) | null = null;
  /** Held since before the last `drop`: codes of arrows, moves, thumbs; and which thumb is which */
  private readonly old = new Set<string>();
  private readonly lifts = new Map<number, string>();
  private latch = { side: 0, left: 0 };
  private order = 0;
  private left: Thumb | null = null;
  private right: Thumb | null = null;
  private readonly off = new AbortController();

  constructor(private readonly surface: HTMLElement) {
    const { signal } = this.off;
    window.addEventListener("keydown", (e) => this.key(e, true), { signal });
    window.addEventListener("keyup", (e) => this.key(e, false), { signal });
    window.addEventListener("blur", () => this.release(), { signal });
    surface.addEventListener("pointerdown", (e) => this.press(e), { signal });
    // Claimed as a touch as well: Safari would turn back a page for a thumb coming from its edge
    surface.addEventListener("touchstart", (e) => e.preventDefault(), { signal, passive: false });
    surface.addEventListener("pointermove", (e) => this.drag(e), { signal });
    for (const name of ["pointerup", "pointercancel"] as const) {
      surface.addEventListener(name, (e) => this.lift(e), { signal });
    }
  }

  /** What is held down now, as one would name it: the arrows, the brake, the leaf */
  get names(): readonly Name[] {
    const { steer, crouch, tall } = this.read(0);
    const arrow = this.latched ? 0 : steer;
    const slip = this.held.has("slip");
    return [
      ...(arrow < -0.15 ? (["left"] as const) : arrow > 0.15 ? (["right"] as const) : []),
      ...(slip ? (["slip"] as const) : crouch > 0.3 ? (["down"] as const) : tall > 0.3 ? (["up"] as const) : []),
      ...(this.held.has("leaf") ? (["leaf"] as const) : []),
    ];
  }

  /** Only a tap on the edge change steers now, nothing that is held */
  get latched(): boolean {
    return !this.script && this.latch.left > 0 && !this.left && !this.latest("left") && !this.latest("right");
  }

  /** Seconds it goes on */
  get tapped(): number {
    return this.latch.left;
  }

  /** Keys that count no more until they have been let go */
  get stale(): readonly Name[] {
    return [...this.old].map((what) => KEYS[what] ?? (what as Name));
  }

  /** Whether anything at all is pressed */
  get busy(): boolean {
    return this.down.size > 0 || this.held.size > 0 || this.left !== null || this.right !== null;
  }

  dispose(): void {
    this.off.abort();
  }

  /** What is held now is over: it counts again once it has been let go and taken up anew */
  drop(): void {
    for (const code of this.down.keys()) this.old.add(code);
    for (const move of this.held) this.old.add(move);
    for (const [thumb, name] of [["left", "left"], ["right", "down"]] as const) {
      // A thumb that only rests there holds nothing
      const at = this[thumb];
      if (!at || Math.max(Math.abs(at.dx), Math.abs(at.dy)) < REST) continue;
      this.old.add(name);
      this.lifts.set(at.id, name);
      this[thumb] = null;
    }
    this.down.clear();
    this.held.clear();
    this.latch.left = 0;
  }

  release(): void {
    this.old.clear();
    this.lifts.clear();
    this.down.clear();
    this.held.clear();
    this.latch.left = 0;
    this.left = null;
    this.right = null;
  }

  private key(e: KeyboardEvent, on: boolean): void {
    // A key let go counts whatever else is held, or it would stay down
    const move = MOVE_KEYS[e.code];
    if (!on) {
      this.down.delete(e.code);
      this.old.delete(e.code);
      if (move) this.move(move, false);
      return;
    }
    if (this.away || e.metaKey || e.ctrlKey || e.altKey) return;
    const target = e.target instanceof Element ? e.target : null;
    if (target?.closest("input, textarea, select")) return;
    const name = KEYS[e.code];
    const button = target?.closest("a, button");
    if (!e.repeat && !button) this.onAny?.(e.code);
    if (move && !this.onFirst && !(button && e.code === "Space")) {
      e.preventDefault();
      if (!e.repeat) this.move(move, true);
      return;
    }
    if (!name) {
      // Whoever tries the space bar or Enter first is off as well
      const go = move || e.code === "Enter";
      if (go && this.onFirst && !button) {
        e.preventDefault();
        this.first();
      }
      return;
    }
    e.preventDefault();
    if (!e.repeat) this.old.delete(e.code);
    if (this.old.has(e.code)) return;
    if (!this.down.has(e.code)) this.down.set(e.code, ++this.order);
    this.first();
  }

  /** A move begun or ended, by key or by one of the page's round buttons */
  move(move: Move, on: boolean): void {
    this.old.delete(move);
    if (!on) {
      this.held.delete(move);
      return;
    }
    this.first();
    this.held.add(move);
    this.onMove?.(move);
  }

  /** Steers to one side for a moment, as a tap on the edge change does */
  tapTo(side: number): void {
    this.latch = { side, left: LATCH };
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
    const thumb: Thumb = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
    if (e.clientX < this.surface.clientWidth / 2) this.left ??= thumb;
    else this.right ??= thumb;
  }

  private drag(e: PointerEvent): void {
    for (const thumb of [this.left, this.right]) {
      if (thumb?.id !== e.pointerId) continue;
      thumb.dx = e.clientX - thumb.x;
      thumb.dy = e.clientY - thumb.y;
      // The resting point comes along when the thumb wanders off
      const over = Math.abs(thumb.dx) - REACH * 1.3;
      if (over > 0) thumb.x += Math.sign(thumb.dx) * over;
    }
  }

  private lift(e: PointerEvent): void {
    this.old.delete(this.lifts.get(e.pointerId) ?? "");
    this.lifts.delete(e.pointerId);
    if (this.left?.id === e.pointerId) this.left = null;
    if (this.right?.id === e.pointerId) this.right = null;
  }

  /** Of two opposite keys held at once, the one pressed last counts */
  private latest(name: "left" | "right" | "up" | "down"): number {
    let latest = 0;
    for (const [code, order] of this.down) {
      if (KEYS[code] === name) latest = Math.max(latest, order);
    }
    return latest;
  }

  read(time: number, dt = 0): Controls {
    if (this.script) return { steer: 0, crouch: 0, tall: 0, ...this.script(time) };
    const slide = (d: number): number => {
      const far = Math.max(0, Math.abs(d) - REST) / (REACH - REST);
      return Math.sign(d) * Math.min(1, far * 1.2);
    };
    const [l, r] = [this.latest("left"), this.latest("right")];
    const [u, d] = [this.latest("up"), this.latest("down")];
    let steer = l === r ? 0 : l > r ? -1 : 1;
    let crouch = d > u ? 1 : 0;
    let tall = u > d ? 1 : 0;
    if (this.left) steer = slide(this.left.dx);
    if (this.right) {
      const pull = slide(this.right.dy);
      crouch = Math.max(0, pull);
      tall = Math.max(0, -pull);
    }
    if (steer !== 0) this.latch.left = 0;
    else if (this.latch.left > 0) steer = this.latch.side;
    this.latch.left = Math.max(0, this.latch.left - dt);
    if (this.held.has("slip")) crouch = 1;
    return { steer, crouch, tall };
  }
}

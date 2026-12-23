/**
 * What the game shows of itself on its root element as `data-*` attributes: the phase, the score,
 * the ball, the clock and the rest that the page's styles and the tests read.
 */
import { BODIES } from "../sim/system";
import type { BallMode, Vec3 } from "../sim/types";

const BALL_NAMES = ["orbit", "pull", "held", "flight", "home"] as const;

/** The state of the game the readout is written from, as it is this frame. */
export interface ReadoutView {
  /** The phase of the game, or "paused". */
  phase: string;
  world: {
    readonly state: { readonly ball: { readonly mode: BallMode }; readonly player: { readonly p: Vec3 } };
    /** Seconds on the clock of the sky. */
    readonly time: number;
  };
  tally: { readonly score: number; readonly panels: number; readonly lastHoop: string; readonly oops: number };
  echoes: number;
  /** The planet in the crosshair, 0 for none. */
  target: number;
  universe: string;
  /** An echo of the player flies. */
  ghost: boolean;
  /** The throw in the air, or the last one. */
  shot: { readonly oopAt: unknown; readonly counted: boolean; readonly solver: readonly number[] | null } | null;
  /** Stars of the Dipper lit. */
  dipper: number;
  onCourt: boolean;
  burns: number;
  timed: { readonly running: boolean; readonly left: number; readonly made: number };
  resultsOpen: boolean;
  reduceFlashing: boolean;
  gravity: number;
  /** The crosshair is in the solver's ring. */
  locked: boolean;
  /** The throw line drawn is the yellow one. */
  lineIn: boolean;
  skills: {
    readonly ink: { readonly total: number };
    readonly dribble: { readonly combo: number };
    readonly bounces: number;
    readonly nearString: boolean;
  };
  /** Panels on the page, and whether the book is open. */
  page: number;
  book: boolean;
  solving: boolean;
  timeScale: number;
  /** The cards made in this browser, by id, joined with commas. */
  cards: string;
  /** The universe some parts of the figure are drawn in, half through a door; "" for none. */
  across: string;
  /** The view's turn from the start heading and above the horizon, in radians. */
  yaw: number;
  pitch: number;
}

/** Writes each value of the readout of `view` with `put`. */
export function readOut(view: ReadoutView, put: (key: string, value: string) => void): void {
  put("phase", view.phase);
  put("ball", BALL_NAMES[view.world.state.ball.mode]);
  put("score", String(view.tally.score));
  put("panels", String(view.tally.panels));
  put("echoes", String(view.echoes));
  put("target", view.target > 0 ? BODIES[view.target].id : "");
  put("hoop", view.tally.lastHoop);
  put("universe", view.universe);
  // "1" while an echo of the player flies; "1" in `oop` while a ball it caught is on its way
  put("ghost", view.ghost ? "1" : "");
  put("oop", view.shot?.oopAt && !view.shot.counted ? "1" : "");
  put("oops", String(view.tally.oops));
  put("cards", view.cards);
  put("across", view.across);
  put("dipper", String(view.dipper));
  put("court", view.onCourt ? "1" : "");
  put("burns", String(view.burns));
  // Whole seconds left in a timed game ("" when none runs) and the baskets of the last one
  put("timed", view.timed.running ? String(Math.ceil(view.timed.left)) : "");
  put("timedMade", String(view.timed.made));
  put("results", view.resultsOpen ? "1" : "");
  // Less flashing was asked for: the page's own little movements hold still as well
  put("calm", view.reduceFlashing ? "1" : "");
  // "-1" while the scrapbook has gravity turned over
  put("gravity", String(view.gravity));
  put("lock", view.locked ? "1" : "");
  // "in" while the throw line drawn is the yellow one, the throw that goes in if let go now
  put("line", view.lineIn ? "in" : "");
  // Ink in hundredths of a pot, the row of bounces on the beat, and whether a string is in reach
  put("ink", String(Math.round(view.skills.ink.total * 100)));
  put("combo", String(view.skills.dribble.combo));
  put("bounces", String(view.skills.bounces));
  put("string", view.skills.nearString ? "1" : "");
  put("page", String(view.page));
  put("book", view.book ? "1" : "");
  // "1" while the solver shows its work; steps it has shown for the last throw it made
  put("solving", view.solving ? "1" : "");
  put("solved", String(view.shot?.solver?.length ?? 0));
  // Speed of time in hundredths, as the player has it
  put("time", String(Math.round(view.timeScale * 100)));
  // Where the player is, to the whole unit: enough to find the way to a place by the keys alone
  const at = view.world.state.player.p;
  put("at", `${Math.round(at.x)},${Math.round(at.y)},${Math.round(at.z)}`);
  // Seconds on the clock of the sky, by which the planets move: a tenth is enough to find one
  put("clock", view.world.time.toFixed(1));
  // Whole degrees the player looks to the right of the start heading and above the horizon
  put("yaw", String(Math.round((view.yaw * 180) / Math.PI)));
  put("pitch", String(Math.round((view.pitch * 180) / Math.PI)));
}

/** The `data-*` attributes of the root, written only when a value changes. */
export class Readout {
  private readonly values: Record<string, string> = {};

  constructor(private readonly root: HTMLElement) {}

  readonly put = (key: string, value: string): void => {
    if (this.values[key] === value) return;
    this.values[key] = value;
    this.root.dataset[key] = value;
  };

  /** Takes every attribute written off the root again. */
  clear(): void {
    for (const key of Object.keys(this.values)) {
      delete this.root.dataset[key];
      delete this.values[key];
    }
  }
}

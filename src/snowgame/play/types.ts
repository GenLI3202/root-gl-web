/** What the game tells its page, and what the page gives it. */
import type { Day } from "../sim/day";
import type { Gift } from "../cave/gifts";
import type { Skill, SkillBook } from "../sim/skills";
import type { Encounter, Meeting } from "./encounter";
import type { Hint } from "./hints";
import type { Move } from "./input";
import type { Key } from "./moves";
import type { Caption } from "../drawing/paper";
import type { Shelf } from "./shadow";
import type { Word } from "./words";

export type Phase =
  | "ready"
  | "riding"
  | "lift"
  | "card"
  | "learning"
  | "paused"
  /** In a cave: falling, being asked, among the stars, time running back, on foot */
  | "cave"
  | "ask"
  | "star"
  | "rewind"
  | "walk"
  | "above"
  | "drawn";

/** What the page shows of the game, new with every picture */
export interface State {
  phase: Phase;
  run: number;
  lives: number;
  coins: number;
  helmet: boolean;
  flow: number;
  /** Moves the rider has: would they do something, is this the moment, are they held */
  moves: Record<Move, Key>;
  lying: boolean;
  /** What is explained now, beside its key */
  hint: Hint | null;
  /** On the chair, with nothing to do but look or hurry on */
  idle: boolean;
  /** The ring round the seat of the chair that comes, 1 … 0 */
  ring: number | null;
  /** The white between two pictures of the lift */
  white: number;
  /** What has been brought back from a cave, and how much the lens slows things: 0 … 1 */
  gifts: string;
  lens: number;
  /** Where the rider is in the picture, 0 … 1 */
  at: { x: number; y: number };
}

export interface GameOptions {
  canvas: HTMLCanvasElement;
  /** The sheet the last picture is drawn on, over the canvas */
  sheet: HTMLCanvasElement;
  /** Pixels that the words and buttons under it take up at the window's lower edge */
  under: () => number;
  /** Where the other game opens when one falls through a cave; null: no caves */
  gate: HTMLElement | null;
  caption: (day: Day) => Caption;
  surface: HTMLElement;
  goofy: boolean;
  calm: boolean;
  /** The skills as they are stored, read anew each time: another tab may have learned one */
  book: () => SkillBook;
  onBook: (book: SkillBook) => void;
  /** Where one's own last day is kept */
  ghost: Shelf;
  onPhase: (phase: Phase) => void;
  /** `coins`: what it has brought or cost */
  onWord: (word: Word, tone: "good" | "bad" | "plain", coins?: number, seconds?: number) => void;
  onState: (state: State) => void;
  /** A move was asked for that the player does not have; the ride waits */
  onLocked: (skill: Skill) => void;
  /** The chair has a lesson to show */
  onLesson: (skill: Skill) => void;
  /** What has happened where a move is practised */
  onMeet: (news: Meeting, met: Encounter) => void;
  /** Back out of a cave, with these */
  onGifts: (gifts: readonly Gift[]) => void;
}

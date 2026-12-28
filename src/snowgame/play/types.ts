/** What the game tells its page, and what the page gives it. */
import type { Day } from "../sim/day";
import type { Gift } from "../cave/gifts";
import type { Skill, SkillBook } from "../sim/skills";
import type { Fall, Line } from "./coach";
import type { Encounter, Mark, Meeting } from "./encounter";
import type { Hindrance } from "./hinders";
import type { Hint } from "./hints";
import type { Move } from "./input";
import type { Tone } from "./moments";
import type { Key } from "./moves";
import type { Caption } from "../drawing/paper";
import type { Shelf } from "./shadow";
import type { Text } from "./tips";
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

/** The name of a place in the picture, 0 … 1: what is done there. The key for it is said once one is there */
export interface Tag {
  /** Which of the steps it is, from 0 */
  step: number;
  x: number;
  y: number;
  name: Text;
  state: Mark;
}

/** The name of a way at the place where it begins, 0 … 1 */
export interface Signpost {
  word: "wayRed" | "wayBlue";
  x: number;
  y: number;
}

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
  /** The one thing that is asked for in words, and whether time goes slowly for it; what a colour
   *  means that is new; what one has fallen by; what is to be done at places ahead; which way is which */
  asks: Line | null;
  slow: boolean;
  means: Tone | null;
  fall: Fall | null;
  tags: readonly Tag[];
  ways: readonly Signpost[];
  /** On the chair, with nothing to do but look or hurry on */
  idle: boolean;
  /** The ring round the seat of the chair that comes, 1 … 0 */
  ring: number | null;
  /** The moment to sit down */
  ringNow: boolean;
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
  /** Whether slow-motion help is wanted: "off", or anything else */
  slow: Shelf;
  onPhase: (phase: Phase) => void;
  /** `coins`: what it has brought or cost */
  onWord: (word: Word, tone: "good" | "bad" | "plain", coins?: number, seconds?: number) => void;
  onState: (state: State) => void;
  /** A move was asked for that the player does not have; the ride waits */
  onLocked: (skill: Skill) => void;
  /** A key was pressed that does nothing now, and why */
  onRefused: (move: Move, why: Hindrance) => void;
  /** The chair has a lesson to show */
  onLesson: (skill: Skill) => void;
  /** What has happened where a move is practised */
  onMeet: (news: Meeting, met: Encounter) => void;
  /** Back out of a cave, with these */
  onGifts: (gifts: readonly Gift[]) => void;
}

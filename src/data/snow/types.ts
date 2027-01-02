import type { LessonStory } from "@/data/lessons/told";
import type { TrainingText } from "@/data/training-sessions";

/**
 * The snow school: a beginner's snowboard course laid out as a run from the lift station down.
 * Text that names a left or right foot is written once with both sides, `{left|right}`: the
 * regular rider's word first (left foot in front), the goofy rider's second. SnowText.astro prints
 * both and the page's front-foot switch (<html data-stance>) shows one.
 */
export type SnowText = TrainingText;

export type SnowLevelId = "lodge" | "flat" | "gentle" | "leaf" | "turn" | "next" | "lift";

/** Where the way parts after the run; each is a file of lessons and a story of its own */
export type SnowBranchId = "carve" | "slopes" | "tricks" | "park" | "powder";

/** What a lesson is good for, whichever part of the run it stands on */
export type SnowKindId = "safe" | "stand" | "speed" | "steer" | "around";

export interface SnowLevel {
  id: SnowLevelId;
  name: SnowText;
  /** what you can do when you leave this level */
  gate: SnowText;
}

/** One step of a lesson. `id` is a beat of the animation (docs/app/snow/src/scenes.js in the engine repo). */
export interface SnowStep {
  id: string;
  name: SnowText;
  text: SnowText;
}

/** A common mistake. With an `id` the player can show it. */
export interface SnowMistake {
  id?: string;
  name: SnowText;
  /** what it looks or feels like, and why it happens */
  look: SnowText;
  fix: SnowText;
}

/** A block of a lesson without an animation: gear, rules, what to do when someone is hurt */
export interface SnowBlock {
  title: SnowText;
  text?: SnowText;
  items?: SnowText[];
  /** two columns: a term and what it means */
  rows?: { head: SnowText; body: SnowText; mark?: string }[];
}

/** One animation of a lesson with its steps and mistakes. A lesson about both sides has two. */
export interface SnowPart {
  /** the animation, by its name in the engine */
  scene: string;
  /** the tab's name, when a lesson has more than one */
  name?: SnowText;
  steps: SnowStep[];
  mistakes: SnowMistake[];
}

export interface SnowLesson {
  id: string;
  level: SnowLevelId | SnowBranchId;
  title: SnowText;
  /** what this lesson teaches, one sentence */
  lead: SnowText;
  /** what has to be done before the animation makes sense: opens above it */
  first?: SnowBlock;
  parts?: SnowPart[];
  /** lines and shapes on its sign on the tree, in a square of 200: for a lesson with nothing to play */
  sign?: string;
  points: SnowText[];
  blocks?: SnowBlock[];
  /** how to practise, and how many times */
  drill?: SnowText[];
  /** ready for the next lesson when … */
  pass: SnowText[];
  safety: SnowText[];
  /** ids in refs.ts */
  src: string[];
}

/** A lesson as it stands on the site: with why one needs it and the captions of its pictures (story/) */
export interface SnowTold extends SnowLesson, LessonStory<SnowKindId> {}

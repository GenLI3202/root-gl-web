import type { LessonStory } from "@/data/lessons/told";
import type { TrainingText } from "@/data/training-sessions";

/**
 * The climbing course: from the foot of the wall to the top, in the order of docs/climb-course.md.
 * A sentence with a number says where it comes from, with a mark at its end: `{study}` for a published
 * measurement, `{model}` for simple statics of our own, `{practice}` for what coaches teach,
 * `{advice}` for what associations and reviews advise.
 * ClimbText.astro prints the marks as small labels.
 */
export type ClimbText = TrainingText;

export type ClimbLevelId = "ground" | "feet" | "holds" | "balance" | "steep" | "top";

/** Where the way parts beside the wall; each is a file of lessons and a story of its own */
export type ClimbBranchId = "holds-more" | "balance-more" | "steep-more" | "dynamic" | "beyond";

/** What a lesson is good for, whichever part of the wall it stands on */
export type ClimbKindId = "safe" | "read" | "save" | "stay" | "reach";

export interface ClimbLevel {
  id: ClimbLevelId;
  name: ClimbText;
}

/** One step of a lesson. `id` is a beat of the animation (docs/app/climb/src/scenes.js in the engine repo). */
export interface ClimbStep {
  id: string;
  name: ClimbText;
  text: ClimbText;
}

/** A common mistake. With an `id` the player can show it. */
export interface ClimbMistake {
  id?: string;
  name: ClimbText;
  /** what it looks or feels like, and why it happens */
  look: ClimbText;
  fix: ClimbText;
}

/** One animation of a lesson with its steps and mistakes */
export interface ClimbPart {
  /** the animation, by its name in the engine */
  scene: string;
  /** the tab's name, when a lesson has more than one */
  name?: ClimbText;
  steps: ClimbStep[];
  mistakes: ClimbMistake[];
  /** the slider of a scene that has one: its name, and what to say at its low end, if anything */
  dial?: { name: ClimbText; low?: ClimbText };
}

export interface ClimbLesson {
  id: string;
  level: ClimbLevelId | ClimbBranchId;
  title: ClimbText;
  /** the beginner's question this lesson answers */
  ask: ClimbText;
  /** the answer, one sentence */
  lead: ClimbText;
  parts: ClimbPart[];
  points: ClimbText[];
  drill: ClimbText[];
  /** ready for the next lesson when … */
  pass: ClimbText[];
  safety: ClimbText[];
  /** the strength sessions that prepare for it, by their ids in training-sessions.ts */
  strength?: string[];
  /** ids in refs.ts */
  src: string[];
}

/** A lesson as it stands on the site: with why one needs it and the captions of its pictures (story/) */
export interface ClimbTold extends ClimbLesson, LessonStory<ClimbKindId> {}

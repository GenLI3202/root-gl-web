/**
 * Three training boards and a few of their problems. What a problem is (holds, grade, setter) is
 * looked up and carries its sources; how it is climbed here is our own and lives apart from it.
 */
import type { TrainingText } from "@/data/training-sessions";

export type { TrainingText };

export type BoardId = "moon" | "kilter" | "tension";
export type Group = "easy" | "middle" | "hard" | "focus";
/** what a light means */
export type Role = "start" | "hand" | "foot" | "finish";
/** what a hold is for a hand; the holds themselves are in models/ */
export type HoldKind = "jug" | "edge" | "sloper" | "pinch" | "pocket" | "foot";
export type Limb = "LH" | "RH" | "LF" | "RF";

/** a place on a board by the maker's own naming, for example "F5" */
export type Place = string;

export interface BoardHold {
  role: Role;
}

export interface Source {
  url: string;
  /** what this page was read for */
  shows: string;
  /** day it was read, YYYY-MM-DD */
  read: string;
}

export interface Problem {
  id: string;
  board: BoardId;
  group: Group;
  /** the name as set; never translated away */
  name: string;
  /** our own rendering, where it helps */
  zh?: string;
  /** who set it, by the name given in public */
  setter?: string;
  /** why no setter is named */
  unsigned?: string;
  /** as the sources show it; Font is left out where they do not */
  grade: { font?: string; v: string };
  /** degrees the board leans at this grade */
  angle: number;
  version: string;
  trains: TrainingText;
  holds: Readonly<Record<Place, BoardHold>>;
  /** where a visitor can look it up */
  link: string;
  sources: readonly Source[];
  /** why there is only one source */
  single?: string;
  /** an exercise of ours, not a problem from the maker's list */
  ours?: true;
}

/** a foot that hangs free instead of standing on something */
export const FREE = "free";

export interface Go {
  limb: Limb;
  /** a place on the board; for a foot also FREE */
  to: Place;
  /** seconds */
  dur?: number;
  /** begins so long after the step, instead of after the one before */
  t?: number;
  arc?: number;
  up?: number;
  swing?: number;
}

export interface Step {
  /** what the caption says while it happens */
  say: TrainingText;
  go: readonly Go[];
}

/** One way up, ours: where the hands and feet begin, and what they do step by step */
export interface Beta {
  start: Readonly<Record<Limb, Place>>;
  steps: readonly Step[];
}

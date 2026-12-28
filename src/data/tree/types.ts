import type { TrainingText } from "@/data/training-sessions";

/**
 * A course as a tree of skills. Every lesson has one point on it, and so has what is not written
 * yet; which of them can be opened is told by the course's own list of lessons, not here. A lesson
 * that gets written under the id its point already has opens by itself.
 */
export interface Skill {
  /** the lesson's id, or the id the lesson will have once it is written */
  id: string;
  branch: string;
  /**
   * short enough for a sign: two lines at most. A soft hyphen (`HYPHEN`) says where a long word may
   * break, and a line break where a name has to, so that a line finds its way past the sign
   */
  name: TrainingText;
  /** all of these come first; the first of them is the one its main way comes from */
  needs: string[];
  /** those of `needs` that only its card tells: no line is drawn from them */
  told?: string[];
  /** its place on the grid: across (0 to 4), and how far along (about one lesson a step) */
  at: Place;
}

export type Place = [across: number, along: number];

export interface Branch {
  id: string;
  name: TrainingText;
  /** where its name and count are written on the tall and on the wide picture; the trunk has none */
  label?: Record<"tall" | "wide", Place>;
}

export interface SkillTree {
  course: "snow" | "climb";
  /** the trunk first */
  branches: Branch[];
  /** the lessons in the order of the course, then what is not written yet */
  skills: Skill[];
}

/** where a long word may break on a sign (`linesOf` in lib/tree/names.ts) */
export const HYPHEN = "\u00AD";

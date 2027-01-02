import type { SkillTree } from "@/data/tree/types";
import type { TrainingText } from "@/data/training-sessions";

/** The address of the tree where its ways part, for a sign at the end of the main way */
export const forkHref = ({ course, branches, skills }: SkillTree): string => `/training/${course}/?tree#${skills.findLast((s) => s.branch === branches[0].id)!.id}`;

/** A part of a course: a stretch of its main way, or a branch off it */
export interface Section {
  id: string;
  name: TrainingText;
}

interface Lesson {
  id: string;
  /** the section it stands in */
  level: string;
}

export interface Spot<L> {
  lesson: L;
  section: Section;
  /** whether it stands on the main way, where the lessons are numbered through */
  main: boolean;
  /** the lessons of its section, each with its number: in the whole main way, or in its branch */
  beside: { lesson: L; n: number }[];
  /** its own number, and out of how many */
  place: [number, number];
  /** where one comes from: on a branch's first lesson, the one the branch leaves from */
  prev?: L;
  /** the one to go on to; none at the end of a branch, where the tree has the choice */
  next?: L;
  /** the section `next` opens, when it is another */
  opens?: Section;
}

export interface Way<L> {
  /** the lessons of the main way */
  main: L[];
  /** all the lessons by their ids: the main way, then every branch that has any */
  groups: string[][];
  at: (id: string) => Spot<L>;
}

/**
 * The order of a course that branches. The lessons of the main way follow each other through all of
 * its sections; a branch is a short way of its own. `lessons` are those one can open, main way first.
 */
export function wayOf<L extends Lesson>(trunk: readonly Section[], branches: readonly Section[], lessons: readonly L[], tree: SkillTree): Way<L> {
  const inside = (section: Section): L[] => lessons.filter((l) => l.level === section.id);
  const main = trunk.flatMap(inside);
  const needs = new Map(tree.skills.map((s) => [s.id, s.needs]));
  const sectionOf = (l: L): Section => {
    const found = [...trunk, ...branches].find((s) => s.id === l.level);
    if (!found) throw new Error(`${l.id}: no section ${l.level}`);
    return found;
  };

  const at = (id: string): Spot<L> => {
    const lesson = lessons.find((l) => l.id === id);
    if (!lesson) throw new Error(`${id}: not a lesson one can open`);
    const section = sectionOf(lesson);
    const isMain = main.includes(lesson);
    const line = isMain ? main : inside(section);
    const i = line.indexOf(lesson);
    /* past the end of the main way goes whatever builds on its last lesson */
    const next = line[i + 1] ?? (isMain ? lessons.find((l) => !main.includes(l) && needs.get(l.id)?.includes(id)) : undefined);
    const opens = next && next.level !== lesson.level ? sectionOf(next) : undefined;
    return {
      lesson,
      section,
      main: isMain,
      beside: line.flatMap((l, k) => (l.level === lesson.level ? [{ lesson: l, n: k + 1 }] : [])),
      place: [i + 1, line.length],
      prev: line[i - 1] ?? lessons.find((l) => !isMain && l.id === needs.get(id)?.[0]),
      next,
      opens,
    };
  };

  return { main, groups: [main, ...branches.map(inside)].filter((g) => g.length).map((g) => g.map((l) => l.id)), at };
}

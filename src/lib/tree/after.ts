import type { Skill, SkillTree } from "@/data/tree/types";
import { opensNext } from "./state";

/** What stands at the end of a lesson beside its button to the next one */
export interface AfterLesson {
  /** what the lesson leads to on the tree, without the lesson the button names already */
  ways: { skill: Skill; written: boolean }[];
  /** the button's lesson is one of those it leads to, so these are the others */
  besides: boolean;
}

/** `course`: the lessons that are written; `next`: the one the button leads to */
export function afterLesson(id: string, tree: SkillTree, course: readonly string[], next?: string): AfterLesson {
  if (!tree.skills.some((s) => s.id === id)) throw new Error(`${id}: not on the ${tree.course} tree`);
  const all = opensNext(id, tree.skills);
  return {
    ways: all.filter((s) => s.id !== next).map((skill) => ({ skill, written: course.includes(skill.id) })),
    besides: all.some((s) => s.id === next),
  };
}

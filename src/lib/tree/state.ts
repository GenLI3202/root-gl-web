import type { Skill } from "@/data/tree/types";

/**
 * How far somebody is on a tree. `done`: ticked off. `next`: the one the page's big button leads to.
 * `open`: written, and free to enter whatever comes before it. `locked`: not written yet; a lock
 * never means more than that.
 */
export type SkillState = "done" | "next" | "open" | "locked";

export function stateOf(id: string, course: readonly string[], done: readonly string[], next: string | null): SkillState {
  if (!course.includes(id)) return "locked";
  if (done.includes(id)) return "done";
  return id === next ? "next" : "open";
}

/** What a skill leads to: everything that needs it, in the order of the tree */
export const opensNext = <S extends Pick<Skill, "id" | "needs">>(id: string, skills: readonly S[]): S[] =>
  skills.filter((s) => s.needs.includes(id));

/** Everything that comes before a skill, near and far */
export function upstream(id: string, skills: readonly Pick<Skill, "id" | "needs">[]): Set<string> {
  const byId = new Map(skills.map((s) => [s.id, s]));
  const found = new Set<string>();
  const walk = (from: string): void =>
    byId.get(from)?.needs.forEach((n) => {
      if (found.has(n)) return;
      found.add(n);
      walk(n);
    });
  walk(id);
  return found;
}

/** The ways between two skills that are both ticked now, and were not when one last looked */
export function freshWays(skills: readonly Pick<Skill, "id" | "needs">[], done: readonly string[], seen: readonly string[]): string[] {
  const both = (list: readonly string[]) => (way: [string, string]) => way.every((id) => list.includes(id));
  return skills
    .flatMap((s) => s.needs.map((n): [string, string] => [n, s.id]))
    .filter((way) => both(done)(way) && !both(seen)(way))
    .map(([from, to]) => wayId(from, to));
}

export const wayId = (from: string, to: string): string => `${from}>${to}`;

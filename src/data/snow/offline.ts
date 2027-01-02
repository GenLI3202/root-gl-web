import { packsOf } from "@/data/lessons/player";
import type { Section } from "@/lib/tree/way";
import { lessonHref, SNOW_BRANCHES, SNOW_LESSONS, SNOW_PLAYER, SNOW_WAY } from "./course";
import type { SnowTold } from "./types";

/** What is kept on a phone for a mountain without a signal: the run at once, every branch when it is asked for */
export interface Offline {
  pages: string[];
  files: string[];
}

const { packs, pictures, runtime } = SNOW_PLAYER;
const packed = new Set(Object.values(packs).flatMap((p) => p.scenes));
const signFile = (l: SnowTold): string[] => (l.parts?.length ? [pictures[l.parts[0].scene]] : []);

/** Not a page, but a mark in the store: once it is there, all of the branch is */
export const branchMark = (id: string): string => `/training/snow/saved/${id}`;

/** The run's lessons and everything they load, with the sign of every other lesson on the tree */
export const RUN_OFFLINE: Offline = {
  pages: SNOW_WAY.main.map((l) => lessonHref(l.id)),
  files: [...new Set([runtime.js, runtime.css, ...Object.keys(pictures).filter((s) => !packed.has(s)).map((s) => pictures[s]), ...SNOW_LESSONS.flatMap(signFile)])],
};

/** The branches that have lessons, each with what its pages load on top of that */
export const BRANCHES_OFFLINE: (Section & Offline)[] = SNOW_BRANCHES.flatMap(({ id, name }) => {
  const lessons = SNOW_LESSONS.filter((l) => l.level === id);
  const needed = [...new Set(lessons.flatMap((l) => packsOf(SNOW_PLAYER, l)))];
  return lessons.length ? [{ id, name, pages: lessons.map((l) => lessonHref(l.id)), files: needed.flatMap((p) => [packs[p].js, ...packs[p].scenes.map((s) => pictures[s])]) }] : [];
});

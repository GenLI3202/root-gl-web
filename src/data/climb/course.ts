import { lacks, type Player } from "@/data/lessons/player";
import { CLIMB_TREE } from "@/data/tree/climb";
import { wayOf, type Section } from "@/lib/tree/way";
import CLIMB from "@/training/climb.json" with { type: "json" };
import { BALANCE_LESSONS } from "./lessons-balance";
import { BALANCE_MORE_LESSONS } from "./lessons-balance-more";
import { BEYOND_LESSONS } from "./lessons-beyond";
import { DYNAMIC_LESSONS } from "./lessons-dynamic";
import { FEET_LESSONS } from "./lessons-feet";
import { GROUND_LESSONS } from "./lessons-ground";
import { HOLDS_LESSONS } from "./lessons-holds";
import { HOLDS_MORE_LESSONS } from "./lessons-holds-more";
import { STEEP_LESSONS } from "./lessons-steep";
import { STEEP_MORE_LESSONS } from "./lessons-steep-more";
import { TOP_LESSONS } from "./lessons-top";
import { t } from "./text";
import type { ClimbBranchId, ClimbKindId, ClimbLesson, ClimbLevel, ClimbText, ClimbTold } from "./types";
import { CLIMB_STORY } from "./story";

/** The levels, from the foot of the wall up */
export const CLIMB_LEVELS: ClimbLevel[] = [
  { id: "ground", name: t("地面", "On the ground", "Am Boden") },
  { id: "feet", name: t("直壁学脚", "Footwork on the vertical", "Füße an der Senkrechten") },
  { id: "holds", name: t("手上的点", "Holds", "Griffe") },
  { id: "balance", name: t("平衡", "Balance", "Gleichgewicht") },
  { id: "steep", name: t("仰角", "Overhang", "Überhang") },
  { id: "top", name: t("动态与登顶", "Dynamic moves and the top", "Dynamik und Ausstieg") },
];

/** Where the way parts beside the wall: short ways of their own, reached from the skill tree */
export const CLIMB_BRANCHES: (Section & { id: ClimbBranchId })[] = [
  { id: "holds-more", name: t("手点", "Holds", "Griffe") },
  { id: "balance-more", name: t("平衡", "Balance", "Balance") },
  { id: "steep-more", name: t("仰角", "Overhang", "Überhang") },
  { id: "dynamic", name: t("动态", "Dynamic", "Dynamik") },
  { id: "beyond", name: t("训练和野外", "Training, rock", "Training, Fels") },
];

/** What a lesson is good for: five things, in a climber's own words */
export const CLIMB_KINDS: Record<ClimbKindId, ClimbText> = {
  safe: t("安全", "Safety", "Sicherheit"),
  read: t("看懂线路", "Reading a climb", "Boulder lesen"),
  save: t("省力气", "Save energy", "Kraft sparen"),
  stay: t("稳得住", "Balance", "Balance"),
  reach: t("够得到", "Reach further", "Weiter greifen"),
};

export const CLIMB_PLAYER: Player = CLIMB;

/** Every lesson there is a text for: up the wall, then branch by branch. Each level and each branch has a file of its own. */
export const CLIMB_DRAFTS: ClimbLesson[] = [
  ...GROUND_LESSONS,
  ...FEET_LESSONS,
  ...HOLDS_LESSONS,
  ...BALANCE_LESSONS,
  ...STEEP_LESSONS,
  ...TOP_LESSONS,
  ...HOLDS_MORE_LESSONS,
  ...BALANCE_MORE_LESSONS,
  ...STEEP_MORE_LESSONS,
  ...DYNAMIC_LESSONS,
  ...BEYOND_LESSONS,
];

/** The lessons one can open: a lesson appears by itself once it has its story and the player has its animations */
export const CLIMB_LESSONS: ClimbTold[] = CLIMB_DRAFTS.filter((l) => !lacks(l, CLIMB_STORY[l.id], CLIMB_PLAYER).length).map((l) => ({ ...l, ...CLIMB_STORY[l.id] }));

export const CLIMB_IDS: string[] = CLIMB_LESSONS.map((l) => l.id);

/** How one goes through them: up the wall, and along a branch */
export const CLIMB_WAY = wayOf(CLIMB_LEVELS, CLIMB_BRANCHES, CLIMB_LESSONS, CLIMB_TREE);

export { lessonHref } from "./ids";

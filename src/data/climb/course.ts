import CLIMB from "@/training/climb.json";
import { BALANCE_LESSONS } from "./lessons-balance";
import { FEET_LESSONS } from "./lessons-feet";
import { GROUND_LESSONS } from "./lessons-ground";
import { HOLDS_LESSONS } from "./lessons-holds";
import { STEEP_LESSONS } from "./lessons-steep";
import { TOP_LESSONS } from "./lessons-top";
import { t } from "./text";
import type { ClimbKindId, ClimbTold, ClimbLevel, ClimbText } from "./types";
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

/** What a lesson is good for: five things, in a climber's own words */
export const CLIMB_KINDS: Record<ClimbKindId, ClimbText> = {
  safe: t("安全", "Safety", "Sicherheit"),
  read: t("看懂线路", "Reading a climb", "Boulder lesen"),
  save: t("省力气", "Save energy", "Kraft sparen"),
  stay: t("稳得住", "Balance", "Balance"),
  reach: t("够得到", "Reach further", "Weiter greifen"),
};

/** Every lesson written, in the order of the course. Each level has a file of its own. */
export const CLIMB_DRAFTS: ClimbTold[] = [
  ...GROUND_LESSONS,
  ...FEET_LESSONS,
  ...HOLDS_LESSONS,
  ...BALANCE_LESSONS,
  ...STEEP_LESSONS,
  ...TOP_LESSONS,
].map((lesson) => ({ ...lesson, ...CLIMB_STORY[lesson.id] }));

const PICTURES: string[] = Object.keys(CLIMB.pictures);

/**
 * The lessons that are online. A lesson appears by itself once the player has every one of its animations,
 * that is, once each of its scenes is in the pictures of climb.json.
 */
export const CLIMB_LESSONS: ClimbTold[] = CLIMB_DRAFTS.filter((lesson) =>
  lesson.parts.every((part) => PICTURES.includes(part.scene)),
);

export const CLIMB_IDS: string[] = CLIMB_LESSONS.map((l) => l.id);
export const lessonHref = (id: string): string => `/training/climb/${id}/`;

import type { LessonStory } from "@/data/lessons/told";
import type { ClimbKindId } from "../types";
import { BALANCE_STORY } from "./balance";
import { BALANCE_MORE_STORY } from "./balance-more";
import { BEYOND_STORY } from "./beyond";
import { DYNAMIC_STORY } from "./dynamic";
import { FEET_STORY } from "./feet";
import { GROUND_STORY } from "./ground";
import { HOLDS_STORY } from "./holds";
import { HOLDS_MORE_STORY } from "./holds-more";
import { STEEP_STORY } from "./steep";
import { STEEP_MORE_STORY } from "./steep-more";
import { TOP_STORY } from "./top";

/** Why each lesson is there and what its picture says, by the lesson's id. Each level and each branch has a file of its own. */
export const CLIMB_STORY: Record<string, LessonStory<ClimbKindId>> = {
  ...GROUND_STORY,
  ...FEET_STORY,
  ...HOLDS_STORY,
  ...BALANCE_STORY,
  ...STEEP_STORY,
  ...TOP_STORY,
  ...HOLDS_MORE_STORY,
  ...BALANCE_MORE_STORY,
  ...STEEP_MORE_STORY,
  ...DYNAMIC_STORY,
  ...BEYOND_STORY,
};

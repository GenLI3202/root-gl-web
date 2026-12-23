import type { LessonStory } from "@/data/lessons/told";
import type { SnowKindId } from "../types";
import { FLAT_STORY } from "./flat";
import { GENTLE_STORY } from "./gentle";
import { LEAF_STORY } from "./leaf";
import { LIFT_STORY } from "./lift";
import { LODGE_STORY } from "./lodge";
import { NEXT_STORY } from "./next";
import { TURN_STORY } from "./turn";

/** Why each lesson is there and what its picture says, by the lesson's id. Each level has a file of its own. */
export const SNOW_STORY: Record<string, LessonStory<SnowKindId>> = {
  ...LODGE_STORY,
  ...FLAT_STORY,
  ...GENTLE_STORY,
  ...LEAF_STORY,
  ...LIFT_STORY,
  ...TURN_STORY,
  ...NEXT_STORY,
};

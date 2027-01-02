import type { LessonStory } from "@/data/lessons/told";
import type { SnowKindId } from "../types";
import { CARVE_STORY } from "./carve";
import { FLAT_STORY } from "./flat";
import { GENTLE_STORY } from "./gentle";
import { LEAF_STORY } from "./leaf";
import { LIFT_STORY } from "./lift";
import { LODGE_STORY } from "./lodge";
import { NEXT_STORY } from "./next";
import { PARK_STORY } from "./park";
import { POWDER_STORY } from "./powder";
import { SLOPES_STORY } from "./slopes";
import { TRICKS_STORY } from "./tricks";
import { TURN_STORY } from "./turn";

/** Why each lesson is there and what its picture says, by the lesson's id. Each level and each branch has a file of its own. */
export const SNOW_STORY: Record<string, LessonStory<SnowKindId>> = {
  ...LODGE_STORY,
  ...FLAT_STORY,
  ...GENTLE_STORY,
  ...LEAF_STORY,
  ...LIFT_STORY,
  ...TURN_STORY,
  ...NEXT_STORY,
  ...CARVE_STORY,
  ...SLOPES_STORY,
  ...TRICKS_STORY,
  ...PARK_STORY,
  ...POWDER_STORY,
};

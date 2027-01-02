import type { LessonStory } from "@/data/lessons/told";
import { AIR_HALF_STORY } from "../park/air-half";
import { BOX_STORY } from "../park/box";
import { BOX_SIDE_STORY } from "../park/box-side";
import { GRAB_STORY } from "../park/grab";
import { PARK_RULES_STORY } from "../park/park-rules";
import { SMALL_JUMP_STORY } from "../park/small-jump";
import type { SnowKindId } from "../types";

export const PARK_STORY: Record<string, LessonStory<SnowKindId>> = {
  "park-rules": PARK_RULES_STORY,
  box: BOX_STORY,
  "box-side": BOX_SIDE_STORY,
  "small-jump": SMALL_JUMP_STORY,
  "air-half": AIR_HALF_STORY,
  grab: GRAB_STORY,
};

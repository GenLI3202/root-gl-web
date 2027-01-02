import type { LessonStory } from "@/data/lessons/told";
import { BUTTER_STORY } from "../tricks/butter";
import { HOP_HALF_STORY } from "../tricks/hop-half";
import { OLLIE_STORY } from "../tricks/ollie";
import { PRESS_STORY } from "../tricks/press";
import { SLIDE_HALF_STORY } from "../tricks/slide-half";
import type { SnowKindId } from "../types";

export const TRICKS_STORY: Record<string, LessonStory<SnowKindId>> = {
  press: PRESS_STORY,
  ollie: OLLIE_STORY,
  "slide-half": SLIDE_HALF_STORY,
  butter: BUTTER_STORY,
  "hop-half": HOP_HALF_STORY,
};

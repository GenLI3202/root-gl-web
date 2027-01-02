import { AIR_HALF, AIR_HALF_REFS } from "./park/air-half";
import { BOX, BOX_REFS } from "./park/box";
import { BOX_SIDE, BOX_SIDE_REFS } from "./park/box-side";
import { GRAB, GRAB_REFS } from "./park/grab";
import { PARK_RULES, PARK_RULES_REFS } from "./park/park-rules";
import { SMALL_JUMP, SMALL_JUMP_REFS } from "./park/small-jump";
import type { SnowRef } from "./refs";
import type { SnowLesson } from "./types";

/** In this order, as the tree has them: park-rules, box, box-side, small-jump, air-half, grab. Each has a file of its own, with its story */
export const PARK_LESSONS: SnowLesson[] = [PARK_RULES, BOX, BOX_SIDE, SMALL_JUMP, AIR_HALF, GRAB];

/** What these lessons cite and no lesson before them does */
export const PARK_REFS: Record<string, SnowRef> = {
  ...PARK_RULES_REFS,
  ...BOX_REFS,
  ...BOX_SIDE_REFS,
  ...SMALL_JUMP_REFS,
  ...AIR_HALF_REFS,
  ...GRAB_REFS,
};

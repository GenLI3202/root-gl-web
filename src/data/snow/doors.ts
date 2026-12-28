import { t } from "./text";
import type { SnowText } from "./types";

/**
 * The ways from the snow school and its game to other parts of the site. Each is there only when
 * what it leads to is part of this build, so the course can go online by itself. For the pages'
 * own markup, not for scripts in the browser: the build looks for the files here.
 */
const has = (files: Record<string, unknown>): boolean => Object.keys(files).length > 0;

/** Who the course is for, on its front page and on a shared link */
export const SNOW_LEAD: SnowText = t(
  "从没滑过单板，也能照着一站一站学。从山顶出发，沿雪道往下走。",
  "Never stood on a snowboard? Learn stop by stop, from the top of the run down to the valley.",
  "Noch nie auf dem Snowboard gestanden? Lerne Station für Station, vom Gipfel die Piste hinunter.",
);

/** The game down this same hill */
export const SNOW_GAME = {
  open: has(import.meta.glob("/src/pages/training/snow/game.astro")),
  href: "/training/snow/game/",
  text: t("坐缆车上去，自己滑一趟", "Take the lift up and ride it yourself", "Mit dem Lift hinauf und selbst fahren"),
} as const;

/** The star game behind the ice: without it there are no caves on the mountain, and no word of them */
export const STAR_GAME = {
  open: has(import.meta.glob("/src/pages/play/index.astro")),
} as const;

/**
 * The road up from the valley on the home page ends at the hut's front door. Whoever comes that way
 * (`?from=valley`) finds the way back to it for the rest of the visit; everyone else sees the
 * training room.
 */
export const SNOW_VALLEY = {
  open: has(import.meta.glob("/src/components/WorldCover.astro")),
  back: { en: "/?from=snow#summit", zh: "/zh/?from=snow#summit", de: "/de/?from=snow#summit" },
} as const;

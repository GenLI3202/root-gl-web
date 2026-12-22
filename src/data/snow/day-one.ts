import { SNOW_LESSONS } from "./course";
import { WARMUP } from "./body";
import { t } from "./text";
import type { SnowLesson, SnowText } from "./types";

/** One line of the short route: a lesson or two that belong together, or a follow-along session */
export interface DayOneStop {
  name: SnowText;
  lessons: string[];
  href?: string;
  minutes: number;
}

/** Reading and watching a lesson once, in minutes: about 380 Chinese characters a minute, and each animation played through a few times */
export function lessonMinutes(lesson: SnowLesson): number {
  const letters = (v: unknown): number => {
    if (!v || typeof v !== "object") return 0;
    const o = v as Record<string, unknown>;
    return typeof o.zh === "string"
      ? o.zh.length
      : Object.values(o).reduce<number>((n, x) => n + letters(x), 0);
  };
  return Math.max(2, Math.round(letters(lesson) / 380 + (lesson.parts?.length ?? 0) * 0.7));
}

const stop = (name: SnowText, ...ids: string[]): DayOneStop => ({
  name,
  lessons: ids,
  minutes: ids.reduce((n, id) => n + lessonMinutes(SNOW_LESSONS.find((l) => l.id === id)!), 0),
});

/** What to look at before and during a first day, in the order it is needed */
export const DAY_ONE: DayOneStop[] = [
  stop(
    t("出发前四课", "Before you go, four lessons", "Vor dem Start, vier Lektionen"),
    "gear",
    "protection",
    "rules",
    "emergency",
  ),
  {
    name: t("热身，跟着做", "Warm-up, follow along", "Aufwärmen, mach mit"),
    lessons: [],
    ...WARMUP,
  },
  stop(t("怎么摔", "How to fall", "Richtig fallen"), "fall"),
  stop(t("站姿和起身", "Stance and getting up", "Stehen und Aufstehen"), "stance", "get-up"),
  stop(t("单脚滑行和停", "Skating and stopping", "Rollen und Anhalten"), "skate", "straight"),
  stop(t("魔毯和拖牵", "Carpet and drag lifts", "Förderband und Schlepplift"), "draglift"),
  stop(t("推坡", "Sideslipping", "Seitrutschen"), "slip-heel", "slip-toe"),
  stop(t("落叶飘", "Falling leaf", "Fallendes Blatt"), "leaf-heel", "leaf-toe"),
  stop(t("座椅缆车", "The chairlift", "Der Sessellift"), "chairlift"),
];

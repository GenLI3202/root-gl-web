import { SNOW_LESSONS } from "./course";
import { WARMUP } from "./body";
import { t } from "./text";
import type { SnowLesson, SnowText } from "./types";

/** One line of a short route: a lesson or two that belong together, or a follow-along session */
export interface RouteStop {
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

const stop = (name: SnowText, ...ids: string[]): RouteStop => ({
  name,
  lessons: ids,
  minutes: ids.reduce((n, id) => n + lessonMinutes(SNOW_LESSONS.find((l) => l.id === id)!), 0),
});

/** What to look at before and during a first day, in the order it is needed */
const FIRST_DAY: RouteStop[] = [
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

/** For somebody who changes edges already: single turns gone over once more, then what makes them a run */
const TURNING: RouteStop[] = [
  stop(t("双脚直滑降", "Straight run, both feet in", "Geradeaus mit beiden Füßen"), "glide"),
  stop(
    t("单个弯，再查一遍", "Single turns, checked again", "Einzelne Kurven, noch mal prüfen"),
    "turn-heel",
    "turn-toe",
  ),
  stop(t("反刃和平路", "Caught edges and the flats", "Verkanten und Flachstücke"), "edge-catch", "flats"),
  stop(t("把弯连起来", "Linking turns", "Kurven verbinden"), "link"),
  stop(t("用弯形管速度", "Turn shape controls speed", "Tempo über die Kurvenform"), "shape"),
  stop(t("两只脚轮着在前", "Either foot in front", "Mal der eine Fuß vorn, mal der andere"), "switch"),
  stop(t("冰面、软雪和新雪", "Ice, slush and fresh snow", "Eis, Sulz und Neuschnee"), "snow"),
  stop(t("陡一点的坡", "Steeper slopes", "Steilere Hänge"), "steeper"),
];

export interface SnowRoute {
  id: string;
  /** Whom it is for, and the rest of its heading where there is room for it */
  name: SnowText;
  rest: SnowText;
  stops: RouteStop[];
  minutes: number;
}

const route = (id: string, name: SnowText, rest: SnowText, stops: RouteStop[]): SnowRoute => ({
  id,
  name,
  rest,
  stops,
  minutes: stops.reduce((n, s) => n + s.minutes, 0),
});

/** The short routes through the course, by how far somebody is */
export const ROUTES: SnowRoute[] = [
  route("first", t("第一天", "First day", "Erster Tag"), t("，先看这几节", ": start with these", ": fang hiermit an"), FIRST_DAY),
  route("turning", t("会换刃以后", "Once you can turn", "Kurven klappen"), t("，看这几节", ": these next", ": hiermit weiter"), TURNING),
];

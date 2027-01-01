/** What the page says about the three boards, and where each fact was read (docs/training-boards.md) */
import type { TrainingText } from "@/data/training-sessions";
import { t } from "./say";
import type { BoardId, Group, Role } from "./types";

export interface BoardFacts {
  id: BoardId;
  name: string;
  since: TrainingText;
  /** how far it leans */
  lean: TrainingText;
  feel: TrainingText;
  /** how its holds feel to the skin */
  skin: TrainingText;
  who: TrainingText;
}

/** from left to right in the hall */
export const BOARDS: readonly BoardFacts[] = [
  {
    id: "kilter",
    name: "Kilter Board",
    since: t("2018 年，美国", "2018, USA", "2018, USA"),
    lean: t("0° 到 70°，可调", "0° to 70°, adjustable", "0° bis 70°, verstellbar"),
    feel: t("点圆润，握着舒服", "Rounded holds, easy on the skin", "Runde Griffe, hautfreundlich"),
    skin: t("每个点整个都是一种磨砂", "Each hold is equally rough all over", "Jeder Griff ist überall gleich rau"),
    who: t("容易的线多，适合先试", "Plenty of easier problems to start with", "Viele leichte Boulder zum Einstieg"),
  },
  {
    id: "tension",
    name: "Tension Board 2",
    since: t("2022 年，美国", "2022, USA", "2022, USA"),
    lean: t("0° 到 65°，可调", "0° to 65°, adjustable", "0° bis 65°, verstellbar"),
    feel: t("木头点多，左右对称", "Much wood, the same left and right", "Viel Holz, links und rechts gleich"),
    skin: t("塑料点有磨砂也有光面，光面抓不住；木头点介于中间", "Plastic holds are rough in some places and slick in others, where nothing holds; wood lies in between", "Kunststoffgriffe sind teils rau, teils glatt, und glatt hält nichts; Holz liegt dazwischen"),
    who: t("练指力，也能单练弱的一侧", "For finger strength, and for your weaker side", "Für Fingerkraft und die schwächere Seite"),
  },
  {
    id: "moon",
    name: "MoonBoard",
    since: t("2005 年，英国", "2005, UK", "2005, Großbritannien"),
    lean: t("固定 25° 或 40°", "Fixed at 25° or 40°", "Fest auf 25° oder 40°"),
    feel: t("点小，步子大", "Small holds, long moves", "Kleine Griffe, weite Züge"),
    skin: t("每个点整个都是一种磨砂", "Each hold is equally rough all over", "Jeder Griff ist überall gleich rau"),
    who: t("起步就难，这里最低是 V4", "A tough start: the easiest here is V4", "Anspruchsvoll: Hier geht es bei V4 los"),
  },
];

export const GROUPS: readonly { id: Group; name: TrainingText }[] = [
  { id: "easy", name: t("初级", "Easy", "Leicht") },
  { id: "middle", name: t("中级", "Moderate", "Mittel") },
  { id: "hard", name: t("高级", "Hard", "Schwer") },
  { id: "focus", name: t("专项", "Skills", "Technik") },
];

/** after the name of a problem that is the other side of another one */
export const MIRRORED = t("（镜像）", " (mirrored)", " (gespiegelt)");

/** the same four marks on all three boards, whatever colour its own lamps have */
export const LIGHTS: readonly { role: Role; name: TrainingText }[] = [
  { role: "start", name: t("起步", "start", "Start") },
  { role: "hand", name: t("手", "hand", "Hand") },
  { role: "foot", name: t("只给脚", "feet only", "nur Füße") },
  { role: "finish", name: t("结束", "finish", "Top") },
];

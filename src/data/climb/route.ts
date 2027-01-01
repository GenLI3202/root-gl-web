import { ALL_SESSIONS } from "@/data/training-sessions";
import { t } from "./text";
import type { ClimbLevelId, ClimbText } from "./types";

/**
 * What the course's front page says beside its lessons: the standard at the end of each part
 * (docs/climb-course.md), the two follow-along sessions before and after a climb, and the way back
 * to the valley.
 */
export const CLIMB_GATES: Readonly<Record<ClimbLevelId, ClimbText>> = {
  ground: t(
    "鞋合脚，认得出一条线，能下攀，落地手不撑地，热过身。",
    "Shoes fit, you can pick out a problem, climb down, land without putting your hands down, and you are warm.",
    "Schuhe passen, du erkennst einen Boulder, kletterst ab, landest, ohne dich abzustützen, und bist warm.",
  ),
  feet: t(
    "直壁上容易的线，脚不出声，手臂大多时候是直的。",
    "On easy vertical problems your feet are silent and your arms mostly straight.",
    "In leichten senkrechten Bouldern setzt du leise an, die Arme sind meist lang.",
  ),
  holds: t(
    "上墙前说得出每个手点往哪边拉，容易的线不用全抠。",
    "Before you climb you can say which way to pull each hold, and easy problems need no full crimp.",
    "Vor dem Start weißt du, wohin du jeden Griff ziehst, und leichte Boulder gehen ohne volles Aufstellen.",
  ),
  balance: t(
    "伸手时身体不再甩开，会用旗和侧身。",
    "Your body no longer swings away when you reach; you can flag and turn in.",
    "Beim Greifen dreht sich dein Körper nicht mehr weg; du kannst flaggen und eindrehen.",
  ),
  steep: t(
    "微仰的墙上脚掉了能收回来，会慢慢地挂脚跟。",
    "On a slight overhang you can bring a cut foot back, and you can heel hook slowly.",
    "Im leichten Überhang holst du einen verlorenen Fuß zurück und setzt langsam einen Heelhook.",
  ),
  top: t(
    "低处能做出死点；知道自己现在能不能上指力板。",
    "You can hit a deadpoint low down, and you know whether you are ready for a fingerboard.",
    "Du triffst in Bodennähe einen toten Punkt und weißt, ob du bereit fürs Griffbrett bist.",
  ),
};

const session = (id: string): (typeof ALL_SESSIONS)[number] => {
  const found = ALL_SESSIONS.find((s) => s.id === id);
  if (!found?.href) throw new Error(`No session ${id}`);
  return found;
};

/** The course's own caution, on its front page */
export const CLIMB_CARE: ClimbText = t(
  "这门课代替不了岩馆的安全讲解，第一次去先听一遍。进度只存在这个浏览器里。",
  "This course does not replace the gym’s safety briefing; take it on your first visit. Your progress stays in this browser.",
  "Dieser Kurs ersetzt nicht die Sicherheitseinweisung der Halle; mach sie beim ersten Besuch. Dein Fortschritt bleibt in diesem Browser.",
);

/** Who the course is for, on its front page and on a shared link */
export const CLIMB_LEAD: ClimbText = t(
  "从没上过墙也能学。站在墙脚抬头，沿着橙色的线，一个点一个点往上。",
  "Never been on a wall? Start at its foot, look up and follow the orange route, hold by hold.",
  "Noch nie an der Wand? Fang unten an, schau hoch und folge der orangen Route, Griff für Griff.",
);

const [prep, stretch] = [session("ROCK_PREP"), session("STRETCH")];
/** Before every climb, and after it */
export const CLIMB_WARMUP = {
  href: prep.href,
  text: t(
    `每次上墙前：热身 ${prep.minutes} 分钟`,
    `Every time before you climb: ${prep.minutes} min warm-up`,
    `Vor jedem Klettern: ${prep.minutes} min Aufwärmen`,
  ),
};
/** The three training boards (docs/training-boards.md) */
export const CLIMB_BOARDS = {
  href: "/training/climb/boards/",
  text: t("三块训练板：选一条线，看小人爬", "Three training boards: pick a problem, watch it climbed", "Drei Trainingsboards: Boulder wählen, zuschauen"),
};
export const CLIMB_AFTER = {
  href: stretch.href,
  text: t(
    `下来以后：拉伸 ${stretch.minutes} 分钟`,
    `Once you are down: ${stretch.minutes} min stretching`,
    `Wenn du unten bist: ${stretch.minutes} min Dehnen`,
  ),
};

/** Whoever comes from the climbers' boulder in the valley (`?from=valley`) finds the way back to it */
export const CLIMB_VALLEY = {
  open: Object.keys(import.meta.glob("/src/components/WorldCover.astro")).length > 0,
  back: { en: "/?from=climb#train", zh: "/zh/?from=climb#train", de: "/de/?from=climb#train" },
} as const;

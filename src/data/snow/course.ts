import { NEXT_LESSONS } from "./lessons-next";
import { TURN_LESSONS } from "./lessons-turn";
import type { SnowLesson, SnowLevel } from "./types";
import { t } from "./text";
import { FLAT_LESSONS } from "./lessons-flat";
import { GENTLE_LESSONS } from "./lessons-gentle";
import { LEAF_LESSONS } from "./lessons-leaf";
import { LIFT_LESSONS } from "./lessons-lift";
import { LODGE_LESSONS } from "./lessons-lodge";

/** The levels, from the lift station down the run. `gate` is what opens the next one. */
export const SNOW_LEVELS: SnowLevel[] = [
  {
    id: "lodge",
    name: t("出发前", "Before you go", "Vor dem Start"),
    gate: t(
      "鞋合脚、护具齐、记得住让谁、存好了救援电话，就可以上雪了。",
      "Boots that fit, protection on, the right of way in your head and the rescue number in your phone: off to the snow.",
      "Schuhe passen, Schutz ist da, du weißt, wer Vorrang hat, und die Rettungsnummer ist gespeichert: ab in den Schnee.",
    ),
  },
  {
    id: "flat",
    name: t("平地", "On the flat", "Im Flachen"),
    gate: t(
      "站得住、摔得对、自己起得来，再上坡。",
      "Stand steady, fall well and get up on your own before you go onto a slope.",
      "Sicher stehen, richtig fallen und allein aufstehen, erst dann an den Hang.",
    ),
  },
  {
    id: "gentle",
    name: t("缓坡", "First slope", "Erster Hang"),
    gate: t(
      "两条刃都能匀速推坡、想停就停，再学落叶飘。",
      "Slip steadily and stop at will on both edges, then learn the falling leaf.",
      "Auf beiden Kanten gleichmäßig rutschen und jederzeit anhalten, dann kommt das fallende Blatt.",
    ),
  },
  {
    id: "leaf",
    name: t("落叶飘", "Falling leaf", "Fallendes Blatt"),
    gate: t(
      "前刃后刃都能左右飘、想停就停，横穿雪道不下滑，就可以学换刃。",
      "Drift both ways and stop at will on either edge, and cross the run without slipping down: then learn to change edges.",
      "Du driftest auf beiden Kanten nach beiden Seiten, hältst an, wann du willst, und querst die Piste, ohne abzurutschen: Dann kommt der Kantenwechsel.",
    ),
  },
  {
    id: "lift",
    name: t("缆车", "The lifts", "Die Lifte"),
    gate: t(
      "下车能直着滑走，再去更长的坡练换刃。",
      "Glide straight off the lift, then take a longer slope to learn turning.",
      "Gleite sicher aus dem Lift, dann geht es auf längeren Hängen an die Kurven.",
    ),
  },
  {
    id: "turn",
    name: t("换刃", "Turning", "Kurven"),
    gate: t(
      "连着十个弯、速度不越来越快、随时能停，就可以练弯形、陡坡和反脚。",
      "Ten linked turns without speeding up, and you can stop at any time: go on to turn shape, steeper slopes and riding switch.",
      "Zehn verbundene Kurven, ohne schneller zu werden, und du kannst jederzeit anhalten: Dann kommen Kurvenform, steilere Hänge und Switch.",
    ),
  },
  {
    id: "next",
    name: t("进阶", "Going further", "Weiter geht’s"),
    gate: t(
      "到这里，你已经是会滑单板的人了。想再进一步，找教练上一节进阶课。",
      "By now you can snowboard. To go further, book an intermediate lesson with an instructor.",
      "Jetzt kannst du snowboarden. Für den nächsten Schritt lohnt sich eine Stunde für Fortgeschrittene.",
    ),
  },
];

/** Every lesson, in the order of the run */
export const SNOW_LESSONS: SnowLesson[] = [
  ...LODGE_LESSONS,
  ...FLAT_LESSONS,
  ...GENTLE_LESSONS,
  ...LEAF_LESSONS,
  ...LIFT_LESSONS,
  ...TURN_LESSONS,
  ...NEXT_LESSONS,
];

export const SNOW_IDS: string[] = SNOW_LESSONS.map((l) => l.id);
export const lessonHref = (id: string): string => `/training/snow/${id}/`;

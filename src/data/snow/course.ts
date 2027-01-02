import { lacks, type Player } from "@/data/lessons/player";
import { SNOW_TREE } from "@/data/tree/snow";
import { wayOf, type Section } from "@/lib/tree/way";
import SNOW from "@/training/snow.json" with { type: "json" };
import { CARVE_LESSONS } from "./lessons-carve";
import { FLAT_LESSONS } from "./lessons-flat";
import { GENTLE_LESSONS } from "./lessons-gentle";
import { LEAF_LESSONS } from "./lessons-leaf";
import { LIFT_LESSONS } from "./lessons-lift";
import { LODGE_LESSONS } from "./lessons-lodge";
import { NEXT_LESSONS } from "./lessons-next";
import { PARK_LESSONS } from "./lessons-park";
import { POWDER_LESSONS } from "./lessons-powder";
import { SLOPES_LESSONS } from "./lessons-slopes";
import { TRICKS_LESSONS } from "./lessons-tricks";
import { TURN_LESSONS } from "./lessons-turn";
import { SNOW_STORY } from "./story";
import { t } from "./text";
import type { SnowBranchId, SnowKindId, SnowLesson, SnowLevel, SnowText, SnowTold } from "./types";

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
      "Auf beiden Kanten nach beiden Seiten driften, jederzeit anhalten, die Piste queren: Dann kommt der Kantenwechsel.",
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
      "Zehn Kurven am Stück, ohne schneller zu werden, jederzeit anhalten: Dann kommen Kurvenform, steilere Hänge und Switch.",
    ),
  },
  {
    id: "next",
    name: t("进阶", "Going further", "Weiter geht’s"),
    gate: t(
      "到这里，就算会滑单板了。想再进一步，找教练上一节进阶课。",
      "By now you can snowboard. To go further, book an intermediate lesson with an instructor.",
      "Jetzt kannst du snowboarden. Für den nächsten Schritt lohnt sich eine Stunde für Fortgeschrittene.",
    ),
  },
];

/** Where the way parts after the run: short ways of their own, reached from the skill tree */
export const SNOW_BRANCHES: (Section & { id: SnowBranchId })[] = [
  { id: "carve", name: t("刻滑", "Carving", "Carven") },
  { id: "slopes", name: t("全山", "Slopes", "Hänge") },
  { id: "tricks", name: t("平地花式", "Flat tricks", "Flat-Tricks") },
  { id: "park", name: t("公园", "Park", "Park") },
  { id: "powder", name: t("野雪", "Powder", "Powder") },
];

/** What a lesson is good for: five things, in a rider's own words */
export const SNOW_KINDS: Record<SnowKindId, SnowText> = {
  safe: t("安全", "Safety", "Sicherheit"),
  stand: t("站得稳", "Balance", "Gleichgewicht"),
  speed: t("管速度", "Speed control", "Tempo"),
  steer: t("管方向", "Steering", "Lenken"),
  around: t("平路和缆车", "Flats and lifts", "Flachstücke und Lifte"),
};

export const SNOW_PLAYER: Player = SNOW;

/** Every lesson there is a text for: the run, then branch by branch. Each level and each branch has a file of its own. */
export const SNOW_DRAFTS: SnowLesson[] = [
  ...LODGE_LESSONS,
  ...FLAT_LESSONS,
  ...GENTLE_LESSONS,
  ...LEAF_LESSONS,
  ...LIFT_LESSONS,
  ...TURN_LESSONS,
  ...NEXT_LESSONS,
  ...CARVE_LESSONS,
  ...SLOPES_LESSONS,
  ...TRICKS_LESSONS,
  ...PARK_LESSONS,
  ...POWDER_LESSONS,
];

/** The lessons one can open: a lesson appears by itself once it has its story and the player has its animations */
export const SNOW_LESSONS: SnowTold[] = SNOW_DRAFTS.filter((l) => !lacks(l, SNOW_STORY[l.id], SNOW_PLAYER).length).map((l) => ({ ...l, ...SNOW_STORY[l.id] }));

export const SNOW_IDS: string[] = SNOW_LESSONS.map((l) => l.id);

/** The picture on a lesson's sign: its first animation, or what it draws itself */
export function signOf({ id, parts, sign }: SnowLesson): string {
  const still = SNOW_PLAYER.pictures[parts?.[0]?.scene ?? ""];
  if (still) return still;
  if (!sign) throw new Error(`${id}: no picture for its sign on the tree`);
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#d3e7fc"/><g stroke="#13264a" stroke-width="7" stroke-linecap="round" fill="none">${sign}</g></svg>`)}`;
}

/** How one goes through them: down the run, and along a branch */
export const SNOW_WAY = wayOf(SNOW_LEVELS, SNOW_BRANCHES, SNOW_LESSONS, SNOW_TREE);

export { lessonHref } from "./ids";

import { t } from "@/data/snow/text";
import type { Branch, Place, Skill, SkillTree } from "./types";

/**
 * The snow school as a tree: one trail map from the hut on the summit down. Which skills there are
 * and what comes before what follow the course itself (`why.after` in the stories) and, for what is
 * not written yet, the public teaching material of snowboard and avalanche associations (NZSIA,
 * CASI, DSLV, JSBA, SLF, Avalanche Canada).
 */
const branches: Branch[] = [
  { id: "trunk", name: t("主道", "Main run", "Hauptpiste") },
  { id: "carve", name: t("刻滑", "Carving", "Carven"), label: { tall: [0, 6.6], wide: [0, 6.6] } },
  { id: "all", name: t("全山", "Slopes", "Hänge"), label: { tall: [1, 7.84], wide: [0.98, 7.68] } },
  { id: "ground", name: t("平地花式", "Flat tricks", "Flat-Tricks"), label: { tall: [3.1, 5.6], wide: [3, 5.6] } },
  { id: "park", name: t("公园", "Park", "Park"), label: { tall: [4, 6.15], wide: [4, 6] } },
  { id: "powder", name: t("野雪", "Powder", "Powder"), label: { tall: [0, 12.5], wide: [0, 12.5] } },
];

const skill = (id: string, branch: string, name: Skill["name"], needs: string, at: Place, told?: string[]): Skill => ({
  id,
  branch,
  name,
  needs: needs.split(" ").filter(Boolean),
  at,
  ...(told && { told }),
});

const skills: Skill[] = [
  skill("gear", "trunk", t("装备怎么选", "Gear", "Aus\u00ADrüstung"), "", [0, 0]),
  skill("protection", "trunk", t("护具和穿衣", "Pads and clothes", "Schutz, Kleidung"), "gear", [1, 0.12]),
  skill("rules", "trunk", t("颜色和规则", "Colours, rules", "Farben, Regeln"), "protection", [2, 0.26]),
  skill("emergency", "trunk", t("受伤怎么办", "If you get hurt", "Im Notfall"), "rules", [3, 0.42]),
  skill("stance", "trunk", t("基本站姿", "Basic stance", "Grund\u00ADposition"), "emergency", [4, 0.62]),
  skill("fall", "trunk", t("怎么摔", "How to fall", "Richtig fallen"), "stance", [3, 1.5]),
  skill("get-up", "trunk", t("怎么站起来", "Getting up", "Auf\u00ADstehen"), "fall", [2, 1.55]),
  skill("skate", "trunk", t("单脚滑行", "Skating", "Skaten"), "stance", [4, 1.7]),
  skill("straight", "trunk", t("单脚直滑降", "One-foot glide", "Gleiten, ein Fuß"), "skate get-up", [3, 2.6]),
  skill("slip-heel", "trunk", t("后刃推坡", "Heel sideslip", "Rutschen Ferse"), "straight", [2, 2.65]),
  skill("slip-toe", "trunk", t("前刃推坡", "Toe sideslip", "Rutschen Zehen"), "slip-heel", [1, 2.5]),
  skill("leaf-heel", "trunk", t("后刃落叶飘", "Leaf on heels", "Blatt, Ferse"), "slip-heel", [2, 3.75]),
  skill("leaf-toe", "trunk", t("前刃落叶飘", "Leaf on toes", "Blatt, Zehen"), "leaf-heel slip-toe", [1, 3.55]),
  skill("traverse", "trunk", t("横穿雪道", "Traverse", "Querfahrt"), "leaf-toe", [0, 4.35]),
  skill("chairlift", "trunk", t("座椅缆车", "Chairlift", "Sessel\u00ADlift"), "leaf-toe", [0, 3.3]),
  skill("draglift", "trunk", t("拖牵和魔毯", "Drag lifts", "Schlepp\u00ADlift"), "straight", [4, 2.8]),
  skill("glide", "trunk", t("双脚直滑降", "Straight run", "Gerade\u00ADaus"), "straight", [3, 3.7]),
  skill("turn-heel", "trunk", t("换到后刃", "Turn to heels", "Kurve: Ferse"), "traverse glide", [1, 4.85]),
  skill("turn-toe", "trunk", t("换到前刃", "Turn to toes", "Kurve: Zehen"), "turn-heel", [2, 4.9]),
  skill("edge-catch", "trunk", t("躲开反刃", "Caught edge", "Ver\u00ADkanten"), "turn-toe", [1, 5.9]),
  skill("link", "trunk", t("连续转弯", "Linked turns", "Kurven\u00ADfolge"), "turn-toe", [2, 5.95]),
  skill("shape", "carve", t("弯形管速度", "Turn shape", "Kurven\u00ADform"), "link", [0, 7.4]),
  skill("steeper", "all", t("陡一点的坡", "Steeper slopes", "Steilere Hänge"), "shape", [1, 8.5]),
  skill("snow", "all", t("冰和新雪", "Ice and powder", "Eis und Pulver"), "steeper", [1, 9.6]),
  skill("flats", "all", t("平路不停", "Crossing flats", "Flach\u00ADstücke"), "edge-catch", [1, 6.95]),
  skill("switch", "ground", t("反脚滑", "Switch", "Switch"), "link", [3, 6.6]),
  skill("carve", "carve", t("第一次刻滑", "First carve", "Erster Carve"), "shape", [0, 8.42]),

  /* not written yet */
  skill("carve-link", "carve", t("走刃大回转", "Long carves", "Lange Carves"), "carve", [0, 9.45]),
  skill("carve-size", "carve", t("走刃\n小回转", "Short\ncarves", "Kurze\nCarves"), "carve-link", [0, 10.48]),
  skill("carve-low", "carve", t("贴地刻滑", "Euro carve", "Body\u00ADcarve"), "carve-link", [0, 11.5]),
  skill("short-turns", "all", t("快速小弯", "Short turns", "Kurz\u00ADschwung"), "shape", [2, 9.4]),
  skill("black", "all", t("黑道", "Black runs", "Schwarze Piste"), "short-turns snow", [2, 10.4]),
  skill("bumps", "all", t("雪包", "Moguls", "Buckel\u00ADpiste"), "short-turns", [2.12, 11.4]),
  skill("press", "ground", t("压板", "Presses", "Presses"), "link", [2, 7.25]),
  skill("ollie", "ground", t("豚跳", "Ollie", "Ollie"), "press", [2, 8.25]),
  skill("slide-half", "ground", t("平地 180", "Flat 180", "Flat 180"), "switch", [3, 7.65]),
  skill("butter", "ground", t("黄油转", "Butters", "Butter"), "press slide-half", [3, 8.7]),
  skill("hop-half", "ground", t("跳转 180", "Ollie 180", "Ollie 180"), "ollie slide-half", [3, 9.75]),
  skill("park-rules", "park", t("公园规矩", "Park rules", "Park\u00ADregeln"), "link", [4, 7]),
  skill("box", "park", t("箱子直过", "Box 50-50", "Box 50-50"), "park-rules", [4, 8.05]),
  skill("box-side", "park", t("箱子横呲", "Board\u00ADslide", "Board\u00ADslide"), "box", [4, 9.1]),
  skill("small-jump", "park", t("跳台直飞", "Straight air", "Straight Air"), "park-rules ollie", [4, 10.1], ["ollie"]),
  skill("air-half", "park", t("跳台 180", "Jump 180", "Kicker 180"), "small-jump hop-half", [3, 10.95]),
  skill("grab", "park", t("抓板", "Grabs", "Grabs"), "small-jump", [4, 11.2]),
  skill("side-powder", "powder", t("场内粉雪", "Resort powder", "Tief\u00ADschnee"), "snow", [1, 10.55]),
  skill("avalanche", "powder", t("雪崩课", "Avy course", "Lawinen\u00ADkurs"), "side-powder", [1, 11.5]),
  skill("rescue", "powder", t("雪崩救援", "Beacon rescue", "LVS-Rettung"), "avalanche", [1, 12.45]),
  skill("trees", "powder", t("场内树林", "Tree runs", "Tree Runs"), "side-powder short-turns", [2, 12.4], ["short-turns"]),
  skill("guide", "powder", t("跟向导滑道外", "Guided freeride", "Mit Berg\u00ADführer"), "rescue black", [1, 13.55], ["black"]),
];

export const SNOW_TREE: SkillTree = { course: "snow", branches, skills };

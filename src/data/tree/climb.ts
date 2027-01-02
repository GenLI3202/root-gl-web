import { t } from "@/data/climb/text";
import type { Branch, Place, Skill, SkillTree } from "./types";

/**
 * The climbing course as a tree: one wall read from the start tag down. What comes before what
 * follows the course itself (`why.after` in the stories) and, for what is not written yet, the public
 * teaching material of climbing associations (BMC, Climbing Escalade Canada, DAV, Naturfreunde);
 * for the cross-through, the kneebar, compression and projecting it rests on the teaching pages of
 * gyms, makers and climbing magazines.
 *
 * Several branches leave the trunk half-way, where a lesson really builds on nothing later. What a
 * skill needs from another branch is told on its card and not drawn, but for the two skills that
 * would otherwise hang on nothing.
 */
const branches: Branch[] = [
  { id: "trunk", name: t("打底", "Basics", "Grundlagen") },
  { id: "holds", name: t("手点", "Holds", "Griffe"), label: { tall: [4, 4.86], wide: [4, 4.9] } },
  { id: "balance", name: t("平衡", "Balance", "Balance"), label: { tall: [0, 2.12], wide: [0, 2] } },
  { id: "steep", name: t("仰角", "Overhang", "Überhang"), label: { tall: [0.05, 10.8], wide: [0, 6.3] } },
  { id: "dynamic", name: t("动态", "Dynamic", "Dynamik"), label: { tall: [3.1, 9.7], wide: [3, 9.75] } },
  { id: "beyond", name: t("训练和野外", "Training, rock", "Training, Fels"), label: { tall: [3.62, 0.2], wide: [4, 0.6] } },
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
  skill("ground-gear", "trunk", t("装备", "Gear", "Aus\u00ADrüstung"), "", [0, 0]),
  skill("ground-map", "trunk", t("看懂墙", "Read the gym", "Die Halle"), "ground-gear", [1, 0.15]),
  skill("ground-down", "trunk", t("下墙落地", "Get down safely", "Sicher runter"), "ground-map", [2, 0.35]),
  skill("ground-warmup", "trunk", t("热身", "Warm-up", "Auf\u00ADwärmen"), "ground-down", [2, 1.5]),
  skill("feet-toes", "trunk", t("脚尖踩点", "On your toes", "Fuß\u00ADspitze"), "ground-warmup", [1, 1.9]),
  skill("feet-arms", "trunk", t("手臂伸直", "Straight arms", "Lange Arme"), "feet-toes", [2, 2.65]),
  skill("feet-hips", "trunk", t("胯贴墙", "Hips in", "Hüfte ran"), "feet-arms", [1, 3.15]),
  skill("feet-stand", "trunk", t("腿推上去", "Use your legs", "Aus den Beinen"), "feet-hips", [2, 3.9]),
  skill("holds-edges", "holds", t("抓多紧", "How hard to grip", "Wie fest greifen"), "feet-stand", [3, 5]),
  skill("holds-slopers", "holds", t("圆点捏点", "Slopers, pinches", "Sloper, Zangen"), "holds-edges", [3, 6.1]),
  skill("holds-direction", "holds", t("往哪边拉", "Pull the right way", "Zug\u00ADrichtung"), "holds-slopers", [3, 7.2]),
  skill("holds-route", "holds", t("读线", "Read the problem", "Route lesen"), "holds-direction", [3, 8.3]),
  skill("holds-shake", "holds", t("抖手休息", "Shake out", "Aus\u00ADschütteln"), "feet-arms", [3, 3.6]),
  skill("balance-door", "balance", t("开门和旗", "Flagging", "Flaggen"), "feet-toes", [0, 2.95]),
  skill("balance-turn", "balance", t("侧身折膝", "Drop knee", "Ein\u00ADdrehen"), "feet-hips", [0, 5.3]),
  skill("balance-high", "balance", t("高脚", "High step", "Hoch antreten"), "feet-stand", [2, 5.5]),
  skill("steep-angle", "steep", t("身体张力", "Body tension", "Körper\u00ADspannung"), "feet-hips", [0, 7.2]),
  skill("steep-hooks", "steep", t("挂脚勾脚", "Heel and toe hooks", "Heel- und Toehook"), "steep-angle", [0, 8.4]),
  skill("steep-lock", "steep", t("锁定", "Lock-off", "Blo\u00ADckieren"), "feet-stand", [1, 6.7]),
  skill("top-deadpoint", "dynamic", t("死点", "Dead\u00ADpoint", "Toter Punkt"), "steep-lock", [2, 9.3]),
  skill("top-dyno", "dynamic", t("动态跳", "Dyno", "Dyno"), "top-deadpoint", [2, 10.4]),
  skill("top-mantle", "balance", t("撑上顶", "Mantle", "Mantle"), "balance-high", [2, 6.6]),
  skill("top-recovery", "beyond", t("恢复", "Recovery", "Erholung"), "ground-warmup", [3, 2.2]),
  skill("top-fingerboard", "beyond", t("指力板", "Finger\u00ADboard", "Griffbrett"), "top-recovery holds-edges", [4, 4], ["holds-edges"]),

  /* not written yet */
  skill("holds-pockets", "holds", t("指洞", "Pockets", "Finger\u00ADlöcher"), "holds-edges", [4, 5.6]),
  skill("holds-match", "holds", t("合手换手", "Matching", "Matchen"), "holds-edges", [4, 6.85]),
  skill("holds-cross", "holds", t("交叉手", "Cross-through", "Über\u00ADkreuzen"), "holds-match balance-turn", [4, 8], ["balance-turn"]),
  skill("balance-smear", "balance", t("摩擦点", "Smearing", "Auf Reibung"), "feet-hips", [1, 4.4]),
  skill("balance-stem", "balance", t("撑内角", "Stem\u00ADming", "Spreizen"), "holds-direction", [2, 7.9]),
  skill("balance-layback", "balance", t("手拉脚蹬", "Layback", "Piazen"), "balance-door holds-direction", [0, 4], ["holds-direction"]),
  skill("steep-roof", "steep", t("屋檐", "Roofs", "Dach"), "steep-hooks steep-lock", [1, 8.8]),
  skill("steep-kneebar", "steep", t("锁膝", "Kneebar", "Kneebar"), "steep-hooks balance-turn", [1, 10], ["balance-turn"]),
  skill("steep-compression", "steep", t("往里夹", "Com\u00ADpression", "Kom\u00ADpression"), "steep-hooks holds-slopers", [0, 9.6], ["holds-slopers"]),
  skill("top-coordination", "dynamic", t("动态协调", "Coordi\u00ADnation", "Koordi\u00ADnation"), "top-dyno", [3, 10.9]),
  skill("ground-spot", "beyond", t("抱石保护", "Spotting", "Spotten"), "ground-down", [3, 0.95]),
  skill("top-outdoor", "beyond", t("野外抱石", "Outdoors", "Am Fels"), "ground-spot top-mantle", [4, 1.7], ["top-mantle"]),
  skill("top-project", "beyond", t("磕线", "Pro\u00ADjecting", "Projekt"), "top-recovery holds-route", [4, 2.95], ["holds-route"]),
];

export const CLIMB_TREE: SkillTree = { course: "climb", branches, skills };

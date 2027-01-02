import type { LessonStory } from "@/data/lessons/told";
import { t } from "../text";
import type { ClimbKindId } from "../types";

export const DYNAMIC_STORY: Record<string, LessonStory<ClimbKindId>> = {
  "top-coordination": {
    why: {
      kind: "reach",
      works: { scene: "runjump", beat: "first" },
      text: t("踩上大造型就停，下一跳够不到。连跑两步，左手在中间借一把力，右手抓住最后的点。", "Stop on a volume and you fall short. Run two steps, pull past with the left, catch right.", "Wer anhält, kommt zu kurz. Zwei Schritte laufen, links vorbeiziehen, rechts fassen."),
      told: [
        t("两块大造型，手点在老远", "Two volumes, and the hold is far away", "Zwei Volumen, und der Griff ist weit weg"),
        t("踩上去停一下再跳，够不到", "Step up, stop, then jump: too short", "Drauf, anhalten, springen: zu kurz"),
        t("跑两步不停，眼睛看脚点", "Two steps, no stop, eyes on the footholds", "Zwei Schritte ohne Halt, Blick auf die Tritte"),
        t("右脚踩实，再抬头看手点", "Right foot down, now look up at the hold", "Rechter Fuß steht, jetzt zum Griff schauen"),
        t("左手借力，右手抓住最后的点", "The left pulls past, the right has it", "Links zieht vorbei, rechts hat ihn"),
      ],
      sure: t("连着三次，脚都踩准，左右手都接上。", "Three in a row: each foot on its spot, both hands catch.", "Dreimal in Folge: jeder Fuß genau, beide Hände fassen."),
      helps: t("大造型、跑起来才够得到的点", "volumes, and holds you only reach at a run", "Volumen und Griffe, die man nur im Lauf erreicht"),
      when: t(
        "岩馆里大造型多、手点小又远的新式线，比赛里也常见。普通的动态跳是两脚站着起跳，这个是边走边跳。",
        "On modern gym problems with big volumes and far-off holds, and often in competitions. A plain dyno starts from both feet standing; here you jump on the move.",
        "An modernen Hallenbouldern mit großen Volumen und weiten Griffen, oft auch im Wettkampf. Ein normaler Dyno beginnt im Stand, hier springst du aus der Bewegung.",
      ),
      after: {
        lesson: "top-dyno",
        text: t("动态跳那课是站稳了起跳，两手一起抓。这回边跑边跳，左手先到，右手接上。", "In the dyno lesson you jumped from standing and both hands caught together. Here you jump on the run: the left hand comes first, then the right.", "In der Dyno-Lektion bist du aus dem Stand gesprungen, und beide Hände fassten zugleich. Hier springst du aus dem Lauf: erst links, dann rechts."),
      },
      care: t("先学会落地，累了就不跳", "Learn to land first. Tired? Do not jump", "Erst landen lernen. Müde? Nicht springen"),
    },
    captions: {
      runjump: {
        steps: {
          walk: t("慢走一遍，念：左脚右脚左手右手。", "Walk it: left foot, right foot, left hand, right.", "Geh es ab: Fuß links, rechts, Hand links, rechts."),
          run: t("两步连着跑，眼睛看脚点。", "Two steps without a stop, eyes on the footholds.", "Zwei Schritte ohne Halt, Blick auf die Tritte."),
          push: t("右脚踩实，抬头，往前上方蹬。", "Right foot down, look up, push forward and up.", "Rechter Fuß steht, aufschauen, nach vorn oben."),
          first: t("左手拉一下中间的点，人继续往前。", "Pull past the middle hold with your left hand.", "Zieh dich mit links am Zwischengriff vorbei."),
          second: t("右手抓住最后的点。", "Your right hand takes the last hold.", "Die rechte Hand fasst den letzten Griff."),
          hold: t("胳膊弯一点，肚子收紧，等身体停住。", "Arms a little bent, belly tight, until you hang still.", "Arme leicht beugen, Bauch fest, bis du ruhig hängst."),
        },
        slips: {
          eyes: [
            t("太早抬头看手点，脚踩空了。", "You look up too soon, and the foot misses.", "Zu früh aufgeschaut, der Fuß tritt daneben."),
            t("鞋底感觉踩实了，再抬头。", "Feel the hold under your shoe, then look up.", "Erst den Tritt spüren, dann aufschauen."),
          ],
          stop: [
            t("踩上去停一下，劲没了，够不到。", "You stop on the volume: speed gone, too short.", "Auf dem Volumen angehalten: Schwung weg, zu kurz."),
            t("两步连着走，别在中间停。", "Two steps in one go, no stop between.", "Zwei Schritte in einem, ohne Halt."),
          ],
        },
      },
    },
  },
};

import type { LessonStory } from "@/data/lessons/told";
import type { SnowRef } from "../refs";
import { t } from "../text";
import type { SnowKindId, SnowLesson } from "../types";

export const BOX: SnowLesson = {
  id: "box",
  level: "park",
  title: t("箱子直过", "Straight over a box", "Gerade über die Box"),
  lead: t(
    "从雪上直着滑上一个低而宽的箱子，板放平，从另一头滑回雪上。英文叫 50-50。",
    "Ride straight from the snow onto a low, wide box, keep the board flat, and ride off the far end. Riders call it a 50-50.",
    "Vom Schnee gerade auf eine niedrige, breite Box fahren, das Brett flach lassen und hinten wieder in den Schnee. Der Trick heißt 50-50.",
  ),
  parts: [
    {
      scene: "box_straight",
      steps: [
        {
          id: "line",
          name: t("对正，直着来", "Line up, come in straight", "Ausrichten, gerade anfahren"),
          text: t(
            "离得还远就对正箱子的中线，板放平直着滑。速度靠起滑点定，最后几米不刹车，也不转弯。",
            "Line up with the middle of the box while you are still far away, and glide in flat. Where you start sets your speed; over the last metres you neither brake nor turn.",
            "Schon von weitem auf die Mitte der Box ausrichten und flach darauf zu gleiten. Der Startpunkt bestimmt das Tempo; auf den letzten Metern weder bremsen noch lenken.",
          ),
        },
        {
          id: "flat",
          name: t("放平，什么都不做", "Flat, and do nothing", "Flach bleiben, nichts tun"),
          text: t(
            "整个脚掌踩匀，膝盖松着。前手指板头，后手指板尾，两只手停在那里。板自己会滑过去。",
            "Stand on the whole of both feet, knees loose. The front hand points to the nose, the rear hand to the tail, and there they stay. The board slides across by itself.",
            "Auf beiden Füßen ganz aufstehen, Knie locker. Die vordere Hand zeigt zur Nose, die hintere zum Tail, und da bleiben sie. Das Brett gleitet von allein hinüber.",
          ),
        },
        {
          id: "end",
          name: t("看箱子的尽头", "Look at the far end", "Blick ans Ende der Box"),
          text: t(
            "眼睛一直看着尽头，别看脚。头抬着，肩膀就和箱子同一个方向，板也跟着直。",
            "Keep your eyes on the far end, not on your feet. With your head up the shoulders stay in line with the box, and so does the board.",
            "Den Blick am Ende der Box lassen, nicht auf den Füßen. Bleibt der Kopf oben, zeigen die Schultern die Box entlang, und das Brett auch.",
          ),
        },
        {
          id: "off",
          name: t("出箱屈膝", "Off the end, knees bend", "Herunter, und die Knie beugen sich"),
          text: t(
            "出去的时候板还是平的，膝盖弯下去，吃掉那一点落差。滑稳了再转弯。",
            "The board is still flat as it leaves the box. Let your knees bend and take up the small drop. Turn only once you ride steadily again.",
            "Das Brett ist auch beim Verlassen der Box flach. Die Knie beugen sich und fangen die kleine Stufe ab. Erst lenken, wenn du wieder ruhig fährst.",
          ),
        },
      ],
      mistakes: [
        {
          id: "brake",
          name: t("踩刹车：在箱子上立后刃", "Hitting the brakes: heel edge on the box", "Die Vollbremsung: Fersenkante auf der Box"),
          look: t(
            "一紧张就往后靠，后刃立了起来。塑料面刃咬不进去，板朝脚尖那边溜走，人往后坐倒。",
            "You tense up and lean back, and the heel edge comes on. It cannot bite into plastic: the board slips away toward your toes and you sit down behind it.",
            "Vor Schreck lehnst du dich zurück, und die Fersenkante stellt sich auf. In Kunststoff greift sie nicht: Das Brett rutscht zu den Zehen hin weg, und du setzt dich dahinter.",
          ),
          fix: t(
            "速度在上箱以前就定好。上了箱子，脚跟和脚尖踩得一样重，等它滑完。",
            "Settle your speed before the box. Once on it, press heels and toes alike and wait for the end.",
            "Das Tempo steht schon vor der Box fest. Oben Fersen und Zehen gleich belasten und warten, bis sie zu Ende ist.",
          ),
        },
        {
          id: "feet",
          name: t("找硬币：低头看脚", "Looking for coins: eyes on your feet", "Münzen suchen: Blick auf die Füße"),
          look: t(
            "头一低，前肩跟着往里卷，板就斜了，从箱子边上滑下去。",
            "The head goes down, the front shoulder rolls in, the board turns with it and runs off over the side.",
            "Der Kopf geht nach unten, die vordere Schulter dreht ein, das Brett dreht mit und fährt seitlich von der Box.",
          ),
          fix: t(
            "盯住箱子的尽头，前手也指着那边。已经歪了就别硬掰，让它从边上滑下去，下一趟重来。",
            "Fix your eyes on the far end and point your front hand at it. If the board is already crooked, do not force it back: let it run off the side and start again.",
            "Den Blick ans Ende der Box heften, die vordere Hand zeigt auch dorthin. Steht das Brett schon schief, nicht zurückzwingen: seitlich hinunterfahren lassen und neu anfangen.",
          ),
        },
      ],
    },
  ],
  points: [
    t(
      "板放平，重量摊在一大片板底上，滑得稳。一立刃，只剩一条线贴着塑料，像踩在冰上，什么也咬不住。",
      "On a flat board your weight is spread over a wide piece of base, and it slides steadily. On edge only a thin line touches the plastic: like standing on ice, with nothing to bite into.",
      "Auf dem flachen Brett verteilt sich dein Gewicht auf eine große Fläche, und es gleitet ruhig. Auf der Kante berührt nur eine Linie den Kunststoff: wie auf Eis, da greift nichts.",
    ),
    t(
      "滑不稳就立刃，是雪上练出来的本能，在雪上也没错。到了箱子上正好相反：越想刹，越站不住。",
      "Setting an edge when things get shaky is a habit from the snow, and a good one there. On a box it works the other way round: the harder you try to brake, the harder it is to stay upright.",
      "Bei Unsicherheit die Kante zu setzen ist eine Gewohnheit vom Schnee, und dort ist sie richtig. Auf der Box ist es umgekehrt: Je stärker du bremst, desto leichter verlierst du das Gleichgewicht.",
    ),
    t(
      "慢不等于安全。停在箱子上就是太慢，下一趟把起滑点往上挪几步。",
      "Slow is not the same as safe. If you come to a stop on the box you were too slow: start a few steps higher next time.",
      "Langsam heißt nicht sicher. Bleibst du auf der Box stehen, warst du zu langsam: beim nächsten Mal ein paar Schritte weiter oben starten.",
    ),
  ],
  drill: [
    t(
      "先在雪上画一个箱子那么大的长条，板放平直着滑过去。回头看印子：一条宽带子就对了，有细线说明立了刃。五次。",
      "First draw a strip the size of the box in the snow and glide straight over it, base flat. Look back at your track: a wide band is right, a thin line means you were on edge. Five times.",
      "Zuerst einen Streifen in der Größe der Box in den Schnee zeichnen und flach gerade darüber gleiten. Dann die Spur anschauen: Ein breites Band ist richtig, eine dünne Linie heißt, du standst auf der Kante. Fünfmal.",
    ),
    t(
      "先看清没有人要下来，再脱下板走到箱子边上，拿板底在箱面上蹭几下，先知道它有多滑。",
      "Check that nobody is about to drop in, then take the board off, walk up beside the box and slide the base across its top a few times, to know how slippery it is.",
      "Das Brett abschnallen, neben die Box gehen und den Belag ein paarmal darüber reiben, damit du weißt, wie glatt sie ist. Vorher schauen, dass gerade niemand kommt.",
    ),
    t(
      "从箱子旁边平行滑一趟，找出不用刹车也不嫌慢的起滑点。下一趟从那里直着上箱。",
      "Ride past beside the box once to find the starting point from which you need no brake and are not too slow. Next time start there and ride onto it.",
      "Einmal neben der Box vorbeifahren und den Startpunkt suchen, von dem aus du nicht bremsen musst und nicht zu langsam bist. Beim nächsten Mal von dort auf die Box.",
    ),
    t(
      "熟了以后，直过看上去像什么都没做：手不挥，膝盖松，人安安静静站过去。",
      "Once you have it, a 50-50 looks as if you did nothing at all: quiet hands, loose knees, and you simply stand until the end.",
      "Sitzt es, sieht ein 50-50 aus, als tätest du gar nichts: ruhige Hände, lockere Knie, du stehst einfach bis zum Ende.",
    ),
  ],
  pass: [
    t(
      "连着三趟滑到箱子尽头，眼睛没有往脚下看，手没有乱挥",
      "Three runs in a row to the end of the box, without a look at your feet and with quiet hands",
      "Dreimal hintereinander bis zum Ende der Box, ohne Blick auf die Füße und mit ruhigen Händen",
    ),
  ],
  safety: [
    t(
      "第一次只选能直接滑上去的箱子：又宽又平又直，离雪一巴掌高，牌子上写着最小的尺寸。要跳上去的、铁杆、带弯或往下折的，先别碰。",
      "For the first time choose only a box you can ride straight onto: wide, flat, straight, a hand’s width above the snow, marked with the smallest size. Leave alone whatever you have to jump onto, metal rails, and boxes that curve or drop away.",
      "Beim ersten Mal nur eine Box, auf die du direkt fahren kannst: breit, flach, gerade, eine Handbreit über dem Schnee, mit der kleinsten Größe beschildert. Finger weg von allem, wo man aufspringen muss, von Rails und von Boxen mit Kurve oder Knick.",
    ),
    t(
      "一个箱子一次只有一个人。前一个滑走、出口空了再下，自己滑完马上离开出口。",
      "One rider on a box at a time. Go when the one before you has left and the run-out is clear, and leave it at once yourself.",
      "Immer nur eine Person auf der Box. Erst losfahren, wenn die vor dir weg und der Auslauf frei ist, und ihn selbst sofort verlassen.",
    ),
    t(
      "头盔、护腕、护臀都戴。往后坐倒时下巴收住，手握拳收在胸前，别用手去撑箱子。",
      "Wear a helmet, wrist guards and padded shorts. If you sit down backward, tuck your chin, keep your fists at your chest, and do not reach for the box with your hands.",
      "Helm, Handgelenkschützer und Hüftschutz tragen. Setzt du dich nach hinten: Kinn zur Brust, Fäuste vor den Körper und nicht mit den Händen auf der Box abstützen.",
    ),
  ],
  src: ["CASI", "CASI-park", "NZSIA-park", "SA-5050", "SKUS-park"],
};

export const BOX_STORY: LessonStory<SnowKindId> = {
  why: {
    kind: "stand",
    works: { scene: "box_straight", beat: "end" },
    text: t(
      "一上箱子就想刹车，刃一立，板就从脚下溜走。板放平、什么都不做，它自己会滑到头。",
      "Brake on a box and the edge finds no grip: the board slips away. Stay flat, and it slides to the end.",
      "Wer auf der Box bremst, dem rutscht das Brett weg. Bleibt es flach, gleitet es von allein bis ans Ende.",
    ),
    told: [
      t("上了箱子一紧张，就想刹车", "On the box you tense up and brake", "Auf der Box verkrampfst du und bremst"),
      t("刃咬不住塑料，板溜走了", "No grip on plastic: the board slips away", "Kein Halt auf Kunststoff: Das Brett rutscht weg"),
      t("板放平，整个脚掌踩匀", "Board flat, on the whole of your feet", "Brett flach, auf dem ganzen Fuß stehen"),
      t("眼睛看着箱子的尽头", "Eyes on the far end of the box", "Blick ans Ende der Box"),
      t("出箱屈膝，滑稳了再转弯", "Bend your knees as you drop off", "Beim Herunterfahren in die Knie"),
    ],
    sure: t("连着三趟滑到头，没看过脚。", "Three runs to the end without a look at your feet.", "Dreimal bis zum Ende, ohne auf die Füße zu schauen."),
    helps: t("公园里的箱子，以后的横呲也从这里开始", "boxes in the park, and the boardslide later on", "Boxen im Park und später der Boardslide"),
    when: t(
      "直滑降滑得稳、压板能停住、看懂公园规矩以后。第一次选公园里最低最宽、能直接滑上去的箱子。在雪上碰到一小块冰，道理也一样：别急着立刃。",
      "Once your straight glide is steady, you can hold a press, and you know the rules of the park. Begin with the lowest, widest box there, one you can ride straight onto. A small patch of ice on the piste teaches the same: do not rush to edge.",
      "Sobald dein Gleiten geradeaus ruhig ist, du einen Press halten kannst und die Regeln im Park kennst. Fang mit der niedrigsten, breitesten Box an, auf die du direkt fahren kannst. Eine kleine Eisplatte auf der Piste lehrt dasselbe: nicht hastig aufkanten.",
    ),
    after: {
      lesson: "park-rules",
      text: t(
        "公园规矩管的是什么时候下、滑完去哪里。这一课管上了箱子以后：几乎什么都不做。",
        "The rules of the park say when to go and where to be afterwards. This lesson is about the time on the box: you do next to nothing.",
        "Die Parkregeln sagen, wann du fährst und wohin danach. In dieser Lektion geht es um die Zeit auf der Box: Da tust du fast nichts.",
      ),
    },
    care: t("只选低、宽、能直接滑上去的箱子", "Only low, wide boxes you can ride straight onto", "Nur niedrige, breite Boxen, auf die du direkt fahren kannst"),
  },
  captions: {
    box_straight: {
      steps: {
        line: t("远远就对正，最后几米不刹车。", "Line up early; no braking over the last metres.", "Früh ausrichten, auf den letzten Metern nicht bremsen."),
        flat: t("板放平，整个脚掌踩匀。", "Board flat, heels and toes pressing the same.", "Brett flach, Fersen und Zehen gleich belasten."),
        end: t("看尽头，两手指着板头板尾。", "Look to the end, hands pointing to nose and tail.", "Blick ans Ende, Hände zeigen zu Nose und Tail."),
        off: t("出箱屈膝，滑稳了再转弯。", "Knees bend off the end; turn once you are steady.", "Knie beugen, erst lenken, wenn du ruhig fährst."),
      },
      slips: {
        brake: [
          t("后刃一立，板溜走，人坐倒。", "On the heel edge the board slips away, and you sit.", "Auf der Fersenkante rutscht das Brett weg, du sitzt."),
          t("脚跟脚尖一样重，等它滑完。", "Heels and toes press alike; wait for the end.", "Fersen und Zehen gleich belasten und abwarten."),
        ],
        feet: [
          t("低头看脚，肩一卷，板就歪了。", "Eyes down, the shoulder rolls in, the board goes askew.", "Blick nach unten, Schulter dreht ein, Brett läuft schief."),
          t("抬头看箱子的尽头。", "Head up, eyes on the far end of the box.", "Kopf hoch, Blick ans Ende der Box."),
        ],
      },
    },
  },
};

export const BOX_REFS: Record<string, SnowRef> = {
  "NZSIA-park": {
    text: "NZSIA. Snowboard Interactive Manual: Terrain Park Riding.",
    url: "https://learning.nzsia.org/mandarin-snowboard-manual/section-b/terrain-environment/terrain-park-riding-mandarin/",
  },
  "SA-5050": {
    text: "Snowboard Addiction. Your first 50-50.",
    url: "https://snowboardaddiction.com/blogs/training-education/your-first-50-50",
  },
  "SKUS-park": {
    text: "SKUS. Schneesportanlagen: Richtlinien für Anlage, Betrieb und Unterhalt. 2025.",
    url: "https://www.skus.ch/admin/data/files/file/file/58/2025_schneesportanlagen_richtlinien_rabu_skus_de_fr.pdf",
  },
};

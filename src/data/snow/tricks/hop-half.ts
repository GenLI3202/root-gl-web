import type { LessonStory } from "@/data/lessons/told";
import type { SnowRef } from "../refs";
import { t } from "../text";
import type { SnowKindId, SnowLesson } from "../types";

/** What this lesson cites and no lesson before it does */
export const HOP_HALF_REFS: Record<string, SnowRef> = {
  "bible-180": {
    text: "Snowboard Bible. Frontside 180 (ground).",
    url: "https://sbsweet.com/snowboard-bible/entries/frontside-180-ground/",
  },
  "whitelines-180": {
    text: "Whitelines. How to Frontside 180, with Elias Elhardt.",
    url: "https://whitelines.com/snowboarding-advice/trick-tips/kicker/how-to-frontside-180-with-elias-elhardt.html",
  },
  "edshreds-180": {
    text: "Ed Shreds. How to Backside 180 on a Snowboard.",
    url: "https://www.edshreds.com/how-to-backside-180-on-a-snowboard/",
  },
};

export const HOP_HALF: SnowLesson = {
  id: "hop-half",
  level: "tricks",
  title: t("跳转 180", "The 180 off the snow", "180 im Sprung"),
  lead: t(
    "豚跳加半圈：蹬的时候头和肩先带，板离了雪才转，反脚落地。这里先学外转（frontside），胸口先朝山下。",
    "An ollie with half a turn: head and shoulders lead as you push, the board turns once it is off the snow, and you land switch. We start with frontside, where your chest faces downhill first.",
    "Ein Ollie mit halber Drehung: Beim Abstoß führen Kopf und Schultern, das Brett dreht erst in der Luft, gelandet wird switch. Wir beginnen mit Frontside, dabei zeigt zuerst die Brust ins Tal.",
  ),
  parts: [
    {
      scene: "hop_half",
      steps: [
        {
          id: "wind",
          name: t("蹲低，上身轻轻拧一点", "Sink, and wind up a little", "Tief gehen, leicht aufdrehen"),
          text: t(
            "和豚跳一样蹲到后脚上。同时前手收到胸前，肩膀往反方向轻轻拧一点，觉得腰上有点紧就够了。板还是直的。",
            "Sink over the rear foot as in an ollie. As you do, bring the front hand across your chest and turn your shoulders slightly the other way, until you just feel it round your waist. The board still runs straight.",
            "Wie beim Ollie tief über den hinteren Fuß gehen. Dabei die vordere Hand vor die Brust nehmen und die Schultern leicht in die Gegenrichtung drehen, bis du es in der Taille gerade spürst. Das Brett läuft weiter geradeaus.",
          ),
        },
        {
          id: "pop",
          name: t("板直着弹起来", "Spring with the board straight", "Mit geradem Brett abspringen"),
          text: t(
            "提前膝，后腿蹬，和豚跳一模一样。板离开雪之前，板头一直指着前面。",
            "Front knee up, push with the rear leg, exactly as in an ollie. Until the board has left the snow, the nose keeps pointing ahead.",
            "Vorderes Knie hoch, mit dem hinteren Bein abstoßen, genau wie beim Ollie. Bis das Brett vom Schnee weg ist, zeigt die Nose nach vorn.",
          ),
        },
        {
          id: "lead",
          name: t("蹬的那一下，头和肩先带", "As you push, head and shoulders lead", "Beim Abstoß führen Kopf und Schultern"),
          text: t(
            "后腿蹬直的同时，眼睛盯住前面的落点，前手往外带，胸口转向山下。板一离雪，髋和板就跟着过来。",
            "As the rear leg pushes straight, fix your eyes on where you will land, move your front arm out to the side and turn your chest downhill. The moment the board clears the snow, hips and board follow.",
            "Während sich das hintere Bein streckt, den Blick auf die Landestelle richten, den vorderen Arm nach außen führen und die Brust ins Tal drehen. Sobald das Brett vom Schnee weg ist, kommen Hüfte und Brett nach.",
          ),
        },
        {
          id: "tuck",
          name: t("收膝，板从脚下转过来", "Knees up, the board comes round", "Knie hoch, das Brett dreht durch"),
          text: t(
            "两个膝盖往胸口收，板离雪高一点，转过来时就不会蹭到。眼睛还在落点上。",
            "Draw both knees toward your chest. The higher the board, the less it can touch on its way round. Your eyes are still on the landing.",
            "Beide Knie zur Brust ziehen. Je höher das Brett, desto weniger streift es beim Drehen den Schnee. Der Blick bleibt auf der Landestelle.",
          ),
        },
        {
          id: "land",
          name: t("两脚一起落，屈膝停住转动", "Both feet down, bend to stop the turn", "Beide Füße landen, Knie stoppen die Drehung"),
          text: t(
            "板头板尾已经对调，板又顺着滚落线。两只脚同时碰雪，膝盖马上弯下去，转动就停住了。踩稳新的前脚，反脚滑走。",
            "Nose and tail have changed places and the board lies along the fall line again. Touch down with both feet at once and bend your knees right away: that stops the turn. Settle on the new front foot and ride on switch.",
            "Nose und Tail haben die Plätze getauscht, das Brett liegt wieder in der Falllinie. Mit beiden Füßen zugleich aufsetzen und sofort in die Knie: Das stoppt die Drehung. Ruhig auf den neuen vorderen Fuß stehen und switch weiterfahren.",
          ),
        },
      ],
      mistakes: [
        {
          id: "early",
          name: t("拧螺丝：还没离雪就转", "The screw: turning before the push", "Die Schraube: drehen vor dem Absprung"),
          look: t(
            "还没蹬，肩膀已经甩出去，板在雪上先横了。后刃咬进雪里，速度和弹性都没了，只离开雪面一点点，落下来还是横着的。",
            "The shoulders go before the push, and the board turns across while it is still on the snow. The heel edge digs in and takes the speed and the spring. You hardly get off the snow, and come down still across.",
            "Die Schultern drehen vor dem Abstoß, und das Brett stellt sich schon auf dem Schnee quer. Die Fersenkante greift und nimmt Tempo und Federung weg. Du kommst kaum hoch und landest immer noch quer.",
          ),
          fix: t(
            "肩膀等后腿：腿开始蹬，肩膀才一起带。板头在雪上一直指着前面。",
            "Let the shoulders wait for the rear leg: they go when it pushes, not before. On the snow the nose keeps pointing ahead.",
            "Die Schultern warten auf das hintere Bein: Sie drehen, wenn es abstößt, nicht vorher. Auf dem Schnee zeigt die Nose immer nach vorn.",
          ),
        },
        {
          id: "half",
          name: t("半扇门：转一半就落地", "The half-open door: down after a quarter turn", "Die halb offene Tür: nach der Hälfte gelandet"),
          look: t(
            "眼睛看着脚，肩膀没有带，空中只转到板横过来。落地时靠山下的前刃先卡住，人往前扑。",
            "Eyes on the feet, shoulders not leading: in the air the board only gets across the hill. The toe edge, now downhill, catches on landing, and you pitch forward.",
            "Der Blick klebt an den Füßen, die Schultern führen nicht: In der Luft kommt das Brett nur quer. Beim Landen verkantet die talseitige Zehenkante, und du fällst nach vorn.",
          ),
          fix: t(
            "眼睛一直盯住前面的落点，前手往外带到底。还是转不够，就回到平地 180，把板横着到反脚滑走那一段练顺。",
            "Keep looking at your landing and bring your front arm all the way out. If it still falls short, go back to the sliding 180 and smooth out the second half.",
            "Schau weiter zur Landestelle und führ den vorderen Arm ganz nach außen. Reicht es noch nicht, zurück zum gerutschten 180 und die zweite Hälfte sauber üben.",
          ),
        },
      ],
    },
  ],
  points: [
    t(
      "离了雪，板下面就没有摩擦。上身像拧紧的橡皮筋，蹬的那一下松开，板就跟着转过来；落地屈膝把板踩住，转动就停了。",
      "Off the snow nothing holds the board. Your trunk is a wound-up rubber band: let it go as you push, and the board comes round after it. On landing, bending your knees settles the board on the snow and stops the turn.",
      "In der Luft hält nichts das Brett fest. Dein Oberkörper ist wie ein aufgedrehtes Gummiband: Lässt du beim Abstoß los, dreht das Brett hinterher. Bei der Landung gehst du in die Knie, das Brett steht fest auf dem Schnee, und die Drehung ist zu Ende.",
    ),
    t(
      "常以为要甩得很猛。半圈用不了多大的劲，转不够多半是转早了，或者眼睛离开了落点。",
      "It is easy to think you must throw yourself round. Half a turn takes little force; if it falls short, you most likely turned too early or took your eyes off the landing.",
      "Man denkt leicht, man müsse sich kräftig herumwerfen. Für eine halbe Drehung genügt wenig Kraft. Reicht sie nicht, hast du meist zu früh gedreht oder nicht mehr auf die Landestelle geschaut.",
    ),
    t(
      "内转（backside）是背先朝山下，方向全反过来，头往山上转。落地前一直看着起跳的地方，踩稳了再回头。",
      "Backside is the mirror image: your back faces downhill first and your head turns uphill. Keep looking at the spot you jumped from until you have landed and feel steady, then look round.",
      "Backside ist alles umgekehrt: Zuerst zeigt der Rücken ins Tal, der Kopf dreht zum Berg. Schau bis zur Landung auf die Absprungstelle und erst dann ins Tal, wenn du sicher stehst.",
    ),
  ],
  drill: [
    t(
      "脱下板，在平地上两脚一起跳，转半圈，落地屈膝站稳。两个方向各十次。",
      "Without the board, on the flat: jump off both feet, make half a turn, and bend your knees to land in balance. Ten times each way.",
      "Ohne Brett auf ebenem Boden: mit beiden Füßen abspringen, halb drehen, weich und ruhig landen. Zehnmal in jede Richtung.",
    ),
    t(
      "穿上板，在平地原地跳。先求转完，再求落地只有一声。",
      "With the board on, jump on the spot on flat snow. First get all the way round, then aim for one sound on landing.",
      "Mit Brett im Stand auf ebenem Schnee springen. Erst ganz herumkommen, dann auf ein einziges Geräusch beim Landen achten.",
    ),
    t(
      "缓坡上斜着慢慢横穿，从那里跳。落下时让靠山上的那条刃先碰雪。稳了以后，才顺着滚落线直滑着跳。",
      "On a gentle slope, traverse slowly and jump from there, letting the uphill edge touch first as you land. Only when that is steady, try it straight down the fall line.",
      "Auf flachem Hang langsam schräg queren und von dort springen, beim Landen setzt zuerst die Bergkante auf. Erst wenn das sicher klappt, geradeaus in der Falllinie.",
    ),
  ],
  pass: [
    t(
      "慢慢直滑时跳半圈，落地只有一声，板不横，接着反脚滑走",
      "Gliding slowly, you jump half a turn, land with one sound and the board straight, and ride on switch",
      "In langsamer Fahrt springst du eine halbe Drehung, landest mit einem Geräusch und geradem Brett und fährst switch weiter",
    ),
  ],
  safety: [
    t(
      "别在冰面、陡坡和人多的地方跳。起跳前看山上，也看清落地的那一段。",
      "Not on ice, not on a steep slope and not in a crowd. Before you jump, look uphill and look at where you will land.",
      "Nicht auf Eis, nicht im Steilen, nicht im Gedränge. Vor dem Sprung bergauf schauen und die Landestelle prüfen.",
    ),
    t(
      "外转没转完，多半是前刃卡住，人往前扑：手握拳，膝盖和前臂着地。内转没转完会往后倒：收下巴，手握拳放在胸前。",
      "If a frontside turn falls short, the toe edge most likely catches and you fall forward: fists closed, onto knees and forearms. Backside you fall backward: chin tucked, fists at your chest.",
      "Reicht es frontside nicht, verkantet meist die Zehenkante, und du fällst nach vorn: Fäuste machen, auf Knie und Unterarme. Backside fällst du nach hinten: Kinn zur Brust, Fäuste vor die Brust.",
    ),
    t(
      "头盔、护腕、护臀都戴。累了就停。",
      "Wear a helmet, wrist guards and padded shorts. Stop when you are tired.",
      "Helm, Handgelenkschützer und Hüftschutz tragen. Aufhören, wenn du müde bist.",
    ),
  ],
  src: ["CASI", "CASI-park", "addiction-fs", "addiction-bs", "bible-180", "whitelines-180", "edshreds-180"],
};

export const HOP_HALF_STORY: LessonStory<SnowKindId> = {
  why: {
    kind: "steer",
    works: { scene: "hop_half", beat: "tuck" },
    text: t(
      "板还贴着雪就转，刃会咬住，跳不高也转不完。板直着弹起来，离了雪，一带就过来。",
      "Turn the board on the snow and the edge bites. Spring up straight: in the air it comes round easily.",
      "Dreht das Brett noch auf dem Schnee, greift die Kante. Spring gerade ab: In der Luft dreht es leicht.",
    ),
    told: [
      t("板还贴着雪，就急着转", "Still on the snow, and already turning", "Noch auf dem Schnee, schon am Drehen"),
      t("刃咬住雪，跳不高也转不完", "The edge bites: no height, only halfway round", "Die Kante greift: kaum Höhe, nur halb herum"),
      t("先蹲低，再借板尾弹起来", "Sink first, and spring off the tail", "Erst tief gehen und vom Tail abspringen"),
      t("蹬时肩膀先带，离雪板才转", "Shoulders go with the push, board follows", "Schultern führen, das Brett folgt"),
      t("两脚一起落，屈膝停住转动", "Land on both feet, bend to stop the turn", "Beide Füße landen, Knie stoppen die Drehung"),
    ],
    sure: t("落地只有一声，板头板尾正好对调。", "One sound on landing, nose and tail exactly swapped.", "Ein Geräusch beim Landen, Nose und Tail genau getauscht."),
    helps: t("跳台 180，也能一跳就换只脚在前", "180s in the park, and changing your front foot with one jump", "180er im Park und den Fußwechsel mit einem Sprung"),
    when: t(
      "豚跳落地能只有一声，平地 180 转完能反脚滑稳以后。到了公园，跳台上的 180 就是把这一下搬到台子上。",
      "Once your ollies land with one sound and you ride on steadily after a sliding 180. In the park, a 180 off a jump is this same move on a ramp.",
      "Sobald deine Ollies mit einem Geräusch landen und du nach dem gerutschten 180 ruhig switch weiterfährst. Im Park ist der 180 über den Kicker dieselbe Bewegung auf einer Schanze.",
    ),
    after: {
      lesson: "ollie",
      text: t("豚跳教的是怎么弹起来，平地 180 教的是头和肩先带、板后到。这一课把两样叠在一起，板在空中转。", "The ollie taught you to spring, the sliding 180 to let head and shoulders lead the board. Here you put the two together, and the board turns in the air.", "Beim Ollie hast du das Abspringen gelernt, beim gerutschten 180, dass Kopf und Schultern das Brett führen. Hier kommt beides zusammen, und das Brett dreht in der Luft."),
    },
    care: t("板横着时别落地", "Do not land with the board across", "Nicht mit quer stehendem Brett landen"),
  },
  captions: {
    hop_half: {
      steps: {
        wind: t("蹲到后脚上，肩膀反着拧一点。", "Sink over the rear foot, shoulders wound back a little.", "Tief über den hinteren Fuß, Schultern leicht gegendrehen."),
        pop: t("弹起来，板头还指着前面。", "Spring up with the nose still pointing ahead.", "Abspringen, die Nose zeigt noch nach vorn."),
        lead: t("蹬的同时盯住落点，肩膀带。", "As you push: eyes on the landing, shoulders lead.", "Beim Abstoß: Blick zur Landestelle, Schultern führen."),
        tuck: t("收膝，板从脚下转过来。", "Knees up, and the board comes round under you.", "Zieh die Knie zur Brust, das Brett dreht sich unter dir."),
        land: t("两脚一起落，屈膝，反脚滑走。", "Both feet at once, knees bend, ride on switch.", "Beide Füße zugleich, Knie beugen, switch weiter."),
      },
      slips: {
        early: [
          t("还没离雪就转，后刃咬住，跳不高。", "Turning on the snow: the heel edge bites, no height.", "Zu früh gedreht: Die Fersenkante greift, kaum Höhe."),
          t("后腿蹬，肩膀才带；板离了雪才转。", "Shoulders go with the push; the board turns in the air.", "Schultern drehen mit dem Abstoß, das Brett in der Luft."),
        ],
        half: [
          t("看着脚，只转一半，前刃卡住。", "Eyes on your feet: only halfway round, the toe edge catches.", "Blick auf die Füße: nur halb herum, Zehenkante verkantet."),
          t("一直盯住前面的落点，肩膀带到底。", "Eyes on the landing; the shoulders lead all the way.", "Blick zur Landestelle, die Schultern führen bis zum Ende."),
        ],
      },
    },
  },
};

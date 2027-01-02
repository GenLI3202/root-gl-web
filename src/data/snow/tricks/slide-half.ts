import type { LessonStory } from "@/data/lessons/told";
import type { SnowRef } from "../refs";
import { t } from "../text";
import type { SnowKindId, SnowLesson } from "../types";

/** What this lesson cites and no lesson before it does */
export const SLIDE_HALF_REFS: Record<string, SnowRef> = {
  "addiction-fs": {
    text: "Snowboard Addiction. Your First Frontside 180s on a Snowboard.",
    url: "https://snowboardaddiction.com/blogs/training-education/your-first-frontside-180s-on-a-snowboard",
  },
  "addiction-bs": {
    text: "Snowboard Addiction. Your First Backside 180s on a Snowboard.",
    url: "https://snowboardaddiction.com/blogs/training-education/your-first-backside-180s-on-a-snowboard",
  },
  "tricktips-180": {
    text: "Trick Tips. How to 180 on a Snowboard.",
    url: "https://www.trick-tips.com/snowboarding/how-to-180-snowboard-addiction",
  },
};

export const SLIDE_HALF: SnowLesson = {
  id: "slide-half",
  level: "tricks",
  title: t("平地 180", "The sliding 180", "Der gerutschte 180"),
  lead: t(
    "板不离雪，在脚下转半圈，人照样往前走，转完反脚滑走。",
    "The board stays on the snow and turns half a circle under you. You keep going the same way, and ride off switch.",
    "Das Brett bleibt auf dem Schnee und dreht sich unter dir einen halben Kreis. Du fährst in dieselbe Richtung weiter, nur switch.",
  ),
  parts: [
    {
      scene: "slide_half",
      name: t("外转（frontside）", "Frontside", "Frontside"),
      steps: [
        {
          id: "light",
          name: t("站高，让板变轻", "Rise, and the board goes light", "Hochkommen, das Brett wird leicht"),
          text: t(
            "最缓的坡，慢慢直滑，板底放平。先屈一点膝，再站高：人快升到顶的那一下，板压在雪上最轻，也最好转。",
            "On the gentlest slope, glide straight and slowly with the base flat. Bend your knees a little, then rise: just before you reach the top, the board presses least on the snow and turns most easily.",
            "Auf dem flachsten Hang langsam geradeaus gleiten, Belag flach. Erst etwas in die Knie, dann hochkommen: Kurz bevor du oben bist, drückt das Brett am wenigsten auf den Schnee und dreht am leichtesten.",
          ),
        },
        {
          id: "lead",
          name: t("头和前手先转", "Head and front hand first", "Kopf und vordere Hand zuerst"),
          text: t(
            "头往脚跟那侧转，前手从板头一路指到身后，髋跟着打开，胸口转向山下。板是最后跟上来的。",
            "Turn your head toward your heel side and sweep the front hand from the nose to behind you. The hips open with it, and your chest comes round to face downhill. The board follows last.",
            "Den Kopf zur Fersenseite drehen und mit der vorderen Hand von der Nose bis hinter dich zeigen. Die Hüfte öffnet sich mit, die Brust dreht sich talwärts. Das Brett kommt zuletzt nach.",
          ),
        },
        {
          id: "scrape",
          name: t("横过来，后刃轻轻刮", "Across: the heel edge just scrapes", "Quer: Die Fersenkante schabt nur leicht"),
          text: t(
            "板横着、胸口正对山下的时候，脚趾轻轻往上勾。只有靠山上的后刃刮着雪，靠山下的前刃离开一点点。",
            "With the board across and your chest facing downhill, lift your toes slightly. Only the heel edge, the uphill one, scrapes; the toe edge stays just clear of the snow.",
            "Liegt das Brett quer und zeigt die Brust ins Tal, die Zehen leicht anheben. Nur die Fersenkante, also die bergseitige, schabt. Die Zehenkante bleibt knapp über dem Schnee.",
          ),
        },
        {
          id: "ride",
          name: t("重心到新的前脚，反脚滑走", "Onto the new front foot, ride switch", "Auf den neuen vorderen Fuß, switch weiter"),
          text: t(
            "前手继续带，板转完半圈，眼睛看向前进的方向。新的前脚踩得比后脚重，板就不会再转，直着滑走。",
            "Keep sweeping your front hand until the board finishes the half turn; your eyes are back on where you are going. With more weight on the new front foot than on the rear one, the board stops turning and runs straight.",
            "Die Hand bis zum Ende mitnehmen, das Brett dreht fertig, der Blick geht wieder in Fahrtrichtung. Steht auf dem neuen vorderen Fuß mehr Gewicht als auf dem hinteren, dreht das Brett nicht weiter und läuft geradeaus.",
          ),
        },
      ],
      mistakes: [
        {
          id: "towel",
          name: t("拧毛巾：只有上身在转", "Wringing a towel: only the upper body turns", "Handtuch auswringen: Nur der Oberkörper dreht"),
          look: t(
            "胳膊和肩膀猛地甩过去，髋还留在原地。板只跟到一半，横在坡上，刮着刮着就停了。",
            "Arms and shoulders are flung round while the hips stay behind. The board follows only halfway, lies across the hill and scrapes to a stop.",
            "Arme und Schultern fliegen herum, die Hüfte bleibt zurück. Das Brett kommt nur halb mit, liegt quer und rutscht, bis es steht.",
          ),
          fix: t(
            "手慢一点，让髋跟得上：裤扣也要转到正对山下。手没指到身后之前，别停。",
            "Slow the hand down so the hips can keep up: your trouser button has to face downhill too. Do not stop before the hand points behind you.",
            "Die Hand langsamer führen, damit die Hüfte mitkommt: Auch der Hosenknopf muss ins Tal zeigen. Nicht aufhören, bevor die Hand hinter dich zeigt.",
          ),
        },
        {
          id: "step",
          name: t("踩空台阶：横着的时候放平了", "The missed step: flat while across", "Die verpasste Stufe: quer und flach"),
          look: t(
            "板横着，脚趾却往下踩。靠山下的前刃一碰雪就卡住，板停了，人往山下扑。",
            "The board lies across and the toes press down. The toe edge, now downhill, touches the snow and catches: the board stops, and you pitch forward.",
            "Das Brett liegt quer, und die Zehen drücken nach unten. Die talseitige Zehenkante berührt den Schnee und verkantet: Das Brett steht, du fällst nach vorn.",
          ),
          fix: t(
            "板一开始横，脚趾就轻轻往上勾，一直勾到板又顺着滚落线。不用多，刮得出沙沙声就够。",
            "As soon as the board starts to go across, lift your toes slightly and keep them up until it points down the fall line again. Not much: a soft scraping sound is enough.",
            "Sobald sich das Brett quer stellt, die Zehen leicht anheben, bis es wieder in der Falllinie liegt. Nicht viel: Ein leises Schaben genügt.",
          ),
        },
      ],
    },
    {
      scene: "slide_half_back",
      name: t("内转（backside）", "Backside", "Backside"),
      steps: [
        {
          id: "light",
          name: t("先看清山下，再站高", "Look downhill, then rise", "Erst ins Tal schauen, dann hoch"),
          text: t(
            "内转时有一阵看不见前面，所以先看清下面没人。然后和外转一样，屈一点膝，再站高。",
            "For a moment you will not see where you are going, so make sure the way is clear. Then, as before, bend a little and rise.",
            "Einen Moment lang siehst du nicht, wohin du fährst. Also erst prüfen, ob unten frei ist. Dann wie vorher etwas in die Knie und hochkommen.",
          ),
        },
        {
          id: "lead",
          name: t("头转向山上", "Turn your head uphill", "Den Kopf zum Berg drehen"),
          text: t(
            "头往脚尖那侧转，一直转到看着山上。前手从板头划过胸前，肩和髋跟着，背就朝向山下了。",
            "Turn your head toward your toe side until you look up the hill. The front hand sweeps from the nose across your chest; shoulders and hips follow, and your back faces downhill.",
            "Den Kopf zur Zehenseite drehen, bis du den Berg hinaufschaust. Die vordere Hand führt von der Nose quer vor die Brust, Schultern und Hüfte folgen, der Rücken zeigt ins Tal.",
          ),
        },
        {
          id: "scrape",
          name: t("横过来，前刃轻轻刮", "Across: the toe edge just scrapes", "Quer: Die Zehenkante schabt nur leicht"),
          text: t(
            "背朝山下的时候，靠山上的是前刃。脚跟轻轻抬一点，让前刃刮着雪。眼睛不离开山上。",
            "With your back to the valley, the toe edge is the uphill one. Lift your heels slightly and let it scrape. Keep your eyes up the hill.",
            "Mit dem Rücken zum Tal ist die Zehenkante die bergseitige. Heb die Fersen leicht an und lass die Zehenkante über den Schnee rutschen. Der Blick bleibt am Berg.",
          ),
        },
        {
          id: "ride",
          name: t("滑稳了，再回头", "Steady first, then look round", "Erst stabil, dann umschauen"),
          text: t(
            "板转到顺着滚落线、两脚踩稳了，再越过新的前肩看向山下。回头太早，脚跟会跟着往下踩。",
            "Wait until the board runs down the fall line and feels steady, then look downhill over your new front shoulder. Look too early and your heels go down with your head.",
            "Warten, bis das Brett in der Falllinie läuft und ruhig ist, dann über die neue vordere Schulter ins Tal schauen. Schaust du zu früh, gehen die Fersen mit nach unten.",
          ),
        },
      ],
      mistakes: [],
    },
  ],
  points: [
    t(
      "板又平又轻的时候最好转。横着的那一刻，靠山上的刃刮雪，像轻轻踩着刹车；靠山下的刃一碰雪，就像踢到门槛。",
      "A board turns best when it is flat and light. While it lies across, the uphill edge scrapes like a gentle brake; the downhill edge, if it touches, is a doorstep you trip over.",
      "Am besten dreht das Brett, wenn es flach und leicht ist. Liegt es quer, schabt die bergseitige Kante wie eine sanfte Bremse. Berührt die talseitige den Schnee, stolperst du wie über eine Türschwelle.",
    ),
    t(
      "看上去像是肩膀把板甩过去的。其实肩膀只开个头，是髋和腿把板带完后半圈。",
      "It looks as if the shoulders throw the board round. They only begin it; hips and legs bring the board through the second half.",
      "Es sieht aus, als würden die Schultern das Brett herumwerfen. Sie fangen nur an, Hüfte und Beine bringen das Brett durch die zweite Hälfte.",
    ),
    t(
      "大幅度的手是练习用的。熟了以后手收小，头一转，板就跟着走。",
      "The big sweep of the hand is for practice. Later it shrinks: you turn your head, and the board goes along.",
      "Die große Handbewegung ist nur zum Üben. Später wird sie klein: Du drehst den Kopf, und das Brett geht mit.",
    ),
  ],
  drill: [
    t(
      "脱下板，站在雪上，用头和前手带着自己转半圈，两个方向各十次。体会髋是怎么跟过去的。",
      "Without the board, stand on the snow and let head and front hand lead you through half a turn, ten times each way. Feel how the hips come along.",
      "Ohne Brett im Schnee stehen und dich von Kopf und vorderer Hand einen halben Kreis drehen lassen, zehnmal in jede Richtung. Spüren, wie die Hüfte mitkommt.",
    ),
    t(
      "最缓的绿道，只练外转。每次转完先反脚滑稳，再停下来。能连着做成五次，再练内转。",
      "On the gentlest green, frontside only. After each one ride switch until it is steady, then stop. Five good ones in a row, and you can try backside.",
      "Auf der flachsten Piste nur Frontside. Nach jedem erst switch stabil fahren, dann anhalten. Fünf gute nacheinander, dann kommt Backside dran.",
    ),
    t(
      "停下来回头看雪痕：应该是一片浅浅的扫痕，没有突然挖深的坑。",
      "Stop and look back at your track: one shallow, swept patch, with no sudden deep scar.",
      "Anhalten und die Spur ansehen: eine flache, gewischte Fläche ohne plötzliche tiefe Rille.",
    ),
  ],
  pass: [
    t(
      "慢滑时外转、内转都能一次转完，中间不停，接着反脚滑稳",
      "Gliding slowly, you get round in one go, frontside and backside, and ride on steadily switch",
      "In langsamer Fahrt drehst du Frontside und Backside in einem Zug durch und fährst ruhig switch weiter",
    ),
  ],
  safety: [
    t(
      "别在冰面、陡坡和人多的地方练。转之前回头看山上有没有人下来。",
      "Not on ice, not on a steep slope and not in a crowd. Look uphill before every turn.",
      "Nicht auf Eis, nicht im Steilen, nicht im Gedränge. Vor jeder Drehung bergauf schauen.",
    ),
    t(
      "外转卡的是前刃，人往前扑；内转卡的是后刃，人往后倒。往后倒时收下巴，手握拳放在胸前。",
      "Frontside it is the toe edge that catches, and you fall forward. Backside it is the heel edge, and you fall backward: tuck your chin and keep your fists at your chest.",
      "Frontside verkantet die Zehenkante, und du fällst nach vorn. Backside ist es die Fersenkante, und du fällst nach hinten: Kinn zur Brust, Fäuste vor die Brust.",
    ),
    t(
      "头盔、护腕、护臀都戴。缓坡上往后摔，也可能撞到后脑。",
      "Wear a helmet, wrist guards and padded shorts. A backward fall can hit the back of your head even on a gentle slope.",
      "Helm, Handgelenkschützer und Hüftschutz tragen. Auch auf flachem Hang kann ein Sturz nach hinten den Hinterkopf treffen.",
    ),
  ],
  src: ["CASI", "CASI-park", "addiction-fs", "addiction-bs", "tricktips-180", "nakaguchi-2002"],
};

export const SLIDE_HALF_STORY: LessonStory<SnowKindId> = {
  why: {
    kind: "steer",
    works: { scene: "slide_half", beat: "scrape" },
    text: t(
      "只甩肩膀，板转到一半就横着停住。让头和前手带着髋一起转，板才会跟着走完半圈。",
      "Fling only your shoulders and the board stops halfway. Let head, hand and hips lead: it comes round.",
      "Wirfst du nur die Schultern, bleibt das Brett quer stehen. Führen Kopf, Hand und Hüfte, kommt es mit.",
    ),
    told: [
      t("想转过去，就猛甩肩膀", "To get round, you throw your shoulders", "Du wirfst die Schultern herum"),
      t("髋没跟上，板横在半路停住", "The hips stay behind, the board stops halfway", "Die Hüfte bleibt zurück, das Brett steht quer"),
      t("先转头，前手指到身后", "Head first, front hand pointing back", "Kopf zuerst, vordere Hand zeigt zurück"),
      t("横着时，只有后刃轻轻刮雪", "Across the hill, only the heel edge scrapes", "Quer zum Hang schabt nur die Fersenkante"),
      t("压住新的前脚，反脚滑走", "Onto the new front foot, ride switch", "Auf den neuen vorderen Fuß: switch"),
    ],
    sure: t("转完时，新的前脚踩得比后脚重。", "Once round, the new front foot presses harder than the rear.", "Am Ende drückt der neue vordere Fuß stärker als der hintere."),
    helps: t("跳转 180、黄油转，还有滑着滑着换只脚在前", "180s off the snow, butters, and changing your front foot as you ride", "180er in der Luft, Butters und den Fußwechsel in der Fahrt"),
    when: t(
      "连弯稳了，反脚也能滑、能停以后。不用跳就能换成另一只脚在前，以后所有转 180 的动作都先从这半圈练起。",
      "Once your linked turns are steady and you can ride and stop switch. It changes your front foot without a jump, and every 180 you learn later begins with this half circle.",
      "Sobald deine Kurven sicher sind und du switch fahren und anhalten kannst. So wechselst du den vorderen Fuß ohne Sprung, und jeder spätere 180 beginnt mit diesem halben Kreis.",
    ),
    after: {
      lesson: "switch",
      text: t("反脚滑教的是换只脚在前怎么滑。这一课教的是滑着的时候怎么换过去，换完就接着反脚滑。", "Riding switch taught you to ride with the other foot in front. Here you learn to get there while moving, and then you simply ride on switch.", "Beim Switchfahren hast du gelernt, mit dem anderen Fuß vorn zu fahren. Hier lernst du, in der Fahrt dorthin zu wechseln, und fährst dann einfach switch weiter."),
    },
    care: t("靠山下的刃别碰雪", "Keep the downhill edge off the snow", "Talkante weg vom Schnee"),
  },
  captions: {
    slide_half: {
      steps: {
        light: t("先屈膝再站高，板就变轻。", "Bend a little, then rise: the board goes light.", "Etwas beugen, dann hoch: Das Brett wird leicht."),
        lead: t("头先转，前手从板头指到身后。", "Head first; the front hand sweeps from the nose to behind.", "Kopf zuerst, die Hand zeigt von der Nose nach hinten."),
        scrape: t("胸口对着山下，脚趾轻轻往上勾。", "Chest downhill, toes slightly up: the heel edge scrapes.", "Brust ins Tal, Zehen leicht hoch: Die Fersenkante schabt."),
        ride: t("踩住新的前脚，反脚滑走。", "Stand on the new front foot and ride on switch.", "Belaste den neuen vorderen Fuß und fahr switch weiter."),
      },
      slips: {
        towel: [
          t("只甩肩膀，髋没动，板横着停住。", "Only the shoulders go; the board stops across the hill.", "Nur die Schultern drehen, das Brett bleibt quer stehen."),
          t("手慢一点，裤扣也转到对着山下。", "Slow your hand, and your trouser button faces downhill too.", "Führ die Hand langsamer, auch der Hosenknopf zeigt ins Tal."),
        ],
        step: [
          t("横着时脚趾往下踩，前刃卡住。", "Toes down while across: the toe edge catches.", "Quer und Zehen nach unten: Die Zehenkante verkantet."),
          t("板一横，脚趾就往上勾一点。", "As the board goes across, lift your toes a little.", "Sobald das Brett quer kommt, die Zehen leicht anheben."),
        ],
      },
    },
    slide_half_back: {
      steps: {
        light: t("看清下面没人，再站高。", "Check that the way is clear, then rise.", "Prüfen, ob unten frei ist, dann hochkommen."),
        lead: t("头转向山上，前手划过胸前。", "Look up the hill; the front hand sweeps across your chest.", "Blick zum Berg, die Hand führt quer vor die Brust."),
        scrape: t("脚跟抬一点，眼睛不离开山上。", "Heels slightly up, eyes on the hill above.", "Fersen leicht hoch, der Blick bleibt am Berg."),
        ride: t("滑稳了，再从新的前肩上方看山下。", "Once steady, look downhill over your new front shoulder.", "Erst ruhig fahren, dann über die vordere Schulter schauen."),
      },
    },
  },
};

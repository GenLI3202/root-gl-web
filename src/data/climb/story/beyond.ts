import type { LessonStory } from "@/data/lessons/told";
import { t } from "../text";
import type { ClimbKindId } from "../types";

export const BEYOND_STORY: Record<string, LessonStory<ClimbKindId>> = {
  "ground-spot": {
    why: {
      kind: "safe",
      works: { scene: "spot", beat: "hands" },
      text: t("野外垫子小，掉偏一点就到石头上。下面的人接不住，只能帮着把人往垫子上带，护住头和背。", "Outdoors the pad is small. You cannot catch anyone, only help steer them onto it.", "Draußen ist die Matte klein. Auffangen geht nicht, nur helfen, auf der Matte zu landen."),
      told: [
        t("野外垫子小，旁边就是石头", "Outdoors: a small pad, rocks beside it", "Draußen: kleine Matte, daneben Steine"),
        t("站在正下方硬接，两个人都会伤", "Stand below to catch, and both may get hurt", "Wer darunter auffängt, verletzt leicht beide"),
        t("站到侧后方，手对着腰背", "Behind and to one side, hands near the back", "Schräg dahinter, Hände nah am Rücken"),
        t("掉下来，只往垫子上带，不硬接", "In a fall, steer onto the pad. Do not catch", "Beim Sturz auf die Matte lenken, nicht halten"),
        t("让脚先落在垫子上", "So that the feet land first, on the pad", "Damit die Füße zuerst landen, auf der Matte"),
      ],
      sure: t("说得出会往哪掉、到多高就退开。", "You both know where it lands and when to step back.", "Ihr wisst beide, wohin es geht und ab wann Schluss ist."),
      helps: t("野外、垫子小、落地不平的地方", "outdoors, small pads, uneven ground", "draußen, kleine Matten, unebener Boden"),
      when: t(
        "主要在野外：垫子小、地不平、旁边有石头。岩馆里垫子铺满了，多半只要把下面空出来，先看场馆的规矩。",
        "Mostly outdoors, where pads are small, the ground is uneven and rocks are near. In a gym with mats everywhere it is usually enough to keep the landing clear. Ask what the gym wants.",
        "Vor allem draußen, wo die Matten klein sind, der Boden uneben ist und Steine danebenliegen. In der Halle reicht es meist, den Sturzraum freizuhalten. Frag nach den Hallenregeln.",
      ),
      after: {
        lesson: "ground-down",
        text: t("自己怎么落地，已经会了。这回换到下面，帮别人落在该落的地方。", "You know how to land yourself. Now you stand below and help someone else come down in the right place.", "Wie du selbst landest, weißt du. Jetzt stehst du unten und hilfst jemandem, an der richtigen Stelle zu landen."),
      },
      care: t("这一招，当面跟会的人学", "Learn this in person from someone who can", "Lern das vor Ort von jemandem, der es kann"),
    },
    captions: {
      spot: {
        steps: {
          agree: t("先问要不要保护，说好多高就退开。", "Ask first, and agree when you step back.", "Erst fragen, und klären, ab wann du zurücktrittst."),
          stand: t("站侧后方，一脚前一脚后。", "Behind and to the side, one foot ahead.", "Schräg dahinter, ein Fuß vor dem anderen."),
          hands: t("手指并拢，拇指贴着食指。", "Fingers together, thumb along the index finger.", "Finger zusammen, Daumen am Zeigefinger."),
          eyes: t("盯着胯，对方往旁边爬就跟着走。", "Watch the hips, and move along with them.", "Hüfte im Blick, und mitgehen."),
          steer: t("只帮着改方向，往垫子上带，别硬接。", "Only change the direction, onto the pad.", "Nur die Richtung ändern, auf die Matte."),
          back: t("到了说好的高度，退开，空出垫子。", "At the height you agreed on, step back.", "Ab der abgemachten Höhe zurücktreten."),
        },
        slips: {
          under: [
            t("站在正下方，人整个砸下来。", "Right underneath: the climber lands on you.", "Direkt darunter: Die Person landet auf dir."),
            t("退到侧后方，手够得到腰就行。", "Step back to the side, hands within reach.", "Schräg zurück, Hände in Reichweite."),
          ],
          catch: [
            t("伸直胳膊硬接，接不住，手先伤。", "Straight arms to catch: no use, and hands hurt.", "Gestreckte Arme halten nichts, Hände leiden."),
            t("胳膊弯着，只改方向，不硬扛。", "Arms bent. Only change the direction.", "Arme gebeugt. Nur die Richtung ändern."),
          ],
        },
      },
    },
  },
  "top-outdoor": {
    why: {
      kind: "safe",
      works: { scene: "outdoor", beat: "pads" },
      text: t(
        "岩馆里，垫子、松的点、下来的路都有人管。野外全归自己：先看怎么下来，再看石头，再摆垫子。",
        "In a gym others see to mats, holds and the way down. Outdoors you do, before you climb.",
        "In der Halle sorgen andere für Matten, Griffe und Abstieg. Draußen bist du dran, vorher.",
      ),
      told: [
        t("到了野外，地上有石头有树根", "Outdoors there are stones and roots", "Draußen liegen Steine und Wurzeln"),
        t("落地时，脚卡进垫子缝里", "Landing with a foot in the gap", "Bei der Landung ein Fuß in der Lücke"),
        t("先绕到背后，看怎么下来", "First walk round and find the way down", "Erst hinten herum: Wie komme ich runter?"),
        t("盖住石头，垫子拼紧", "Cover the stones, close the gap", "Steine abdecken, Matten dicht an dicht"),
        t("爬完把粉印刷掉，东西带走", "Brush off the chalk, take everything home", "Chalk abbürsten, alles mitnehmen"),
      ],
      sure: t("说得出怎么下来、往哪掉、谁在看。", "You can name the way down, the landing, the spotter.", "Du weißt, wie du absteigst, wo du landest, wer aufpasst."),
      helps: t("第一次去爬真石头之前", "before your first day on real rock", "vor dem ersten Tag am echten Fels"),
      when: t("每次去野外，每换一块石头，都重新看一遍。下过雨，石头里面可能还没干；落叶会盖住地上的石头；也可能新立了牌子，请人别打扰筑巢的鸟。", "Every time you go out, and again at every boulder. A place you know can change as well: after rain, under fallen leaves, or when a sign asks you to stay away from nesting birds.", "Jedes Mal, wenn du rausgehst, und an jedem Block neu. Auch bekannte Orte ändern sich: nach Regen, unter Laub oder wenn ein Schild wegen brütender Vögel um Abstand bittet."),
      after: {
        lesson: "top-mantle",
        text: t("翻上墙顶会了。岩馆的顶上有路下来，石头的顶上不一定有。", "You can top out. Above a gym wall there is a way down; on top of a boulder there may be none.", "Oben aussteigen kannst du. In der Halle führt ein Weg hinunter, auf einem Felsblock vielleicht keiner."),
      },
      care: t("第一次，跟有经验的人去", "The first time, go with someone experienced", "Beim ersten Mal mit jemandem mit Erfahrung"),
    },
    captions: {
      outdoor: {
        steps: {
          who: t("至少两个人，第一次跟会的人去。", "At least two. First time: with someone experienced.", "Mindestens zu zweit, beim ersten Mal mit Erfahrenen."),
          down: t("先绕到背后，走一遍下来的路。", "Go round the back and try the way down.", "Geh hinten herum und probier den Abstieg."),
          rock: t("有裂缝的、敲着空的点，不抓。", "Leave holds that are cracked or sound hollow.", "Risse oder hohler Klang: nicht greifen."),
          pads: t("盖住石头，垫子拼紧；盖不住就不爬。", "Cover the stones, no gaps. Can’t? Don’t climb.", "Steine abdecken, keine Lücke. Geht nicht? Lass es."),
          low: t("先爬矮的，能走下来就不跳。", "Start low. Walk down, do not jump.", "Niedrig anfangen. Gehen statt springen."),
          leave: t("刷掉粉印，东西全带走。", "Brush off your chalk and take everything.", "Chalk abbürsten und alles mitnehmen."),
        },
        slips: {
          gap: [
            t("脚落进垫子缝里，容易崴脚。", "A foot in the gap, and an ankle turns easily.", "Ein Fuß in der Lücke, schon knickt er um."),
            t("靠紧，掉一次就重新摆一次。", "Push them together, and again after each fall.", "Zusammenschieben, nach jedem Sturz neu."),
          ],
          stuck: [
            t("上了顶才找路，四面都下不来。", "On top, and no way down on any side.", "Oben, und auf keiner Seite geht es runter."),
            t("先到背后看。下不来，就换块石头。", "Look behind first. No way down: another boulder.", "Erst hinten nachsehen. Kein Abstieg: anderer Block."),
          ],
        },
      },
    },
  },
  "top-project": {
    why: {
      kind: "read",
      works: { scene: "project", beat: "crux" },
      text: t("每次从地上冲，到难点已经没劲了。先单练难的两步，歇够，再从中间爬到顶，起点一次次降低。", "Always from the ground, and you are spent at the hard moves. Do those first, rest, then link.", "Immer vom Boden, und an der schweren Stelle bist du leer. Die zuerst, ruhen, verbinden."),
      told: [
        t("一条线，就差中间那两步", "One problem, two moves missing", "Ein Boulder, zwei Züge fehlen"),
        t("每次从地上冲，到那儿没劲了", "From the ground each time: spent by then", "Immer vom Boden: Dort bist du schon leer"),
        t("切成三段，先练难的那两步", "Cut it in three, the two hard moves first", "In drei Teile, erst die zwei schweren Züge"),
        t("走了几手，就歇几分钟", "A minute of rest for every hand move", "Eine Minute Pause pro Handzug"),
        t("每次都爬到顶，起点越来越低", "Always to the top, starting lower each time", "Immer bis oben, jedes Mal tiefer starten"),
      ],
      sure: t("说得出难在哪，下次只改哪一处。", "You can name the hard moves and the one change.", "Du kennst die schweren Züge und die eine Änderung."),
      helps: t("一次爬不上去、又就差一点的线", "problems you can nearly do", "Boulder, die fast gehen"),
      when: t(
        "大部分动作都会，只剩一两步过不去的线。差得太多就先放下，换一条，过几个星期再回来。",
        "For a problem where you can do most of the moves and only one or two are missing. When much more is missing, leave it, climb others and come back in a few weeks.",
        "Für Boulder, bei denen die meisten Züge gehen und nur ein, zwei fehlen. Fehlt viel mehr, lass ihn liegen, klettere andere und komm in ein paar Wochen wieder.",
      ),
      after: {
        lesson: "holds-route",
        text: t("读线是上墙前想好怎么爬。磕线是爬不过去以后，怎么一段一段把它拿下来。", "Reading a problem is planning it from the ground. Projecting is what you do when the plan fails: you take it apart, piece by piece.", "Beim Lesen planst du den Boulder vom Boden aus. Projektieren kommt, wenn der Plan nicht reicht: Du nimmst ihn Stück für Stück auseinander."),
      },
      care: t("手指、肘、肩一疼就收工", "Fingers, elbow or shoulder hurt: stop", "Finger, Ellbogen, Schulter schmerzen: Schluss"),
    },
    captions: {
      project: {
        steps: {
          split: t("一步步试，找出卡住的那两步。", "Move by move: find the two that stop you.", "Zug für Zug: Welche zwei gehen nicht?"),
          crux: t("趁有劲，先练难的那两步。", "While you are fresh: the two hard moves.", "Solange du frisch bist: die zwei schweren Züge."),
          link: t("先从中间爬到顶，起点再一次次降低。", "From the middle to the top, then start lower.", "Von der Mitte bis oben, dann tiefer starten."),
          rest: t("走了几手，就歇几分钟。", "A minute of rest for every hand move.", "Eine Minute Pause für jeden Handzug."),
          change: t("一次只改一处：只换脚，先别换手。", "Change one thing: the foot, not the hand.", "Nur eins ändern: den Fuß, nicht die Hand."),
          stop: t("动作走样就收，下次接着来。", "Getting ragged? Stop, and come back.", "Wird es unsauber: aufhören, wiederkommen."),
        },
        slips: {
          start: [
            t("每次从地上冲，难的地方没劲了。", "From the ground each time: spent at the crux.", "Immer vom Boden: An der Schlüsselstelle leer."),
            t("从难点前一步起手。", "Start one move before the hard part.", "Steig einen Zug vor der schweren Stelle ein."),
          ],
          again: [
            t("掉了马上再上，一次比一次低。", "Straight back on: each try ends lower.", "Sofort wieder rein: jedes Mal tiefer."),
            t("坐下，脱鞋，歇够再上。", "Sit down, shoes off, rest, then go.", "Hinsetzen, Schuhe aus, ausruhen, dann los."),
          ],
        },
      },
    },
  },
};

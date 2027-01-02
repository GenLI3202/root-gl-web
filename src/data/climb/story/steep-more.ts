import type { LessonStory } from "@/data/lessons/told";
import { t } from "../text";
import type { ClimbKindId } from "../types";

export const STEEP_MORE_STORY: Record<string, LessonStory<ClimbKindId>> = {
  "steep-roof": {
    why: {
      kind: "stay",
      works: { scene: "roof", beat: "lift" },
      text: t("屋檐底下只顾伸手，两只脚一掉，人就荡出去。脚尖往头这边拉，裤腰顶上去，再伸手。", "Reach without your feet, and you swing off a roof. Pull with your toes, hips up, then reach.", "Wer im Dach nur greift, pendelt weg. Zieh mit den Zehen, Hüfte hoch, dann greif."),
      told: [
        t("爬到屋檐底下，人横过来了", "Under the roof you hang level", "Unter dem Dach hängst du waagrecht"),
        t("眼睛只盯着前面的大点", "All eyes on the big hold ahead", "Der Blick hängt nur am großen Griff"),
        t("一扑过去，脚全掉了", "You lunge, and both feet come off", "Ein Hechter, und beide Füße sind weg"),
        t("脚尖往头这边拉，裤腰顶上去", "Toes pull toward your head, waistband up", "Zehen ziehen zum Kopf, Hosenbund hoch"),
        t("再伸手，脚还在", "Now reach, and your feet stay on", "Jetzt greifen, und die Füße bleiben dran"),
      ],
      sure: t("抓到下一个点，两只脚都还在。", "You have the next hold, and both feet are still on.", "Du hast den nächsten Griff, beide Füße sind noch dran."),
      helps: t("屋檐、檐口、很陡的洞", "roofs, lips and steep caves", "Dächer, Dachkanten, steile Höhlen"),
      when: t(
        "头顶越来越平的地方都用得上：屋檐下面、檐口前面、很陡的洞里。点大的时候先练，点小了脚更容易掉。",
        "Wherever the wall turns into a ceiling: under a roof, just before the lip, in a steep cave. Practise it on big holds first, because on small ones the feet come off sooner.",
        "Überall, wo die Wand zur Decke wird: unter dem Dach, kurz vor der Kante, in einer steilen Höhle. Üb es erst an großen Griffen, an kleinen gehen die Füße schneller ab.",
      ),
      after: {
        lesson: "steep-hooks",
        text: t("挂脚跟的时候，腿能替手拉一把。到了屋檐底下，踩在点上的脚尖也得这么拉。", "With a heel hook your leg pulls for your hands. Under a roof the toes on your footholds have to pull as well.", "Beim Heelhook zieht das Bein für die Hände mit. Unter dem Dach müssen auch die Zehen auf den Tritten ziehen."),
      },
      care: t("先学会落地，再进屋檐", "Learn to land before you climb a roof", "Erst landen lernen, dann ins Dach"),
    },
    captions: {
      roof: {
        steps: {
          hang: t("两手抓稳，胳膊放直。", "Hold on well and let your arms go long.", "Fass gut zu und lass die Arme lang."),
          claw: t("脚尖抠进点里，往头这边拉。", "Toes into the holds, pulling toward your head.", "Zehen in die Tritte, Zug Richtung Kopf."),
          lift: t("收腹夹臀，裤腰往天花板上顶。", "Belly and seat tight, waistband up to the ceiling.", "Bauch und Po fest, Hosenbund hoch zur Decke."),
          hand: t("一只手往前伸，两只脚还在拉。", "One hand goes forward, both feet keep pulling.", "Eine Hand geht weiter, beide Füße ziehen."),
          feet: t("挪一只脚，另一只继续拉。", "Move one foot while the other keeps pulling.", "Einen Fuß versetzen, der andere zieht weiter."),
          off: t("脚放到身子底下，看准垫子再松手。", "Feet under you, look at the mat, then let go.", "Füße unter dich, auf die Matte schauen, loslassen."),
        },
        slips: {
          lunge: [
            t("只顾着手，脚掉了，人荡出去。", "Only the hand counts: feet off, and you swing.", "Nur die Hand zählt: Füße ab, du pendelst."),
            t("先顶裤腰，两脚都在拉，再伸手。", "Waistband up, both feet pulling, then reach.", "Hosenbund hoch, beide Füße ziehen, dann greifen."),
          ],
          bent: [
            t("一路弯着胳膊，小臂很快就胀。", "Arms bent all the way, and your forearms fill up.", "Immer gebeugte Arme, schnell dicke Unterarme."),
            t("伸手时才弯，抓到就放直。", "Bend to reach, go long as soon as you have it.", "Zum Greifen beugen, dann gleich wieder lang."),
          ],
        },
      },
    },
  },
  "steep-kneebar": {
    why: {
      kind: "save",
      works: { scene: "kneebar", beat: "rest" },
      text: t("仰角中间手快没劲了。脚蹬下面的点，大腿顶上面的点，试稳了，就能松开一只手歇一会。", "Tired hands on a steep wall: foot down, thigh up, between two holds. Test it, then free one hand.", "Müde Hände im Überhang: Fuß nach unten, Oberschenkel nach oben. Erst prüfen, dann Hand weg."),
      told: [
        t("爬到一半，手快没劲了", "Half way, and your hands are going", "Auf halbem Weg werden die Hände schwach"),
        t("一上一下两个点，隔一条小腿长", "Two holds, one lower leg apart", "Zwei Griffe, einen Unterschenkel auseinander"),
        t("腿随便一塞，松手就滑了", "Just stuff the leg in, and it slips", "Das Bein nur reingesteckt: Es rutscht"),
        t("脚跟抬起来，大腿顶牢", "Heel up, thigh pressed hard", "Ferse hoch, Oberschenkel fest dagegen"),
        t("试稳了，松一只手歇一会", "It holds: one hand off, and rest", "Es hält: eine Hand weg und ausruhen"),
      ],
      sure: t("松开一只手数到 5，腿没滑，也不疼。", "One hand off, count to 5: no slip, no pain.", "Eine Hand weg, bis 5 zählen: hält, tut nicht weh."),
      helps: t("仰角上两个大点，一上一下", "two big holds one above the other", "zwei große Griffe übereinander"),
      when: t(
        "仰角和屋檐上，两个大点或大造型一上一下，中间差不多一条小腿。用来歇手，也用来腾出一只手去够远点。",
        "On overhangs and roofs, where two big holds or volumes sit about one lower leg apart. Use it to rest, or to free a hand for a long reach.",
        "In Überhang und Dach, wo zwei große Griffe oder Volumen etwa einen Unterschenkel auseinanderliegen. Zum Ausruhen oder um eine Hand für einen weiten Zug frei zu haben.",
      ),
      after: {
        lesson: "steep-hooks",
        text: t("挂脚能替手拉一把。锁膝更进一步：腿撑住了，手可以整个松开。", "A hook takes some of the pull from your hands. A kneebar goes further: once the leg is wedged, a hand can let go.", "Ein Hook nimmt den Händen etwas Zug ab. Ein Kneebar geht weiter: Sitzt das Bein, kann eine Hand ganz loslassen."),
      },
      care: t("膝盖或脚踝一疼，马上出来", "Knee or ankle hurts: come out at once", "Knie oder Knöchel schmerzt: sofort heraus"),
    },
    captions: {
      kneebar: {
        steps: {
          find: t("上下两个点，差不多一条小腿长。", "Two holds, about one lower leg apart.", "Zwei Griffe, etwa ein Unterschenkel Abstand."),
          slide: t("前脚掌踩实，膝盖从下面送进去。", "Ball of the foot firm, knee up from below.", "Ballen fest, Knie von unten hinein."),
          press: t("脚跟抬起来，用膝盖上面的大腿顶。", "Heel up: press with the thigh, above the knee.", "Ferse hoch: Der Oberschenkel drückt, nicht das Knie."),
          test: t("两手抓着，胯慢慢沉，看腿滑不滑。", "Both hands on. Sink slowly: does the leg slip?", "Beide Hände dran. Langsam sinken: Rutscht es?"),
          rest: t("锁住了，松开一只手抖一抖。", "It holds. Let one hand go and shake it out.", "Es hält. Eine Hand loslassen und ausschütteln."),
          out: t("两手先抓牢，再放下脚跟。", "Both hands firm first, then lower the heel.", "Erst beide Hände fest, dann die Ferse senken."),
        },
        slips: {
          soft: [
            t("脚跟没踮，手一松，腿滑出来了。", "Heel low: let go, and the leg slides out.", "Ferse tief: Loslassen, und das Bein rutscht raus."),
            t("脚跟抬高，两手抓着试，不滑再松。", "Heel up, test with both hands on, then let go.", "Ferse hoch, mit beiden Händen prüfen, dann los."),
          ],
          bone: [
            t("膝盖骨顶着点，又疼又滑。", "Kneecap on the hold: it hurts and slips.", "Kniescheibe am Griff: Das schmerzt und rutscht."),
            t("一疼就退出来，换成大腿去顶。", "If it hurts, come out. Use the thigh instead.", "Tut es weh: heraus. Nimm den Oberschenkel."),
          ],
        },
      },
    },
  },
  "steep-compression": {
    why: {
      kind: "stay",
      works: { scene: "squeeze", beat: "squeeze" },
      text: t(
        "圆棱上没有能往下拉的点，越拉越滑。手脚从两边往中间夹，像抱冰箱一样，就挂得住。",
        "A prow has nothing to pull down on. Squeeze it from both sides with hands and feet.",
        "Am Pfeiler gibt es nichts zum Ziehen. Drück ihn mit Händen und Füßen zusammen.",
      ),
      told: [
        t("一条棱，没有能往下拉的点", "A prow, and nothing to pull down on", "Ein Pfeiler, nichts zum Herunterziehen"),
        t("照老办法往下拉，手滑了", "Pull down as usual, and you slide", "Ziehst du wie sonst, rutschen die Hände"),
        t("换成两边往中间夹", "Squeeze it from both sides instead", "Drück ihn stattdessen von beiden Seiten"),
        t("挂上一只脚跟，另一只脚也往里顶", "One heel hooks, the other foot pushes in", "Eine Ferse hakt ein, der andere Fuß drückt"),
        t("腾得出一只手，往上挪", "Now one hand can move up", "Jetzt kann eine Hand höher"),
      ],
      sure: t("挪一只手，身体不往旁边甩。", "You move a hand and do not swing open.", "Eine Hand geht, und du schwingst nicht auf."),
      helps: t("圆棱、大方块、两边都是斜面的线", "prows, big blocks, slopers on two sides", "Pfeiler, Blöcke, Sloper auf zwei Seiten"),
      when: t(
        "凸出来的棱、大方块，或者左右各一个光滑的斜面，都没有边可以挂。两边离得越开，越要用胸和腿。",
        "On prows, big blocks, or smooth slopers left and right with no edge to hang on. The wider apart the sides, the more your chest and legs have to do.",
        "An Pfeilern, großen Blöcken oder glatten Slopern links und rechts, ohne Kante zum Einhängen. Je weiter die Seiten auseinander, desto mehr müssen Brust und Beine tun.",
      ),
      after: {
        lesson: "steep-hooks",
        text: t("挂脚跟的时候，腿往回拉。抱棱的时候，脚跟往里收，对面的手掌也往里推，两边互相顶着。", "With a heel hook your leg pulls. On a prow the heel draws in and the palm on the other side pushes back: each holds the other.", "Beim Heelhook zieht das Bein. Am Pfeiler zieht die Ferse nach innen, und die Hand gegenüber drückt dagegen: Eins hält das andere."),
      },
      care: t("先热肩膀，肩或手腕疼就停", "Warm up. Shoulder or wrist hurts: stop", "Aufwärmen. Schulter oder Handgelenk schmerzt: Stopp"),
    },
    captions: {
      squeeze: {
        steps: {
          hug: t("正对着棱，两只手掌贴在两边。", "Face the edge, one palm on each side.", "Frontal davor, eine Handfläche auf jede Seite."),
          legs: t("一边挂脚跟，另一边用脚顶住。", "A heel hooks one side, the other foot presses.", "Eine Ferse hakt ein, der andere Fuß drückt."),
          squeeze: t("手脚一起往中间挤，像抱冰箱。", "Hands and feet squeeze, like hugging a fridge.", "Alle vier drücken, wie um einen Kühlschrank."),
          hand: t("左手和两脚先夹紧，再挪右手。", "Squeeze left hand and feet, then move the right.", "Links und mit den Füßen drücken, dann rechts höher."),
          again: t("右手贴稳，马上往里压。", "The right hand lands and presses in at once.", "Die rechte Hand liegt und drückt sofort."),
          foot: t("两只手夹着，脚往上挪一步。", "Both hands squeeze while a foot moves up.", "Beide Hände drücken, ein Fuß geht höher."),
        },
        slips: {
          pull: [
            t("往下拉，手顺着光面滑下来。", "Pull down, and your palms slide with it.", "Nach unten gezogen, rutschen die Hände mit."),
            t("两只手掌朝对方推。", "Push your palms toward each other.", "Drück die Handflächen aufeinander zu."),
          ],
          arms: [
            t("脚不干活，一换手就甩开了。", "Idle feet: move a hand, and you swing open.", "Füße untätig: Eine Hand geht, du schwingst auf."),
            t("先挂上脚跟，再动手。", "Get a heel on, then move your hand.", "Erst die Ferse einhaken, dann die Hand."),
          ],
        },
      },
    },
  },
};

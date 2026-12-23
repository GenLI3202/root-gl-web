import type { LessonStory } from "@/data/lessons/told";
import { t } from "../text";
import type { SnowKindId } from "../types";

export const LEAF_STORY: Record<string, LessonStory<SnowKindId>> = {
  "leaf-heel": {
    why: {
      kind: "steer",
      open: { scene: "leaf_heel", mistake: "still" },
      at: 0.8,
      stuck: t("想往旁边去，板却直往坡下滑。", "You want to go sideways, but the board slides straight down.", "Du willst zur Seite, aber das Brett rutscht gerade bergab."),
      helps: t("还没把握转弯的坡", "slopes you cannot turn on yet", "wenn Kurven noch nicht klappen"),
      when: t(
        "先在宽、人少的缓坡上练。还不会转弯，也能往左、往右滑，让开前面的人，停到雪道边上。以后碰到一段太陡、没把握转弯的坡，也可以用它慢慢下去。",
        "Practise on a wide, quiet, gentle slope. Before you can turn, it already takes you left and right, clear of the people ahead and over to the side to stop. Later, when a stretch is too steep for you to turn on, it gets you down slowly.",
        "Übe auf einem breiten, sanften Hang mit wenig Betrieb. Schon bevor du Kurven fährst, kommst du damit nach links und rechts, an anderen vorbei und zum Anhalten an den Pistenrand. Ist dir später ein Stück zu steil für Kurven, kommst du damit langsam hinunter.",
      ),
      after: {
        lesson: "slip-heel",
        text: t(
          "后刃推坡能减速、能停，可人一直是直直往下。还是这条刃，这回学往左、往右。",
          "In the sideslip you learnt to slow down and stop, but you always went straight down. Same edge, and now left and right.",
          "Beim Seitrutschen hast du bremsen und anhalten gelernt, aber es ging immer gerade hinunter. Dieselbe Kante, jetzt nach links und rechts.",
        ),
      },
      sure: t("左右都能飘，说停，两米内停住。", "You drift both ways and can stop within two metres.", "Du driftest nach beiden Seiten und stehst nach zwei Metern."),
      care: t("换方向前，先看坡上有没有人", "Look uphill before you change direction", "Vor jedem Richtungswechsel bergauf schauen"),
    },
    captions: {
      leaf_heel: {
        steps: {
          set: t("面朝山下，弯着膝盖，用后刃慢慢滑。", "Face downhill, knees bent, slip slowly on your heel edge.", "Blick ins Tal, Knie gebeugt, auf der Fersenkante rutschen."),
          front: t("看{左|右}边，重心移到{左|右}脚，{左|右}脚尖放低。", "Look {left|right}, weight on your {left|right} foot, ease its toes down.", "Schau nach {links|rechts}, belaste {links|rechts}, senk dort die Zehen etwas."),
          brake: t("重心回中间，两脚一起勾，往下坐一点。", "Centre your weight, lift the toes of both feet, sink a little.", "Gewicht mittig, beide Fußspitzen hoch, etwas tiefer gehen."),
          back: t("看{右|左}边，重心移到{右|左}脚，{右|左}脚尖放低。", "Look {right|left}, weight on your {right|left} foot, ease its toes down.", "Schau nach {rechts|links}, belaste {rechts|links}, senk dort die Zehen etwas."),
          again: t("先停稳，再换方向。", "Come to a stop before you change direction.", "Erst anhalten, dann die Richtung wechseln."),
        },
        slips: {
          look: [
            t("腿直了，弯腰盯着脚，后刃使不上劲。", "Legs straight, bent over your feet: the edge has no grip.", "Beine gestreckt, Blick auf die Füße: Die Kante greift nicht."),
            t("弯膝盖和脚踝，抬胸，看要去的地方。", "Bend knees and ankles, chest up, look where you are going.", "Beug Knie und Sprunggelenke, Brust hoch, Blick zum Ziel."),
          ],
          still: [
            t("光转头，重心没移，板就直往下滑。", "You turn your head but stay centred, and slide straight down.", "Nur der Kopf dreht sich, das Brett rutscht gerade bergab."),
            t("把髋和膝盖移到要去那一侧的脚上方。", "Move hip and knee over the foot on the side you want to go.", "Schieb Hüfte und Knie über den Fuß, zu dem du willst."),
          ],
          flat: [
            t("脚尖放得太低，前刃卡住，人往前扑。", "Toes too low: the toe edge catches and throws you forward.", "Du senkst die Zehen zu weit, verkantest und kippst nach vorn."),
            t("脚尖只放低一点，前刃别碰雪。", "Lower your toes only a little. Keep the toe edge off the snow.", "Senk die Zehen nur leicht, die Zehenkante bleibt oben."),
          ],
        },
      },
    },
  },
  "leaf-toe": {
    why: {
      kind: "steer",
      open: { scene: "leaf_toe", mistake: "swing" },
      at: 1.6,
      works: { scene: "leaf_toe", beat: "front" },
      stuck: t("用肩膀一甩，板转过头，冲着山下去了。", "You swing your shoulders, and the board spins round downhill.", "Du schwingst die Schultern, und das Brett dreht sich talwärts."),
      sure: t("前刃左右各飘四次，两米内能停住。", "Four drifts each way on your toes, stopping when you choose.", "Vier Mal zu jeder Seite auf den Zehen, Anhalten nach Wunsch."),
      helps: t("前刃也得会左右走", "going sideways on your toes too", "auch auf den Zehen seitwärts"),
      when: t(
        "两条刃都会左右飘，大多数新手坡就都走得了，想躲开人、想停到边上都行。背对山下，更要慢。",
        "Once you can drift both ways on both edges, you can get about on most beginner slopes, keep clear of people and stop at the side. You have your back to the valley, so go slower.",
        "Wenn du auf beiden Kanten nach beiden Seiten driftest, kommst du auf den meisten Anfängerhängen zurecht, kannst ausweichen und am Rand anhalten. Du hast das Tal im Rücken, fahr also langsamer.",
      ),
      after: {
        lesson: "leaf-heel",
        text: t("后刃已经会左右飘了。前刃一样的走法，只是背对山下，重心靠膝盖来移。", "You can drift both ways on your heels. On your toes the path is the same, but your back is to the valley and you shift your weight with your knees.", "Auf den Fersen driftest du schon nach beiden Seiten. Auf den Zehen ist der Weg derselbe, nur mit dem Rücken zum Tal, und verlagert wird mit den Knien."),
      },
      care: t("背对山下，慢一点，多回头", "Back to the valley: slow, look round often", "Rücken zum Tal: langsam, oft umschauen"),
    },
    captions: {
      leaf_toe: {
        steps: {
          set: t("面朝山上，小腿压住鞋舌，慢慢滑。", "Face uphill, shins against the boots, slip slowly.", "Blick bergauf, Schienbein an den Schuh, langsam rutschen."),
          front: t("看{左|右}边，髋和膝往{左|右}移，{左|右}脚跟放低点。", "Look {left|right}, knee over your {left|right} foot, ease that heel.", "Schau nach {links|rechts}, Knie über diesen Fuß, Ferse etwas senken."),
          brake: t("重心回中间，双膝往山上压，抬脚跟。", "Weight back to the middle, both knees pressed uphill.", "Gewicht zurück zur Mitte, beide Knie zum Berg drücken."),
          back: t("看{右|左}边，髋和膝往{右|左}移，{右|左}脚跟放低点。", "Look {right|left}, knee over your {right|left} foot, ease that heel.", "Schau nach {rechts|links}, Knie über diesen Fuß, Ferse etwas senken."),
          again: t("停稳，回头看一眼，再换边。", "Stop, look behind you, then go the other way.", "Anhalten, nach hinten schauen, dann zur anderen Seite."),
        },
        slips: {
          waist: [
            t("屁股翘出去，前刃吃不住，一飘就滑脱。", "Seat out, the toe edge has no hold, and you slip away.", "Po raus, die Zehenkante hält nicht, und du rutschst weg."),
            t("髋往山上送，像有人拉你的腰带。", "Hips uphill, as if someone pulled you by the belt.", "Hüfte zum Berg, als zöge dich jemand am Gürtel."),
          ],
          swing: [
            t("上身一甩，板像风车一样转过头。", "You throw your upper body, and the board spins too far.", "Du wirfst den Oberkörper herum, das Brett dreht zu weit."),
            t("只动脚踝和膝盖，小一点，慢一点。", "Only ankles and knees. Smaller, slower.", "Nur Knöchel und Knie. Kleiner, langsamer."),
          ],
          flat: [
            t("脚跟放过头，后刃碰雪，人往后摔。", "Heels too low, the heel edge catches, and you fall back.", "Fersen zu tief, die Fersenkante hakt, du fällst zurück."),
            t("脚跟只放一点，不对劲就压膝盖停住。", "Ease your heel down a little. Push your knees uphill to stop.", "Ferse leicht senken, zum Anhalten die Knie bergwärts drücken."),
          ],
        },
      },
    },
  },
  traverse: {
    why: {
      kind: "steer",
      open: { scene: "dip_heel", mistake: "late" },
      at: 1.8,
      works: { scene: "dip_heel", beat: "up" },
      stuck: t("板头一朝山下就太快，拉不回来了。", "The nose drops, you are too fast and cannot bring it back.", "Die Nose sinkt, du wirst schnell und holst sie nicht zurück."),
      sure: t("板头探下去，两条刃都能拉回来。", "You let the nose dip and bring it back, on either edge.", "Die Nose sinkt, und du holst sie auf beiden Kanten zurück."),
      helps: t("学转弯前的最后一步", "the last step before turning", "der letzte Schritt vor der Kurve"),
      when: t(
        "学转弯之前练。转弯时板头总有一会儿直直朝山下，先一点一点习惯它，再拉回来，到时候就不慌。",
        "Practise it before your first turn. In every turn the nose points straight downhill for a moment; get used to that bit by bit, always bringing it back, and it will not frighten you.",
        "Übe es vor der ersten Kurve. In jeder Kurve zeigt die Nose kurz gerade ins Tal; gewöhn dich Stück für Stück daran und hol sie immer wieder zurück, dann erschreckt es dich nicht.",
      ),
      after: {
        lesson: "leaf-toe",
        text: t("落叶飘的板一直是横着的。这回让板头往下探一点，尝尝速度起来再收住的感觉。", "In the falling leaf the board stays across the hill. Now you let the nose dip, feel the speed come up and catch it again.", "Beim fallenden Blatt bleibt das Brett quer. Jetzt lässt du die Nose sinken, spürst, wie es schneller wird, und fängst es wieder ein."),
      },
      care: t("横穿前看山上，别停在正中", "Look uphill first, never stop mid-run", "Erst bergauf schauen, nie mittig halten"),
    },
    captions: {
      dip_heel: {
        steps: {
          across: t("板头比板尾低一点，看对面，滑过去。", "Nose a little lower than the tail. Look across and go.", "Nose etwas tiefer als das Tail. Schau hinüber und fahr."),
          drop: t("重心移到{左|右}脚，{左|右}脚尖放低一点。", "Shift onto your {left|right} foot and lower those toes a little.", "Belaste den {linken|rechten} Fuß und senk die Zehen leicht."),
          up: t("板头快朝正下方时，勾脚尖，往下坐。", "Before it points straight down: toes up, look across.", "Bevor sie ganz talwärts zeigt: Zehen hoch, Blick hinüber."),
        },
        slips: {
          slide: [
            t("刃太平，一边走一边往下掉。", "Edge too flat: you slide down as you cross.", "Kante zu flach: Du rutschst beim Queren hinunter."),
            t("刃多立一点，眼睛看着对面。", "Tilt the board more, and keep looking across.", "Stell das Brett stärker auf und schau weiter hinüber."),
          ],
          late: [
            t("重心还在后脚，板头朝下，刹不住了。", "Weight still at the back, nose down, no brake.", "Gewicht noch hinten, Nose talwärts, keine Bremse."),
            t("先只探一点点就拉回来，再慢慢加。", "Dip only a little at first, then more each time.", "Erst nur wenig sinken lassen, dann jedes Mal mehr."),
          ],
        },
      },
      dip_toe: {
        steps: {
          across: t("面朝山上，头转向要去的那边。", "Face uphill, head turned the way you are going.", "Blick bergauf, Kopf in die Fahrtrichtung gedreht."),
          drop: t("重心移到{左|右}脚，{左|右}脚跟放低一点。", "Onto your {left|right} foot, ease the heel, nose downhill.", "Auf den {linken|rechten} Fuß, Ferse senken, Nose talwärts."),
          up: t("双膝往山上压，髋往前送，抬头看山上。", "Press your knees uphill, look up, and it comes across.", "Knie zum Berg, Hüfte vor, Blick bergauf."),
        },
      },
    },
  },
};

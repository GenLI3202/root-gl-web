import type { LessonStory } from "@/data/lessons/told";
import { t } from "../text";
import type { ClimbKindId } from "../types";

export const TOP_STORY: Record<string, LessonStory<ClimbKindId>> = {
  "top-deadpoint": {
    why: {
      kind: "reach",
      open: { scene: "deadpoint", mistake: "late" },
      at: 2.3,
      works: { scene: "deadpoint", beat: "catch" },
      stuck: t("抓到点的时候，人已经在往下掉了。", "By the time you catch the hold, you are already falling.", "Wenn du den Griff erwischst, fällst du schon wieder."),
      sure: t("抓住的时候，身体没有往下坠。", "When you catch it, your body does not drop.", "Wenn du ihn fasst, sackt der Körper nicht ab."),
      helps: t("慢慢伸手差一点，又不用跳", "too far to reach, too near to jump", "zu weit zum Greifen, zu nah zum Springen"),
      when: t(
        "慢慢伸手差一小截，脚又不用离开墙的那种步子。借腿蹬的一下冲过去，比锁着胳膊硬够省力。",
        "For moves that are a little too far when you reach slowly, but where your feet can stay on. Riding one push from the legs costs less than holding a bent arm and straining.",
        "Für Züge, bei denen langsam ein Stück fehlt, die Füße aber stehen bleiben können. Der Schwung aus den Beinen kostet weniger, als am gebeugten Arm zu kämpfen.",
      ),
      after: {
        lesson: "steep-lock",
        text: t("锁定要弯着胳膊停住，很费力。借腿蹬的力往上走，刚到最高点就抓。", "Holding a lock-off takes effort. Push up with your legs and catch the hold just as you reach the highest point.", "Blockieren kostet Kraft. Drück dich aus den Beinen hoch und greif genau am höchsten Punkt zu."),
      },
      care: t("手指会突然受力，用大点练", "Sudden load on fingers: use big holds", "Plötzliche Last für Finger: große Griffe nehmen"),
    },
    captions: {
      deadpoint: {
        steps: {
          sink: t("胯往下沉，手臂放直。", "Sink your hips, arms long.", "Hüfte tief, Arme lang."),
          drive: t("腿一蹬，胯向上、向墙走。", "Push with the legs: hips go up and in.", "Aus den Beinen: Die Hüfte geht hoch und zur Wand."),
          float: t("快到最高点时，右手就往上伸。", "Nearly at the top: let go and reach.", "Fast ganz oben: loslassen und greifen."),
          catch: t("身体刚到最高点，右手就抓住。", "At the highest point you hang still. Catch it now.", "Am höchsten Punkt stehst du kurz still. Jetzt zufassen."),
          brace: t("马上收紧身体，脚留在点上。", "Tighten at once. Your feet stay on.", "Sofort anspannen. Die Füße bleiben stehen."),
        },
        slips: {
          arms: [
            t("只用胳膊拽，腿没出力，飞不高。", "Only the arms pull. Without the legs you do not rise.", "Nur die Arme ziehen. Ohne Beine kommst du nicht hoch."),
            t("从腿开始，手只是跟着。", "Start from the legs. The arms only follow.", "Fang mit den Beinen an. Die Arme gehen nur mit."),
          ],
          late: [
            t("手出去晚了，下坠的力全砸在手指上。", "The hand left too late, and the fall lands on your fingers.", "Die Hand kam zu spät, die Finger fangen den Fall ab."),
            t("还在往上走的时候，手就出发。", "Send the hand while you are still going up.", "Schick die Hand los, solange du noch steigst."),
          ],
        },
      },
    },
  },
  "top-dyno": {
    why: {
      kind: "reach",
      open: { scene: "dyno", mistake: "arms" },
      at: 2.4,
      works: { scene: "dyno", beat: "catch" },
      stuck: t("点太远，光靠手拽，人飞不起来。", "The hold is far, and pulling with your arms gets you nowhere.", "Der Griff ist weit weg. Mit den Armen allein fliegst du nicht."),
      sure: t("同一个大点，连着三次抓稳。", "The same big hold, caught three times running.", "Denselben großen Griff dreimal hintereinander gefasst."),
      helps: t("站直伸手也够不着", "too far even at full stretch", "auch ganz gestreckt zu weit"),
      when: t(
        "下一个点太远，脚踩着怎么也够不到；或者手上的点太小，没法慢慢拉过去。",
        "When the next hold is too far to touch with your feet still on, or the one in your hand is too small to pull on slowly.",
        "Wenn der nächste Griff mit den Füßen an der Wand nicht zu erreichen ist, oder wenn der in deiner Hand zu klein ist, um langsam daran zu ziehen.",
      ),
      after: {
        lesson: "top-deadpoint",
        text: t("死点的脚一直在墙上，够得到的距离就那么长。再远一截，脚也得离开。", "In a deadpoint your feet stay on the wall, and that sets how far you get. For anything further they have to leave it too.", "Beim Toten Punkt bleiben die Füße an der Wand, das begrenzt die Weite. Für alles darüber hinaus müssen auch sie weg."),
      },
      care: t("先学会落地，再学跳", "Learn to land before you jump", "Erst landen lernen, dann springen"),
    },
    captions: {
      dyno: {
        steps: {
          aim: t("看准要抓的那一处，眼睛不再离开。", "Look at the very spot you want, and do not look away.", "Schau genau auf die Stelle und lass sie nicht mehr los."),
          load: t("脚踩低一点，伸直胳膊，胯往下沉。", "Arms straight, sink your hips.", "Arme lang, Hüfte tief."),
          drive: t("先蹬腿，手再顺势往下拉。", "Legs first, then the arms pull along.", "Erst die Beine, dann ziehen die Arme mit."),
          catch: t("还在往上走，就抓住点的上沿。", "Still rising: grab the top edge of the hold.", "Noch im Steigen: Fass die Oberkante."),
          swing: t("收紧肚子，荡得轻了就找脚点。", "Your feet swing out. Belly tight, let it die down.", "Die Füße schwingen weg. Bauch fest, auspendeln lassen."),
          return: t("脚一只一只踩回去，手就轻了。", "Feet back one by one, and your hands are light again.", "Einen Fuß nach dem anderen zurück, die Hände werden leicht."),
        },
        slips: {
          arms: [
            t("腿还没蹬完，手已经在拽了。", "The arms pull before the legs have finished.", "Die Arme ziehen, bevor die Beine fertig sind."),
            t("先在原地练蹬腿，手只是跟着。", "Practise the push on its own. The hands just follow.", "Üb erst nur das Abdrücken. Die Hände gehen mit."),
          ],
          short: [
            t("跳得不够高，差一点没够到。", "You jump a little too low and just miss the hold.", "Du springst etwas zu niedrig und verfehlst den Griff knapp."),
            t("瞄高一拳。", "Aim a fist higher.", "Ziel eine Faust höher."),
          ],
        },
      },
    },
  },
  "top-mantle": {
    why: {
      kind: "reach",
      open: { scene: "mantle", mistake: "lowfeet" },
      at: 2.4,
      works: { scene: "mantle", beat: "press" },
      stuck: t("手到顶了，上面没有点可拉，上不去。", "Your hands are on top, with nothing left to pull on.", "Die Hände sind oben. Zum Ziehen ist nichts mehr da."),
      sure: t("在低处，不蹬地就能撑上去三次。", "Low down, you press up three times without a push-off.", "Weit unten drückst du dich dreimal hoch, ohne Abstoßen."),
      helps: t("墙顶、大平台的边", "the top of the wall, a big ledge", "Wandoberkante, großer Absatz"),
      when: t(
        "陡的地方接上平的地方：墙顶、大造型的上沿。上面没有点可以拉，只能往下撑。只在标明可以翻上去的墙上做。",
        "Where steep turns to flat: the top of a wall, the upper edge of a big volume. There is nothing to pull on above, so you push down. Only where the gym says you may go over the top.",
        "Wo Steiles flach wird: an der Wandoberkante oder auf einem großen Volumen. Oben gibt es nichts zum Ziehen, also drückst du nach unten. Nur dort, wo Aussteigen erlaubt ist.",
      ),
      after: {
        lesson: "balance-high",
        text: t("高脚的最后一步要伸手抓点。到了墙顶没有点了，得先把自己撑起来，才放得上脚。", "A high step ends with a reach for a hold. At the top there is none, so you press yourself up before the foot can follow.", "Das hohe Antreten endet mit einem Griff. Oben gibt es keinen, also stützt du dich hoch, bevor der Fuß nachkommt."),
      },
      care: t("只在允许翻顶的墙上做", "Only on walls you may top out", "Nur wo Aussteigen erlaubt ist"),
    },
    captions: {
      mantle: {
        steps: {
          high: t("左脚先往上踩，右脚再跟上。", "Walk both feet up first.", "Lauf erst mit beiden Füßen hoch."),
          pull: t("往上拉，拉到胸口接近顶沿。", "Pull until your chest is near the edge.", "Zieh, bis die Brust fast an der Kante ist."),
          turn: t("右手掌根压住顶沿，肘尖朝上。", "Press the heel of your right hand down, elbow pointing up.", "Rechten Handballen auf die Kante, Ellbogen nach oben."),
          press: t("往下撑直，肩到手的正上方。", "Press down until the arm is straight, shoulder over hand.", "Drück dich hoch, bis die Schulter über der Hand steht."),
          foot: t("一只脚踩上沿，重心移过去。", "One foot onto the edge, weight over it.", "Ein Fuß auf die Kante, Gewicht darüber."),
          stand: t("站起来，从标好的路下去。", "Stand up and take the marked way down.", "Steh auf und nimm den markierten Abstieg."),
        },
        slips: {
          lowfeet: [
            t("脚踩得太低，光靠胳膊撑不起来。", "Feet far below: your arms alone will not do it.", "Die Füße sind weit unten: Die Arme allein schaffen es nicht."),
            t("两脚先往上踩，再用手撑。", "Feet up first, then press.", "Erst die Füße hoch, dann stützen."),
          ],
          leanback: [
            t("人往后仰，重心在手的外面。", "You lean back, and your weight is outside your hands.", "Du lehnst nach hinten, das Gewicht liegt vor der Kante."),
            t("胸口贴近顶沿，肩往手上方送。", "Chest to the edge, shoulder over the hand.", "Brust an die Kante, Schulter über die Hand."),
          ],
        },
      },
    },
  },
  "top-recovery": {
    why: {
      kind: "safe",
      open: { scene: "recovery", mistake: "pain" },
      works: { scene: "recovery", beat: "check" },
      stuck: t("手指过了一夜还疼，今天还是想去爬。", "Your finger still hurts after a night, yet you want to go.", "Der Finger tut morgens noch weh, und du willst wieder los."),
      sure: t("连续四周，隔天早上手指和肘都不疼。", "Four weeks with no pain left overnight in finger or elbow.", "Vier Wochen ohne Schmerz über Nacht in Finger oder Ellbogen."),
      helps: t("爬累了，想知道明天去不去", "tired, and wondering about tomorrow", "müde, und die Frage nach morgen"),
      when: t(
        "爬得狠的第二天早上。小臂不酸了，不等于手指好了，所以两样都要查。",
        "The morning after a hard day. Forearms that no longer ache do not mean that your fingers have recovered, so check both.",
        "Am Morgen nach einem harten Tag. Wenn die Unterarme nicht mehr schmerzen, sind die Finger noch nicht unbedingt erholt. Prüf beides.",
      ),
      after: {
        lesson: "ground-warmup",
        text: t("热身是为上墙做准备。爬完要歇多久，得看第二天手指和关节还疼不疼。", "Warming up looks after the start of the day. How long to rest when it is over is another question.", "Aufwärmen kümmert sich um den Anfang. Wie lange du danach ruhst, ist eine andere Frage."),
      },
      care: t("疼好几天或反复疼，去看医生", "Pain for days: see a doctor", "Tagelang Schmerzen: zum Arzt"),
    },
    captions: {
      recovery: {
        steps: {
          after: t("小臂发胀，手也握不紧了。", "Just done: forearms full, grip weaker.", "Gerade fertig: Unterarme dick, Griff schwächer."),
          day1: t("握力恢复了大半。", "After a day, most of your grip is back.", "Nach einem Tag ist die Griffkraft großteils zurück."),
          day2: t("这时才觉得自己缓过来了。", "After two or three days you feel recovered too.", "Nach zwei, drei Tagen fühlst du dich auch erholt."),
          check: t("早上按一按指根和指节，看疼不疼。", "In the morning, press finger bases and joints. Any pain?", "Drück morgens Fingerbasis und Gelenke. Tut etwas weh?"),
          plan: t("不疼就排下一次，疼就再歇。", "No pain: plan the next day. Pain: rest on.", "Kein Schmerz: nächsten Tag planen. Schmerz: weiter ruhen."),
        },
        slips: {
          daily: [
            t("只数加练，忘了爬本身也是负荷。", "You count the training and forget the climbing.", "Du zählst das Training und vergisst das Klettern selbst."),
            t("爬的天数也算上，一周三四天就够。", "Count climbing days too. Three or four a week will do.", "Zähl auch Klettertage. Drei bis vier pro Woche reichen."),
          ],
          pain: [
            t("过了一夜还疼，照样上墙。", "Still sore after a night, and up you go anyway.", "Nach der Nacht noch Schmerzen, und trotzdem an die Wand."),
            t("歇到不疼了再爬。", "Rest until it no longer hurts.", "Ruh dich aus, bis nichts mehr wehtut."),
          ],
        },
      },
    },
  },
  "top-fingerboard": {
    why: {
      kind: "safe",
      open: { scene: "board", mistake: "early" },
      at: 1.3,
      works: { scene: "board", beat: "gate" },
      stuck: t("才爬一个月就吊小边，手指跟不上。", "One month in, on small edges: your fingers cannot keep up.", "Nach einem Monat an kleine Leisten: zu viel für die Finger."),
      sure: t("能逐条判断自己是否符合条件。", "You can say yes or no to each of the four checks.", "Du weißt bei jeder Bedingung, ob du sie erfüllst."),
      helps: t("想快点变强", "wanting to get strong fast", "schnell stärker werden wollen"),
      when: t(
        "爬了一阵，觉得手指是短板，想靠指力板补上的时候。先对一遍四个条件，缺一个就接着爬。",
        "When you have climbed for a while, feel that your fingers hold you back and think of a fingerboard. Go through the four checks first; if one is missing, go on climbing.",
        "Wenn du eine Weile kletterst, die Finger als Schwachstelle spürst und an ein Griffbrett denkst. Geh erst die vier Bedingungen durch; fehlt eine, klettere weiter.",
      ),
      after: {
        lesson: "top-recovery",
        text: t("知道怎么歇了。加练指力之前，还要先看手指受不受得住。", "You know how to rest now. Before adding finger training, see whether your fingers can take it.", "Wie du dich erholst, weißt du jetzt. Vor dem Fingertraining schau erst, ob die Finger es aushalten."),
      },
      care: t("一疼就踩回箱子上", "Any pain: back onto the box", "Bei Schmerz sofort zurück auf die Box"),
    },
    captions: {
      board: {
        steps: {
          gate: t("有一项没达到，就先别练指力板。", "If you miss even one, hold off on fingerboard training.", "Fehlt auch nur eine, warte noch mit dem Griffbretttraining."),
          support: t("脚下放个箱子，随时能站住。", "A box under your feet, so you can always stand.", "Eine Box unter den Füßen, damit du jederzeit stehst."),
          grip: t("用深的边，开手或半抠。", "Use the deep edge, open hand or half crimp.", "Nimm die tiefe Leiste, Finger hängend oder halb."),
          hang: t("挂得短一点，留着力气，肩收住。", "Hang briefly, keep some in reserve, hold your shoulders.", "Kurz hängen, Reserve lassen, Schultern halten."),
          stop: t("一疼，马上踩回箱子上。", "If anything hurts, step back onto the box.", "Tut etwas weh, sofort zurück auf die Box."),
        },
        slips: {
          early: [
            t("爬一个月就挂小边，手指还没适应。", "A month in, on a small edge: fingers not used to it yet.", "Ein Monat, kleine Leiste: Die Finger sind noch nicht so weit."),
            t("先爬，把一年爬满。", "Climb first. Fill that year.", "Erst klettern. Mach das Jahr voll."),
          ],
          failure: [
            t("全抠，还一直挂到掉下来。", "A full crimp, held until you drop.", "Finger aufgestellt und gehalten, bis du fällst."),
            t("开手或半抠，还有力气就下来。", "Open hand or half crimp, and come down with some left.", "Hängend oder halb, und mit Reserve wieder runter."),
          ],
        },
      },
    },
  },
};

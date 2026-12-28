import type { LessonStory } from "@/data/lessons/told";
import { t } from "../text";
import type { ClimbKindId } from "../types";

export const HOLDS_STORY: Record<string, LessonStory<ClimbKindId>> = {
  "holds-edges": {
    why: {
      kind: "save",
      works: { scene: "edges", beat: "ease" },
      text: t(
        "点一小，心里一紧，就容易抠得太死，指根受力大。能开手或半抠就别全抠，不滑就够了。",
        "Small holds and nerves make you grip too hard. Go easy on your fingers: not slipping is enough.",
        "Kleine Griffe und Nervosität: Du hältst zu fest. Schon die Finger, nicht rutschen reicht.",
      ),
      told: [
        t("点变小，手就不自觉抓紧", "The hold is small, so you grip harder", "Kleiner Griff, und du packst fester zu"),
        t("指节全抠死，指根受力太大", "Full crimp: too much on the finger bases", "Voll aufgestellt: zu viel für die Ansätze"),
        t("先开手，指尖搭住边", "Open hand first, fingertips on the edge", "Erst offen, die Fingerkuppen auf der Kante"),
        t("不够稳，再换半抠", "Not steady? Then half crimp", "Zu wacklig? Dann halb aufstellen"),
        t("慢慢松手劲，刚好不滑就够", "Ease off until you only just hold", "Lass nach, bis es gerade noch hält"),
      ],
      sure: t("爬一条热身的线，全程没有全抠。", "A whole warm-up climb without one full crimp.", "Ein ganzer Aufwärmboulder, ohne die Finger aufzustellen."),
      helps: t("点小，或一紧张就抓太紧", "small edges, and gripping in fear", "kleine Leisten und Festkrallen"),
      when: t(
        "点变小、变薄的时候。心里一紧张，大把手也会捏死，那时也先试开手。",
        "You meet it when holds get small and thin, and also on big ones when you are nervous and squeeze. In both cases try the open hand first.",
        "Das begegnet dir, wenn die Griffe klein und schmal werden, und auch an großen, wenn du nervös bist und zudrückst. Versuch es beide Male zuerst mit hängenden Fingern.",
      ),
      after: {
        lesson: "feet-stand",
        text: t("腿已经在推了，手只要不滑就够。", "Your legs do the pushing now, so your hands only have to not slip. This is about how much is just enough.", "Die Beine schieben jetzt, die Hände müssen nur nicht abrutschen. Hier geht es darum, wie viel gerade genug ist."),
      },
      care: t("指根啪地一响或肿了，停下就医", "A pop or swelling in a finger: stop", "Finger knackt oder schwillt an: aufhören"),
    },
    captions: {
      edges: {
        steps: {
          jug: t("大把手：手指扣进去，手臂伸直。", "A jug: hook your fingers in, keep the arm long.", "Ein Henkel: Finger einhängen, Arm lang."),
          open: t("指尖搭边，指节自然弯，拇指别压。", "Fingers gently curved, fingertips on the edge, thumb off.", "Fingerkuppen auf die Leiste, Gelenke locker gebeugt."),
          half: t("中间那节弯到直角，拇指不压。", "The middle joint at a right angle, thumb off.", "Mittelgelenk im rechten Winkel, Daumen bleibt weg."),
          full: t("指尖后翘，拇指压上，红处受力大。", "Tips bend back, thumb on top. See the base turn red.", "Kuppen überstreckt, Daumen drauf. Die Basis wird rot."),
          ease: t("慢慢松一点，松到刚好不滑。", "Let go bit by bit, until you only just do not slip.", "Langsam lockern, bis du gerade noch nicht rutschst."),
        },
        slips: {
          crimp: [
            t("全抠觉得最稳，指根受的力也最大。", "It feels safest, and loads the finger base the most.", "Es fühlt sich am sichersten an und belastet am meisten."),
            t("容易的线上，规定自己只用开手。", "On easy climbs, allow yourself the open hand only.", "An leichten Bouldern nur mit hängenden Fingern greifen."),
          ],
          squeeze: [
            t("好抓的点也用全力，白白费劲。", "Full force on a hold that is easy: wasted strength.", "Volle Kraft an einem leichten Griff: verschenkt."),
            t("每抓一个点呼一口气，手松一点。", "Breathe out at every hold and loosen your grip.", "Atme bei jedem Griff aus und lass etwas locker."),
          ],
        },
      },
    },
  },
  "holds-slopers": {
    why: {
      kind: "stay",
      works: { scene: "slopers", beat: "load" },
      text: t(
        "圆点没有边，用指尖扣，一吃力就滑。整只手贴上去，身体沉到点下面，靠摩擦挂住。",
        "Fingertips slide off a round hold. Lay your whole hand on and hang low: friction holds you.",
        "Von runden Griffen rutschen Fingerkuppen ab. Leg die ganze Hand auf und häng tief: Reibung hält.",
      ),
      told: [
        t("这个点又圆又大，没有边", "This hold is big and round, with no edge", "Dieser Griff ist groß und rund, ohne Kante"),
        t("照样用指尖扣，一吃力就滑", "Fingertips as usual, and they slide off", "Fingerkuppen wie sonst: Sie rutschen ab"),
        t("整只手贴上去", "Lay your whole hand on it", "Leg die ganze Hand auf"),
        t("人沉到点下面，才挂得住", "Sink below the hold, and it keeps you", "Sink unter den Griff, dann hält er dich"),
      ],
      sure: t("一只手稳在圆点上，另一只能离墙。", "One hand steady on a sloper while the other leaves the wall.", "Eine Hand hält den Sloper, die andere verlässt die Wand."),
      helps: t("又圆又滑的大点", "big round holds with no edge", "große runde Griffe ohne Kante"),
      when: t(
        "又圆又大、没有边的点，或者只能两边夹住的点。越斜越难抓，身体的位置比手劲要紧。",
        "On big round holds with nothing to hook, or ones you can only squeeze from two sides. The more a hold slopes the harder it gets, and where your body is counts for more than how hard you grip.",
        "An großen runden Griffen ohne Kante oder solchen, die man nur von zwei Seiten zusammendrücken kann. Je schräger, desto schwerer, und die Position des Körpers zählt mehr als die Handkraft.",
      ),
      after: {
        lesson: "holds-edges",
        text: t("小边再小，指尖还搭得住。圆点连边都没有。", "On an edge, your fingertips had a ledge to rest on. On a sloper, use your whole hand.", "Auf der Leiste lagen die Fingerkuppen auf der Kante. Leg beim Sloper die ganze Hand auf."),
      },
      care: t("滑脱没有预兆，先在低处练", "You slip off without warning: stay low", "Man rutscht ohne Vorwarnung ab: tief üben"),
    },
    captions: {
      slopers: {
        steps: {
          wrap: t("手掌手指整个贴上，找最糙的地方。", "The whole hand on it. Find the roughest spot.", "Die ganze Hand auflegen. Such die raueste Stelle."),
          low: t("膝盖弯，身体沉到点下面，手臂直。", "Bend your knees and sink below the hold, arms long.", "Knie beugen, unter den Griff sinken, Arme lang."),
          load: t("重量一点一点交过去，手腕顺着弧面。", "Give it your weight bit by bit, wrist along the curve.", "Gewicht langsam draufgeben, Handgelenk folgt der Rundung."),
          rise: t("人一升高，就变成往外拉，手滑出来。", "Rise, and you pull outward: the hand slides off.", "Kommst du höher, ziehst du nach außen: Die Hand rutscht."),
          pinch: t("拇指和其余四指从两边一起夹。", "Squeeze the hold between your thumb and fingers.", "Drück Daumen und Finger von beiden Seiten gegeneinander."),
        },
        slips: {
          tips: [
            t("只有指尖挨着，贴上的面积太小。", "Only the tips touch: far too little contact.", "Nur die Kuppen liegen auf: viel zu wenig Fläche."),
            t("手掌和指节都贴上去。", "Lay on the palm and every part of the fingers.", "Handfläche und alle Fingerglieder auflegen."),
          ],
          stand: [
            t("起身太快，胯离开墙，手就滑了。", "Up too fast, hips off the wall, and the hand goes.", "Zu schnell hoch, Hüfte weg, und die Hand rutscht."),
            t("移动的时候，胯保持低，贴着墙。", "Keep your hips low and close while you move.", "Halt die Hüfte beim Bewegen tief und an der Wand."),
          ],
        },
      },
    },
  },
  "holds-direction": {
    why: {
      kind: "stay",
      works: { scene: "direction", beat: "side" },
      text: t(
        "点不一定朝上。朝侧面的点还往下拽，手会滑出来。先摸出哪一面能扣，再朝反方向拉。",
        "Not every hold faces up. Feel for the side that holds, then pull the opposite way.",
        "Nicht jeder Griff zeigt nach oben. Fühl, welche Seite hält, und zieh in die Gegenrichtung.",
      ),
      told: [
        t("有的点，能扣的一面朝侧边", "Some holds have their good side sideways", "Bei manchen liegt die gute Seite seitlich"),
        t("照旧往下拽，手就滑出来", "Pull down as always, and you slip out", "Nach unten ziehen wie immer: Du rutschst ab"),
        t("先摸出哪一面扣得住", "Feel which side you can hold", "Fühl, welche Seite hält"),
        t("人往左靠，手朝反方向拉", "Lean left, and pull against it", "Lehn dich nach links und zieh dagegen"),
      ],
      sure: t("指一个手点，说得对往哪拉、脚蹬哪边。", "For any hold you can say where to pull and where to push.", "Bei jedem Griff weißt du, wohin ziehen und wohin drücken."),
      helps: t("竖着的、朝下的点", "holds that face sideways or down", "Griffe, die seitlich oder nach unten zeigen"),
      when: t(
        "竖着的、朝下的点，直着往下拽都抓不住。要把身体挪到能朝反方向用力的地方。",
        "The side your fingers hook into does not always face up. Holds that stand upright or face down will not take a straight pull down: move your body to where you can pull the opposite way.",
        "Die Seite, in die deine Finger greifen, zeigt nicht immer nach oben. Senkrechte oder nach unten offene Griffe halten keinen Zug nach unten: Bring den Körper dorthin, wo du in die Gegenrichtung ziehen kannst.",
      ),
      after: {
        lesson: "holds-slopers",
        text: t("圆点上学过：拉的方向一变，手就滑。其他点也一样。", "On slopers you saw it: change the direction of pull and the hand slides. Here every direction gets its turn.", "An Slopern hast du es gesehen: Ändert sich die Zugrichtung, rutscht die Hand. Hier kommt jede Richtung dran."),
      },
      care: t("脚一滑会往旁边甩，先在低处练", "A foot slips and you swing: stay low", "Rutscht der Fuß, pendelst du: tief üben"),
    },
    captions: {
      direction: {
        steps: {
          top: t("开口朝上：挂在下面，往下拉。", "It opens upward: hang below it and pull down.", "Nach oben offen: darunter hängen, nach unten ziehen."),
          side: t("开口朝外：身体倒向另一边，脚蹬住。", "It opens outward: lean away and push with your feet.", "Nach außen offen: weglehnen, mit den Füßen dagegen."),
          gaston: t("开口朝里，抬肘往外推，脚往反方向蹬。", "It opens inward: thumb down, push like a sliding door.", "Nach innen offen: Daumen unten, wie eine Schiebetür."),
          under: t("开口朝下：脚先走高，手往上提。", "It opens downward: feet up high, then pull up.", "Nach unten offen: Füße hoch, dann nach oben ziehen."),
          spin: t("左手抓稳，重心移过去，再松右手。", "Grip with your left, shift over, then let go with your right.", "Erst links greifen, Gewicht verlagern, dann rechts loslassen."),
        },
        slips: {
          below: [
            t("站在正下方往下拽，手横着滑出来。", "Right below, pulling down: the hand slides out.", "Genau darunter nach unten gezogen: Die Hand rutscht raus."),
            t("身体倒向反侧，手臂伸直。", "Lean to the far side with a long arm.", "Lehn dich zur Gegenseite, Arm lang."),
          ],
          low: [
            t("脚太低，手只能往下拉，没法往上提。", "Feet too low: you hang below and cannot lift.", "Füße zu tief: Du hängst darunter und kannst nicht ziehen."),
            t("先把脚抬高，再伸手去提。", "Feet up first, then take the hold.", "Erst die Füße hoch, dann den Griff nehmen."),
          ],
        },
      },
    },
  },
  "holds-route": {
    why: {
      kind: "read",
      works: { scene: "route", beat: "climb" },
      text: t(
        "上去再想，挂在墙上每一秒都费力气。先在地上看一遍：起步、顺序、能歇的和最难的地方。",
        "Planning on the wall costs strength every second. Read it from the ground first.",
        "Überlegen an der Wand kostet jede Sekunde Kraft. Lies die Route erst vom Boden aus.",
      ),
      told: [
        t("步子又多又绕，看一眼就上墙", "A long, tricky climb. One look, and you go", "Viele knifflige Züge. Ein Blick, und los"),
        t("爬两步就忘了，挂着想又费力", "Two moves on you forget, and hang there", "Nach zwei Zügen vergessen, und du hängst da"),
        t("先在地上找好起步和顶", "From the ground: find start and top", "Vom Boden aus: Start und Top suchen"),
        t("手的顺序，脚的位置，过一遍", "Go through hands and feet in order", "Hände und Füße der Reihe nach durchgehen"),
        t("哪里能歇，哪里最难", "Where can you rest? What is hardest?", "Wo kannst du rasten? Was ist schwer?"),
      ],
      sure: t("容易的线，能照事先说的顺序爬完。", "You climb an easy one in the order you said beforehand.", "Einen leichten kletterst du so, wie du es vorher gesagt hast."),
      helps: t("看着复杂，步子又多", "climbs with many moves", "Boulder mit vielen Zügen"),
      when: t(
        "步子多、手脚顺序容易弄反的线，最用得上。",
        "It helps most on climbs with many moves, where the order of hands and feet is easy to get wrong. Thinking on the ground costs your arms nothing; on the wall every second does.",
        "Am meisten hilft es bei Bouldern mit vielen Zügen, wo man die Reihenfolge leicht verwechselt. Am Boden kostet Nachdenken keine Kraft, an der Wand jede Sekunde.",
      ),
      after: {
        lesson: "holds-direction",
        text: t("每个点往哪边拉，已经看得出来了。接着把它们连成一条路。", "You can tell now which way each hold wants to be pulled. Next you join them into one way up.", "Du siehst jetzt, wohin jeder Griff gezogen werden will. Nun verbindest du sie zu einem Weg."),
      },
      care: t("看线时，站在落区外面", "Read from outside the landing zone", "Beim Lesen außerhalb des Fallraums stehen"),
    },
    captions: {
      route: {
        steps: {
          ends: t("先找到从哪开始，到哪结束。", "First find where it begins and where it ends.", "Such zuerst, wo es losgeht und wo es aufhört."),
          hands: t("手在空中比划一遍：左、右、左。", "Move your hands through the air: left, right, left.", "Spiel die Züge in der Luft durch – links, rechts, links."),
          feet: t("想好每一步脚踩在哪儿。", "Now give every move its foothold.", "Gib nun jedem Zug einen Tritt."),
          marks: t("圈出哪里能歇，哪一步最难。", "Mark where you can rest and which move is hardest.", "Merk dir, wo du rasten kannst und was am schwersten ist."),
          climb: t("就按刚才想的爬。", "Climb it just as you planned.", "Kletter es genau so, wie geplant."),
          revise: t("掉下来了，只改出问题的那一步。", "Fell off? Change only the move that failed.", "Gefallen? Ändere nur den Zug, der nicht ging."),
        },
        slips: {
          nofeet: [
            t("只想好了手，上了墙到处找脚。", "You planned the hands only, and now hunt for footholds.", "Nur die Hände geplant, jetzt suchst du überall Tritte."),
            t("再看一遍线，这次只看脚点。", "Go through the feet once more on their own.", "Geh die Füße noch einmal extra durch."),
          ],
          forget: [
            t("想记住整条线，一上墙全忘了。", "You tried to learn it all, and on the wall it is gone.", "Du wolltest dir alles merken, an der Wand ist es weg."),
            t("只记最难那一步和前后各一步。", "Memorise just the hardest move and the one before and after.", "Merk dir den schwersten Zug und je einen davor und danach."),
          ],
        },
      },
    },
  },
  "holds-shake": {
    why: {
      kind: "save",
      works: { scene: "shake", beat: "shake" },
      text: t(
        "手臂放直还不够，抓着点的手指一直在使劲。找个大点，两只手轮流松开，小臂才真的歇到。",
        "Arms long, yet your fingers still work. Let go with one hand at a time to rest the forearms.",
        "Trotz langer Arme arbeiten die Finger. Lass abwechselnd eine Hand los, dann ruht der Unterarm.",
      ),
      told: [
        t("爬到一半，小臂胀了", "Half way up, your forearms are pumped", "Auf halbem Weg sind die Unterarme dick"),
        t("手臂放直了，手指还在使劲", "Arms are long, but the fingers still work", "Die Arme sind lang, die Finger arbeiten noch"),
        t("松开一只手，垂下来抖一抖", "Let one hand go, drop it, shake it", "Eine Hand lösen, hängen lassen, schütteln"),
        t("这只手抓稳，再换另一只歇", "This hand holds, the other one rests", "Diese Hand hält, die andere ruht"),
      ],
      sure: t("在大点上两手轮流松开，人不掉。", "On good holds you let go with each hand in turn and stay on.", "An guten Griffen löst du jede Hand einmal und bleibst dran."),
      helps: t("爬到一半，小臂胀了", "tired forearms halfway up", "auf halbem Weg, Unterarme dick"),
      when: t(
        "爬长线时，在手点大、脚下也稳的地方歇。手点小、脚不稳，停着也费劲。",
        "On longer climbs, where there is a good hold and a comfortable foothold on the way. Do not stop on small holds with poor feet: staying there costs strength by itself.",
        "In längeren Bouldern, wo unterwegs ein guter Griff und ein bequemer Tritt kommen. An kleinen Griffen mit schlechten Tritten nicht anhalten: Schon das Stehen kostet Kraft.",
      ),
      after: {
        lesson: "feet-arms",
        text: t("手臂放直挂着，胳膊不费劲了，手指还没歇到。", "On a straight arm the arm rests, but the fingers on the hold still work. Let go with one hand at a time, and it really rests.", "Am langen Arm ruht der Arm, aber die Finger am Griff arbeiten weiter. Erst wenn du abwechselnd eine Hand löst, erholt sie sich."),
      },
      care: t("手快张不开了，趁早爬下来", "Hands failing? Climb down in time", "Hände am Ende? Rechtzeitig abklettern"),
    },
    captions: {
      shake: {
        steps: {
          park: t("停在大点上，两只脚站稳。", "Stop on a big hold, both feet steady.", "An einem großen Griff anhalten, beide Füße sicher."),
          long: t("身体挂在抓点的那只手正下方。", "The holding arm goes long. Hang below it.", "Der haltende Arm wird lang. Häng dich darunter."),
          drop: t("另一只手松开，垂到身侧。", "Let the other hand go and drop it to your side.", "Die andere Hand lösen und neben dir hängen lassen."),
          shake: t("轻轻抖一抖，呼吸三次。", "Shake it gently and breathe three times.", "Leicht ausschütteln und dreimal atmen."),
          switch: t("先抓稳，再松开另一只手。", "Change over and rest the other hand.", "Wechseln und die andere Hand ausruhen."),
          plan: t("看好下一步怎么走，再动。", "See your next move, then go.", "Den nächsten Zug anschauen, dann los."),
        },
        slips: {
          bent: [
            t("胳膊弯着，歇的时候也一直在用力。", "With a bent arm you go on working while you rest.", "Mit gebeugtem Arm arbeitest du beim Rasten weiter."),
            t("先把手臂放长，再松另一只手。", "Long arm first, then let the other hand go.", "Erst den Arm lang machen, dann die andere Hand lösen."),
          ],
          poor: [
            t("手点小，脚又踩不稳，停着也累。", "Small hold, poor feet: just being here costs you.", "Kleiner Griff, schlechter Tritt: Schon das Stehen kostet."),
            t("快点走，到下一个大点再歇。", "Move on, and rest at the next big hold.", "Schnell weiter, am nächsten großen Griff rasten."),
          ],
        },
      },
    },
  },
};
